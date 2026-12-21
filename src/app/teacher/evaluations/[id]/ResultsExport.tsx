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
    // Insert a real chart image in the workbook so the Excel export keeps the visual report.
    const chartCanvas = document.createElement("canvas")
    chartCanvas.width = 1200
    chartCanvas.height = 480
    const chartContext = chartCanvas.getContext("2d")
    if (chartContext) {
      chartContext.fillStyle = "#ffffff"
      chartContext.fillRect(0, 0, chartCanvas.width, chartCanvas.height)
      const left = 75, right = 1150, top = 55, bottom = 390
      const maxCount = Math.max(1, ...bands.map(b => Number(b[1])))
      for (let tick = 0; tick <= 4; tick++) {
        const y = bottom - (bottom - top) * tick / 4
        chartContext.strokeStyle = "#e2e8f0"
        chartContext.beginPath(); chartContext.moveTo(left, y); chartContext.lineTo(right, y); chartContext.stroke()
      }
      const slot = (right - left) / bands.length
      bands.forEach((band, index) => {
        const count = Number(band[1])
        const barWidth = Math.min(130, slot * 0.5)
        const barHeight = count ? Math.max(4, count / maxCount * (bottom - top)) : 0
        const x = left + index * slot + (slot - barWidth) / 2
        const y = bottom - barHeight
        chartContext.fillStyle = "#0891b2"
        if (barHeight) chartContext.fillRect(x, y, barWidth, barHeight)
        chartContext.fillStyle = "#0f233a"
        chartContext.font = "bold 24px Arial"
        chartContext.textAlign = "center"
        chartContext.fillText(String(count), x + barWidth / 2, Math.max(35, y - 12))
        chartContext.font = "20px Arial"
        chartContext.fillStyle = "#475569"
        chartContext.fillText(String(band[0]), x + barWidth / 2, 435)
      })
      const imageId = workbook.addImage({ base64: chartCanvas.toDataURL("image/png"), extension: "png" })
      summary.addImage(imageId, { tl: { col: 0, row: 18 }, ext: { width: 780, height: 312 } })
    }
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
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 14
    const contentWidth = pageWidth - margin * 2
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
    const drawHeader = (label: string) => {
      doc.setFillColor(255, 255, 255)
      doc.rect(0, 0, pageWidth, pageHeight, "F")
      doc.setFillColor(...navy)
      doc.rect(0, 0, pageWidth, 16, "F")
      doc.setTextColor(255, 255, 255)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(9)
      doc.text("ONLINE QUIZ  |  RAPPORT DE RÉSULTATS", margin, 10)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.text(label, pageWidth - margin, 10, { align: "right" })
    }
    const drawFooter = (page: number, total: number) => {
      doc.setDrawColor(...line)
      doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.setTextColor(...muted)
      doc.text("Online Quiz · Document destiné à l’enseignant", margin, pageHeight - 8)
      doc.text(`Page ${page}/${total}`, pageWidth - margin, pageHeight - 8, { align: "right" })
    }

    drawHeader("Synthèse")
    doc.setTextColor(...navy)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(19)
    const titleLines = doc.splitTextToSize(evaluationTitle, contentWidth)
    doc.text(titleLines, margin, 29)
    const titleBottom = 29 + titleLines.length * 8
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(...muted)
    doc.text(`Généré le ${new Date().toLocaleString("fr-FR")} · ${attempts.length} participant(s) · ${graded.length} copie(s) corrigée(s)`, margin, titleBottom + 2)

    const cardY = titleBottom + 10
    const gap = 4
    const cardWidth = (contentWidth - gap * 2) / 3
    const cards = [
      { label: "MOYENNE DE LA CLASSE", value: graded.length ? `${average.toFixed(1)} %` : "—", fill: [239, 246, 255] as [number, number, number], color: [29, 78, 216] as [number, number, number] },
      { label: "TAUX DE RÉUSSITE (≥ 50 %)", value: graded.length ? `${success.toFixed(1)} %` : "—", fill: [236, 253, 245] as [number, number, number], color: [4, 120, 87] as [number, number, number] },
      { label: "COPIES CORRIGÉES", value: `${graded.length} / ${attempts.length}`, fill: [241, 245, 249] as [number, number, number], color: navy },
    ]
    cards.forEach((card, index) => {
      const x = margin + index * (cardWidth + gap)
      doc.setFillColor(...card.fill)
      doc.roundedRect(x, cardY, cardWidth, 23, 2, 2, "F")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6.2)
      doc.setTextColor(...muted)
      doc.text(card.label, x + 3, cardY + 7)
      doc.setFontSize(14)
      doc.setTextColor(...card.color)
      doc.text(card.value, x + 3, cardY + 18)
    })

    const chartTitleY = cardY + 36
    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(...navy)
    doc.text("Répartition des notes", margin, chartTitleY)
    const chartTop = chartTitleY + 10
    const chartBottom = chartTop + 59
    const chartLeft = margin + 9
    const chartRight = pageWidth - margin - 4
    const chartHeight = chartBottom - chartTop
    const maxCount = Math.max(1, ...bands.map(b => b.count))
    for (let tick = 0; tick <= 4; tick++) {
      const yy = chartBottom - chartHeight * tick / 4
      doc.setDrawColor(232, 237, 243)
      doc.line(chartLeft, yy, chartRight, yy)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(6)
      doc.setTextColor(...muted)
      doc.text(String(Math.round(maxCount * tick / 4)), chartLeft - 3, yy + 1, { align: "right" })
    }
    const slot = (chartRight - chartLeft) / bands.length
    bands.forEach((band, index) => {
      const barWidth = Math.min(19, slot * 0.48)
      const barHeight = band.count ? Math.max(1, band.count / maxCount * chartHeight) : 0
      const x = chartLeft + index * slot + (slot - barWidth) / 2
      const yy = chartBottom - barHeight
      if (barHeight > 0) {
        doc.setFillColor(...cyan)
        doc.roundedRect(x, yy, barWidth, barHeight, 1, 1, "F")
      }
      doc.setFont("helvetica", "bold")
      doc.setFontSize(8)
      doc.setTextColor(...navy)
      doc.text(String(band.count), x + barWidth / 2, Math.max(chartTop + 4, yy - 2), { align: "center" })
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.setTextColor(...muted)
      doc.text(band.label, x + barWidth / 2, chartBottom + 7, { align: "center" })
    })
    if (!graded.length) {
      doc.setFont("helvetica", "italic")
      doc.setFontSize(8)
      doc.setTextColor(...muted)
      doc.text("Aucune copie corrigée disponible pour établir la répartition.", margin, chartBottom + 19)
    }
    drawFooter(1, 2)

    doc.addPage("a4", "portrait")
    drawHeader("Résultats des participants")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(15)
    doc.setTextColor(...navy)
    doc.text("Tableau des participants", margin, 29)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(...muted)
    doc.text(`${attempts.length} participant(s) · ${evaluationTitle}`, margin, 36)

    const columns = [
      { label: "N°", width: 8 }, { label: "PRÉNOM", width: 25 }, { label: "NOM", width: 24 },
      { label: "MATRICULE", width: 20 }, { label: "NOTE", width: 17 }, { label: "STATUT", width: 29 },
      { label: "DURÉE", width: 15 }, { label: "DÉBUT", width: 23 }, { label: "FIN", width: 23 },
    ]
    const tableWidth = columns.reduce((sum, col) => sum + col.width, 0)
    const tableX = (pageWidth - tableWidth) / 2
    const rowHeight = 9
    let y = 43
    const drawTableHeader = () => {
      doc.setFillColor(232, 239, 246)
      doc.rect(tableX, y, tableWidth, rowHeight, "F")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6)
      doc.setTextColor(...navy)
      let x = tableX
      columns.forEach(col => { doc.text(col.label, x + 1.2, y + 5.8); x += col.width })
      y += rowHeight
    }
    drawTableHeader()
    attempts.forEach((a, index) => {
      if (y > pageHeight - 22) {
        doc.addPage("a4", "portrait")
        drawHeader("Suite des résultats")
        y = 25
        drawTableHeader()
      }
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252)
        doc.rect(tableX, y, tableWidth, rowHeight, "F")
      }
      const status = a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Soumis auto." : "En cours"
      const duration = a.timeSpent == null ? "—" : `${Math.floor(a.timeSpent / 60)} min`
      const dateText = (value: string | null) => value ? new Date(value).toLocaleDateString("fr-FR") + " " + new Date(value).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "—"
      const cells = [String(index + 1), a.firstName || "—", a.lastName || "—", a.matricule || "—", a.score == null ? "En attente" : `${a.score}/${a.maxScore ?? "—"}`, status, duration, dateText(a.startedAt), dateText(a.finishedAt)]
      doc.setFont("helvetica", "normal")
      doc.setFontSize(6.2)
      doc.setTextColor(...navy)
      let x = tableX
      cells.forEach((value, cellIndex) => {
        const text = doc.splitTextToSize(String(value), columns[cellIndex].width - 2.4)[0] || ""
        doc.text(text, x + 1.2, y + 5.8)
        x += columns[cellIndex].width
      })
      doc.setDrawColor(...line)
      doc.line(tableX, y + rowHeight, tableX + tableWidth, y + rowHeight)
      y += rowHeight
    })
    const totalPages = doc.getNumberOfPages()
    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page)
      drawFooter(page, totalPages)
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
