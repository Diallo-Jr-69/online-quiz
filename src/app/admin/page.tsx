import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Activity, BookOpen, ClipboardList, ShieldCheck, Users, ArrowUpRight, LogOut } from "lucide-react"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/auth/login")
  if ((session.user as any).role !== "ADMIN") redirect("/teacher")

  const [users, evaluations, attempts, recentUsers, recentEvaluations] = await Promise.all([
    prisma.user.count(),
    prisma.evaluation.count(),
    prisma.attempt.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, firstName: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.evaluation.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { teacher: { select: { firstName: true, name: true, email: true } }, _count: { select: { attempts: true, questions: true } } },
    }),
  ])

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:py-4">
          <Link href="/admin" className="flex items-center gap-2 font-bold text-indigo-700">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><ShieldCheck className="h-5 w-5" /></span>
            <span>Online Quiz <span className="text-slate-400">/ Admin</span></span>
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <span className="max-w-[190px] truncate text-sm text-slate-600">{session.user.email}</span>
            <Link href="/api/auth/signout" className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm text-slate-600 hover:border-red-200 hover:text-red-600"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Déconnexion</span></Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:py-10">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">Administration générale</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Tableau de bord administrateur</h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">Vue d’ensemble de l’activité de la plateforme Online Quiz.</p>
        </div>

        <section className="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={<Users className="h-5 w-5" />} label="Comptes inscrits" value={users} />
          <Stat icon={<BookOpen className="h-5 w-5" />} label="Évaluations créées" value={evaluations} />
          <Stat icon={<Activity className="h-5 w-5" />} label="Participations" value={attempts} />
          <Stat icon={<ShieldCheck className="h-5 w-5" />} label="Accès" value={1} suffix="Administrateur principal" />
        </section>

        <section className="mb-9 grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2"><Users className="h-5 w-5 text-indigo-600" /><h2 className="text-lg font-bold">Comptes récents</h2></div>
            {recentUsers.length ? <div className="divide-y divide-slate-100">{recentUsers.map(user => <div key={user.id} className="flex min-w-0 items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{user.firstName} {user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div><span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{user.role}</span></div>)}</div> : <p className="text-sm text-slate-500">Aucun compte enregistré.</p>}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2"><ClipboardList className="h-5 w-5 text-indigo-600" /><h2 className="text-lg font-bold">Évaluations récentes</h2></div>
            {recentEvaluations.length ? <div className="divide-y divide-slate-100">{recentEvaluations.map(ev => <div key={ev.id} className="min-w-0 py-3"><p className="truncate text-sm font-semibold text-slate-800">{ev.title}</p><p className="mt-1 truncate text-xs text-slate-500">Par {ev.teacher.firstName} {ev.teacher.name} · {ev._count.attempts} participation(s) · {ev._count.questions} question(s)</p></div>)}</div> : <p className="text-sm text-slate-500">Aucune évaluation créée.</p>}
          </div>
        </section>

        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5 sm:flex sm:items-center sm:justify-between">
          <div><h2 className="font-bold text-indigo-950">Espace enseignant</h2><p className="mt-1 text-sm text-indigo-800">Accéder à la gestion des évaluations de votre compte.</p></div>
          <Link href="/teacher" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 sm:mt-0">Ouvrir <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
      </main>
    </div>
  )
}

function Stat({ icon, label, value, suffix }: { icon: React.ReactNode; label: string; value: number; suffix?: string }) {
  return <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">{icon}</span><div className="min-w-0"><p className="text-2xl font-bold text-slate-900">{value}</p><p className="text-xs text-slate-500 sm:text-sm">{label}</p>{suffix ? <p className="mt-0.5 text-[11px] text-slate-400">{suffix}</p> : null}</div></div>
}
