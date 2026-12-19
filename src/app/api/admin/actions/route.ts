import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  action: z.enum(["suspend_teacher", "restore_teacher", "ban_teacher", "pause_evaluation", "resume_evaluation", "delete_evaluation", "delete_history"]),
  id: z.string().min(1).max(100),
});

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { action, id } = schema.parse(await req.json());
    if (["suspend_teacher", "restore_teacher", "ban_teacher"].includes(action)) {
      const teacher = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true, status: true } });
      if (!teacher || teacher.role !== "TEACHER") return NextResponse.json({ error: "Enseignant introuvable." }, { status: 404 });
      if (action === "restore_teacher" && teacher.status === "BANNED") return NextResponse.json({ error: "Un blocage définitif ne peut pas être levé depuis cette action." }, { status: 409 });
      const status = action === "suspend_teacher" ? "SUSPENDED" : action === "ban_teacher" ? "BANNED" : "ACTIVE";
      await prisma.user.update({ where: { id }, data: { status, authVersion: { increment: 1 } } });
      if (status !== "ACTIVE") await prisma.session.deleteMany({ where: { userId: id } });
      await logActivity((auth.session!.user as any).id, "ADMIN_" + action.toUpperCase(), id);
      return NextResponse.json({ success: true });
    }
    const evaluation = await prisma.evaluation.findUnique({ where: { id }, select: { id: true, title: true } });
    if (!evaluation) return NextResponse.json({ error: "Évaluation introuvable." }, { status: 404 });
    if (action === "delete_history") {\n      await logActivity((auth.session!.user as any).id, "ADMIN_DELETE_STUDENT_HISTORY", evaluation.title + " · suppression définitive des tentatives");\n      await prisma.$transaction([prisma.attempt.deleteMany({ where: { evaluationId: id } }), prisma.evaluation.update({ where: { id }, data: { isActive: false, isDeleted: true } })]);\n      return NextResponse.json({ success: true });\n    }\n    const data = action === "pause_evaluation" ? { isActive: false } :
      action === "resume_evaluation" ? { isActive: true, isDeleted: false } : { isActive: false, isDeleted: true };
    await prisma.evaluation.update({ where: { id }, data });
    await logActivity((auth.session!.user as any).id, "ADMIN_" + action.toUpperCase(), id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Action impossible." }, { status: 400 });
  }
}
