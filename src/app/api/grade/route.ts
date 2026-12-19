import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/activity"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== "TEACHER") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { answerId, attemptId, pointsAwarded } = await req.json()

  if (!answerId || pointsAwarded == null) {
    return NextResponse.json({ error: "Données manquantes" }, { status: 400 })
  }

  const answer = await prisma.answer.findUnique({
    where: { id: answerId },
    include: { question: true, attempt: true },
  })

  if (!answer) {
    return NextResponse.json({ error: "Réponse introuvable" }, { status: 404 })
  }

  const evaluation = await prisma.evaluation.findFirst({
    where: {
      id: answer.attempt.evaluationId,
      teacherId: (session.user as any).id,
    },
  })

  if (!evaluation) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const points = Math.min(Math.max(0, Number(pointsAwarded)), answer.question.points)

  await prisma.answer.update({
    where: { id: answerId },
    data: {
      pointsAwarded: points,
      isCorrect: points > 0,
      gradedByTeacher: true,
    },
  })

  const allAnswers = await prisma.answer.findMany({
    where: { attemptId },
  })

  const totalScore = allAnswers.reduce((sum, a) => sum + (a.pointsAwarded || 0), 0)

  await prisma.attempt.update({
    where: { id: attemptId },
    data: {
      score: totalScore,
      status: "GRADED",
    },
  })

  await logActivity((session.user as any).id, "STUDENT_ANSWER_GRADED", `Tentative ${attemptId} · note ${totalScore}`)
  return NextResponse.json({ success: true, newScore: totalScore })
}
