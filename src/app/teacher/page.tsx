import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { BookOpen, Plus, LogOut, ClipboardList } from "lucide-react"
import { prisma } from "@/lib/prisma"

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/auth/login")

  const teacherId = (session.user as any).id

  const evaluations = await prisma.evaluation.findMany({
    where: { teacherId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { attempts: true, questions: true } },
    },
  })

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/teacher" className="flex items-center gap-2 font-bold text-indigo-700">
            <BookOpen className="w-6 h-6" />
            Online Quiz
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">{session.user.name}</span>
            <Link
              href="/api/auth/signout"
              className="flex items-center gap-1 text-sm text-slate-500 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Mes évaluations</h1>
            <p className="text-slate-600">Gérez vos évaluations et suivez les résultats</p>
          </div>
          <Link
            href="/teacher/evaluations/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            <Plus className="w-4 h-4" />
            Nouvelle évaluation
          </Link>
        </div>

        {evaluations.length === 0 ? (
          <div className="bg-white rounded-2xl border p-12 text-center">
            <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Aucune évaluation</h2>
            <p className="text-slate-600 mb-6">Créez votre première évaluation pour commencer</p>
            <Link
              href="/teacher/evaluations/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Créer une évaluation
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {evaluations.map((ev) => (
              <Link
                key={ev.id}
                href={`/teacher/evaluations/${ev.id}`}
                className="bg-white rounded-xl border p-5 hover:shadow-md transition flex items-center justify-between"
              >
                <div>
                  <h3 className="font-semibold text-lg">{ev.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {ev.level && `${ev.level} · `}
                    {ev._count.questions} questions · {ev._count.attempts} participants
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Lien : /e/{ev.slug}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${
                      new Date() < ev.startAt
                        ? "bg-amber-50 text-amber-700"
                        : new Date() > ev.endAt
                        ? "bg-slate-100 text-slate-600"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {new Date() < ev.startAt
                      ? "À venir"
                      : new Date() > ev.endAt
                      ? "Terminée"
                      : "En cours"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
