"use client"

import { Download, Printer } from "lucide-react"

type AttemptRow = {
  firstName: string
  lastName: string
  matricule: string
  score: number | null
  maxScore: number | null
  status: string
  timeSpent: number | null
  startedAt: string
  finishedAt: string | null
  leftEarly: boolean
}

export function ResultsExport({ attempts, evaluationTitle }: { attempts: AttemptRow[]; evaluationTitle: string }) {
  function exportCsv() {
    const headers = ["N°", "Prénom", "Nom", "Matricule", "Note obtenue", "Note maximale", "Statut", "Durée (minutes)", "Date de début", "Date de fin", "Sortie anticipée"]
    const rows = attempts.map((a, index) => [
      index + 1,
      a.firstName,
      a.lastName,
      a.matricule,
      a.score ?? "",
      a.maxScore ?? "",
      a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Sorti avant" : "En cours",
      a.timeSpent == null ? "" : Math.floor(a.timeSpent / 60),
      new Date(a.startedAt).toLocaleString("fr-FR"),
      a.finishedAt ? new Date(a.finishedAt).toLocaleString("fr-FR") : "",
      a.leftEarly ? "Oui" : "Non",
    ])
    const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`
    const csv = [headers, ...rows].map(row => row.map(escape).join(";")).join("\r\n")
    const blob = new Blob(["\\uFEFF", csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    const safeName = evaluationTitle.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase()
    link.href = url
    link.download = `resultats-${safeName || "evaluation"}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <button type="button" onClick={exportCsv} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
        <Download className="h-4 w-4" /> Exporter Excel / CSV
      </button>
      <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
        <Printer className="h-4 w-4" /> Imprimer
      </button>
    </div>
  )
}
