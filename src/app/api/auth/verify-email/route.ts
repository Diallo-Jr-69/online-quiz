import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

export async function POST(req: Request) {
  try {
    const { token } = await req.json();
    if (typeof token !== "string" || token.length !== 64) {
      return NextResponse.json({ error: "Lien de vérification invalide." }, { status: 400 });
    }
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await prisma.user.findFirst({
      where: { emailVerificationTokenHash: tokenHash, emailVerificationExpires: { gt: new Date() } },
      select: { id: true },
    });
    if (!user) return NextResponse.json({ error: "Ce lien est invalide ou a expiré." }, { status: 400 });

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date(), emailVerificationTokenHash: null, emailVerificationExpires: null },
    });
    await logActivity(user.id, "EMAIL_VERIFIED", "Adresse email confirmée");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Vérification impossible." }, { status: 400 });
  }
}
