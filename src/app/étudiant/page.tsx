"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight, BookOpen, GraduationCap, ShieldCheck, KeyRound } from "lucide-react"

export default function EtudiantPage() {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  function continueToEvaluation(e: React.FormEvent) {
    e.preventDefault()
    const value = code.trim()
    if (!value) {
      setError("Saisissez le code communiqué par votre enseignant.")
      return
    }
    router.push(`/e/${encodeURIComponent(value)}`)
  }

  return (
    <main className="relative flex min-h-[calc(100vh-65px)] items-center justify-center overflow-hidden bg-[#07090e] px-4 py-10 text-slate-100 sm:py-14">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl"/>
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl"/>
      <div className="relative w-full max-w-xl">
        <div className="mb-7 flex justify-center">
          <Link href="/" className="inline-flex items-center gap-3 text-lg font-extrabold tracking-wide text-cyan-200"><span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/10"><BookOpen size={22}/></span>ONLINE QUIZ</Link>
        </div>
        <section className="rounded-3xl border border-cyan-300/15 bg-[#0e131d]/95 p-6 shadow-2xl shadow-black/30 sm:p-9">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-cyan-300/15 bg-cyan-300/10 text-cyan-200"><GraduationCap size={28}/></div>
          <div className="mt-5 text-center">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-cyan-300">Espace étudiant</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Accéder à une évaluation</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">Saisissez le code d’accès transmis par votre enseignant pour rejoindre votre évaluation.</p>
          </div>
          <form onSubmit={continueToEvaluation} className="mt-8 space-y-4">
            <div>
              <label htmlFor="evaluation-code" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-300"><KeyRound size={15} className="text-cyan-300"/> Code d’accès</label>
              <input id="evaluation-code" value={code} onChange={e => { setCode(e.target.value); setError("") }} autoComplete="off" spellCheck={false} placeholder="Saisir le code de l’évaluation" className="w-full rounded-xl border border-slate-700 bg-[#080c13] px-4 py-4 text-center font-mono text-lg tracking-[.12em] text-white outline-none transition placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-slate-600 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/10"/>
              {error && <p role="alert" className="mt-2 text-sm text-rose-300">{error}</p>}
            </div>
            <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-200 focus:ring-offset-2 focus:ring-offset-[#0e131d]">Continuer vers l’évaluation <ArrowRight size={17}/></button>
          </form>
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-800 bg-[#090e16] p-4"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-300"/><p className="text-xs leading-5 text-slate-400">Vérifiez le code fourni par votre enseignant. Si vous ne l’avez pas reçu, contactez-le avant de commencer.</p></div>
        </section>
        <p className="mt-6 text-center text-sm text-slate-500"><Link href="/" className="transition hover:text-cyan-200">Retour à l’accueil</Link></p>
      </div>
    </main>
  )
}
