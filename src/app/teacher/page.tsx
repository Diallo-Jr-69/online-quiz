import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { BookOpen, Plus, LogOut, ClipboardList, Users, ArrowUpRight, CalendarClock } from "lucide-react"
import { prisma } from "@/lib/prisma"

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role === "REVOKED") redirect("/auth/login")

  const teacherId = (session.user as any).id
  const evaluations = await prisma.evaluation.findMany({
    where: { teacherId, isDeleted: false },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { attempts: true, questions: true } } },
  })

  const totalAttempts = evaluations.reduce((sum, ev) => sum + ev._count.attempts, 0)
  const totalQuestions = evaluations.reduce((sum, ev) => sum + ev._count.questions, 0)

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:py-4">
          <Link href="/teacher" className="flex items-center gap-2 font-bold text-indigo-700">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><BookOpen className="h-5 w-5" /></span>
            <span>Online Quiz</span>
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <span className="max-w-[150px] truncate text-sm text-slate-600 sm:max-w-none">{session.user.name}</span>
            <Link href="/api/auth/signout" className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm text-slate-600 hover:border-red-200 hover:text-red-600">
              <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Déconnexion</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:py-10">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">Espace enseignant</p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Tableau de bord</h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">Créez, partagez et suivez vos évaluations.</p>
          </div>
          <Link href="/teacher/evaluations/new" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto">
            <Plus className="h-5 w-5" /> Nouvelle évaluation
          </Link>
        </div>

        <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat icon={<ClipboardList className="h-5 w-5" />} label="Évaluations créées" value={evaluations.length} />
          <Stat icon={<Users className="h-5 w-5" />} label="Participations" value={totalAttempts} />
          <Stat icon={<CalendarClock className="h-5 w-5" />} label="Questions préparées" value={totalQuestions} />
        </section>

        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Mes évaluations</h2>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{evaluations.length} au total</span>
        </div>

        {evaluations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><ClipboardList className="h-7 w-7" /></span>
            <h3 className="text-lg font-semibold">Aucune évaluation pour le moment</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">Créez votre première évaluation, ajoutez vos questions puis partagez son lien avec les étudiants.</p>
            <Link href="/teacher/evaluations/new" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"><Plus className="h-4 w-4" /> Créer une évaluation</Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {evaluations.map((ev) => {
              const now = new Date()
              const status = now < ev.startAt ? "À venir" : now > ev.endAt ? "Terminée" : "En cours"
              const badge = status === "À venir" ? "bg-amber-50 text-amber-700" : status === "Terminée" ? "bg-slate-100 text-slate-600" : "bg-emerald-50 text-emerald-700"
              return (
                <Link key={ev.id} href={`/teacher/evaluations/${ev.id}`} className="group block min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md sm:p-5">
                  <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 text-base font-semibold text-slate-900 group-hover:text-indigo-700 sm:text-lg">{ev.title}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge}`}>{status}</span>
                      </div>
                      <p className="text-sm text-slate-500">{ev.level ? `${ev.level} · ` : ""}{ev._count.questions} questions · {ev._count.attempts} participants</p>
                      <p className="mt-2 text-xs text-slate-400">Code de partage : <span className="font-mono text-slate-600">{ev.slug}</span></p>
                    </div>
                    <span className="inline-flex items-center gap-2 self-start rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-indigo-700 group-hover:bg-indigo-50 sm:self-center">Gérer <ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">{icon}</span><div className="min-w-0"><p className="text-2xl font-bold text-slate-900">{value}</p><p className="text-xs text-slate-500 sm:text-sm">{label}</p></div></div>
}
