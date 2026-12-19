import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authOptions } from "@/lib/auth";

const COOKIE_NAME = "onlinequiz_admin_unlock";

function fromHex(value: string) {
  if (!/^[a-f0-9]+$/i.test(value) || value.length % 2) return new Uint8Array();
  return new Uint8Array(value.match(/.{2}/g)!.map(x => parseInt(x, 16)));
}

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: NextResponse.json({ error: "Authentification requise." }, { status: 401 }) };
  if ((session.user as any).role !== "ADMIN") return { error: NextResponse.json({ error: "Accès interdit." }, { status: 403 }) };

  const raw = (await cookies()).get(COOKIE_NAME)?.value || "";
  const [expiryText, signature] = raw.split(".");
  const expiry = Number(expiryText);
  const secret = process.env.ADMIN_PANEL_COOKIE_SECRET;
  if (!secret || !expiry || expiry <= Date.now() || !signature) {
    return { error: NextResponse.json({ error: "Console verrouillée. Saisissez le mot de passe administrateur." }, { status: 423 }) };
  }
  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("HMAC", key, fromHex(signature), new TextEncoder().encode(expiryText));
    if (!valid) throw new Error("Invalid signature");
  } catch {
    return { error: NextResponse.json({ error: "Console verrouillée." }, { status: 423 }) };
  }
  return { session };
}
