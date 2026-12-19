import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  setupToken: z.string().length(64),
  password: z.string().min(10).max(128),
});

export async function POST(req: Request) {
  try {
    const { setupToken, password } = schema.parse(await req.json());
    const tokenHash = createHash("sha256").update(setupToken).digest("hex");
    const user = await prisma.user.findFirst({
      where: {
        passwordSetupTokenHash: tokenHash,
        passwordSetupExpires: { gt: new Date() },
        emailVerified: { not: null },
        password: null,
      },
      select: { id: true },
    });
    if (!user) return NextResponse.json({ error: "Session de création expirée. Recommencez l'inscription." }, { status: 400 });
    const passwordHash = await bcrypt.hash(password, 12);
    const updated = await prisma.user.updateMany({
      where: { id: user.id, password: null, passwordSetupTokenHash: tokenHash, passwordSetupExpires: { gt: new Date() } },
      data: { password: passwordHash, passwordSetupTokenHash: null, passwordSetupExpires: null },
    });
    if (!updated.count) return NextResponse.json({ error: "Cette session a déjà été utilisée." }, { status: 409 });
    await logActivity(user.id, "PASSWORD_CREATED", "Mot de passe créé après confirmation email");
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Le mot de passe doit contenir entre 10 et 128 caractères." }, { status: 400 });
    return NextResponse.json({ error: "Création du mot de passe impossible." }, { status: 400 });
  }
}
