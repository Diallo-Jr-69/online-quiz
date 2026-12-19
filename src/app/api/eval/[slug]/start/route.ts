import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const name = String(body.name || "").trim();
    const firstName = String(body.firstName || "").trim();
    const matricule = String(body.matricule || "").trim().toUpperCase();
    const deviceId = String(body.deviceId || "").trim();
    if (!name || !firstName || !matricule || !deviceId) return NextResponse.json({ error: "Informations manquantes" }, { status: 400 });

    const evaluation = await prisma.evaluation.findUnique({ where: { slug }, include: { questions: true } });
    if (!evaluation || evaluation.isDeleted) return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 });
    if (!evaluation.isActive) return NextResponse.json({ error: "Cette évaluation est suspendue." }, { status: 403 });
    const now = new Date();
    if (now < evaluation.startAt) return NextResponse.json({ error: "L'évaluation n'a pas encore commencé" }, { status: 403 });
    if (now > evaluation.endAt) return NextResponse.json({ error: "L'évaluation est fermée" }, { status: 403 });

    const outcome = await prisma.$transaction(async (tx) => {
      const existing = await tx.attempt.findFirst({
        where: { evaluationId: evaluation.id, matricule: { equals: matricule, mode: "insensitive" } },
        orderBy: { createdAt: "asc" },
      });
      if (existing && (existing.status === "COMPLETED" || existing.status === "GRADED")) {
        const details = await tx.answer.findMany({ where: { attemptId: existing.id }, include: { question: true } });
        return { kind: "result" as const, attempt: existing, details };
      }
      if (existing) {
        // Rebind an unfinished attempt to the current browser so its final submission is accepted.
        const resumed = existing.deviceId === deviceId ? existing : await tx.attempt.update({
          where: { id: existing.id },
          data: { deviceId, studentName: name, studentFirstName: firstName },
        });
        const ids: string[] = JSON.parse(resumed.questionIds);
        return { kind: "resume" as const, attempt: resumed, selected: evaluation.questions.filter(q => ids.includes(q.id)) };
      }
      const count = Math.min(evaluation.questionsPerStudent, evaluation.questions.length);
      const selected = [...evaluation.questions].sort(() => Math.random() - 0.5).slice(0, count);
      const attempt = await tx.attempt.create({
        data: { evaluationId: evaluation.id, studentName: name, studentFirstName: firstName, matricule, deviceId, questionIds: JSON.stringify(selected.map(q => q.id)), status: "IN_PROGRESS" },
      });
      return { kind: "resume" as const, attempt, selected };
    }, { isolationLevel: "Serializable" });

    if (outcome.kind === "result") return NextResponse.json({
      alreadyCompleted: true, score: outcome.attempt.score ?? 0, max: outcome.attempt.maxScore ?? 0,
      details: outcome.details.map(a => ({ questionId: a.questionId, questionText: a.question.text, type: a.question.type, studentAnswer: a.studentAnswer, isCorrect: a.isCorrect, pointsAwarded: a.pointsAwarded, maxPoints: a.question.points, gradedByTeacher: a.gradedByTeacher })),
      student: { name: outcome.attempt.studentName, firstName: outcome.attempt.studentFirstName, matricule: outcome.attempt.matricule }, evaluationTitle: evaluation.title,
    });
    if (!outcome.selected.length) return NextResponse.json({ error: "Aucune question disponible." }, { status: 400 });
    await logActivity(null, "STUDENT_STARTED_EVALUATION", outcome.attempt.studentFirstName + " " + outcome.attempt.studentName + " · " + outcome.attempt.matricule + " · " + evaluation.title);
    return NextResponse.json({
      attemptId: outcome.attempt.id, resumed: true,
      questions: outcome.selected.map(q => ({ id: q.id, type: q.type, text: q.text, options: q.options ? JSON.parse(q.options) : null, points: q.points, timeLimit: q.timeLimit })),
      totalSeconds: evaluation.totalDuration * 60,
    });
  } catch (error: any) {
    console.error("Evaluation start error:", error);
    if (error?.code === "P2034") return NextResponse.json({ error: "Une inscription est en cours. Réessayez dans quelques secondes." }, { status: 409 });
    return NextResponse.json({ error: "Impossible de démarrer l'évaluation." }, { status: 500 });
  }
}