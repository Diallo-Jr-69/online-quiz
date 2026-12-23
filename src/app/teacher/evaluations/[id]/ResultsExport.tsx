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
    summary.getCell("A1").font = { name: "Aptos Display", size: 16, bold: true, color: { argb: "FF172033" } }
    summary.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFFFF" } }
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
      r.getCell(1).fill = r.getCell(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFFFF" } }
      r.height = 23
    })
    summary.getCell("B6").numFmt = "0.0%"
    summary.getCell("B7").numFmt = "0.0%"
    summary.getCell("A10").value = "Répartition des notes"
    summary.getCell("A10").font = { bold: true, color: { argb: "FF334155" }, size: 12 }
    summary.spliceRows(11, 6)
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
      summary.addImage(imageId, { tl: { col: 0, row: 11 }, ext: { width: 780, height: 312 } })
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
    sheet.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalDpi: 300, verticalDpi: 300, margins: { left: 0.35, right: 0.35, top: 0.55, bottom: 0.55, header: 0.25, footer: 0.25 } }
    sheet.pageSetup.printTitlesRow = "1:4"
    sheet.headerFooter.oddFooter = "&LOnline Quiz&CConfidentiel&RPage &P / &N"
    sheet.properties.defaultRowHeight = 22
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
    const margin = 12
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
    const ink: [number, number, number] = [35, 42, 52]
    const muted: [number, number, number] = [105, 114, 126]
    const rule: [number, number, number] = [220, 226, 233]
    const blue: [number, number, number] = [53, 111, 189]
    const drawFooter = (page: number, total: number) => {
      doc.setDrawColor(...rule)
      doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.setTextColor(...muted)
      doc.text("© Online Quiz · Tous droits réservés", margin, pageHeight - 8)
      doc.text(`Page ${page}/${total}`, pageWidth - margin, pageHeight - 8, { align: "right" })
    }

    // Page 1 : synthèse et diagramme, sans encadrés décoratifs.
    doc.setFillColor(255, 255, 255)
    doc.rect(0, 0, pageWidth, pageHeight, "F")
    doc.setTextColor(...ink)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.text("Rapport des résultats", margin, 15)
    doc.setFontSize(7)
    doc.setTextColor(...muted)
    doc.text(evaluationTitle, margin, 22)

    const metricY = 34
    const metricGap = 5
    const metricWidth = (contentWidth - metricGap * 2) / 3
    const metrics = [
      { label: "Copies corrigées", value: `${graded.length}/${attempts.length}` },
      { label: "Moyenne", value: graded.length ? `${average.toFixed(1)} %` : "—" },
      { label: "Taux de réussite (≥ 50 %)", value: graded.length ? `${success.toFixed(1)} %` : "—" },
    ]
    metrics.forEach((metric, index) => {
      const x = margin + index * (metricWidth + metricGap)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.setTextColor(...muted)
      doc.text(metric.label, x, metricY)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(10)
      doc.setTextColor(...ink)
      doc.text(metric.value, x, metricY + 7)
    })

    const chartTitleY = 57
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(...ink)
    doc.text("Répartition des notes", margin, chartTitleY)
    const chartTop = chartTitleY + 12
    const chartBottom = chartTop + 62
    const chartLeft = margin + 8
    const chartRight = pageWidth - margin - 4
    const chartHeight = chartBottom - chartTop
    const maxCount = Math.max(1, ...bands.map(b => b.count))
    for (let tick = 0; tick <= 4; tick++) {
      const yy = chartBottom - chartHeight * tick / 4
      doc.setDrawColor(235, 238, 242)
      doc.line(chartLeft, yy, chartRight, yy)
    }
    const slot = (chartRight - chartLeft) / bands.length
    bands.forEach((band, index) => {
      const barWidth = Math.min(18, slot * 0.48)
      const barHeight = band.count ? Math.max(1.2, band.count / maxCount * chartHeight) : 0
      const x = chartLeft + index * slot + (slot - barWidth) / 2
      const yy = chartBottom - barHeight
      if (barHeight > 0) {
        doc.setFillColor(...blue)
        doc.rect(x, yy, barWidth, barHeight, "F")
      }
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      doc.setTextColor(...ink)
      doc.text(String(band.count), x + barWidth / 2, Math.max(chartTop + 4, yy - 2), { align: "center" })
      doc.setTextColor(...muted)
      doc.text(band.label, x + barWidth / 2, chartBottom + 7, { align: "center" })
    })
    if (!graded.length) {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.setTextColor(...muted)
      doc.text("Aucune copie corrigée disponible pour établir la répartition.", margin, chartBottom + 18)
    }

    // Page 2 : tableau des participants, sans carte ni texte d'aide mobile.
    doc.addPage("a4", "portrait")
    doc.setFillColor(255, 255, 255)
    doc.rect(0, 0, pageWidth, pageHeight, "F")
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.setTextColor(...ink)
    doc.text("Tableau des participants", margin, 18)
    doc.setFontSize(7)
    doc.setTextColor(...muted)
    doc.text(`${attempts.length} participant(s) · ${evaluationTitle}`, margin, 25)

    const columns = [
      { label: "N°", width: 8 }, { label: "PRÉNOM", width: 25 }, { label: "NOM", width: 24 },
      { label: "MATRICULE", width: 20 }, { label: "NOTE", width: 17 }, { label: "STATUT", width: 29 },
      { label: "DURÉE", width: 15 }, { label: "DÉBUT", width: 23 }, { label: "FIN", width: 23 },
    ]
    const tableWidth = columns.reduce((sum, col) => sum + col.width, 0)
    const tableX = (pageWidth - tableWidth) / 2
    const rowHeight = 9
    let y = 33
    const drawTableHeader = () => {
      doc.setDrawColor(...rule)
      doc.line(tableX, y, tableX + tableWidth, y)
      doc.line(tableX, y + rowHeight, tableX + tableWidth, y + rowHeight)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6)
      doc.setTextColor(...muted)
      let x = tableX
      columns.forEach(col => { doc.text(col.label, x + 1.2, y + 5.8); x += col.width })
      y += rowHeight
    }
    drawTableHeader()
    attempts.forEach((a, index) => {
      if (y > pageHeight - 22) {
        doc.addPage("a4", "portrait")
        doc.setFillColor(255, 255, 255)
        doc.rect(0, 0, pageWidth, pageHeight, "F")
        y = 18
        drawTableHeader()
      }
      const status = a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Soumis auto." : "En cours"
      const duration = a.timeSpent == null ? "—" : `${Math.floor(a.timeSpent / 60)} min`
      const dateText = (value: string | null) => value ? new Date(value).toLocaleDateString("fr-FR") + " " + new Date(value).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "—"
      const cells = [String(index + 1), a.firstName || "—", a.lastName || "—", a.matricule || "—", a.score == null ? "En attente" : `${a.score}/${a.maxScore ?? "—"}`, status, duration, dateText(a.startedAt), dateText(a.finishedAt)]
      doc.setFont("helvetica", "normal")
      doc.setFontSize(6.2)
      doc.setTextColor(...ink)
      let x = tableX
      cells.forEach((value, cellIndex) => {
        const text = doc.splitTextToSize(String(value), columns[cellIndex].width - 2.4)[0] || ""
        doc.text(text, x + 1.2, y + 5.8)
        x += columns[cellIndex].width
      })
      doc.setDrawColor(...rule)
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

  function exportWordReport() {
    const graded = attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
    const percentages = graded.map(a => Math.max(0, Math.min(100, Number(a.score) / Number(a.maxScore) * 100)))
    const average = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0
    const success = percentages.length ? percentages.filter(value => value >= 50).length / percentages.length * 100 : 0
    const bands = [["0–19 %", percentages.filter(v => v < 20).length], ["20–39 %", percentages.filter(v => v >= 20 && v < 40).length], ["40–59 %", percentages.filter(v => v >= 40 && v < 60).length], ["60–79 %", percentages.filter(v => v >= 60 && v < 80).length], ["80–100 %", percentages.filter(v => v >= 80).length]]
    const esc = (value: unknown) => String(value ?? "—").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!))
    const date = (value: string | null) => value ? new Date(value).toLocaleString("fr-FR") : "—"
    const rows = attempts.map((a, i) => `<tr><td>${i + 1}</td><td>${esc(a.firstName)}</td><td>${esc(a.lastName)}</td><td>${esc(a.matricule)}</td><td class="score">${a.score == null ? "En attente" : esc(a.score) + " / " + esc(a.maxScore)}</td><td>${a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : a.leftEarly ? "Soumis automatiquement" : "En cours"}</td><td>${a.timeSpent == null ? "—" : Math.floor(a.timeSpent / 60) + " min"}</td><td>${esc(date(a.startedAt))}</td><td>${esc(date(a.finishedAt))}</td></tr>`).join("")
    const maxBand = Math.max(1, ...bands.map(b => Number(b[1])))
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Rapport - ${esc(evaluationTitle)}</title><style>
@page{size:A4 portrait;margin:16mm 14mm 17mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#202b3c;font-size:10pt;line-height:1.4;margin:0}
h1{font-size:19pt;margin:0 0 5mm}h2{font-size:13pt;margin:0 0 5mm;font-weight:600}.brand{font-size:8pt;letter-spacing:1.5px;color:#087e91;font-weight:bold;margin-bottom:3mm}.meta,.table-meta{color:#64748b;font-size:8pt;margin-bottom:8mm}
.metrics{display:flex;gap:12mm;margin:8mm 0 12mm}.metric{flex:1}.label{font-size:8pt;color:#64748b}.value{font-size:16pt;font-weight:bold;margin-top:2mm}
.chart{display:flex;align-items:flex-end;gap:8mm;height:55mm;margin:8mm 0 3mm;border-bottom:1px solid #cbd5e1;padding:0 5mm}.bar-wrap{flex:1;text-align:center;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2mm}.bar{width:65%;background:#356fbd;min-height:1mm}.count{font-weight:bold;font-size:9pt}.band{font-size:8pt;color:#64748b}
.page-break{page-break-before:always;break-before:page}.table-title{margin-bottom:2mm}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:7.5pt}thead{display:table-header-group}tr{page-break-inside:avoid;break-inside:avoid}th{background:#eaf0f6;text-align:left;font-weight:bold}th,td{border-bottom:1px solid #dce3eb;padding:6px 5px;vertical-align:top;overflow-wrap:anywhere}tbody tr:nth-child(even){background:#f7f9fc}.score{font-weight:bold;color:#087e91}.footer{margin-top:8mm;border-top:1px solid #dce3eb;padding-top:3mm;color:#64748b;font-size:8pt}
</style></head><body><div class="brand">ONLINE QUIZ · RAPPORT DE RÉSULTATS</div><h1>${esc(evaluationTitle)}</h1><div class="meta">Document généré le ${esc(new Date().toLocaleString("fr-FR"))} · ${attempts.length} participant(s)</div>
<div class="metrics"><div class="metric"><div class="label">Copies corrigées</div><div class="value">${graded.length}/${attempts.length}</div></div><div class="metric"><div class="label">Moyenne</div><div class="value">${percentages.length ? average.toFixed(1) + " %" : "—"}</div></div><div class="metric"><div class="label">Taux de réussite (≥ 50 %)</div><div class="value">${percentages.length ? success.toFixed(1) + " %" : "—"}</div></div></div>
<h2>Répartition des notes</h2><div class="chart">${bands.map(([label,count])=>`<div class="bar-wrap"><span class="count">${count}</span><div class="bar" style="height:${Math.max(1, Number(count) / maxBand * 42)}mm"></div><span class="band">${label}</span></div>`).join("")}</div><div class="footer">Online Quiz · Rapport destiné à l’enseignant</div>
<div class="page-break"></div><div class="brand">ONLINE QUIZ · RÉSULTATS</div><h2 class="table-title">Tableau des participants</h2><div class="table-meta">${attempts.length} participant(s) · ${esc(evaluationTitle)}</div>
<table><thead><tr><th style="width:5%">N°</th><th style="width:11%">Prénom</th><th style="width:11%">Nom</th><th style="width:12%">Matricule</th><th style="width:10%">Note</th><th style="width:14%">Statut</th><th style="width:8%">Durée</th><th style="width:14%">Début</th><th style="width:15%">Fin</th></tr></thead><tbody>${rows}</tbody></table><div class="footer">© Online Quiz · Tous droits réservés</div></body></html>`
    const blob = new Blob(["\\ufeff", html], { type: "application/msword;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a"); link.href = url; link.download = `rapport-resultats-${safeFileName(evaluationTitle)}.doc`
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <button type="button" onClick={exportExcel} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
        <Download className="h-4 w-4" /> Télécharger Excel (.xlsx)
      </button>
      <button type="button" onClick={exportPdfReport} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"><Download className="h-4 w-4" /> Télécharger PDF</button>
      <button type="button" onClick={exportWordReport} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><Download className="h-4 w-4" /> Télécharger Word (.doc)</button>\n      <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
        <Printer className="h-4 w-4" /> Imprimer
      </button>
    </div>
  )
}
