import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const since = new Date(Date.now() - 2 * 60 * 1000);
  const [users, onlineTeachers, onlineStudents, evaluations, attempts, teachers, recentActivity, studentRecords] = await Promise.all([
    prisma.user.count(),
    prisma.presence.count({ where: { lastSeenAt: { gte: since }, user: { status: "ACTIVE" } } }),
    prisma.attempt.count({ where: { status: "IN_PROGRESS", lastSeenAt: { gte: since }, evaluation: { isActive: true, isDeleted: false } } }),
    prisma.evaluation.count({ where: { isDeleted: false } }),
    prisma.attempt.count(),
    prisma.user.findMany({
      where: { role: "TEACHER" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, firstName: true, name: true, email: true, phone: true, status: true, createdAt: true,
        evaluations: {
          where: { isDeleted: false },
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, description: true, level: true, questionsPerStudent: true, totalDuration: true, startAt: true, endAt: true, isActive: true, createdAt: true,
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
  return NextResponse.json({ stats: { users, online: onlineTeachers + onlineStudents, onlineTeachers, onlineStudents, evaluations, attempts }, teachers, recentActivity, studentRecords });
}
