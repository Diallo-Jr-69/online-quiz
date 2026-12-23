import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateSlug } from "@/lib/utils"
import { logActivity } from "@/lib/activity"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "TEACHER") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }
  const evaluations = await prisma.evaluation.findMany({
    where: { teacherId: (session.user as any).id, isDeleted: false },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, level: true, description: true, questionsPerStudent: true, totalDuration: true, createdAt: true,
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
      options: question.options ? JSON.parse(question.options) : [],
      correctAnswer: question.type === "QCM"
        ? (question.correctAnswer ? JSON.parse(question.correctAnswer) : [])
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
    questions,
  } = body

  if (!title || !startAt || !endAt || !questions?.length) {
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
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      teacherId,
      questions: {
        create: questions.map((q: any, idx: number) => ({
          type: q.type,
          text: q.text,
          options: q.options ? JSON.stringify(q.options.filter(Boolean)) : null,
          correctAnswer: q.type === "QCM" ? JSON.stringify(Array.isArray(q.correctAnswer) ? q.correctAnswer : q.correctAnswer ? [q.correctAnswer] : []) : q.correctAnswer || null,
          points: q.points ?? 0,
          timeLimit: q.timeLimit ?? 60,
          order: idx,
        })),
      },
    },
  })

  await logActivity(teacherId, "EVALUATION_CREATED", `${evaluation.title} · ${evaluation.slug}`)
  return NextResponse.json({ id: evaluation.id, slug: evaluation.slug })
}
