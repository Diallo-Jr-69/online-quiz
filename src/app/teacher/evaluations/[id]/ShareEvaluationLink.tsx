"use client"

import { useState } from "react"
import { Check, Copy, Share2 } from "lucide-react"

export function ShareEvaluationLink({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle")

  async function shareOrCopy() {
    setStatus("idle")
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title, text: `Accédez à l’évaluation « ${title} »`, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setStatus("copied")
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return
      try {
        await navigator.clipboard.writeText(url)
        setStatus("copied")
      } catch {
        setStatus("error")
      }
    }
  }

  return (
    <div className="flex shrink-0 flex-col items-stretch gap-1">
      <button type="button" onClick={shareOrCopy} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
        {status === "copied" ? <Check className="h-4 w-4" /> : typeof navigator !== "undefined" && navigator.share ? <Share2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {status === "copied" ? "Lien copié" : "Partager le lien"}
      </button>
      {status === "error" && <span role="status" className="text-xs text-red-600">Impossible de partager le lien. Copiez l’adresse affichée.</span>}
    </div>
  )
}
