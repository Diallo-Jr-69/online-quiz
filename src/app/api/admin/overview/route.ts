import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const since = new Date(Date.now() - 2 * 60 * 1000);
  const [users, onlineTeachers, onlineStudents, evaluations, attempts, completedAttempts, suspendedTeachers, lockedAdminAttempts, loginDevices, teachers, recentActivity, studentRecords] = await Promise.all([
    prisma.user.count(),
    prisma.presence.count({ where: { lastSeenAt: { gte: since }, user: { status: "ACTIVE" } } }),
    prisma.attempt.count({ where: { status: "IN_PROGRESS", lastSeenAt: { gte: since }, evaluation: { isActive: true, isDeleted: false } } }),
    prisma.evaluation.count({ where: { isDeleted: false } }),
    prisma.attempt.count(),
    prisma.attempt.count({ where: { status: { in: ["COMPLETED", "GRADED"] } } }),
    prisma.user.count({ where: { role: "TEACHER", status: { in: ["SUSPENDED", "BANNED"] } } }),
    prisma.adminUnlockAttempt.count({ where: { lockedUntil: { gt: new Date() } } }),
    prisma.loginDevice.findMany({ take: 100, orderBy: { lastSeenAt: "desc" }, select: { id: true, label: true, lastSeenAt: true, createdAt: true, revokedAt: true, user: { select: { firstName: true, name: true, email: true, status: true } } } }),
    prisma.user.findMany({
      where: { role: "TEACHER" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, firstName: true, name: true, email: true, phone: true, status: true, createdAt: true,
        evaluations: {
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, description: true, level: true, questionsPerStudent: true, totalDuration: true, startAt: true, endAt: true, isActive: true, isDeleted: true, createdAt: true,
            questions: { orderBy: { order: "asc" }, select: { id: true, type: true, text: true, options: true, points: true, order: true } },
            _count: { select: { attempts: true } },
            attempts: { orderBy: { createdAt: "desc" }, select: {
              id: true, studentName: true, studentFirstName: true, matricule: true, score: true, maxScore: true, status: true, finishedAt: true
            }}
          }
        }
      }
    }),
    prisma.activityLog.findMany({
      take: 50, orderBy: { createdAt: "desc" },
      include: { user: { select: { firstName: true, name: true, email: true } } }
    }),
    prisma.attempt.findMany({
      take: 300, orderBy: { createdAt: "desc" },
      select: { id: true, studentFirstName: true, studentName: true, matricule: true, score: true, maxScore: true, status: true, startedAt: true, finishedAt: true, evaluation: { select: { title: true, teacher: { select: { firstName: true, name: true } } } } }
    })
  ]);
  return NextResponse.json({ stats: { users, online: onlineTeachers + onlineStudents, onlineTeachers, onlineStudents, evaluations, attempts, completedAttempts, suspendedTeachers, lockedAdminAttempts }, teachers, recentActivity, studentRecords, loginDevices });
}
