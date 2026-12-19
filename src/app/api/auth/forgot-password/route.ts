import { NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendGmail } from "@/lib/gmail";
import { logActivity } from "@/lib/activity";

const schema = z.object({ email: z.string().trim().email().max(254) });

export async function POST(req: Request) {
  try {
    const { email: rawEmail } = schema.parse(await req.json());
    const email = rawEmail.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, emailVerified: true } });
    // Same response for existing and unknown addresses to prevent account discovery.
    if (user?.emailVerified) {
      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
      });
      const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
      if (baseUrl) {
        const link = baseUrl.replace(/\/$/, "") + "/auth/reset-password?token=" + token;
        try {
          await sendGmail(user.email, "Réinitialisation du mot de passe - Online Quiz",
            `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111"><h2>Réinitialiser votre mot de passe</h2><p>Une demande de réinitialisation a été faite pour votre compte. Le lien expire dans 30 minutes et ne peut être utilisé qu'une seule fois.</p><p><a href="${link}" style="display:inline-block;padding:13px 20px;background:#06b6d4;color:#001018;text-decoration:none;border-radius:8px">Choisir un nouveau mot de passe</a></p><p>Si vous n'avez pas demandé cette opération, ignorez cet email.</p></div>`);
        } catch (e) {
          console.error("Password reset email failed:", e);
          await prisma.passwordResetToken.updateMany({ where: { tokenHash }, data: { usedAt: new Date() } });
        }
      }
      await logActivity(user.id, "PASSWORD_RESET_REQUESTED", "Demande de réinitialisation par email");
    }
    return NextResponse.json({ success: true, message: "Si cette adresse correspond à un compte vérifié, un email de réinitialisation vient d'être envoyé." });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
    console.error("Forgot password error:", e);
    return NextResponse.json({ error: "Demande impossible pour le moment." }, { status: 500 });
  }
}
