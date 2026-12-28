import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "TEACHER") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let body: { answerId?: string; attemptId?: string; pointsAwarded?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  const { answerId, attemptId, pointsAwarded } = body;
  if (!answerId || !attemptId || pointsAwarded === undefined || pointsAwarded === null || !Number.isFinite(Number(pointsAwarded))) {
    return NextResponse.json({ error: "Données de correction incomplètes ou invalides" }, { status: 400 });
  }

  const answer = await prisma.answer.findUnique({
    where: { id: answerId },
    include: { question: true, attempt: true },
  });
  if (!answer) return NextResponse.json({ error: "Réponse introuvable" }, { status: 404 });
  if (answer.attemptId !== attemptId) return NextResponse.json({ error: "Cette réponse ne correspond pas à cette copie." }, { status: 400 });
  if (answer.question.type !== "OPEN") return NextResponse.json({ error: "Seules les questions ouvertes peuvent être corrigées manuellement." }, { status: 400 });

  const evaluation = await prisma.evaluation.findFirst({
    where: { id: answer.attempt.evaluationId, teacherId: (session.user as any).id },
    select: { id: true },
  });
  if (!evaluation) return NextResponse.json({ error: "Non autorisé" }, { status: 403 });

  const points = Number(pointsAwarded);
  if (points < 0 || points > answer.question.points) {
    return NextResponse.json({ error: `La note doit être comprise entre 0 et ${answer.question.points}.` }, { status: 400 });
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.answer.update({
      where: { id: answerId },
      data: { pointsAwarded: points, isCorrect: points >= answer.question.points && points > 0, gradedByTeacher: true },
    });

    const allAnswers = await tx.answer.findMany({
      where: { attemptId: answer.attemptId },
      include: { question: { select: { type: true } } },
    });
    const totalScore = allAnswers.reduce((sum, item) => sum + (item.pointsAwarded ?? 0), 0);
    const pendingOpenAnswers = allAnswers.some((item) => item.question.type === "OPEN" && !item.gradedByTeacher);
    const updatedAttempt = await tx.attempt.update({
      where: { id: answer.attemptId },
      data: {
        score: totalScore,
        status: pendingOpenAnswers ? (answer.attempt.status === "IN_PROGRESS" ? "COMPLETED" : answer.attempt.status) : "GRADED",
      },
      select: { score: true, maxScore: true, status: true },
    });
    return { totalScore, attempt: updatedAttempt, pendingOpenAnswers };
  });

  await logActivity((session.user as any).id, "STUDENT_ANSWER_GRADED", `Tentative ${attemptId} · note ${result.totalScore}`);
  return NextResponse.json({ success: true, newScore: result.totalScore, status: result.attempt.status, pendingOpenAnswers: result.pendingOpenAnswers });
}
