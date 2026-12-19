import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/activity"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const body = await req.json()
  const { deviceId, answers } = body

  if (!deviceId) {
    return NextResponse.json({ error: "Device ID manquant" }, { status: 400 })
  }

  const evaluation = await prisma.evaluation.findUnique({
    where: { slug },
    include: { questions: true },
  })

  if (!evaluation || evaluation.isDeleted) {
    return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 })
  }

  if (!evaluation.isActive) return NextResponse.json({ error: "Cette évaluation est suspendue." }, { status: 403 })

  const attempt = await prisma.attempt.findUnique({
    where: {
      evaluationId_deviceId: {
        evaluationId: evaluation.id,
        deviceId,
      },
    },
  })

  if (!attempt) {
    return NextResponse.json({ error: "Tentative introuvable" }, { status: 404 })
  }

  if (attempt.status === "COMPLETED" || attempt.status === "GRADED") {
    const existingAnswers = await prisma.answer.findMany({
      where: { attemptId: attempt.id },
      include: { question: true },
    })
    return NextResponse.json({
      score: attempt.score ?? 0,
      max: attempt.maxScore ?? 0,
      details: existingAnswers.map((a) => ({
        questionId: a.questionId,
        questionText: a.question.text,
        type: a.question.type,
        studentAnswer: a.studentAnswer,
        isCorrect: a.isCorrect,
        pointsAwarded: a.pointsAwarded,
        maxPoints: a.question.points,
        gradedByTeacher: a.gradedByTeacher,
      })),
      student: {
        name: attempt.studentName,
        firstName: attempt.studentFirstName,
        matricule: attempt.matricule,
      },
      evaluationTitle: evaluation.title,
    })
  }

  const questionIds: string[] = JSON.parse(attempt.questionIds)
  const questions = evaluation.questions.filter((q) => questionIds.includes(q.id))

  let score = 0
  let maxScore = 0
  const details: any[] = []

  for (const q of questions) {
    maxScore += q.points
    const studentAnswer = (answers && answers[q.id]) || ""
    let isCorrect: boolean | null = null
    let pointsAwarded = 0
    let gradedByTeacher = false

    if (q.type === "QCM" || q.type === "SELECT") {
      isCorrect = studentAnswer.trim() === (q.correctAnswer || "").trim()
      pointsAwarded = isCorrect ? q.points : 0
      score += pointsAwarded
      gradedByTeacher = true
    } else {
      isCorrect = null
      pointsAwarded = 0
      gradedByTeacher = false
    }

    await prisma.answer.deleteMany({
      where: { attemptId: attempt.id, questionId: q.id },
    })

    await prisma.answer.create({
      data: {
        attemptId: attempt.id,
        questionId: q.id,
        studentAnswer,
        isCorrect,
        pointsAwarded,
        gradedByTeacher,
      },
    })

    details.push({
      questionId: q.id,
      questionText: q.text,
      type: q.type,
      studentAnswer,
      isCorrect,
      pointsAwarded,
      maxPoints: q.points,
      gradedByTeacher,
    })
  }

  const finishedAt = new Date()
  const timeSpent = Math.floor((finishedAt.getTime() - attempt.startedAt.getTime()) / 1000)

  await prisma.attempt.update({
    where: { id: attempt.id },
    data: {
      finishedAt,
      timeSpent,
      score,
      maxScore,
      status: "COMPLETED",
    },
  })

  await logActivity(null, "STUDENT_SUBMITTED_EVALUATION", `${attempt.studentFirstName} ${attempt.studentName} · ${attempt.matricule} · ${evaluation.title} · Note ${score}/${maxScore}`)

  return NextResponse.json({
    score,
    max: maxScore,
    details,
    student: {
      name: attempt.studentName,
      firstName: attempt.studentFirstName,
      matricule: attempt.matricule,
    },
    evaluationTitle: evaluation.title,
  })
}
