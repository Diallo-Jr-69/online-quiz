import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomBytes, createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { sendGmail } from "@/lib/gmail";
import { logActivity } from "@/lib/activity";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  firstName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(6).max(30),
  phoneCountry: z.string().trim().max(8),
  password: z.string().min(10).max(128),
});

export async function POST(req: Request) {
  try {
    const data = schema.parse(await req.json());
    const email = data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Cet email est déjà utilisé." }, { status: 409 });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expires = new Date(Date.now() + 30 * 60 * 1000);
    const password = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        firstName: data.firstName,
        email,
        phone: data.phone,
        phoneCountry: data.phoneCountry,
        password,
        role: "TEACHER",
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpires: expires,
      },
    });

    const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
    if (!baseUrl) {
      await prisma.user.delete({ where: { id: user.id } });
      throw new Error("NEXTAUTH_URL is not configured.");
    }
    const link = `${baseUrl.replace(/\/$/, "")}/auth/verify-email?token=${token}`;
    try {
      await sendGmail(
        email,
        "Confirmez votre adresse email - Online Quiz",
        `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111"><h2>Bienvenue sur Online Quiz</h2><p>Pour confirmer votre adresse email, cliquez sur le bouton ci-dessous. Ce lien expire dans 30 minutes.</p><p><a href="${link}" style="display:inline-block;padding:13px 20px;background:#7c3aed;color:#fff;text-decoration:none;border-radius:8px">Confirmer mon adresse</a></p><p>Si vous n'êtes pas à l'origine de cette inscription, ignorez ce message.</p></div>`
      );
    } catch (error) {
      await prisma.user.delete({ where: { id: user.id } });
      throw error;
    }

    await logActivity(user.id, "ACCOUNT_REGISTERED", "Inscription enseignant, vérification email en attente");
    return NextResponse.json({ success: true, verificationRequired: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Données invalides. Le mot de passe doit contenir au moins 10 caractères." }, { status: 400 });
    }
    console.error("Registration/email error:", err);
    return NextResponse.json({ error: "Inscription impossible. Vérifiez la configuration Gmail puis réessayez." }, { status: 500 });
  }
}
