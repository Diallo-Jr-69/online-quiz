"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react"

export default function EtudiantPage() {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  function continueToEvaluation(e: React.FormEvent) {
    e.preventDefault()
    const value = code.trim()
    if (!value) {
      setError("Saisissez le code de votre évaluation.")
      return
    }
    router.push(`/e/${encodeURIComponent(value)}`)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl text-indigo-700">
            <BookOpen className="h-7 w-7" /> Online Quiz
          </Link>
        </div>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
            <GraduationCap className="h-7 w-7" />
          </span>
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Espace étudiant</p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">Rejoindre une évaluation</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">Saisissez le code de partage communiqué par votre enseignant pour accéder à votre évaluation.</p>
          </div>
          <form onSubmit={continueToEvaluation} className="mt-7 space-y-4">
            <div>
              <label htmlFor="evaluation-code" className="mb-2 block text-sm font-medium text-slate-700">Code de l’évaluation</label>
              <input id="evaluation-code" value={code} onChange={e => { setCode(e.target.value); setError("") }} autoComplete="off" placeholder="Ex. : ABC123" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-lg tracking-widest outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700">
              Accéder à l’évaluation <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">Vous devez disposer du code fourni par votre enseignant.</p>
        </section>
        <p className="mt-6 text-center text-sm text-slate-500"><Link href="/" className="font-medium text-indigo-600 hover:underline">Retour à l’accueil</Link></p>
      </div>
    </main>
  )
}
