import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ password: z.string().min(1).max(256) });
const hex = (bytes: Uint8Array) => [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
  }
  const userId = (session.user as any).id as string;
  try {
    const { password } = schema.parse(await req.json());
    const attempt = await prisma.adminUnlockAttempt.findUnique({ where: { userId } });
    if (attempt?.lockedUntil && attempt.lockedUntil > new Date()) {
      return NextResponse.json({ error: "Trop de tentatives. Réessayez plus tard." }, { status: 429 });
    }

    const stored = process.env.ADMIN_PANEL_PASSWORD_HASH || "";
    const [saltHex, expectedHex] = stored.split(":");
    if (!saltHex || !expectedHex) throw new Error("Admin panel password is not configured.");
    const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map(x => parseInt(x, 16)));
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" }, key, 256);
    const actual = hex(new Uint8Array(bits));
    if (actual !== expectedHex) {
      const failures = (attempt?.failedAttempts || 0) + 1;
      await prisma.adminUnlockAttempt.upsert({
        where: { userId },
        create: { userId, failedAttempts: 1 },
        update: { failedAttempts: failures, lockedUntil: failures >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null }
      });
      return NextResponse.json({ error: failures >= 5 ? "Trop de tentatives. Console verrouillée 15 minutes." : "Mot de passe administrateur incorrect." }, { status: 401 });
    }

    await prisma.adminUnlockAttempt.upsert({
      where: { userId },
      create: { userId, failedAttempts: 0 },
      update: { failedAttempts: 0, lockedUntil: null }
    });
    const expiry = String(Date.now() + 15 * 60 * 1000);
    const secret = process.env.ADMIN_PANEL_COOKIE_SECRET;
    if (!secret) throw new Error("Admin cookie secret is not configured.");
    const hmacKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signature = await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(expiry));
    const response = NextResponse.json({ success: true });
    response.cookies.set("onlinequiz_admin_unlock", expiry + "." + hex(new Uint8Array(signature)), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 900
    });
    return response;
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: "Mot de passe invalide." }, { status: 400 });
    console.error("Admin unlock error:", e);
    return NextResponse.json({ error: "Impossible de déverrouiller la console." }, { status: 500 });
  }
}
