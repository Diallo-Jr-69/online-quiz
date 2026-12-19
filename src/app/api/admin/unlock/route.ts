import { NextResponse } from "next/server";
import { createHmac, createHash, pbkdf2Sync, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({ password: z.string().min(1).max(256) });
const cookieName = "onlinequiz_admin_unlock";

function verifyPassword(password: string, encoded: string) {
  const [scheme, iterationsText, saltHex, expectedHex] = encoded.split("$");
  const iterations = Number(iterationsText);
  if (scheme !== "pbkdf2" || !Number.isInteger(iterations) || iterations < 200000 || iterations > 1000000 ||
      !/^[a-f0-9]{32,128}$/i.test(saltHex || "") || !/^[a-f0-9]{64}$/i.test(expectedHex || "")) return false;
  const actual = pbkdf2Sync(password, Buffer.from(saltHex, "hex"), iterations, 32, "sha256");
  return timingSafeEqual(actual, Buffer.from(expectedHex, "hex"));
}

export async function POST(req: Request) {
  try {
    const { password } = schema.parse(await req.json());
    const secretHash = process.env.ADMIN_PANEL_PASSWORD_HASH;
    const cookieSecret = process.env.ADMIN_PANEL_COOKIE_SECRET;
    if (!secretHash || !cookieSecret) {
      return NextResponse.json({ error: "Le verrou administrateur n'est pas configuré dans Vercel." }, { status: 503 });
    }
    const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const userId = "admin-ip-" + createHash("sha256").update(forwarded).digest("hex").slice(0, 40);
    const now = new Date();
    const attempt = await prisma.adminUnlockAttempt.upsert({ where: { userId }, create: { userId }, update: {} });
    if (attempt.lockedUntil && attempt.lockedUntil > now) {
      return NextResponse.json({ error: "Trop de tentatives. Réessayez dans 15 minutes." }, { status: 429 });
    }
    if (!verifyPassword(password, secretHash)) {
      const failedAttempts = attempt.failedAttempts + 1;
      await prisma.adminUnlockAttempt.update({ where: { userId }, data: {
        failedAttempts: failedAttempts >= 5 ? 0 : failedAttempts,
        lockedUntil: failedAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null
      }});
      return NextResponse.json({ error: failedAttempts >= 5 ? "Accès bloqué pendant 15 minutes après cinq tentatives." : "Mot de passe administrateur incorrect." }, { status: 401 });
    }
    await prisma.adminUnlockAttempt.update({ where: { userId }, data: { failedAttempts: 0, lockedUntil: null } });
    const expiryText = String(Date.now() + 30 * 60 * 1000);
    const signature = createHmac("sha256", cookieSecret).update(expiryText).digest("hex");
    const response = NextResponse.json({ success: true });
    response.cookies.set(cookieName, expiryText + "." + signature, {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "strict", path: "/", maxAge: 30 * 60
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}
