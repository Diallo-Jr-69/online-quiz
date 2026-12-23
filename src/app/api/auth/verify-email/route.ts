import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email: rawEmail, code } = await req.json();
    if (typeof rawEmail !== "string" || typeof code !== "string" || !/^\\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Saisissez l'adresse email et le code à 6 chiffres." }, { status: 400 });
    }
    const email = rawEmail.trim().toLowerCase();
    const pending = await prisma.pendingTeacherRegistration.findUnique({ where: { email } });
    if (!pending || pending.emailVerifiedAt || !pending.emailVerificationTokenHash || pending.emailVerificationExpires <= new Date()) {
      return NextResponse.json({ error: "Code invalide ou expiré. Recommencez l'inscription." }, { status: 400 });
    }
    if (pending.emailVerificationAttempts >= 5) {
      return NextResponse.json({ error: "Trop de tentatives. Recommencez l'inscription." }, { status: 429 });
    }
    const hash = createHash("sha256").update(code).digest("hex");
    if (hash !== pending.emailVerificationTokenHash) {
      await prisma.pendingTeacherRegistration.update({ where: { id: pending.id }, data: { emailVerificationAttempts: { increment: 1 } } });
      return NextResponse.json({ error: "Le code saisi est incorrect." }, { status: 400 });
    }
    const setupToken = randomBytes(32).toString("hex");
    await prisma.pendingTeacherRegistration.update({
      where: { id: pending.id },
      data: {
        emailVerifiedAt: new Date(),
        emailVerificationTokenHash: "",
        passwordSetupTokenHash: createHash("sha256").update(setupToken).digest("hex"),
        passwordSetupExpires: new Date(Date.now() + 15 * 60 * 1000),
      },
    });
    return NextResponse.json({ success: true, setupToken });
  } catch {
    return NextResponse.json({ error: "Vérification impossible." }, { status: 400 });
  }
}
