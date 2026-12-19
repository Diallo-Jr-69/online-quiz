import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { createHmac } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ password: z.string().min(1).max(256) });
const cookieName = "onlinequiz_admin_unlock";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }
  const userId = (session.user as any).id as string;
  try {
    const { password } = schema.parse(await req.json());
    const secretHash = process.env.ADMIN_PANEL_PASSWORD_HASH;
    const cookieSecret = process.env.ADMIN_PANEL_COOKIE_SECRET;
    if (!secretHash || !cookieSecret) {
      return NextResponse.json({ error: "Le verrou administrateur n'est pas encore configuré dans Vercel." }, { status: 503 });
    }

    const now = new Date();
    const attempt = await prisma.adminUnlockAttempt.upsert({
      where: { userId },
      create: { userId, failedAttempts: 0 },
      update: {},
    });
    if (attempt.lockedUntil && attempt.lockedUntil > now) {
      return NextResponse.json({ error: "Trop de tentatives. Réessayez plus tard." }, { status: 429 });
    }

    const valid = await bcrypt.compare(password, secretHash);
    if (!valid) {
      const failedAttempts = attempt.failedAttempts + 1;
      await prisma.adminUnlockAttempt.update({
        where: { userId },
        data: {
          failedAttempts: failedAttempts >= 5 ? 0 : failedAttempts,
          lockedUntil: failedAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      return NextResponse.json({ error: failedAttempts >= 5 ? "Console verrouillée pendant 15 minutes après plusieurs tentatives." : "Mot de passe administrateur incorrect." }, { status: 401 });
    }

    await prisma.adminUnlockAttempt.update({ where: { userId }, data: { failedAttempts: 0, lockedUntil: null } });
    const expiryText = String(Date.now() + 15 * 60 * 1000);
    const signature = createHmac("sha256", cookieSecret).update(expiryText).digest("hex");
    const response = NextResponse.json({ success: true });
    response.cookies.set(cookieName, expiryText + "." + signature, {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "strict", path: "/", maxAge: 15 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}
