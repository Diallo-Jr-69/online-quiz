import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

function formatSavedAnswer(value: string | null, type: string) {
  if (!value) return value;
  if (type !== "QCM") return value;
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.join(" ; ") : String(parsed); }
  catch { return value; }
}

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
      // Vérifier d'abord l'appareil : il ne peut reprendre la participation
      // qu'avec exactement les mêmes nom, prénom et matricule.
      const sameDevice = await tx.attempt.findUnique({
        where: { evaluationId_deviceId: { evaluationId: evaluation.id, deviceId } },
      });
      if (sameDevice) {
        const sameIdentity =
          sameDevice.studentName.trim().toLocaleLowerCase() === name.toLocaleLowerCase() &&
          sameDevice.studentFirstName.trim().toLocaleLowerCase() === firstName.toLocaleLowerCase() &&
          sameDevice.matricule.trim().toLocaleUpperCase() === matricule;
        if (!sameIdentity) return { kind: "blocked" as const, reason: "PHONE_IDENTITY" };
        if (sameDevice.status === "COMPLETED" || sameDevice.status === "GRADED") {
          const details = await tx.answer.findMany({ where: { attemptId: sameDevice.id }, include: { question: true } });
          return { kind: "result" as const, attempt: sameDevice, details };
        }
        const ids: string[] = JSON.parse(sameDevice.questionIds);
        return { kind: "resume" as const, attempt: sameDevice, selected: evaluation.questions.filter(q => ids.includes(q.id)) };
      }

      // Un matricule déjà utilisé sur un autre appareil ne peut pas être repris.
      const existing = await tx.attempt.findFirst({
        where: { evaluationId: evaluation.id, matricule: { equals: matricule, mode: "insensitive" } },
        orderBy: { createdAt: "asc" },
      });
      if (existing) return { kind: "blocked" as const, reason: "MATRICULE" };

      const count = Math.min(evaluation.questionsPerStudent, evaluation.questions.length);
      const selected = [...evaluation.questions].sort(() => Math.random() - 0.5).slice(0, count);
      const attempt = await tx.attempt.create({
        data: { evaluationId: evaluation.id, studentName: name, studentFirstName: firstName, matricule, deviceId, questionIds: JSON.stringify(selected.map(q => q.id)), status: "IN_PROGRESS" },
      });
      return { kind: "resume" as const, attempt, selected };
    }, { isolationLevel: "Serializable" });

    if (outcome.kind === "result") return NextResponse.json({
      alreadyCompleted: true, score: outcome.attempt.score ?? 0, max: outcome.attempt.maxScore ?? 0,
      details: outcome.details.map(a => ({
        questionId: a.questionId, questionText: a.question.text, type: a.question.type,
        studentAnswer: formatSavedAnswer(a.studentAnswer, a.question.type),
        expectedAnswer: formatSavedAnswer(a.question.correctAnswer, a.question.type),
        isCorrect: a.isCorrect, pointsAwarded: a.pointsAwarded, maxPoints: a.question.points,
        gradedByTeacher: a.gradedByTeacher,
      })),
      student: { name: outcome.attempt.studentName, firstName: outcome.attempt.studentFirstName, matricule: outcome.attempt.matricule },
      evaluationTitle: evaluation.title,
    });
    if (outcome.kind === "blocked") {
      const message = outcome.reason === "PHONE_IDENTITY"
        ? "Accès refusé : ce téléphone a déjà effectué cette évaluation avec d’autres informations. Pour des raisons de sécurité, vous devez utiliser exactement le même prénom, le même nom et le même matricule que lors de votre première participation. Ce téléphone ne peut pas accéder à nouveau à cette évaluation avec des informations différentes."
        : "Accès refusé : ce matricule a déjà été utilisé pour cette évaluation depuis un autre appareil. Une seule participation est autorisée par matricule.";
      return NextResponse.json({ error: message }, { status: 409 });
    }
    if (!outcome.selected.length) return NextResponse.json({ error: "Aucune question disponible." }, { status: 400 });
    await logActivity(null, "STUDENT_STARTED_EVALUATION", outcome.attempt.studentFirstName + " " + outcome.attempt.studentName + " · " + outcome.attempt.matricule + " · " + evaluation.title);
    return NextResponse.json({
      attemptId: outcome.attempt.id, resumed: true,
      questions: outcome.selected.map(q => ({ id: q.id, type: q.type, text: q.text, options: q.options ? JSON.parse(q.options) : null, points: q.points, timeLimit: q.timeLimit })),
      totalSeconds: evaluation.totalDuration * 60,
    });
  } catch (error: any) {
    console.error("Evaluation start error:", error);
    if (error?.code === "P2002") return NextResponse.json({ error: "Ce matricule ou ce téléphone a déjà été utilisé pour cette évaluation. Une seule participation est autorisée." }, { status: 409 });
    if (error?.code === "P2034") return NextResponse.json({ error: "Une inscription est en cours. Réessayez dans quelques secondes." }, { status: 409 });
    return NextResponse.json({ error: "Impossible de démarrer l'évaluation." }, { status: 500 });
  }
}