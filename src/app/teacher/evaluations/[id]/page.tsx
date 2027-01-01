import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { headers } from "next/headers"
import Link from "next/link"
import { ArrowLeft, Users, ClipboardList, ExternalLink, Clock3, CircleCheck, ShieldAlert, ClipboardCheck } from "lucide-react"
import { BrandLogo } from "@/components/BrandLogo"
import { prisma } from "@/lib/prisma"
import { GradeOpenQuestions } from "./GradeOpenQuestions"
import { ResultsExport } from "./ResultsExport"
import { ParticipantsList } from "./ParticipantsList"
import { ShareEvaluationLink } from "./ShareEvaluationLink"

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
  const baseUrl = "https://online-quiz-test.vercel.app"
  const shareLink = `${baseUrl.replace(/\/$/, "")}/e/${evaluation.slug}`
  const toGrade = evaluation.attempts.filter((attempt) => attempt.status === "COMPLETED" || attempt.status === "GRADED").flatMap((a) => a.answers.filter((ans) => ans.question.type === "OPEN" && !ans.gradedByTeacher).map((ans) => ({
    answerId: ans.id, attemptId: a.id, studentName: `${a.studentFirstName} ${a.studentName}`,
    matricule: a.matricule, questionText: ans.question.text, studentAnswer: ans.studentAnswer || "", maxPoints: ans.question.points,
  })))
  const completedAttempts = evaluation.attempts.filter(a => !a.leftEarly && (a.status === "COMPLETED" || a.status === "GRADED")).length
  const automaticAttempts = evaluation.attempts.filter(a => a.leftEarly).length
  const gradedAttempts = evaluation.attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
  const percentages = gradedAttempts.map(a => Math.max(0, Math.min(100, (Number(a.score) / Number(a.maxScore)) * 100)))
  const averagePercent = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0
  const successCount = percentages.filter(value => value >= 50).length
  const successRate = percentages.length ? (successCount / percentages.length) * 100 : 0
  const scoreBands = [{ label: "0–19 %", count: percentages.filter(v => v < 20).length }, { label: "20–39 %", count: percentages.filter(v => v >= 20 && v < 40).length }, { label: "40–59 %", count: percentages.filter(v => v >= 40 && v < 60).length }, { label: "60–79 %", count: percentages.filter(v => v >= 60 && v < 80).length }, { label: "80–100 %", count: percentages.filter(v => v >= 80).length }]
  const chartMax = Math.max(1, ...scoreBands.map(b => b.count))
  const questionStats = evaluation.questions.map((question, index) => {
    const responses = evaluation.attempts.flatMap((attempt) => attempt.answers.filter((answer) => answer.questionId === question.id));
    const graded = responses.filter((answer) => answer.isCorrect !== null);
    const correct = graded.filter((answer) => answer.isCorrect === true).length;
    return { number: index + 1, text: question.text, type: question.type, totalResponses: responses.filter((answer) => Boolean(answer.studentAnswer?.trim())).length, gradedResponses: graded.length, correctResponses: correct, successRate: graded.length ? (correct / graded.length) * 100 : null };
  });

  return (
    <div className="teacher-evaluation-page min-h-screen bg-[#07090e] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-cyan-400/15 bg-[#0b1019]/95 shadow-[0_4px_24px_rgba(0,0,0,.22)] backdrop-blur print:hidden">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-3 px-4 py-3 sm:py-4">
          <Link href="/teacher" aria-label="Retour au tableau de bord" className="rounded-xl border border-cyan-400/15 bg-cyan-300/5 p-2 text-cyan-300 transition hover:border-cyan-300/40 hover:bg-cyan-300/10"><ArrowLeft className="h-5 w-5" /></Link>
          <Link href="/teacher" className="flex items-center gap-2 text-base font-bold tracking-tight text-cyan-200"><BrandLogo size={42}/> ONLINE QUIZ</Link>
          <span className="ml-auto hidden rounded-full border border-cyan-400/15 px-3 py-1 text-xs font-medium text-slate-400 sm:inline">Espace enseignant · Résultats</span>
        </div>
      </header>
      <main className="print-report mx-auto max-w-6xl px-4 py-6 sm:py-9 print:mx-0 print:max-w-none print:px-0 print:py-0">
        <div className="mb-7">
          <div className="mb-4 hidden print:block">
            <div className="mb-2 flex items-center gap-2"><BrandLogo size={42}/><p className="text-xs font-extrabold uppercase tracking-[.18em] text-cyan-700">Online Quiz · Rapport de résultats</p></div>
            <p className="mt-1 text-xs text-slate-500">Document destiné à l’enseignant</p>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden"><Link href="/teacher" className="inline-flex items-center gap-1 text-sm font-medium text-cyan-300 transition hover:text-cyan-200"><ArrowLeft className="h-4 w-4" /> Retour à mes évaluations</Link><Link href={`/teacher/evaluations/new?edit=${evaluation.id}`} className="inline-flex min-h-10 items-center rounded-xl bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-200">Modifier le sujet</Link>{!evaluation.isDraft && evaluation.questions.some((question) => question.type === "OPEN") && <a href="#corrections" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100"><ClipboardList className="h-4 w-4" /> Corrections manuelles <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs">{toGrade.length}</span></a>}</div>
          <h1 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">{evaluation.title}</h1>
          <p className="mt-2 text-sm text-slate-400">{evaluation.level ? `${evaluation.level} · ` : ""}{evaluation.questions.length} questions · {evaluation.attempts.length} participants</p>
        </div>
        {evaluation.isDraft ? <section className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 print:hidden"><p className="font-semibold text-amber-900">Brouillon non publié</p><p className="mt-1 text-sm text-amber-800">Ce sujet est privé. Les étudiants ne peuvent pas y accéder. Vous pouvez continuer à le modifier puis le publier lorsque tout est prêt.</p><Link href={`/teacher/evaluations/new?edit=${evaluation.id}`} className="mt-3 inline-flex rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white">Continuer la préparation</Link></section> : <section className="mb-8 rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-5 print:hidden">
          <div className="mb-3 flex items-center gap-2 font-semibold text-slate-900"><ExternalLink className="h-5 w-5 text-indigo-600" /> Lien d’accès à partager</div>
          <p className="mb-3 text-sm text-slate-500">Partagez cette adresse avec vos étudiants. Elle leur permettra d’ouvrir directement le sujet.</p>
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            <Link href={`/e/${evaluation.slug}`} target="_blank" rel="noreferrer" className="min-w-0 flex-1 break-all rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-mono text-xs leading-relaxed text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50 sm:text-sm">{shareLink}</Link>
            <ShareEvaluationLink url={shareLink} title={evaluation.title} />
          </div>
          <p className="mt-3 break-all text-xs text-slate-400">Identifiant : {evaluation.slug}</p>
        </section>}
        {!evaluation.isDraft && <section aria-label="Indicateurs de participation" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 print:hidden">
          <InfoCard icon={<ClipboardList className="h-5 w-5" />} label="Questions" value={evaluation.questions.length} />
          <InfoCard icon={<Users className="h-5 w-5" />} label="Participants" value={evaluation.attempts.length} />
          <InfoCard icon={<CircleCheck className="h-5 w-5" />} label="Terminées" value={completedAttempts} />
          <InfoCard icon={<ShieldAlert className="h-5 w-5" />} label="Soumissions auto" value={automaticAttempts} />
          <InfoCard icon={<ClipboardCheck className="h-5 w-5" />} label="Corrections en attente" value={toGrade.length} />
          <InfoCard icon={<Clock3 className="h-5 w-5" />} label="Durée" value={`${evaluation.totalDuration} min`} />
        </section>}
        <section className="report-question-content mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Sujet évalué</p><h2 className="mt-1 text-lg font-bold text-slate-900">Contenu du sujet · {evaluation.questions.length} question(s)</h2></div><Link href={`/teacher/evaluations/new?edit=${evaluation.id}`} className="print:hidden text-sm font-semibold text-indigo-600 hover:text-indigo-800">Modifier</Link></div>{evaluation.questions.length === 0 ? <p className="text-sm text-slate-500">Aucune question enregistrée pour le moment.</p> : <ol className="space-y-3">{evaluation.questions.map((q, index) => <li key={q.id} className="report-question-item rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-center gap-2 text-xs"><span className="rounded-full bg-indigo-50 px-2 py-1 font-semibold text-indigo-700">Question {index + 1}</span><span className="text-slate-500">{q.type}</span><span className="text-slate-500">{q.points} point(s) · {q.timeLimit ?? 60} s</span></div><p className="mt-2 whitespace-pre-wrap text-sm font-medium text-slate-900">{q.text}</p>{q.options && <ul className="mt-2 space-y-1 pl-4 text-sm text-slate-600">{JSON.parse(q.options).map((option: string, i: number) => <li key={i} className="list-disc">{option}</li>)}</ul>}</li>)}</ol>}</section>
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
            {gradedAttempts.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">Les graphiques apparaîtront après la correction des premières copies.</p> : <div className="grid grid-cols-2 items-end gap-x-4 gap-y-5 sm:grid-cols-5 sm:gap-4" role="img" aria-label="Histogramme de répartition des notes en cinq tranches">{scoreBands.map(band => {
              const barHeight = band.count === 0 ? 0 : Math.max(6, (band.count / chartMax) * 144);
              return <div key={band.label} className="flex min-w-0 flex-col items-center gap-2">
                <span className={`text-xs font-bold ${band.count === 0 ? "text-slate-400" : "text-slate-800"}`}>{band.count}</span>
                <div className="flex h-36 w-full items-end justify-center border-b border-slate-200">
                  {band.count > 0 && <div className="w-full max-w-16 rounded-t-lg bg-gradient-to-t from-indigo-700 to-cyan-400 transition-[height] duration-500" style={{ height: `${barHeight}px` }} />}
                </div>
                <span className="text-center text-[10px] leading-4 text-slate-500 sm:text-xs">{band.label}</span>
              </div>;
            })}</div>}
          </div>
        </section>

        {!evaluation.isDraft && <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:break-inside-auto">
          <div className="mb-4"><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Analyse pédagogique</p><h2 className="mt-1 text-xl font-bold text-slate-900">Réussite par question</h2><p className="mt-1 text-sm text-slate-500">Les résultats sont calculés sur les réponses déjà corrigées. Les questions ouvertes non corrigées restent en attente.</p></div>
          {questionStats.length === 0 ? <p className="text-sm text-slate-500">Aucune question à analyser.</p> : <div className="space-y-4">{questionStats.map((stat) => <div key={stat.number} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><p className="text-xs font-semibold text-indigo-600">QUESTION {stat.number} · {stat.type}</p><p className="mt-1 whitespace-pre-wrap text-sm font-medium text-slate-900">{stat.text}</p></div><div className="shrink-0 text-left sm:text-right"><p className="text-lg font-bold text-slate-900">{stat.successRate === null ? "—" : stat.successRate.toFixed(1) + " %"}</p><p className="text-xs text-slate-500">{stat.correctResponses}/{stat.gradedResponses} bonnes réponses</p></div></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`Taux de bonnes réponses pour la question ${stat.number}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={stat.successRate ?? 0}><div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-400 transition-[width] duration-500" style={{ width: (stat.successRate ?? 0) + "%" }} /></div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><span>{stat.totalResponses} réponse(s) reçue(s)</span><span>{stat.gradedResponses} réponse(s) corrigée(s)</span></div>
          </div>)}</div>}
        </section>}
        {!evaluation.isDraft && evaluation.questions.some((question) => question.type === "OPEN") && <section id="corrections" className="mb-10 scroll-mt-24 print:hidden"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-amber-700">Espace enseignant</p><h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900"><ClipboardList className="h-5 w-5 text-amber-600" /> Correction des questions ouvertes</h2><p className="mt-1 text-sm text-slate-600">Attribuez les points à chaque réponse. La note de la copie est recalculée après chaque validation.</p></div><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-900">{toGrade.length} en attente</span></div><GradeOpenQuestions items={toGrade} evaluationId={evaluation.id} /></section>}
        <section className="report-participants mb-10 print:break-before-page">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold"><Users className="h-5 w-5 text-indigo-600" /> Résultats des étudiants ({evaluation.attempts.length})</h2>
              <p className="mt-1 text-sm text-slate-500 print:hidden">Consultez les notes et les statuts de participation. Vous pouvez également exporter les résultats.</p>
            </div>
            {evaluation.attempts.length > 0 && <ResultsExport questionStats={questionStats} attempts={evaluation.attempts.map((a) => ({
              firstName: a.studentFirstName, lastName: a.studentName, matricule: a.matricule,
              score: a.score, maxScore: a.maxScore, status: a.status, timeSpent: a.timeSpent,
              startedAt: a.startedAt.toISOString(), finishedAt: a.finishedAt?.toISOString() ?? null,
              leftEarly: a.leftEarly,
              answers: a.answers.map((ans) => ({ questionText: ans.question.text, studentAnswer: ans.studentAnswer, expectedAnswer: ans.question.correctAnswer, pointsAwarded: ans.pointsAwarded, maxPoints: ans.question.points, isCorrect: ans.isCorrect, gradedByTeacher: ans.gradedByTeacher })),
            }))} evaluationTitle={evaluation.title} />}
          </div>
          <ParticipantsList participants={evaluation.attempts.map((a) => ({id:a.id,firstName:a.studentFirstName,lastName:a.studentName,matricule:a.matricule,score:a.score,maxScore:a.maxScore,status:a.status,timeSpent:a.timeSpent,startedAt:a.startedAt.toISOString(),finishedAt:a.finishedAt?.toISOString()??null,leftEarly:a.leftEarly,answers:a.answers.map((ans)=>({id:ans.id,questionText:ans.question.text,studentAnswer:ans.studentAnswer,expectedAnswer:ans.question.correctAnswer,pointsAwarded:ans.pointsAwarded,maxPoints:ans.question.points,isCorrect:ans.isCorrect,gradedByTeacher:ans.gradedByTeacher}))}))} />
          <div className="print-only-copies">
            <h2 className="mb-4 text-xl font-bold">Copies individuelles et réponses détaillées</h2>
            {evaluation.attempts.map((attempt, index) => (
              <article key={attempt.id} className="print-copy-card">
                <div className="print-copy-heading">
                  <div><h3>{index + 1}. {attempt.studentFirstName} {attempt.studentName}</h3><p>Matricule : {attempt.matricule || "—"}</p></div>
                  <strong>Note : {attempt.score ?? "—"} / {attempt.maxScore ?? "—"}</strong>
                </div>
                {attempt.answers.length === 0 ? <p>Aucune réponse enregistrée.</p> : (
                  <table className="print-copy-table">
                    <thead><tr><th>N°</th><th>Question</th><th>Réponse de l’étudiant</th><th>Réponse attendue</th><th>Points</th><th>Correction</th></tr></thead>
                    <tbody>{attempt.answers.map((answer, answerIndex) => (
                      <tr key={answer.id}>
                        <td>{answerIndex + 1}</td><td>{answer.question.text}</td>
                        <td>{formatPrintAnswer(answer.studentAnswer)}</td><td>{formatPrintAnswer(answer.question.correctAnswer)}</td>
                        <td>{answer.pointsAwarded ?? "—"} / {answer.question.points}</td>
                        <td>{!answer.gradedByTeacher ? "En attente" : answer.isCorrect === true ? "Correcte" : answer.isCorrect === false ? "Incorrecte" : "Corrigée"}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function formatPrintAnswer(value: string | null) {
  if (!value) return "Aucune réponse";
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.join(", ") : String(parsed); }
  catch { return value; }
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return <div className="flex items-center gap-3 rounded-2xl border border-cyan-300/15 bg-[#101a28] p-4 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-300">{icon}</span><div><p className="text-xl font-bold text-white">{value}</p><p className="text-xs text-slate-500">{label}</p></div></div>
}
