import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const attemptId = String(body.attemptId || "");
    const deviceId = String(body.deviceId || "");
    const event = body.event === "TAB_HIDDEN" ? "TAB_HIDDEN" : "WINDOW_BLUR";

    if (!attemptId || !deviceId) {
      return NextResponse.json({ error: "Données manquantes" }, { status: 400 });
    }

    const attempt = await prisma.attempt.findFirst({
      where: {
        id: attemptId,
        deviceId,
        status: "IN_PROGRESS",
        evaluation: { slug, isDeleted: false },
      },
      select: { id: true, studentFirstName: true, studentName: true, matricule: true },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Tentative introuvable ou terminée" }, { status: 404 });
    }

    await prisma.activityLog.create({
      data: {
        type: "EXAM_FOCUS_LOSS",
        details: JSON.stringify({
          attemptId: attempt.id,
          student: `${attempt.studentFirstName} ${attempt.studentName}`,
          matricule: attempt.matricule,
          event,
          occurredAt: new Date().toISOString(),
        }),
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Impossible d'enregistrer le signalement" }, { status: 500 });
  }
}
