import { NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { sendGmail } from "@/lib/gmail";
import { z } from "zod";

const schema = z.object({ email: z.string().trim().email().max(254) });

export async function POST(req: Request) {
  try {
    const { email: rawEmail } = schema.parse(await req.json());
    const email = rawEmail.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (user && user.status === "ACTIVE") {
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentRequests = await prisma.passwordResetToken.count({ where: { userId: user.id, createdAt: { gte: hourAgo } } });
      const lastRequest = await prisma.passwordResetToken.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
      if (recentRequests >= 3 || (lastRequest && Date.now() - lastRequest.createdAt.getTime() < 60_000)) {
        return NextResponse.json({ success: true, message: "Si cette adresse correspond à un compte, un email de réinitialisation vient d'être envoyé." });
      }
      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 30 * 60 * 1000) }
      });
      const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
      if (!baseUrl) throw new Error("NEXTAUTH_URL missing");
      const link = `${baseUrl.replace(/\/$/, "")}/auth/reset-password?token=${token}`;
      try {
        await sendGmail(user.email, "Réinitialisation du mot de passe - Online Quiz",
          `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111"><h2>Réinitialisation du mot de passe</h2><p>Une demande de réinitialisation a été reçue. Ce lien expire dans 30 minutes et ne peut être utilisé qu'une fois.</p><p><a href="${link}" style="display:inline-block;padding:13px 20px;background:#0891b2;color:#fff;text-decoration:none;border-radius:8px">Choisir un nouveau mot de passe</a></p><p>Si vous n'avez pas demandé cette opération, ignorez cet email.</p></div>`);
      } catch (e) {
        await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
        throw e;
      }
    }
    return NextResponse.json({ success: true, message: "Si cette adresse correspond à un compte, un email de réinitialisation vient d'être envoyé." });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
    console.error("Password reset request failed:", e);
    return NextResponse.json({ error: "Impossible d'envoyer le message pour le moment." }, { status: 500 });
  }
}
