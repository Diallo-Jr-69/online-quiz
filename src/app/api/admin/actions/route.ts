import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  action: z.enum(["suspend_teacher", "restore_teacher", "pause_evaluation", "resume_evaluation", "delete_evaluation"]),
  id: z.string().min(1).max(100),
});

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { action, id } = schema.parse(await req.json());
    if (action.endsWith("_teacher")) {
      const teacher = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
      if (!teacher || teacher.role !== "TEACHER") return NextResponse.json({ error: "Enseignant introuvable." }, { status: 404 });
      const suspended = action === "suspend_teacher";
      await prisma.user.update({ where: { id }, data: { status: suspended ? "SUSPENDED" : "ACTIVE", authVersion: { increment: 1 } } });
      if (suspended) await prisma.session.deleteMany({ where: { userId: id } });
      await logActivity((auth.session!.user as any).id, suspended ? "ADMIN_SUSPEND_TEACHER" : "ADMIN_RESTORE_TEACHER", id);
      return NextResponse.json({ success: true });
    }
    const evaluation = await prisma.evaluation.findUnique({ where: { id }, select: { id: true } });
    if (!evaluation) return NextResponse.json({ error: "Évaluation introuvable." }, { status: 404 });
    const data = action === "pause_evaluation" ? { isActive: false } :
      action === "resume_evaluation" ? { isActive: true } : { isActive: false, isDeleted: true };
    await prisma.evaluation.update({ where: { id }, data });
    await logActivity((auth.session!.user as any).id, "ADMIN_" + action.toUpperCase(), id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Action impossible." }, { status: 400 });
  }
}
