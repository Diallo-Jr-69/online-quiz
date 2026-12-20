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
    const graded = attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
    const percentages = graded.map(a => (Number(a.score) / Number(a.maxScore)) * 100)
    const average = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0
    const passed = percentages.filter(value => value >= 50).length
    const distribution = [["0–19 %",0,20],["20–39 %",20,40],["40–59 %",40,60],["60–79 %",60,80],["80–100 %",80,101]].map(([label,min,max]) => [label, percentages.filter(value => value >= Number(min) && value < Number(max)).length])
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
    const summary = [[], ["INDICATEURS DE RÉSULTATS"], ["Copies corrigées", graded.length], ["Moyenne des notes (%)", average.toFixed(1)], ["Taux de réussite (note ≥ 50 %)", graded.length ? ((passed / graded.length) * 100).toFixed(1) + " %" : "—"], [], ["RÉPARTITION DES NOTES"], ["Tranche de note", "Nombre d’étudiants"], ...distribution]
    const csv = [headers, ...rows, ...summary].map(row => row.map(escape).join(";")).join("\r\n")
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" })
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

  async function exportPdfReport() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const graded = attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0);
    const values = graded.map(a => Math.max(0, Math.min(100, Number(a.score) / Number(a.maxScore) * 100)));
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
    const success = values.length ? values.filter(value => value >= 50).length / values.length * 100 : 0;
    const bands = [
      { label: "0–19 %", count: values.filter(v => v < 20).length },
      { label: "20–39 %", count: values.filter(v => v >= 20 && v < 40).length },
      { label: "40–59 %", count: values.filter(v => v >= 40 && v < 60).length },
      { label: "60–79 %", count: values.filter(v => v >= 60 && v < 80).length },
      { label: "80–100 %", count: values.filter(v => v >= 80).length },
    ];
    doc.setFontSize(18);
    doc.text("Rapport des résultats", 14, 18);
    doc.setFontSize(11);
    doc.text(evaluationTitle, 14, 26);
    doc.setFontSize(10);
    doc.text(`Copies corrigées : ${graded.length}/${attempts.length}`, 14, 38);
    doc.text(`Moyenne : ${average.toFixed(1)} %`, 80, 38);
    doc.text(`Taux de réussite (≥ 50 %) : ${success.toFixed(1)} %`, 140, 38);
    doc.setFontSize(12);
    doc.text("Répartition des notes", 14, 53);
    const maxCount = Math.max(1, ...bands.map(b => b.count));
    const baseY = 125;
    bands.forEach((band, index) => {
      const x = 25 + index * 48;
      const height = band.count / maxCount * 55;
      doc.setFillColor(48, 105, 190);
      doc.rect(x, baseY - height, 24, height, "F");
      doc.setFontSize(9);
      doc.setTextColor(35, 45, 60);
      doc.text(String(band.count), x + 12, baseY - height - 4, { align: "center" });
      doc.text(band.label, x + 12, baseY + 7, { align: "center" });
    });
    doc.setDrawColor(190, 200, 215);
    doc.line(18, baseY, 250, baseY);
    doc.addPage();
    doc.setFontSize(16);
    doc.text("Tableau des participants", 14, 18);
    const columns = ["N°", "Prénom", "Nom", "Matricule", "Note", "Statut", "Durée"];
    const widths = [12, 38, 38, 35, 28, 38, 25];
    let y = 30;
    const drawRow = (row: string[], header = false) => {
      let x = 14;
      doc.setFontSize(header ? 9 : 8);
      row.forEach((cell, i) => {
        const lines = doc.splitTextToSize(String(cell ?? ""), widths[i] - 3);
        doc.text(lines.slice(0, 2), x + 1.5, y + 5);
        x += widths[i];
      });
      y += header ? 10 : 9;
      doc.setDrawColor(220, 225, 232);
      doc.line(14, y, 228, y);
    };
    drawRow(columns, true);
    attempts.forEach((a, index) => {
      if (y > 185) { doc.addPage(); y = 20; drawRow(columns, true); }
      drawRow([
        String(index + 1), a.firstName, a.lastName, a.matricule,
        a.score == null ? "En attente" : `${a.score}/${a.maxScore ?? "—"}`,
        a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Sortie anticipée" : "En cours",
        a.timeSpent == null ? "—" : `${Math.floor(a.timeSpent / 60)} min`,
      ]);
    });
    const safeName = evaluationTitle.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase();
    doc.save(`rapport-resultats-${safeName || "evaluation"}.pdf`);
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <button type="button" onClick={exportCsv} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
        <Download className="h-4 w-4" /> Exporter Excel / CSV
      </button>
      <button type="button" onClick={exportPdfReport} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"><Download className="h-4 w-4" /> Rapport PDF (avec graphiques)</button>
      <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
        <Printer className="h-4 w-4" /> Imprimer
      </button>
    </div>
  )
}
