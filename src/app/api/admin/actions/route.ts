import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  action: z.enum(["suspend_teacher", "restore_teacher", "ban_teacher", "pause_evaluation", "resume_evaluation", "delete_evaluation", "delete_history", "delete_teacher"]),
  id: z.string().min(1).max(100),
});

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { action, id } = schema.parse(await req.json());
    if (action === "delete_teacher") {
      const teacher = await prisma.user.findUnique({
        where: { id },
        select: { id: true, role: true, firstName: true, name: true, email: true, evaluations: { select: { id: true } } },
      });
      if (!teacher || teacher.role !== "TEACHER") return NextResponse.json({ error: "Compte enseignant introuvable." }, { status: 404 });
      await prisma.$transaction(async (tx) => {
        await tx.activityLog.create({ data: { type: "ADMIN_DELETE_TEACHER_ACCOUNT", details: JSON.stringify({
          userId: teacher.id, name: teacher.firstName + " " + teacher.name, email: teacher.email,
          evaluationCount: teacher.evaluations.length, deletedAt: new Date().toISOString(),
        }) } });
        if (teacher.evaluations.length) {
          await tx.evaluation.deleteMany({ where: { teacherId: teacher.id } });
        }
        await tx.user.delete({ where: { id: teacher.id } });
      });
      return NextResponse.json({ success: true });
    }
    if (["suspend_teacher", "restore_teacher", "ban_teacher"].includes(action)) {
      const teacher = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true, status: true } });
      if (!teacher || teacher.role !== "TEACHER") return NextResponse.json({ error: "Enseignant introuvable." }, { status: 404 });
      if (action === "restore_teacher" && teacher.status === "BANNED") return NextResponse.json({ error: "Un blocage définitif ne peut pas être levé depuis cette action." }, { status: 409 });
      const status = action === "suspend_teacher" ? "SUSPENDED" : action === "ban_teacher" ? "BANNED" : "ACTIVE";
      await prisma.user.update({ where: { id }, data: { status, authVersion: { increment: 1 } } });
      if (status !== "ACTIVE") await prisma.session.deleteMany({ where: { userId: id } });
      await logActivity(null, "ADMIN_" + action.toUpperCase(), id);
      return NextResponse.json({ success: true });
    }
    const evaluation = await prisma.evaluation.findUnique({ where: { id }, select: { id: true, title: true } });
    if (!evaluation) return NextResponse.json({ error: "Évaluation introuvable." }, { status: 404 });
    if (action === "delete_history") {
      await logActivity(null, "ADMIN_DELETE_STUDENT_HISTORY", evaluation.title + " · suppression définitive des tentatives");
      await prisma.$transaction([prisma.attempt.deleteMany({ where: { evaluationId: id } }), prisma.evaluation.update({ where: { id }, data: { isActive: false, isDeleted: true } })]);
      return NextResponse.json({ success: true });
    }
    const data = action === "pause_evaluation" ? { isActive: false } :
      action === "resume_evaluation" ? { isActive: true, isDeleted: false } : { isActive: false, isDeleted: true };
    await prisma.evaluation.update({ where: { id }, data });
    await logActivity(null, "ADMIN_" + action.toUpperCase(), id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Action impossible." }, { status: 400 });
  }
}
