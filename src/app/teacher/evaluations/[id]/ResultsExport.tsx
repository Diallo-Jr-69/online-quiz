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

const safeFileName = (value: string) => value.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "evaluation"

export function ResultsExport({ attempts, evaluationTitle }: { attempts: AttemptRow[]; evaluationTitle: string }) {
  async function exportExcel() {
    const ExcelJS = (await import("exceljs")).default
    const workbook = new ExcelJS.Workbook()
    workbook.creator = "Online Quiz"
    workbook.subject = "Résultats de l'évaluation"
    workbook.title = `Résultats - ${evaluationTitle}`
    workbook.created = new Date()

    const graded = attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
    const percentages = graded.map(a => Math.max(0, Math.min(100, Number(a.score) / Number(a.maxScore) * 100)))
    const average = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0
    const passed = percentages.filter(value => value >= 50).length
    const bands = [
      ["0–19 %", percentages.filter(v => v < 20).length],
      ["20–39 %", percentages.filter(v => v >= 20 && v < 40).length],
      ["40–59 %", percentages.filter(v => v >= 40 && v < 60).length],
      ["60–79 %", percentages.filter(v => v >= 60 && v < 80).length],
      ["80–100 %", percentages.filter(v => v >= 80).length],
    ]

    const summary = workbook.addWorksheet("Analyse", { properties: { tabColor: { argb: "FF22D3EE" } } })
    summary.columns = [{ width: 34 }, { width: 22 }, { width: 5 }, { width: 22 }, { width: 18 }]
    summary.mergeCells("A1:E1")
    summary.getCell("A1").value = "ONLINE QUIZ  |  RAPPORT DE RÉSULTATS"
    summary.getCell("A1").font = { name: "Aptos Display", size: 18, bold: true, color: { argb: "FFFFFFFF" } }
    summary.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B1724" } }
    summary.getRow(1).height = 34
    summary.mergeCells("A2:E2")
    summary.getCell("A2").value = evaluationTitle
    summary.getCell("A2").font = { size: 13, bold: true, color: { argb: "FF087E91" } }
    summary.getRow(2).height = 25
    const metrics = [
      ["Participants", attempts.length],
      ["Copies corrigées", graded.length],
      ["Moyenne de la classe", percentages.length ? average / 100 : null],
      ["Taux de réussite (≥ 50 %)", percentages.length ? passed / percentages.length : null],
    ]
    metrics.forEach((row, i) => {
      const r = summary.getRow(4 + i)
      r.getCell(1).value = row[0] as string
      r.getCell(2).value = row[1] as number | null
      r.getCell(1).font = { bold: true, color: { argb: "FF334155" } }
      r.getCell(2).font = { bold: true, color: { argb: "FF0E7490" }, size: 12 }
      r.getCell(1).fill = r.getCell(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFFBFD" } }
      r.height = 23
    })
    summary.getCell("B6").numFmt = "0.0%"
    summary.getCell("B7").numFmt = "0.0%"
    summary.getCell("A10").value = "RÉPARTITION DES NOTES"
    summary.getCell("A10").font = { bold: true, color: { argb: "FF087E91" }, size: 12 }
    summary.getRow(11).values = ["Tranche de note", "Nombre d'étudiants"]
    summary.getRow(11).font = { bold: true, color: { argb: "FFFFFFFF" } }
    summary.getRow(11).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF123047" } }
    bands.forEach((band, i) => { summary.getRow(12 + i).values = band; summary.getRow(12 + i).fill = { type: "pattern", pattern: "solid", fgColor: { argb: i % 2 ? "FFF1F5F9" : "FFFFFFFF" } } })
    summary.getColumn(2).alignment = { horizontal: "center" }
    summary.views = [{ state: "frozen", ySplit: 3 }]

    const sheet = workbook.addWorksheet("Résultats", { properties: { tabColor: { argb: "FF0E7490" } } })
    sheet.columns = [
      { header: "N°", key: "number", width: 7 },
      { header: "Prénom", key: "firstName", width: 22 },
      { header: "Nom", key: "lastName", width: 22 },
      { header: "Matricule", key: "matricule", width: 18 },
      { header: "Note obtenue", key: "score", width: 16 },
      { header: "Note maximale", key: "maxScore", width: 16 },
      { header: "Pourcentage", key: "percentage", width: 15 },
      { header: "Statut", key: "status", width: 23 },
      { header: "Durée (min)", key: "duration", width: 15 },
      { header: "Début", key: "startedAt", width: 22 },
      { header: "Fin", key: "finishedAt", width: 22 },
      { header: "Sortie anticipée", key: "leftEarly", width: 18 },
    ]
    sheet.mergeCells("A1:L1")
    sheet.getCell("A1").value = `ONLINE QUIZ — ${evaluationTitle}`
    sheet.getCell("A1").font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } }
    sheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B1724" } }
    sheet.getRow(1).height = 32
    sheet.mergeCells("A2:L2")
    sheet.getCell("A2").value = `Exporté le ${new Date().toLocaleString("fr-FR")} · ${attempts.length} participant(s)`
    sheet.getCell("A2").font = { italic: true, color: { argb: "FF64748B" } }
    sheet.getRow(2).height = 22
    sheet.getRow(4).values = ["N°", "Prénom", "Nom", "Matricule", "Note obtenue", "Note maximale", "Pourcentage", "Statut", "Durée (min)", "Début", "Fin", "Sortie anticipée"]
    const header = sheet.getRow(4)
    header.height = 28
    header.eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 }
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF123047" } }
      cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true }
      cell.border = { bottom: { style: "medium", color: { argb: "FF22D3EE" } } }
    })
    attempts.forEach((a, index) => {
      const percent = a.score != null && (a.maxScore ?? 0) > 0 ? Number(a.score) / Number(a.maxScore) : null
      const row = sheet.addRow({
        number: index + 1, firstName: a.firstName, lastName: a.lastName, matricule: a.matricule,
        score: a.score, maxScore: a.maxScore, percentage: percent,
        status: a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Soumis automatiquement" : "En cours",
        duration: a.timeSpent == null ? null : Math.round(a.timeSpent / 60),
        startedAt: new Date(a.startedAt).toLocaleString("fr-FR"),
        finishedAt: a.finishedAt ? new Date(a.finishedAt).toLocaleString("fr-FR") : "—",
        leftEarly: a.leftEarly ? "Oui" : "Non",
      })
      row.height = 23
      row.eachCell(cell => {
        cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true }
        cell.border = { bottom: { style: "hair", color: { argb: "FFE2E8F0" } } }
        if (index % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F7FA" } }
      })
      row.getCell(7).numFmt = "0.0%"
      row.getCell(7).alignment = { horizontal: "center", vertical: "middle" }
      row.getCell(8).font = { bold: true, color: { argb: a.status === "COMPLETED" || a.status === "GRADED" ? "FF047857" : a.leftEarly ? "FFBE123C" : "FFB45309" } }
      row.getCell(5).font = { bold: true, color: { argb: "FF0E7490" } }
    })
    sheet.autoFilter = { from: "A4", to: "L4" }
    sheet.views = [{ state: "frozen", ySplit: 4 }]
    sheet.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.25, right: 0.25, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } }
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `resultats-${safeFileName(evaluationTitle)}.xlsx`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  async function exportPdfReport() {
    const { jsPDF } = await import("jspdf")
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" })
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 12
    const graded = attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
    const values = graded.map(a => Math.max(0, Math.min(100, Number(a.score) / Number(a.maxScore) * 100)))
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
    const success = values.length ? values.filter(value => value >= 50).length / values.length * 100 : 0
    const bands = [
      { label: "0–19 %", count: values.filter(v => v < 20).length },
      { label: "20–39 %", count: values.filter(v => v >= 20 && v < 40).length },
      { label: "40–59 %", count: values.filter(v => v >= 40 && v < 60).length },
      { label: "60–79 %", count: values.filter(v => v >= 60 && v < 80).length },
      { label: "80–100 %", count: values.filter(v => v >= 80).length },
    ]
    const navy: [number, number, number] = [15, 35, 58]
    const cyan: [number, number, number] = [8, 145, 178]
    const muted: [number, number, number] = [91, 105, 122]
    const line: [number, number, number] = [218, 226, 235]
    const title = (label: string, y: number) => {
      doc.setFont("helvetica", "bold")
      doc.setFontSize(10)
      doc.setTextColor(...navy)
      doc.text(label, margin, y)
    }
    const drawHeader = (pageLabel: string) => {
      doc.setFillColor(...navy)
      doc.rect(0, 0, pageWidth, 19, "F")
      doc.setTextColor(255, 255, 255)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(11)
      doc.text("ONLINE QUIZ  |  RAPPORT DE RÉSULTATS", margin, 12)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.text(pageLabel, pageWidth - margin, 12, { align: "right" })
    }
    drawHeader("Rapport enseignant")
    doc.setTextColor(...navy)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(18)
    doc.text(doc.splitTextToSize(evaluationTitle, pageWidth - margin * 2), margin, 31)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(...muted)
    doc.text(`Généré le ${new Date().toLocaleString("fr-FR")}  ·  ${attempts.length} participant(s)  ·  ${graded.length} copie(s) corrigée(s)`, margin, 39)

    const cards = [
      { label: "MOYENNE DE LA CLASSE", value: graded.length ? `${average.toFixed(1)} %` : "—", color: [236, 245, 255] as [number, number, number] },
      { label: "TAUX DE RÉUSSITE (≥ 50 %)", value: graded.length ? `${success.toFixed(1)} %` : "—", color: [236, 253, 245] as [number, number, number] },
      { label: "COPIES CORRIGÉES", value: `${graded.length} / ${attempts.length}`, color: [241, 245, 249] as [number, number, number] },
    ]
    const cardGap = 5
    const cardWidth = (pageWidth - margin * 2 - cardGap * 2) / 3
    cards.forEach((card, index) => {
      const x = margin + index * (cardWidth + cardGap)
      doc.setFillColor(...card.color)
      doc.roundedRect(x, 45, cardWidth, 19, 2, 2, "F")
      doc.setTextColor(...muted)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(7)
      doc.text(card.label, x + 4, 52)
      doc.setTextColor(...navy)
      doc.setFontSize(14)
      doc.text(card.value, x + 4, 60)
    })

    title("RÉPARTITION DES NOTES", 73)
    const chartTop = 78
    const chartBottom = 119
    const chartHeight = chartBottom - chartTop
    const chartWidth = pageWidth - margin * 2
    const slot = chartWidth / bands.length
    const maxCount = Math.max(1, ...bands.map(b => b.count))
    doc.setDrawColor(...line)
    doc.line(margin, chartBottom, pageWidth - margin, chartBottom)
    bands.forEach((band, index) => {
      const barWidth = Math.min(24, slot * 0.42)
      const barHeight = band.count ? Math.max(1.5, (band.count / maxCount) * chartHeight) : 0
      const x = margin + index * slot + (slot - barWidth) / 2
      doc.setFillColor(...cyan)
      if (barHeight > 0) doc.roundedRect(x, chartBottom - barHeight, barWidth, barHeight, 1, 1, "F")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(8)
      doc.setTextColor(...navy)
      doc.text(String(band.count), x + barWidth / 2, chartBottom - barHeight - 3, { align: "center" })
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.setTextColor(...muted)
      doc.text(band.label, x + barWidth / 2, chartBottom + 6, { align: "center" })
    })

    title("TABLEAU DES PARTICIPANTS", 137)
    const columns = [
      { label: "N°", width: 9 },
      { label: "PRÉNOM", width: 31 },
      { label: "NOM", width: 31 },
      { label: "MATRICULE", width: 25 },
      { label: "NOTE", width: 22 },
      { label: "STATUT", width: 34 },
      { label: "DURÉE", width: 19 },
      { label: "DÉBUT", width: 38 },
      { label: "FIN", width: 38 },
    ]
    const tableWidth = columns.reduce((sum, col) => sum + col.width, 0)
    const tableX = (pageWidth - tableWidth) / 2
    const rowHeight = 8
    let y = 142
    const drawTableHeader = () => {
      doc.setFillColor(232, 239, 246)
      doc.rect(tableX, y, tableWidth, rowHeight, "F")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6.5)
      doc.setTextColor(...navy)
      let x = tableX
      columns.forEach(col => {
        doc.text(col.label, x + 1.5, y + 5.2)
        x += col.width
      })
      y += rowHeight
    }
    drawTableHeader()
    attempts.forEach((a, index) => {
      if (y > 190) {
        doc.addPage("a4", "landscape")
        drawHeader("Suite du tableau")
        y = 27
        drawTableHeader()
      }
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252)
        doc.rect(tableX, y, tableWidth, rowHeight, "F")
      }
      const status = a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Soumis automatiquement" : "En cours"
      const duration = a.timeSpent == null ? "—" : `${Math.floor(a.timeSpent / 60)} min`
      const cells = [
        String(index + 1), a.firstName || "—", a.lastName || "—", a.matricule || "—",
        a.score == null ? "En attente" : `${a.score}/${a.maxScore ?? "—"}`, status, duration,
        new Date(a.startedAt).toLocaleString("fr-FR"),
        a.finishedAt ? new Date(a.finishedAt).toLocaleString("fr-FR") : "—",
      ]
      doc.setFont("helvetica", "normal")
      doc.setFontSize(6.5)
      doc.setTextColor(...navy)
      let x = tableX
      cells.forEach((value, cellIndex) => {
        const maxWidth = columns[cellIndex].width - 3
        const text = doc.splitTextToSize(String(value), maxWidth)[0] || ""
        doc.text(text, x + 1.5, y + 5.2)
        x += columns[cellIndex].width
      })
      doc.setDrawColor(...line)
      doc.line(tableX, y + rowHeight, tableX + tableWidth, y + rowHeight)
      y += rowHeight
    })
    const pageCount = doc.getNumberOfPages()
    for (let page = 1; page <= pageCount; page++) {
      doc.setPage(page)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.setTextColor(...muted)
      doc.text(`Online Quiz · ${evaluationTitle}`, margin, 204)
      doc.text(`Page ${page}/${pageCount}`, pageWidth - margin, 204, { align: "right" })
    }
    doc.save(`rapport-resultats-${safeFileName(evaluationTitle)}.pdf`)
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <button type="button" onClick={exportExcel} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
        <Download className="h-4 w-4" /> Télécharger Excel (.xlsx)
      </button>
      <button type="button" onClick={exportPdfReport} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"><Download className="h-4 w-4" /> Rapport PDF (avec graphiques)</button>
      <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
        <Printer className="h-4 w-4" /> Imprimer
      </button>
    </div>
  )
}
