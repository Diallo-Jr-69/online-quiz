import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({ email: z.string().email().max(254) });

export async function POST(req: Request) {
  try {
    const { email } = schema.parse(await req.json());
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: { role: true, status: true }
    });
    if (user?.role === "TEACHER" && (user.status === "SUSPENDED" || user.status === "BANNED")) {
      return NextResponse.json({ status: user.status });
    }
    return NextResponse.json({ status: "ACTIVE" });
  } catch {
    return NextResponse.json({ status: "UNKNOWN" }, { status: 400 });
  }
}
