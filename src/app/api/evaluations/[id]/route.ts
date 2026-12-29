import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"\nimport { logActivity } from "@/lib/activity"

function parseJsonArray(value: string | null | undefined): any[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "TEACHER") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }
  const { id } = await params
  const evaluation = await prisma.evaluation.findFirst({
    where: { id, teacherId: (session.user as any).id, isDeleted: false },
    select: {
      id: true, title: true, level: true, description: true,
      questionsPerStudent: true, totalDuration: true, isDraft: true,
      startAt: true, endAt: true,
      questions: { orderBy: { order: "asc" }, select: {
        id: true, type: true, text: true, options: true,
        correctAnswer: true, points: true, timeLimit: true
      }}
    }
  })
  if (!evaluation) return NextResponse.json({ error: "Sujet introuvable ou accès non autorisé." }, { status: 404 })
  return NextResponse.json({
    ...evaluation,
    questions: evaluation.questions.map((question) => ({
      ...question,
      options: parseJsonArray(question.options),
      correctAnswer: question.type === "QCM"
        ? parseJsonArray(question.correctAnswer)
        : (question.correctAnswer || "")
    }))
  })
}


export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "TEACHER") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }
  const { id } = await params
  const teacherId = (session.user as any).id
  const evaluation = await prisma.evaluation.findFirst({
    where: { id, teacherId, isDeleted: false },
    select: { id: true, title: true },
  })
  if (!evaluation) return NextResponse.json({ error: "Évaluation introuvable." }, { status: 404 })

  // Suppression logique : les copies et l'historique restent conservés en base.
  await prisma.evaluation.update({
    where: { id },
    data: { isDeleted: true, isActive: false },
  })
  await logActivity(teacherId, "EVALUATION_DELETED", evaluation.title)
  return NextResponse.json({ success: true })
}
