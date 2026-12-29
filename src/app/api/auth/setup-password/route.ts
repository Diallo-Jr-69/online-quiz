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
    const pending = await prisma.pendingTeacherRegistration.findFirst({
      where: {
        passwordSetupTokenHash: tokenHash,
        passwordSetupExpires: { gt: new Date() },
        emailVerifiedAt: { not: null },
      },
    });
    if (!pending) return NextResponse.json({ error: "Session de création expirée. Recommencez l'inscription." }, { status: 400 });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.$transaction(async (tx) => {
      const stillPending = await tx.pendingTeacherRegistration.findFirst({
        where: { id: pending.id, passwordSetupTokenHash: tokenHash, passwordSetupExpires: { gt: new Date() }, emailVerifiedAt: { not: null } },
      });
      if (!stillPending) throw new Error("SETUP_SESSION_USED");
      const created = await tx.user.create({
        data: {
          name: stillPending.name,
          firstName: stillPending.firstName,
          subject: stillPending.subject,
          email: stillPending.email,
          phone: stillPending.phone,
          phoneCountry: stillPending.phoneCountry,
          password: passwordHash,
          role: "TEACHER",
          status: "ACTIVE",
          emailVerified: stillPending.emailVerifiedAt,
        },
        select: { id: true },
      });
      await tx.pendingTeacherRegistration.delete({ where: { id: stillPending.id } });
      return created;
    });
    await logActivity(user.id, "ACCOUNT_REGISTERED", "Compte enseignant créé après confirmation email et création du mot de passe");
    await logActivity(user.id, "PASSWORD_CREATED", "Mot de passe créé après confirmation email");
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Le mot de passe doit contenir entre 10 et 128 caractères." }, { status: 400 });
    if (error instanceof Error && error.message === "SETUP_SESSION_USED") return NextResponse.json({ error: "Cette session a déjà été utilisée." }, { status: 409 });
    if (error && typeof error === "object" && "code" in error && (error as any).code === "P2002") return NextResponse.json({ error: "Cet email est déjà utilisé." }, { status: 409 });
    console.error("Password setup failed:", error);
    return NextResponse.json({ error: "Création du compte impossible." }, { status: 400 });
  }
}
