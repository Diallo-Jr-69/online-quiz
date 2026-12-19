import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

const schema = z.object({ token: z.string().length(64), password: z.string().min(10).max(128) });

export async function POST(req: Request) {
  try {
    const { token, password } = schema.parse(await req.json());
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const reset = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!reset || reset.usedAt || reset.expiresAt <= new Date()) {
      return NextResponse.json({ error: "Lien invalide ou expiré. Demandez un nouveau lien." }, { status: 400 });
    }
    const hash = await bcrypt.hash(password, 12);
    await prisma.$transaction([
      prisma.user.update({ where: { id: reset.userId }, data: { password: hash, authVersion: { increment: 1 } } }),
      prisma.passwordResetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
      prisma.passwordResetToken.updateMany({ where: { userId: reset.userId, id: { not: reset.id }, usedAt: null }, data: { usedAt: new Date() } }),
      prisma.session.deleteMany({ where: { userId: reset.userId } })
    ]);
    await logActivity(reset.userId, "PASSWORD_RESET", "Mot de passe réinitialisé par email");
    return NextResponse.json({ success: true });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: "Le mot de passe doit contenir entre 10 et 128 caractères." }, { status: 400 });
    console.error("Password reset failed:", e);
    return NextResponse.json({ error: "Réinitialisation impossible." }, { status: 400 });
  }
}
