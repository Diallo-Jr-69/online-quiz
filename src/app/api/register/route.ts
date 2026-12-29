import { NextResponse } from "next/server";
import { randomInt, createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { sendGmail } from "@/lib/gmail";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  firstName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  phoneCountry: z.string().trim().regex(/^\\+[1-9]\\d{0,3}$/, "Indicatif international invalide"),
});

export async function POST(req: Request) {
  try {
    const data = schema.parse(await req.json());
    const email = data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) return NextResponse.json({ error: "Cet email est déjà utilisé." }, { status: 409 });

    const code = randomInt(100000, 1000000).toString();
    const codeHash = createHash("sha256").update(code).digest("hex");
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    // Les inscriptions non terminées restent dans une table temporaire :
    // aucun compte User n'est créé avant validation de l'email ET du mot de passe.
    await prisma.pendingTeacherRegistration.upsert({
      where: { email },
      create: {
        name: data.name, firstName: data.firstName, email, subject: data.subject,
        phone: data.phone, phoneCountry: data.phoneCountry,
        emailVerificationTokenHash: codeHash,
        emailVerificationExpires: expires,
        emailVerificationAttempts: 0,
      },
      update: {
        name: data.name, firstName: data.firstName, subject: data.subject,
        phone: data.phone, phoneCountry: data.phoneCountry,
        emailVerificationTokenHash: codeHash,
        emailVerificationExpires: expires,
        emailVerificationAttempts: 0,
        emailVerifiedAt: null,
        passwordSetupTokenHash: null,
        passwordSetupExpires: null,
      },
    });

    try {
      await sendGmail(
        email,
        "Votre code de confirmation Online Quiz",
        `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033;padding:24px"><div style="background:#07111f;padding:28px;border-radius:18px;color:white"><p style="color:#67e8f9;letter-spacing:3px;font-size:12px">ONLINE QUIZ</p><h2>Confirmez votre adresse email</h2><p>Entrez ce code à 6 chiffres pour continuer votre inscription.</p><div style="font-size:36px;font-weight:800;letter-spacing:10px;background:#12243a;padding:18px;text-align:center;border-radius:12px;color:#67e8f9">${code}</div><p style="color:#cbd5e1">Ce code expire dans 10 minutes. Ne le partagez avec personne.</p></div><p style="font-size:12px;color:#64748b">Si vous n'avez pas demandé cette inscription, ignorez ce message.</p></div>`
      );
    } catch (error) {
      await prisma.pendingTeacherRegistration.deleteMany({ where: { email, emailVerificationTokenHash: codeHash } });
      throw error;
    }

    return NextResponse.json({ success: true, verificationRequired: true });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: "Veuillez vérifier les informations saisies." }, { status: 400 });
    console.error("Registration/email error:", err);
    return NextResponse.json({ error: "Envoi du code impossible. Vérifiez la configuration Gmail puis réessayez." }, { status: 500 });
  }
}
