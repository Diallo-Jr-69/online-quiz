import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { BookOpen, ArrowLeft, Users, ClipboardList } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { GradeOpenQuestions } from "./GradeOpenQuestions"

export default async function EvaluationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/auth/login")

  const { id } = await params
  const teacherId = (session.user as any).id

  const evaluation = await prisma.evaluation.findFirst({
    where: { id, teacherId },
    include: {
      questions: { orderBy: { order: "asc" } },
      attempts: {
        orderBy: { startedAt: "desc" },
        include: {
          answers: {
            include: { question: true },
          },
        },
      },
    },
  })

  if (!evaluation) notFound()

  const baseUrl = process.env.NEXTAUTH_URL || "https://online-quiz.vercel.app"
  const shareLink = `${baseUrl}/e/${evaluation.slug}`

  const toGrade = evaluation.attempts.flatMap((a) =>
    a.answers
      .filter((ans) => ans.question.type === "OPEN" && !ans.gradedByTeacher)
      .map((ans) => ({
        answerId: ans.id,
        attemptId: a.id,
        studentName: `${a.studentFirstName} ${a.studentName}`,
        matricule: a.matricule,
        questionText: ans.question.text,
        studentAnswer: ans.studentAnswer || "",
        maxPoints: ans.question.points,
      }))
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/teacher" className="text-slate-500 hover:text-indigo-600">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <Link href="/teacher" className="font-bold text-indigo-700 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Online Quiz
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">{evaluation.title}</h1>
          <p className="text-slate-600 mt-1">
            {evaluation.level && `${evaluation.level} · `}
            {evaluation.questions.length} questions · {evaluation.attempts.length} participants
          </p>
          <div className="mt-4 p-3 bg-indigo-50 rounded-lg flex items-center justify-between gap-4">
            <div className="text-sm">
              <span className="font-medium text-indigo-800">Lien à partager :</span>{" "}
              <code className="text-indigo-700">{shareLink}</code>
            </div>
          </div>
        </div>

        {toGrade.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ClipboardList className="w-5 h-5" />
              Copies à corriger ({toGrade.length})
            </h2>
            <GradeOpenQuestions items={toGrade} evaluationId={evaluation.id} />
          </section>
        )}

        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Participants ({evaluation.attempts.length})
          </h2>

          {evaluation.attempts.length === 0 ? (
            <div className="bg-white rounded-xl border p-8 text-center text-slate-500">
              Aucun étudiant n&apos;a encore passé cette évaluation
            </div>
          ) : (
            <div className="bg-white rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Étudiant</th>
                    <th className="text-left px-4 py-3 font-medium">Matricule</th>
                    <th className="text-left px-4 py-3 font-medium">Note</th>
                    <th className="text-left px-4 py-3 font-medium">Statut</th>
                    <th className="text-left px-4 py-3 font-medium">Temps</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluation.attempts.map((a) => (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="px-4 py-3">{a.studentFirstName} {a.studentName}</td>
                      <td className="px-4 py-3">{a.matricule}</td>
                      <td className="px-4 py-3 font-medium">
                        {a.score != null ? `${a.score} / ${a.maxScore}` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                          a.status === "COMPLETED" || a.status === "GRADED"
                            ? "bg-green-50 text-green-700"
                            : a.leftEarly
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}>
                          {a.status === "COMPLETED" || a.status === "GRADED"
                            ? "Terminé"
                            : a.leftEarly
                            ? "Sorti avant"
                            : "En cours"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {a.timeSpent != null ? `${Math.floor(a.timeSpent / 60)} min` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
