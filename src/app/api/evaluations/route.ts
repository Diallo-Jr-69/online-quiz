import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateSlug } from "@/lib/utils"
import { logActivity } from "@/lib/activity"

// Certaines anciennes questions (notamment les questions ouvertes) contiennent
// du texte brut dans options/correctAnswer au lieu d'un JSON. Une seule valeur
// historique mal formée ne doit pas empêcher le chargement de toute la bibliothèque.
function parseJsonArray(value: string | null | undefined): any[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "TEACHER") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }
  const evaluations = await prisma.evaluation.findMany({
    where: { teacherId: (session.user as any).id, isDeleted: false },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, level: true, description: true, questionsPerStudent: true, totalDuration: true, isDraft: true, startAt: true, endAt: true, createdAt: true,
      questions: { orderBy: { order: "asc" }, select: {
        id: true, type: true, text: true, options: true,
        correctAnswer: true, points: true, timeLimit: true
      }}
    }
  })
  return NextResponse.json(evaluations.map((evaluation) => ({
    ...evaluation,
    questions: evaluation.questions.map((question) => ({
      ...question,
      options: parseJsonArray(question.options),
      correctAnswer: question.type === "QCM"
        ? parseJsonArray(question.correctAnswer)
        : (question.correctAnswer || "")
    }))
  })))
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "TEACHER") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const teacherId = (session.user as any).id
  const body = await req.json()

  const {
    title,
    level,
    description,
    questionsPerStudent,
    totalDuration,
    startAt,
    endAt,
    questions = [],
    isDraft = false,
  } = body

  if (!title || (!isDraft && (!startAt || !endAt || !questions?.length))) {
    return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 })
  }

  const slug = generateSlug(12)

  const evaluation = await prisma.evaluation.create({
    data: {
      slug,
      title,
      level: level || null,
      description: description || null,
      questionsPerStudent: questionsPerStudent || 10,
      totalDuration: totalDuration || 60,
      startAt: startAt ? new Date(startAt) : new Date("2999-01-01T00:00:00.000Z"),
      endAt: endAt ? new Date(endAt) : new Date("2999-01-02T00:00:00.000Z"),
      isDraft: Boolean(isDraft),
      isActive: !isDraft,
      teacherId,
      questions: {
        create: questions.filter((q: any) => q.text?.trim()).map((q: any, idx: number) => ({
          type: q.type,
          text: q.text,
          options: q.options ? JSON.stringify(q.options.filter(Boolean)) : null,
          correctAnswer: q.type === "QCM" ? JSON.stringify(Array.isArray(q.correctAnswer) ? q.correctAnswer.filter(Boolean) : q.correctAnswer ? [q.correctAnswer] : []) : (Array.isArray(q.correctAnswer) ? q.correctAnswer.filter(Boolean).join(" / ") || null : typeof q.correctAnswer === "string" ? q.correctAnswer.trim() || null : null),
          points: q.points ?? 0,
          timeLimit: q.timeLimit ?? 60,
          order: idx,
        })),
      },
    },
  })

  await logActivity(teacherId, isDraft ? "EVALUATION_DRAFT_SAVED" : "EVALUATION_CREATED", `${evaluation.title} · ${evaluation.slug}`)
  return NextResponse.json({ id: evaluation.id, slug: evaluation.slug })
}


export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "TEACHER") return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  const teacherId = (session.user as any).id
  const body = await req.json()
  const { id, title, level, description, questionsPerStudent, totalDuration, startAt, endAt, questions = [], isDraft = false } = body
  if (!id || !title || (!isDraft && (!startAt || !endAt || !questions.some((q: any) => q.text?.trim())))) {
    return NextResponse.json({ error: "Pour publier, renseignez le titre, les dates et au moins une question." }, { status: 400 })
  }
  const existing = await prisma.evaluation.findFirst({ where: { id, teacherId, isDeleted: false }, include: { _count: { select: { attempts: true } } } })
  if (!existing) return NextResponse.json({ error: "Sujet introuvable." }, { status: 404 })
  if (existing._count.attempts > 0) return NextResponse.json({ error: "Ce sujet a déjà reçu des participations. Pour protéger les copies, ses questions ne peuvent plus être remplacées. Dupliquez-le pour créer une nouvelle version." }, { status: 409 })
  const saved = await prisma.$transaction(async (tx) => {
    await tx.question.deleteMany({ where: { evaluationId: id } })
    return tx.evaluation.update({
      where: { id },
      data: {
        title, level: level || null, description: description || null,
        questionsPerStudent: Number(questionsPerStudent) || 10,
        totalDuration: Number(totalDuration) || 60,
        startAt: startAt ? new Date(startAt) : existing.startAt,
        endAt: endAt ? new Date(endAt) : existing.endAt,
        isDraft: Boolean(isDraft), isActive: !isDraft,
        questions: { create: questions.filter((q: any) => q.text?.trim()).map((q: any, idx: number) => ({
          type: q.type, text: q.text, options: q.options ? JSON.stringify(q.options.filter(Boolean)) : null,
          correctAnswer: q.type === "QCM" ? JSON.stringify(Array.isArray(q.correctAnswer) ? q.correctAnswer.filter(Boolean) : q.correctAnswer ? [q.correctAnswer] : []) : (Array.isArray(q.correctAnswer) ? q.correctAnswer.filter(Boolean).join(" / ") || null : typeof q.correctAnswer === "string" ? q.correctAnswer.trim() || null : null),
          points: q.points ?? 0, timeLimit: q.timeLimit ?? 60, order: idx,
        })) },
      },
    })
  })
  await logActivity(teacherId, isDraft ? "EVALUATION_DRAFT_UPDATED" : "EVALUATION_PUBLISHED", saved.title)
  return NextResponse.json({ id: saved.id, slug: saved.slug, isDraft: saved.isDraft })
}
