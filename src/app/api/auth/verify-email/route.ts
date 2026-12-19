import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

export async function POST(req: Request) {
  try {
    const { email: rawEmail, code } = await req.json();
    if (typeof rawEmail !== "string" || typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Saisissez l'adresse email et le code à 6 chiffres." }, { status: 400 });
    }
    const email = rawEmail.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerified || !user.emailVerificationTokenHash || !user.emailVerificationExpires || user.emailVerificationExpires <= new Date()) {
      return NextResponse.json({ error: "Code invalide ou expiré. Recommencez l'inscription." }, { status: 400 });
    }
    if (user.emailVerificationAttempts >= 5) {
      return NextResponse.json({ error: "Trop de tentatives. Recommencez l'inscription." }, { status: 429 });
    }
    const hash = createHash("sha256").update(code).digest("hex");
    if (hash !== user.emailVerificationTokenHash) {
      await prisma.user.update({ where: { id: user.id }, data: { emailVerificationAttempts: { increment: 1 } } });
      return NextResponse.json({ error: "Le code saisi est incorrect." }, { status: 400 });
    }
    const setupToken = randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        emailVerificationTokenHash: null,
        emailVerificationExpires: null,
        emailVerificationAttempts: 0,
        passwordSetupTokenHash: createHash("sha256").update(setupToken).digest("hex"),
        passwordSetupExpires: new Date(Date.now() + 15 * 60 * 1000),
      },
    });
    await logActivity(user.id, "EMAIL_VERIFIED", "Adresse email confirmée par code à 6 chiffres");
    return NextResponse.json({ success: true, setupToken });
  } catch {
    return NextResponse.json({ error: "Vérification impossible." }, { status: 400 });
  }
}
