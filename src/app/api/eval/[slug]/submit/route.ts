import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

function displayAnswer(value: string | null, type: string) {
  if (!value) return value;
  if (type !== "QCM") return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.join(" ; ") : String(parsed);
  } catch { return value; }
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const deviceId = String(body.deviceId || "").trim();
    const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
    const autoExit = body.autoExit === true;
    if (!deviceId) return NextResponse.json({ error: "Device ID manquant" }, { status: 400 });

    const evaluation = await prisma.evaluation.findUnique({ where: { slug }, include: { questions: true } });
    if (!evaluation || evaluation.isDeleted) return NextResponse.json({ error: "Évaluation introuvable" }, { status: 404 });
    const attempt = await prisma.attempt.findUnique({ where: { evaluationId_deviceId: { evaluationId: evaluation.id, deviceId } } });
    if (!attempt) return NextResponse.json({ error: "Tentative introuvable" }, { status: 404 });

    const result = await prisma.$transaction(async tx => {
      const current = await tx.attempt.findUnique({ where: { id: attempt.id } });
      if (!current) throw new Error("Tentative introuvable");
      if (current.status === "COMPLETED" || current.status === "GRADED") {
        const saved = await tx.answer.findMany({ where: { attemptId: current.id }, include: { question: true } });
        return { attempt: current, saved };
      }
      const ids: string[] = JSON.parse(current.questionIds);
      const questions = evaluation.questions.filter(q => ids.includes(q.id));
      for (const q of questions) {
        const raw = answers[q.id];
        const isChoice = q.type === "QCM" || q.type === "SELECT";
        const studentAnswer = q.type === "QCM" && Array.isArray(raw)
          ? JSON.stringify(raw.map((v: unknown) => String(v)))
          : typeof raw === "string" ? raw : "";
        let isCorrect: boolean | null = null;
        let pointsAwarded = 0;
        if (q.type === "QCM") {
          let expected: string[] = [];
          try {
            const parsed = JSON.parse(q.correctAnswer || "[]");
            expected = Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
          } catch { expected = q.correctAnswer ? [q.correctAnswer] : []; }
          let selected: string[] = [];
          try {
            const parsed = JSON.parse(studentAnswer || "[]");
            selected = Array.isArray(parsed) ? parsed.map(String) : [];
          } catch { selected = []; }
          const correctFound = selected.filter((value) => expected.includes(value)).length;
          pointsAwarded = expected.length ? q.points * (correctFound / expected.length) : 0;
          isCorrect = expected.length > 0 && correctFound === expected.length && selected.length === expected.length;
        } else if (q.type === "SELECT") {
          isCorrect = typeof raw === "string" && raw.trim() === (q.correctAnswer || "").trim();
          pointsAwarded = isCorrect ? q.points : 0;
        }
        const old = await tx.answer.findFirst({ where: { attemptId: current.id, questionId: q.id }, select: { id: true } });
        if (old) {
          await tx.answer.update({ where: { id: old.id }, data: { studentAnswer, isCorrect, pointsAwarded, gradedByTeacher: isChoice } });
        } else {
          await tx.answer.create({ data: { attemptId: current.id, questionId: q.id, studentAnswer, isCorrect, pointsAwarded, gradedByTeacher: isChoice } });
        }
      }
      const saved = await tx.answer.findMany({ where: { attemptId: current.id }, include: { question: true } });
      const score = saved.reduce((sum, a) => sum + (a.pointsAwarded || 0), 0);
      const maxScore = questions.reduce((sum, q) => sum + q.points, 0);
      const finishedAt = new Date();
      const updated = await tx.attempt.update({
        where: { id: current.id },
        data: { finishedAt, timeSpent: Math.max(0, Math.floor((finishedAt.getTime() - current.startedAt.getTime()) / 1000)), score, maxScore, status: "COMPLETED", leftEarly: autoExit },
      });
      return { attempt: updated, saved };
    });

    const details = result.saved.map(a => ({
      questionId: a.questionId, questionText: a.question.text, type: a.question.type,
      expectedAnswer: displayAnswer(a.question.correctAnswer, a.question.type), studentAnswer: displayAnswer(a.studentAnswer, a.question.type), isCorrect: a.isCorrect, pointsAwarded: a.pointsAwarded,
      maxPoints: a.question.points, gradedByTeacher: a.gradedByTeacher,
    }));
    await logActivity(null, "STUDENT_SUBMITTED_EVALUATION", result.attempt.studentFirstName + " " + result.attempt.studentName + " · " + result.attempt.matricule + " · " + evaluation.title + " · Note " + (result.attempt.score ?? 0) + "/" + (result.attempt.maxScore ?? 0));
    return NextResponse.json({
      score: result.attempt.score ?? 0, max: result.attempt.maxScore ?? 0, details,
      student: { name: result.attempt.studentName, firstName: result.attempt.studentFirstName, matricule: result.attempt.matricule },
      evaluationTitle: evaluation.title,
    });
  } catch (error) {
    console.error("Evaluation submission error:", error);
    return NextResponse.json({ error: "Impossible d'enregistrer la fiche d'évaluation." }, { status: 500 });
  }
}