import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, ClipboardList, Users, ArrowUpRight, CalendarClock, Sparkles, FileCheck2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TeacherSignOut } from "@/components/TeacherSignOut";
import { DeleteEvaluationButton } from "./evaluations/DeleteEvaluationButton";
import { BrandLogo } from "@/components/BrandLogo";

export const dynamic = "force-dynamic";

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role === "REVOKED") redirect("/auth/login");
  if ((session.user as any).role === "ADMIN") redirect("/admin");

  const teacherId = (session.user as any).id;
  const evaluations = await prisma.evaluation.findMany({
    where: { teacherId, isDeleted: false },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { attempts: true, questions: true } },
      attempts: {
        where: { status: { in: ["COMPLETED", "GRADED"] } },
        select: {
          answers: {
            where: { gradedByTeacher: false, question: { type: "OPEN" } },
            select: { id: true },
          },
        },
      },
    },
  });

  const evaluationsWithCorrections = evaluations.map((evaluation) => ({
    ...evaluation,
    pendingCorrections: evaluation.attempts.reduce((sum, attempt) => sum + attempt.answers.length, 0),
  }));
  const pendingCorrections = evaluationsWithCorrections.reduce((sum, evaluation) => sum + evaluation.pendingCorrections, 0);
  const evaluationsNeedingCorrection = evaluationsWithCorrections.filter((evaluation) => !evaluation.isDraft && evaluation.pendingCorrections > 0);
  const totalAttempts = evaluations.reduce((sum, evaluation) => sum + evaluation._count.attempts, 0);
  const totalQuestions = evaluations.reduce((sum, evaluation) => sum + evaluation._count.questions, 0);
  const publishedCount = evaluations.filter((evaluation) => !evaluation.isDraft).length;
  const draftCount = evaluations.filter((evaluation) => evaluation.isDraft).length;
  const firstName = session.user.name?.trim().split(/\s+/)[0] || "Enseignant";

  return (
    <main className="min-h-screen bg-[#07090e] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-cyan-400/15 bg-[#090c13]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/teacher" className="flex min-w-0 items-center gap-3 text-cyan-300">
            <BrandLogo size={46}/>
            <span className="truncate text-sm font-extrabold tracking-wide sm:text-base">ONLINE QUIZ</span>
          </Link>
          <nav aria-label="Navigation enseignant" className="hidden items-center gap-1 lg:flex">
            <Link href="/teacher" aria-current="page" className="rounded-lg bg-white/[.07] px-3 py-2 text-xs font-semibold text-cyan-200">Vue d’ensemble</Link>
            <Link href="/teacher/evaluations/new" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/[.06] hover:text-white">Créer une évaluation</Link>
          </nav>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden max-w-48 truncate text-sm text-slate-400 sm:block">{session.user.name}</span>
            <TeacherSignOut />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6 sm:py-10">
        <section className="relative overflow-hidden rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-[#122333] via-[#0d1723] to-[#0b1019] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-cyan-300/5 blur-3xl"/>
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200"><Sparkles size={14}/> Espace enseignant</div>
              <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">Bonjour {firstName}</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">Retrouvez vos évaluations, partagez les liens d’accès et suivez les participations de vos étudiants depuis votre tableau de bord.</p>
            </div>
            <Link href="/teacher/evaluations/new" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-200 focus:ring-offset-2 focus:ring-offset-[#0d1723]"><Plus size={18}/> Créer une évaluation</Link>
          </div>
        </section>

        <section aria-label="Statistiques" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Évaluations créées", value: evaluations.length, icon: ClipboardList, note: "Sujets disponibles dans votre espace" },
            { label: "Participations", value: totalAttempts, icon: Users, note: "Tentatives enregistrées" },
            { label: "Questions créées", value: totalQuestions, icon: CalendarClock, note: "Questions dans vos évaluations" },
            { label: "Évaluations publiées", value: publishedCount, icon: FileCheck2, note: `${draftCount} brouillon(s) à finaliser` },
          ].map(({label,value,icon:Icon,note}) => (
            <article key={label} className="rounded-2xl border border-white/8 bg-[#0e131d] p-5 transition hover:border-cyan-300/25">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-slate-400">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-300/10 text-cyan-300"><Icon size={21}/></span></div>
              <p className="mt-3 text-xs text-slate-500">{note}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="grading-center-title" className="overflow-hidden rounded-2xl border border-amber-300/20 bg-gradient-to-br from-[#211b12] via-[#171711] to-[#10151b]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/10 px-5 py-4 sm:px-6">
            <div><p className="text-xs font-bold uppercase tracking-[.18em] text-amber-300">Suivi pédagogique</p><h2 id="grading-center-title" className="mt-1 text-lg font-bold text-white">Centre de correction</h2><p className="mt-1 text-sm text-slate-400">Retrouvez ici les réponses ouvertes envoyées par les étudiants et qui attendent votre note.</p></div>
            <div className="flex items-center gap-3"><span className="grid h-12 min-w-12 place-items-center rounded-xl border border-amber-200/20 bg-amber-300/10 px-3 text-xl font-extrabold tabular-nums text-amber-200">{pendingCorrections}</span><span className="text-xs text-amber-100/70">à corriger</span></div>
          </div>
          {evaluationsNeedingCorrection.length ? <div className="divide-y divide-white/5">
            {evaluationsNeedingCorrection.map((evaluation) => (
              <Link key={evaluation.id} href={`/teacher/evaluations/${evaluation.id}#corrections`} className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-amber-200/[.06] sm:px-6">
                <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-100">{evaluation.title}</span><span className="mt-1 block text-xs text-slate-400">{evaluation._count.attempts} participation(s) enregistrée(s)</span></span>
                <span className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-amber-300/25 bg-amber-300/10 px-3 py-2 text-xs font-bold text-amber-200">{evaluation.pendingCorrections} réponse(s) <ArrowUpRight size={14}/></span>
              </Link>
            ))}
          </div> : <div className="flex items-center gap-3 px-5 py-5 text-sm text-slate-400 sm:px-6"><FileCheck2 className="h-5 w-5 text-emerald-400"/><span>Aucune réponse ouverte en attente. Les nouvelles copies à corriger apparaîtront automatiquement dans cette rubrique.</span></div>}
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Votre activité</p><h2 className="mt-1 text-xl font-bold sm:text-2xl">Mes évaluations</h2><p className="mt-1 text-sm text-slate-500">{evaluations.length} évaluation{evaluations.length===1?"":"s"} enregistrée{evaluations.length===1?"":"s"} · {publishedCount} publiée{publishedCount===1?"":"s"} · {draftCount} brouillon{draftCount===1?"":"s"}</p></div>
          </div>
          {evaluations.length===0 ? (
            <div className="rounded-3xl border border-dashed border-slate-700 bg-[#0e131d] px-5 py-12 text-center sm:px-10">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-300"><ClipboardList size={26}/></span>
              <h3 className="mt-5 text-lg font-semibold">Votre espace est prêt</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">Vous n’avez pas encore créé d’évaluation. Créez votre premier sujet pour pouvoir le partager avec vos étudiants.</p>
              <Link href="/teacher/evaluations/new" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200"><Plus size={17}/> Créer ma première évaluation</Link>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {evaluations.map(ev=>(
                <article key={ev.id} className="group relative flex min-h-[210px] flex-col rounded-2xl border border-slate-800 bg-gradient-to-br from-[#111c2d] to-[#0c1420] p-5 transition duration-200 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-[0_18px_42px_rgba(0,0,0,.25)]"><Link href={"/teacher/evaluations/"+ev.id} className="flex min-h-[150px] flex-1 flex-col focus:outline-none focus:ring-2 focus:ring-cyan-300">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0"><span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${ev.isDraft ? "border-amber-300/25 bg-amber-300/10 text-amber-200" : "border-cyan-300/15 bg-cyan-300/5 text-cyan-200"}`}>{ev.isDraft ? "Brouillon · non publié" : "Évaluation publiée"}</span><h3 className="mt-3 break-words text-base font-bold text-slate-100 group-hover:text-cyan-200">{ev.title}</h3>{ev.level&&<p className="mt-1 text-sm text-slate-500">{ev.level}</p>}</div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-700 text-slate-400 transition group-hover:border-cyan-300/30 group-hover:text-cyan-200"><ArrowUpRight size={17}/></span>
                  </div>
                  <div className="mt-auto">
                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-700/70 pt-4 text-xs text-slate-300"><span className="inline-flex items-center gap-1.5"><ClipboardList size={14} className="text-cyan-300"/>{ev._count.questions} question{ev._count.questions===1?"":"s"}</span><span className="inline-flex items-center gap-1.5"><Users size={14} className="text-cyan-300"/>{ev._count.attempts} participation{ev._count.attempts===1?"":"s"}</span><span className="inline-flex items-center gap-1.5"><CalendarClock size={14} className="text-cyan-300"/>{ev.createdAt.toLocaleDateString("fr-FR")}</span></div>
                    <div className="mt-3 flex items-center justify-between gap-3"><p className="min-w-0 truncate text-[11px] text-slate-400">{ev.isDraft ? "Sujet privé · continuez sa préparation" : <>Code : <span className="font-mono text-cyan-200/80">{ev.slug}</span></>}</p><span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-cyan-200 transition group-hover:gap-2">Ouvrir <ArrowUpRight size={14}/></span></div>
                  </div>
                </Link><div className="mt-3 flex justify-end border-t border-slate-700/60 pt-3"><DeleteEvaluationButton id={ev.id} title={ev.title} /></div></article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
