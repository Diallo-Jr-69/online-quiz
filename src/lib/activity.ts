import { prisma } from "@/lib/prisma";

export async function logActivity(userId: string | null, type: string, details?: string) {
  try {
    await prisma.activityLog.create({ data: { userId, type, details: details?.slice(0, 500) } });
  } catch (error) {
    console.error("Activity log failed:", error);
  }
}
