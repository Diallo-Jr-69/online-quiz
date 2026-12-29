"use client"

import { useState } from "react"
import { Check, Copy, Share2 } from "lucide-react"

export function ShareEvaluationLink({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle")
  const [sharing, setSharing] = useState(false)

  async function copyLink() {
    setStatus("idle")
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
      } else {
        const input = document.createElement("textarea")
        input.value = url
        input.setAttribute("readonly", "")
        input.style.position = "fixed"
        input.style.opacity = "0"
        document.body.appendChild(input)
        input.select()
        const copied = document.execCommand("copy")
        input.remove()
        if (!copied) throw new Error("Copy failed")
      }
      setStatus("copied")
      window.setTimeout(() => setStatus("idle"), 2600)
    } catch {
      setStatus("error")
    }
  }

  async function shareLink() {
    setStatus("idle")
    if (typeof navigator !== "undefined" && navigator.share) {
      setSharing(true)
      try {
        // N'envoyer que l'URL : aucun titre ni texte ne sera ajouté au contenu partagé.
        await navigator.share({ url })
      } catch (error) {
        if (!(error instanceof Error && error.name === "AbortError")) {
          setStatus("error")
        }
      } finally {
        setSharing(false)
      }
      return
    }
    await copyLink()
  }

  return (
    <div className="share-evaluation-actions flex shrink-0 flex-col items-stretch gap-2">
      <button
        type="button"
        onClick={shareLink}
        disabled={sharing}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
      >
        <Share2 className="h-4 w-4" />
        {sharing ? "Ouverture du partage…" : "Partager le lien"}
      </button>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        {status === "copied" ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
        {status === "copied" ? "Lien copié uniquement" : "Copier le lien"}
      </button>
      {status === "error" && (
        <span role="status" className="max-w-56 text-xs font-medium text-red-600">
          Impossible de copier ou partager le lien. Réessayez.
        </span>
      )}
      <span className="sr-only">{title}</span>
    </div>
  )
}
