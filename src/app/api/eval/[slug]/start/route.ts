import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"\nimport { logActivity } from "@/lib/activity"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const body = await req.json()
  const { name, firstName, matricule, deviceId } = body

  if (!name || !firstName || !matricule || !deviceId) {
    return NextResponse.json({ error: "Informations manquantes" }, { status: 400 })
  }

  const evaluation = await prisma.evaluation.findUnique({
    where: { slug },
    include: { questions: true },
  })

  if (!evaluation || evaluation.isDeleted) {
    return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 })
  }

  if (!evaluation.isActive) return NextResponse.json({ error: "Cette évaluation est suspendue." }, { status: 403 })\n\n  const now = new Date()
  if (now < evaluation.startAt) {
    return NextResponse.json({ error: "L'évaluation n'a pas encore commencé" }, { status: 403 })
  }
  if (now > evaluation.endAt) {
    return NextResponse.json({ error: "L'évaluation est fermée" }, { status: 403 })
  }

  const existing = await prisma.attempt.findUnique({
    where: {
      evaluationId_deviceId: {
        evaluationId: evaluation.id,
        deviceId,
      },
    },
  })

  if (existing && existing.status !== "IN_PROGRESS") {
    return NextResponse.json(
      { error: "Cet appareil a déjà passé cette évaluation" },
      { status: 403 }
    )
  }

  const allQs = evaluation.questions
  const count = Math.min(evaluation.questionsPerStudent, allQs.length)
  const shuffled = [...allQs].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, count)

  let attempt
  if (existing) {
    attempt = existing
  } else {
    attempt = await prisma.attempt.create({
      data: {
        evaluationId: evaluation.id,
        studentName: name,
        studentFirstName: firstName,
        matricule,
        deviceId,
        questionIds: JSON.stringify(selected.map((q) => q.id)),
        status: "IN_PROGRESS",
      },
    })
  }

  await logActivity(null, "STUDENT_STARTED_EVALUATION", `${firstName} ${name} · ${matricule} · ${evaluation.title}`)\n\n  const questionsForStudent = selected.map((q) => ({
    id: q.id,
    type: q.type,
    text: q.text,
    options: q.options ? JSON.parse(q.options) : null,
    points: q.points,
    timeLimit: q.timeLimit,
  }))

  return NextResponse.json({
    attemptId: attempt.id,
    questions: questionsForStudent,
    totalSeconds: evaluation.totalDuration * 60,
  })
}
