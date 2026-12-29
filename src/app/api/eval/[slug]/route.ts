import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const evaluation = await prisma.evaluation.findUnique({
    where: { slug },
    include: {
      teacher: { select: { firstName: true, name: true } },
      questions: { select: { points: true } },
    },
  })

  if (!evaluation || evaluation.isDeleted || evaluation.isDraft) {
    return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 })
  }

  const now = new Date()
  let status: "not_started" | "open" | "closed" = "open"
  if (!evaluation.isActive) status = "closed"
  else if (now < evaluation.startAt) status = "not_started"
  else if (now > evaluation.endAt) status = "closed"

  return NextResponse.json({
    id: evaluation.id,
    title: evaluation.title,
    description: evaluation.description,
    startAt: evaluation.startAt.toISOString(),
    endAt: evaluation.endAt.toISOString(),
    totalDuration: evaluation.totalDuration,
    level: evaluation.level,
    teacherName: [evaluation.teacher.firstName, evaluation.teacher.name].filter(Boolean).join(" "),
    questionsPerStudent: Math.min(evaluation.questionsPerStudent, evaluation.questions.length),
    maxPoints: evaluation.questions.reduce((total, question) => total + question.points, 0),
    status,
  })
}
