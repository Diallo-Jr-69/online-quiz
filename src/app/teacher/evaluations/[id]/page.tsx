import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { BookOpen, ArrowLeft, Users, ClipboardList, ExternalLink, Clock3 } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { GradeOpenQuestions } from "./GradeOpenQuestions"
import { ResultsExport } from "./ResultsExport"

export default async function EvaluationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/auth/login")
  const { id } = await params
  const teacherId = (session.user as any).id
  const evaluation = await prisma.evaluation.findFirst({
    where: { id, teacherId },
    include: {
      questions: { orderBy: { order: "asc" } },
      attempts: { orderBy: { startedAt: "desc" }, include: { answers: { include: { question: true } } } },
    },
  })
  if (!evaluation) notFound()

  const requestHeaders = await headers()
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host")
  const protocol = requestHeaders.get("x-forwarded-proto") || "https"
  const baseUrl = process.env.NEXTAUTH_URL?.trim() || (host ? `${protocol}://${host}` : "https://online-quiz-junior69diallo-8025.vercel.app")
  const shareLink = `${baseUrl.replace(/\/$/, "")}/e/${evaluation.slug}`
  const toGrade = evaluation.attempts.flatMap((a) => a.answers.filter((ans) => ans.question.type === "OPEN" && !ans.gradedByTeacher).map((ans) => ({
    answerId: ans.id, attemptId: a.id, studentName: `${a.studentFirstName} ${a.studentName}`,
    matricule: a.matricule, questionText: ans.question.text, studentAnswer: ans.studentAnswer || "", maxPoints: ans.question.points,
  })))
  const gradedAttempts = evaluation.attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
  const percentages = gradedAttempts.map(a => Math.max(0, Math.min(100, (Number(a.score) / Number(a.maxScore)) * 100)))
  const averagePercent = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0
  const successCount = percentages.filter(value => value >= 50).length
  const successRate = percentages.length ? (successCount / percentages.length) * 100 : 0
  const scoreBands = [{ label: "0–19 %", count: percentages.filter(v => v < 20).length }, { label: "20–39 %", count: percentages.filter(v => v >= 20 && v < 40).length }, { label: "40–59 %", count: percentages.filter(v => v >= 40 && v < 60).length }, { label: "60–79 %", count: percentages.filter(v => v >= 60 && v < 80).length }, { label: "80–100 %", count: percentages.filter(v => v >= 80).length }]
  const chartMax = Math.max(1, ...scoreBands.map(b => b.count))

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-cyan-400/15 bg-[#0b1019]/95 shadow-[0_4px_24px_rgba(0,0,0,.22)] backdrop-blur print:hidden">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-3 px-4 py-3 sm:py-4">
          <Link href="/teacher" aria-label="Retour au tableau de bord" className="rounded-xl border border-cyan-400/15 bg-cyan-300/5 p-2 text-cyan-300 transition hover:border-cyan-300/40 hover:bg-cyan-300/10"><ArrowLeft className="h-5 w-5" /></Link>
          <Link href="/teacher" className="flex items-center gap-2 text-base font-bold tracking-tight text-cyan-300"><BookOpen className="h-5 w-5" /> Online Quiz</Link>
          <span className="ml-auto hidden rounded-full border border-cyan-400/15 px-3 py-1 text-xs font-medium text-slate-400 sm:inline">Espace enseignant · Résultats</span>
        </div>
      </header>
      <main className="print-report mx-auto max-w-6xl px-4 py-6 sm:py-9 print:mx-0 print:max-w-none print:px-0 print:py-0">
        <div className="mb-7">
          <div className="mb-4 hidden border-b border-slate-200 pb-4 print:block"><p className="text-xs font-semibold uppercase tracking-[.18em] text-slate-500">Online Quiz · Rapport de résultats</p><p className="mt-1 text-xs text-slate-500">Document destiné à l’enseignant</p></div>
          <Link href="/teacher" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800 print:hidden"><ArrowLeft className="h-4 w-4" /> Retour à mes évaluations</Link>
          <h1 className="break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{evaluation.title}</h1>
          <p className="mt-2 text-sm text-slate-600">{evaluation.level ? `${evaluation.level} · ` : ""}{evaluation.questions.length} questions · {evaluation.attempts.length} participants</p>
        </div>
        <section className="mb-8 rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-5 print:hidden">
          <div className="mb-3 flex items-center gap-2 font-semibold text-slate-900"><ExternalLink className="h-5 w-5 text-indigo-600" /> Lien d’accès à partager</div>
          <p className="mb-3 text-sm text-slate-500">Partagez cette adresse avec vos étudiants. Elle leur permettra d’ouvrir directement le sujet.</p>
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            <Link href={`/e/${evaluation.slug}`} target="_blank" rel="noreferrer" className="min-w-0 flex-1 break-all rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-mono text-xs leading-relaxed text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50 sm:text-sm">{shareLink}</Link>
            <a href={`/e/${evaluation.slug}`} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"><ExternalLink className="h-4 w-4" /> Tester le lien</a>
          </div>
          <p className="mt-3 break-all text-xs text-slate-400">Identifiant : {evaluation.slug}</p>
        </section>
        <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3 print:hidden">
          <InfoCard icon={<ClipboardList className="h-5 w-5" />} label="Questions" value={evaluation.questions.length} />
          <InfoCard icon={<Users className="h-5 w-5" />} label="Participants" value={evaluation.attempts.length} />
          <InfoCard icon={<Clock3 className="h-5 w-5" />} label="Durée" value={`${evaluation.totalDuration} min`} />
        </section>
        <section className="report-analysis mb-8 bg-white p-5 sm:p-6 print:mb-0 print:break-inside-avoid">
          <div className="report-analysis-heading flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Analyse des résultats</p><h2 className="mt-1 text-xl font-bold text-slate-900">Indicateurs de réussite</h2><p className="mt-1 text-sm text-slate-500 print:hidden">Calculés à partir des copies corrigées disposant d’un barème.</p></div>
            <span className="text-xs text-slate-500 print:hidden">{gradedAttempts.length} copie(s) analysée(s)</span>
          </div>
          <div className="report-metrics mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-indigo-50 p-4"><p className="text-xs font-medium text-indigo-700">Moyenne de la classe</p><p className="mt-1 text-2xl font-bold text-indigo-950">{gradedAttempts.length ? averagePercent.toFixed(1) + " %" : "—"}</p></div>
            <div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-medium text-emerald-700">Taux de réussite (≥ 50 %)</p><p className="mt-1 text-2xl font-bold text-emerald-950">{gradedAttempts.length ? successRate.toFixed(1) + " %" : "—"}</p></div>
            <div className="rounded-xl bg-slate-100 p-4"><p className="text-xs font-medium text-slate-600">Copies corrigées</p><p className="mt-1 text-2xl font-bold text-slate-950">{gradedAttempts.length} / {evaluation.attempts.length}</p></div>
          </div>
          <div className="report-chart mt-6"><h3 className="mb-4 text-sm font-semibold text-slate-800">Répartition des notes</h3>
            {gradedAttempts.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">Les graphiques apparaîtront après la correction des premières copies.</p> : <div className="grid grid-cols-5 items-end gap-2 sm:gap-4" role="img" aria-label="Histogramme de répartition des notes en cinq tranches">{scoreBands.map(band => <div key={band.label} className="flex min-w-0 flex-col items-center gap-2"><span className="text-xs font-bold text-slate-700">{band.count}</span><div className="flex h-36 w-full items-end overflow-hidden rounded-t-lg bg-slate-100"><div className="w-full rounded-t-lg bg-gradient-to-t from-indigo-700 to-cyan-400" style={{height: (band.count ? Math.max(8, band.count / chartMax * 100) : 0) + "%"}} /></div><span className="text-center text-[10px] leading-4 text-slate-500 sm:text-xs">{band.label}</span></div>)}</div>}
          </div>
        </section>
        {toGrade.length > 0 && <section className="mb-10 print:break-before-page"><h2 className="mb-4 flex items-center gap-2 text-lg font-semibold"><ClipboardList className="h-5 w-5 text-indigo-600" /> Réponses à corriger ({toGrade.length})</h2><GradeOpenQuestions items={toGrade} evaluationId={evaluation.id} /></section>}
        <section className="report-participants mb-10 print:break-before-page">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold"><Users className="h-5 w-5 text-indigo-600" /> Résultats des étudiants ({evaluation.attempts.length})</h2>
              <p className="mt-1 text-sm text-slate-500 print:hidden">Consultez les notes et les statuts de participation. Vous pouvez également exporter les résultats.</p>
            </div>
            {evaluation.attempts.length > 0 && <ResultsExport attempts={evaluation.attempts.map((a) => ({
              firstName: a.studentFirstName, lastName: a.studentName, matricule: a.matricule,
              score: a.score, maxScore: a.maxScore, status: a.status, timeSpent: a.timeSpent,
              startedAt: a.startedAt.toISOString(), finishedAt: a.finishedAt?.toISOString() ?? null,
              leftEarly: a.leftEarly,
            }))} evaluationTitle={evaluation.title} />}
          </div>
          {evaluation.attempts.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Aucun étudiant n'a encore passé cette évaluation. Partagez le lien ci-dessus pour commencer.</div> : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:overflow-visible print:rounded-none print:border-slate-300 print:shadow-none">
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full min-w-[1050px] border-collapse text-left text-sm print:min-w-0 print:table-fixed print:text-[8px]">
                  <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="border-b px-4 py-4 font-bold print:px-1 print:py-2">N°</th>
                      <th className="border-b px-4 py-4 font-bold">Prénom</th>
                      <th className="border-b px-4 py-4 font-bold">Nom</th>
                      <th className="border-b px-4 py-4 font-bold">Matricule</th>
                      <th className="border-b px-4 py-4 text-center font-bold print:px-1 print:py-2">Note</th>
                      <th className="border-b px-4 py-4 text-center font-bold">Statut</th>
                      <th className="border-b px-4 py-4 text-center font-bold">Durée</th>
                      <th className="border-b px-4 py-4 font-bold">Début</th>
                      <th className="border-b px-4 py-4 font-bold">Fin</th>
                    </tr>
                  </thead>
                  <tbody>{evaluation.attempts.map((a, index) => (
                    <tr key={a.id} className="border-b border-slate-100 even:bg-slate-50/70 hover:bg-indigo-50/60">
                      <td className="whitespace-nowrap px-4 py-4 text-slate-400 print:px-1 print:py-2">{index + 1}</td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-800 print:px-1 print:py-2 print:whitespace-normal">{a.studentFirstName}</td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-800">{a.studentName}</td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-slate-600 print:px-1 print:py-2">{a.matricule}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-center font-bold text-slate-900 print:px-1 print:py-2">{a.score != null ? `${a.score} / ${a.maxScore ?? "—"}` : "En attente de correction"}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-center print:px-1 print:py-2"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${a.status === "COMPLETED" || a.status === "GRADED" ? "bg-emerald-100 text-emerald-700" : a.leftEarly ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}>{a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Soumis automatiquement" : "En cours"}</span></td>
                      <td className="whitespace-nowrap px-4 py-4 text-center text-slate-600 print:px-1 print:py-2">{a.timeSpent != null ? `${Math.floor(a.timeSpent / 60)} min` : "—"}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-500 print:px-1 print:py-2 print:whitespace-normal">{a.startedAt.toLocaleString("fr-FR")}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-slate-500">{a.finishedAt ? a.finishedAt.toLocaleString("fr-FR") : "—"}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              <p className="border-t bg-slate-50 px-4 py-3 text-xs text-slate-500 print:hidden">Sur téléphone, faites glisser le tableau horizontalement pour afficher toutes les colonnes.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">{icon}</span><div><p className="text-xl font-bold text-slate-900">{value}</p><p className="text-xs text-slate-500">{label}</p></div></div>
}
