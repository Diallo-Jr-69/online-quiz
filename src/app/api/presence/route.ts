import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return NextResponse.json({ ok: false }, { status: 401 });
  const userId = (session.user as any).id as string;
  await prisma.presence.upsert({
    where: { userId },
    create: { userId, lastSeenAt: new Date() },
    update: { lastSeenAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
