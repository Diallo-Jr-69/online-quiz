"use client"

import { useEffect, useState } from "react"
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
  answers: { questionText: string; studentAnswer: string | null; expectedAnswer: string | null; pointsAwarded: number | null; maxPoints: number; isCorrect: boolean | null; gradedByTeacher: boolean }[]
}

type QuestionStat = { number: number; text: string; type: string; totalResponses: number; gradedResponses: number; correctResponses: number; successRate: number | null }

const safeFileName = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "evaluation"

export function ResultsExport({ attempts, evaluationTitle, questionStats }: { attempts: AttemptRow[]; evaluationTitle: string; questionStats: QuestionStat[] }) {
  const [includeCopies, setIncludeCopies] = useState(false)

  useEffect(() => {
    const handleBeforePrint = () => document.documentElement.classList.toggle("oq-include-copies-print", includeCopies)
    const handleAfterPrint = () => document.documentElement.classList.remove("oq-include-copies-print")
    window.addEventListener("beforeprint", handleBeforePrint)
    window.addEventListener("afterprint", handleAfterPrint)
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint)
      window.removeEventListener("afterprint", handleAfterPrint)
      document.documentElement.classList.remove("oq-include-copies-print")
    }
  }, [includeCopies])
  async function exportExcel() {
    const ExcelJS = (await import("exceljs")).default
    const workbook = new ExcelJS.Workbook()
    workbook.creator = "Online Quiz"
    workbook.subject = "Résultats de l'évaluation"
    workbook.title = `Résultats - ${evaluationTitle}`
    workbook.created = new Date()

    const rankedAttempts = [...attempts].sort((a, b) => {
      const pa = a.score != null && (a.maxScore ?? 0) > 0 ? Number(a.score) / Number(a.maxScore) : -1
      const pb = b.score != null && (b.maxScore ?? 0) > 0 ? Number(b.score) / Number(b.maxScore) : -1
      return pb - pa || a.lastName.localeCompare(b.lastName, "fr") || a.firstName.localeCompare(b.firstName, "fr")
    })
    const graded = attempts.filter((a) => a.score != null && (a.maxScore ?? 0) > 0)
    const percentages = graded.map((a) => Math.max(0, Math.min(100, (Number(a.score) / Number(a.maxScore)) * 100)))
    const average = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0
    const passed = percentages.filter((value) => value >= 50).length
    const bands = [
      ["0–19 %", percentages.filter((v) => v < 20).length],
      ["20–39 %", percentages.filter((v) => v >= 20 && v < 40).length],
      ["40–59 %", percentages.filter((v) => v >= 40 && v < 60).length],
      ["60–79 %", percentages.filter((v) => v >= 60 && v < 80).length],
      ["80–100 %", percentages.filter((v) => v >= 80).length],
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
    const chartCanvas = document.createElement("canvas")
    chartCanvas.width = 1200
    chartCanvas.height = 480
    const chartContext = chartCanvas.getContext("2d")
    if (chartContext) {
      chartContext.fillStyle = "#ffffff"
      chartContext.fillRect(0, 0, chartCanvas.width, chartCanvas.height)
      const left = 75, right = 1150, top = 55, bottom = 390
      const maxCount = Math.max(1, ...bands.map((b) => Number(b[1])))
      for (let tick = 0; tick <= 4; tick++) {
        const y = bottom - ((bottom - top) * tick) / 4
        chartContext.strokeStyle = "#e2e8f0"
        chartContext.beginPath()
        chartContext.moveTo(left, y)
        chartContext.lineTo(right, y)
        chartContext.stroke()
      }
      const slot = (right - left) / bands.length
      bands.forEach((band, index) => {
        const count = Number(band[1])
        const barWidth = Math.min(130, slot * 0.5)
        const barHeight = count ? Math.max(4, (count / maxCount) * (bottom - top)) : 0
        const x = left + index * slot + (slot - barWidth) / 2
        const y = bottom - barHeight
        chartContext.fillStyle = "#356fbd"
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
    summary.pageSetup = { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 1, margins: { left: 0.45, right: 0.45, top: 0.6, bottom: 0.6, header: 0.25, footer: 0.25 } }
    summary.headerFooter.oddHeader = "&LOnline Quiz&R" + evaluationTitle
    summary.headerFooter.oddFooter = "&LConfidentiel&CAnalyse des résultats&RPage &P / &N"

    const questionSheet = workbook.addWorksheet("Analyse questions", { properties: { tabColor: { argb: "FF6366F1" } } })
    questionSheet.columns = [{ header: "N°", key: "number", width: 8 }, { header: "Question", key: "text", width: 62 }, { header: "Type", key: "type", width: 16 }, { header: "Réponses reçues", key: "responses", width: 18 }, { header: "Réponses évaluées", key: "graded", width: 19 }, { header: "Bonnes réponses", key: "correct", width: 18 }, { header: "Taux de réussite", key: "rate", width: 18 }]
    questionSheet.mergeCells("A1:G1")
    questionSheet.getCell("A1").value = "ONLINE QUIZ — ANALYSE PAR QUESTION"
    questionSheet.getCell("A1").font = { bold: true, size: 15, color: { argb: "FFFFFFFF" } }
    questionSheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF123047" } }
    questionSheet.getRow(1).height = 30
    questionSheet.getRow(3).values = ["N°", "Question", "Type", "Réponses reçues", "Réponses évaluées", "Bonnes réponses", "Taux de réussite"]
    questionSheet.getRow(3).eachCell((cell) => { cell.font = { bold: true, color: { argb: "FFFFFFFF" } }; cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0E7490" } }; cell.alignment = { vertical: "middle", wrapText: true } })
    questionStats.forEach((item) => {
      const row = questionSheet.addRow({ number: item.number, text: item.text, type: item.type, responses: item.totalResponses, graded: item.gradedResponses, correct: item.correctResponses, rate: item.successRate == null ? null : item.successRate / 100 })
      row.height = 34
      row.eachCell((cell) => { cell.font = { name: "Aptos", size: 10, color: { argb: "FF172033" } }; cell.alignment = { vertical: "middle", wrapText: true }; cell.border = { bottom: { style: "hair", color: { argb: "FFE2E8F0" } } }; if (row.number % 2 === 0) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F7FA" } } })
      row.getCell(7).numFmt = "0.0%"
    })
    questionSheet.views = [{ state: "frozen", ySplit: 3 }]
    questionSheet.pageSetup.printTitlesRow = "1:3"
    questionSheet.headerFooter.oddHeader = "&LOnline Quiz&RAnalyse par question"
    questionSheet.headerFooter.oddFooter = "&LConfidentiel&C" + evaluationTitle + "&RPage &P / &N"
    questionSheet.autoFilter = { from: "A3", to: "G3" }
    questionSheet.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "1:3", margins: { left: 0.35, right: 0.35, top: 0.55, bottom: 0.55, header: 0.25, footer: 0.25 } }
    const sheet = workbook.addWorksheet("Résultats", { properties: { tabColor: { argb: "FF0E7490" } } })
    sheet.columns = [
      { header: "Rang", key: "number", width: 9 },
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
      { header: "Décision", key: "decision", width: 18 },
    ]
    sheet.mergeCells("A1:M1")
    sheet.getCell("A1").value = `ONLINE QUIZ — ${evaluationTitle}`
    sheet.getCell("A1").font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } }
    sheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B1724" } }
    sheet.getRow(1).height = 32
    sheet.mergeCells("A2:M2")
    sheet.getCell("A2").value = `Exporté le ${new Date().toLocaleString("fr-FR")} · ${attempts.length} participant(s)`
    sheet.getCell("A2").font = { italic: true, color: { argb: "FF64748B" } }
    sheet.getRow(2).height = 22
    sheet.getRow(4).values = ["Rang", "Prénom", "Nom", "Matricule", "Note obtenue", "Note maximale", "Pourcentage", "Statut", "Durée (min)", "Début", "Fin", "Sortie anticipée", "Décision"]
    const header = sheet.getRow(4)
    header.height = 28
    header.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 }
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF123047" } }
      cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true }
      cell.border = { bottom: { style: "medium", color: { argb: "FF22D3EE" } } }
    })
    let gradedRank = 0
    rankedAttempts.forEach((a, index) => {
      const percent = a.score != null && (a.maxScore ?? 0) > 0 ? Number(a.score) / Number(a.maxScore) : null
      if (percent != null) gradedRank++
      const row = sheet.addRow({
        number: percent == null ? "—" : gradedRank,
        firstName: a.firstName,
        lastName: a.lastName,
        matricule: a.matricule,
        score: a.score,
        maxScore: a.maxScore,
        percentage: percent,
        status: a.leftEarly ? "Soumis automatiquement" : a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : "En cours",
        duration: a.timeSpent == null ? null : Math.round(a.timeSpent / 60),
        startedAt: new Date(a.startedAt).toLocaleString("fr-FR"),
        finishedAt: a.finishedAt ? new Date(a.finishedAt).toLocaleString("fr-FR") : "—",
        leftEarly: a.leftEarly ? "Oui" : "Non",
        decision: percent == null ? "Non corrigée" : percent >= 0.5 ? "Admis" : "À reprendre",
      })
      row.height = 23
      row.eachCell((cell) => {
        cell.font = { name: "Aptos", size: 10, color: { argb: "FF172033" } }
        cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true }
        cell.border = { bottom: { style: "hair", color: { argb: "FFE2E8F0" } } }
        if (index % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F7FA" } }
      })
      row.getCell(7).numFmt = "0.0%"
      row.getCell(7).alignment = { horizontal: "center", vertical: "middle" }
      row.getCell(8).font = {
        name: "Aptos", size: 10,
        bold: true,
        color: { argb: a.status === "COMPLETED" || a.status === "GRADED" ? "FF047857" : a.leftEarly ? "FFBE123C" : "FFB45309" },
      }
      row.getCell(5).font = { name: "Aptos", size: 10, bold: true, color: { argb: "FF0E7490" } }
      const resultColor = percent == null ? "FF64748B" : percent >= 0.5 ? "FF047857" : "FFBE123C"
      row.getCell(7).font = { name: "Aptos", size: 10, bold: true, color: { argb: resultColor } }
      row.getCell(13).font = { name: "Aptos", size: 10, bold: true, color: { argb: resultColor } }
      row.getCell(13).alignment = { horizontal: "center", vertical: "middle" }
    })
    sheet.autoFilter = { from: "A4", to: "M4" }
    sheet.views = [{ state: "frozen", ySplit: 4 }]
    sheet.pageSetup = {
      paperSize: 9,
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalDpi: 300,
      verticalDpi: 300,
      margins: { left: 0.35, right: 0.35, top: 0.55, bottom: 0.55, header: 0.25, footer: 0.25 },
    }
    sheet.pageSetup.printTitlesRow = "1:4"
    sheet.headerFooter.oddHeader = "&LOnline Quiz&R" + evaluationTitle
    sheet.headerFooter.oddFooter = "&LOnline Quiz&CConfidentiel&RPage &P / &N"
    sheet.properties.defaultRowHeight = 22
    if (includeCopies) {
    const copiesSheet = workbook.addWorksheet("Copies individuelles", { properties: { tabColor: { argb: "FF8B5CF6" } } })
    copiesSheet.columns = [{ width: 10 }, { width: 42 }, { width: 48 }, { width: 48 }, { width: 14 }, { width: 14 }, { width: 20 }]
    copiesSheet.mergeCells("A1:G1")
    copiesSheet.getCell("A1").value = "COPIES INDIVIDUELLES — RÉPONSES ET CORRECTION"
    copiesSheet.getCell("A1").font = { bold: true, size: 15, color: { argb: "FFFFFFFF" } }
    copiesSheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF123047" } }
    let copyRow = 3
    rankedAttempts.forEach((a, index) => {
      copiesSheet.mergeCells(copyRow, 1, copyRow, 7)
      const title = copiesSheet.getCell(copyRow, 1)
      title.value = "Copie " + (index + 1) + " — " + a.firstName + " " + a.lastName + " · " + (a.matricule || "Sans matricule") + " · Note : " + (a.score ?? "—") + " / " + (a.maxScore ?? "—")
      title.font = { bold: true, color: { argb: "FFFFFFFF" } }; title.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF173047" } }
      copyRow++
      copiesSheet.getRow(copyRow).values = ["N°", "Question", "Réponse de l’étudiant", "Réponse attendue", "Points", "Barème", "État"]
      copiesSheet.getRow(copyRow).eachCell((cell) => { cell.font = { bold: true, color: { argb: "FFFFFFFF" } }; cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0E7490" } }; cell.alignment = { wrapText: true } })
      copyRow++
      a.answers.forEach((answer, j) => {
        const display = (value: string | null) => { if (!value) return "Aucune réponse"; try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.join(", ") : String(parsed) } catch { return value } }
        const row = copiesSheet.getRow(copyRow)
        row.values = [j + 1, answer.questionText, display(answer.studentAnswer), display(answer.expectedAnswer), answer.pointsAwarded ?? "—", answer.maxPoints, !answer.gradedByTeacher ? "En attente" : answer.isCorrect === true ? "Correcte" : answer.isCorrect === false ? "Incorrecte" : "Corrigée"]
        row.height = 38
        row.eachCell((cell) => { cell.font = { name: "Aptos", size: 10, color: { argb: "FF172033" } }; cell.alignment = { wrapText: true, vertical: "middle" }; cell.border = { bottom: { style: "hair", color: { argb: "FFE2E8F0" } } } })
        copyRow++
      })
      copyRow++
    })
    copiesSheet.views = [{ state: "frozen", ySplit: 2 }]
    copiesSheet.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.35, right: 0.35, top: 0.55, bottom: 0.55, header: 0.25, footer: 0.25 } }
    copiesSheet.pageSetup.printTitlesRow = "1:1"
    copiesSheet.headerFooter.oddFooter = "&LOnline Quiz&CConfidentiel&RPage &P / &N"
    }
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
    doc.setProperties({ title: `Rapport de résultats - ${evaluationTitle}`, subject: "Résultats, analyses et copies individuelles", author: "Online Quiz", creator: "Online Quiz" })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 13
    const sortedPdfAttempts = [...attempts].sort((a, b) => {
      const pa = a.score != null && (a.maxScore ?? 0) > 0 ? Number(a.score) / Number(a.maxScore) : -1
      const pb = b.score != null && (b.maxScore ?? 0) > 0 ? Number(b.score) / Number(b.maxScore) : -1
      return pb - pa || a.lastName.localeCompare(b.lastName, "fr")
    })
    const graded = attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
    const percentages = graded.map(a => Number(a.score) / Number(a.maxScore) * 100)
    const distributionBands = [
      ["0–19 %", percentages.filter((v) => v < 20).length],
      ["20–39 %", percentages.filter((v) => v >= 20 && v < 40).length],
      ["40–59 %", percentages.filter((v) => v >= 40 && v < 60).length],
      ["60–79 %", percentages.filter((v) => v >= 60 && v < 80).length],
      ["80–100 %", percentages.filter((v) => v >= 80).length],
    ] as [string, number][]
    const average = percentages.length ? percentages.reduce((sum, n) => sum + n, 0) / percentages.length : null
    const success = percentages.length ? percentages.filter(n => n >= 50).length / percentages.length * 100 : null
    const date = new Date().toLocaleString("fr-FR")
    const ink: [number, number, number] = [24, 39, 58]
    const teal: [number, number, number] = [13, 116, 110]
    let y = 0

    const header = (subtitle: string) => {
      // En-tête clair : aucune bande ni bordure sombre sur le document imprimé.
      doc.setTextColor(...ink)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(14)
      doc.text("ONLINE QUIZ", margin, 12)
      doc.setDrawColor(35, 170, 164)
      doc.setLineWidth(0.7)
      doc.line(margin, 17, margin + 30, 17)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text(subtitle, margin, 25)
      doc.setTextColor(...ink)
      y = 38
    }
    const footer = () => {
      const pages = doc.getNumberOfPages()
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i)
        doc.setDrawColor(218, 226, 234)
        doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10)
        doc.setFontSize(7)
        doc.setTextColor(100, 116, 139)
        doc.text("Document généré par Online Quiz · Confidentiel", margin, pageHeight - 6)
        doc.text(`Page ${i} / ${pages}`, pageWidth - margin, pageHeight - 6, { align: "right" })
      }
    }

    header("RAPPORT DE RÉSULTATS")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(18)
    const titleLines = doc.splitTextToSize(evaluationTitle, pageWidth - margin * 2)
    doc.text(titleLines, margin, y)
    y += titleLines.length * 8 + 3
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text(`Édité le ${date}  ·  ${attempts.length} participant(s)  ·  ${graded.length} copie(s) corrigée(s)`, margin, y)
    y += 12

    const metrics = [
      ["PARTICIPANTS", String(attempts.length)],
      ["COPIES CORRIGÉES", String(graded.length)],
      ["MOYENNE", average == null ? "—" : average.toFixed(1) + " %"],
      ["TAUX DE RÉUSSITE", success == null ? "—" : success.toFixed(1) + " %"],
    ]
    const gap = 5
    const cardW = (pageWidth - margin * 2 - gap * 3) / 4
    metrics.forEach((metric, i) => {
      const x = margin + i * (cardW + gap)
      if (i > 0) {
        doc.setDrawColor(218, 228, 233)
        doc.line(x - 2.5, y + 1, x - 2.5, y + 21)
      }
      if (i === 0) {
        doc.setFillColor(19, 155, 152)
        doc.rect(x, y + 1, 1.2, 20, "F")
      }
      doc.setFont("helvetica", "bold")
      doc.setFontSize(6.8)
      doc.setTextColor(100, 116, 139)
      doc.text(metric[0], x + 5, y + 7)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(15)
      doc.setTextColor(...teal)
      doc.text(metric[1], x + 5, y + 17)
      doc.setFont("helvetica", "normal")
    })
    y += 32

    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(...ink)
    doc.text("Liste des participants", margin, y)
    y += 7

    const cols = [
      { label: "Rang", x: margin, w: 9 },
      { label: "Prénom et nom", x: margin + 9, w: 47 },
      { label: "Matricule", x: margin + 56, w: 32 },
      { label: "Note", x: margin + 88, w: 22 },
      { label: "%", x: margin + 110, w: 22 },
      { label: "Décision", x: margin + 132, w: 29 },
      { label: "Statut", x: margin + 161, w: 38 },
      { label: "Durée", x: margin + 199, w: 22 },
      { label: "Date", x: margin + 221, w: 31 },
    ]
    const drawTableHeader = () => {
      doc.setFillColor(19, 48, 71)
      doc.rect(margin, y, pageWidth - margin * 2, 9, "F")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(7)
      doc.setTextColor(255, 255, 255)
      cols.forEach(col => doc.text(col.label, col.x + 2, y + 6))
      y += 9
    }
    drawTableHeader()
    sortedPdfAttempts.forEach((a, index) => {
      if (y > pageHeight - 19) {
        doc.addPage()
        header("RAPPORT DE RÉSULTATS · PARTICIPANTS")
        drawTableHeader()
      }
      const pct = a.score != null && (a.maxScore ?? 0) > 0 ? Number(a.score) / Number(a.maxScore) * 100 : null
      const status = a.leftEarly ? "Soumis automatiquement" : a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : "En cours"
      const decision = pct == null ? "Non corrigée" : pct >= 50 ? "Admis" : "À reprendre"
      const rank = pct == null ? "—" : String(sortedPdfAttempts.slice(0, index + 1).filter(candidate => candidate.score != null && (candidate.maxScore ?? 0) > 0).length)
      const values = [rank, `${a.firstName} ${a.lastName}`, a.matricule || "—", a.score == null ? "—" : `${a.score} / ${a.maxScore ?? "—"}`, pct == null ? "—" : pct.toFixed(1) + " %", decision, status, a.timeSpent == null ? "—" : Math.floor(a.timeSpent / 60) + " min", new Date(a.startedAt).toLocaleDateString("fr-FR")]
      const wrapped = values.map((value, i) => doc.splitTextToSize(value, cols[i].w - 4))
      const rowHeight = Math.max(9, ...wrapped.map(lines => lines.length * 3.2 + 4))
      if (y + rowHeight > pageHeight - 19) { doc.addPage(); header("RAPPORT DE RÉSULTATS · PARTICIPANTS"); drawTableHeader() }
      if (index % 2 === 1) { doc.setFillColor(245, 248, 251); doc.rect(margin, y, pageWidth - margin * 2, rowHeight, "F") }
      doc.setDrawColor(226, 232, 240); doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight)
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...ink)
      cols.forEach((col, i) => { doc.text(wrapped[i], col.x + 2, y + 4.5) })
      y += rowHeight
    })
    doc.addPage()
    header("ANALYSE PÉDAGOGIQUE · RÉUSSITE PAR QUESTION")
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text("Résultats détaillés par question", margin, y); y += 10
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text("Répartition des notes", margin, y)
    y += 7
    const maxBand = Math.max(1, ...distributionBands.map((band) => band[1]))
    const chartWidth = pageWidth - margin * 2
    const slotWidth = chartWidth / distributionBands.length
    const chartTop = y
    const chartHeight = 23
    distributionBands.forEach(([label, count], index) => {
      const x = margin + index * slotWidth
      const cardX = x + 1
      const cardW = slotWidth - 2
      doc.setFillColor(247, 250, 251)
      doc.setDrawColor(226, 234, 238)
      doc.roundedRect(cardX, chartTop, cardW, chartHeight, 1.5, 1.5, "FD")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(9)
      doc.setTextColor(...ink)
      doc.text(String(count), cardX + 4, chartTop + 7)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(6.8)
      doc.setTextColor(100, 116, 139)
      doc.text(label, cardX + 4, chartTop + 18)
      const trackX = cardX + 25
      const trackW = Math.max(8, cardW - 30)
      doc.setFillColor(226, 235, 238)
      doc.roundedRect(trackX, chartTop + 10, trackW, 4, 1, 1, "F")
      if (count > 0) {
        doc.setFillColor(19, 155, 152)
        doc.roundedRect(trackX, chartTop + 10, Math.max(1.5, trackW * Number(count) / maxBand), 4, 1, 1, "F")
      }
    })
    y += chartHeight + 10
    const qCols = [{ label: "N°", x: margin, w: 10 }, { label: "Question", x: margin + 10, w: 125 }, { label: "Réponses", x: margin + 135, w: 25 }, { label: "Évaluées", x: margin + 160, w: 25 }, { label: "Correctes", x: margin + 185, w: 25 }, { label: "Réussite", x: margin + 210, w: 35 }]
    const drawQuestionHeader = () => { doc.setFillColor(19, 48, 71); doc.rect(margin, y, pageWidth - margin * 2, 9, "F"); doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(255, 255, 255); qCols.forEach(col => doc.text(col.label, col.x + 2, y + 6)); y += 9 }
    drawQuestionHeader()
    questionStats.forEach((item, index) => {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.2)
      const wrapped = doc.splitTextToSize(item.text || "—", qCols[1].w - 5)
      const visibleLines = wrapped.slice(0, 5)
      const rowHeight = Math.max(12, visibleLines.length * 3.8 + 5)
      if (y + rowHeight > pageHeight - 18) { doc.addPage(); header("ANALYSE PÉDAGOGIQUE · SUITE"); drawQuestionHeader() }
      if (index % 2 === 1) { doc.setFillColor(247, 250, 251); doc.rect(margin, y, pageWidth - margin * 2, rowHeight, "F") }
      doc.setDrawColor(222, 231, 235)
      doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(7.5)
      doc.setTextColor(19, 116, 110)
      doc.text(String(item.number), qCols[0].x + 2, y + 6)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.2)
      doc.setTextColor(...ink)
      doc.text(visibleLines, qCols[1].x + 2, y + 5.5)
      const vals = [String(item.totalResponses), String(item.gradedResponses), String(item.correctResponses)]
      qCols.slice(2, 5).forEach((col, i) => doc.text(vals[i], col.x + 2, y + 6))
      const rate = item.successRate == null ? "—" : item.successRate.toFixed(1) + " %"
      doc.setFont("helvetica", "bold")
      doc.setTextColor(item.successRate == null ? 100 : 19, item.successRate == null ? 116 : 116, item.successRate == null ? 139 : 110)
      doc.text(rate, qCols[5].x + 2, y + 6)
      y += rowHeight
    })
    if (includeCopies) {
    sortedPdfAttempts.forEach((a, index) => {
      doc.addPage(); header("COPIE INDIVIDUELLE · " + (index + 1) + "/" + sortedPdfAttempts.length)
      doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(...ink)
      doc.text(doc.splitTextToSize(a.firstName + " " + a.lastName, pageWidth - margin * 2), margin, y); y += 10
      doc.setFont("helvetica", "normal"); doc.setFontSize(9)
      doc.text("Matricule : " + (a.matricule || "—") + " · Note : " + (a.score ?? "—") + " / " + (a.maxScore ?? "—") + " · Rang : " + (a.score == null || (a.maxScore ?? 0) <= 0 ? "—" : sortedPdfAttempts.slice(0, index + 1).filter(candidate => candidate.score != null && (candidate.maxScore ?? 0) > 0).length), margin, y); y += 10
      a.answers.forEach((answer, j) => {
        const display = (value: string | null) => { if (!value) return "Aucune réponse"; try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.join(", ") : String(parsed) } catch { return value } }
        const lines = ["Question " + (j + 1) + " : " + answer.questionText, "Réponse : " + display(answer.studentAnswer), "Attendu : " + display(answer.expectedAnswer), "Points : " + (answer.pointsAwarded ?? "—") + " / " + answer.maxPoints + " · " + (!answer.gradedByTeacher ? "En attente" : answer.isCorrect === true ? "Correcte" : answer.isCorrect === false ? "Incorrecte" : "Corrigée")]
        const wrapped = lines.map(line => doc.splitTextToSize(line, pageWidth - margin * 2 - 6))
        const blockHeight = wrapped.reduce((sum, part) => sum + part.length * 4 + 2, 0) + 3
        if (y + blockHeight > pageHeight - 17) { doc.addPage(); header("COPIE INDIVIDUELLE · SUITE") }
        wrapped.forEach((part, lineIndex) => { doc.setFont("helvetica", lineIndex === 0 ? "bold" : "normal"); doc.setFontSize(9); doc.setTextColor(...(lineIndex === 2 ? teal : ink)); doc.text(part, margin + 2, y); y += part.length * 4 + 2 })
        y += 3
      })
    })
    }
    if (!questionStats.length) { doc.setFontSize(9); doc.setTextColor(100, 116, 139); doc.text("Aucune question à analyser.", margin, y + 7) }
    if (!attempts.length) {
      doc.setFontSize(9)
      doc.setTextColor(100, 116, 139)
      doc.text("Aucun participant enregistré.", margin, y + 7)
    }
    footer()
    doc.save(`resultats-${safeFileName(evaluationTitle)}.pdf`)
  }

  function exportWordReport() {
    const graded = attempts.filter(a => a.score != null && (a.maxScore ?? 0) > 0)
    const percentages = graded.map(a => Number(a.score) / Number(a.maxScore) * 100)
    const average = percentages.length ? (percentages.reduce((sum, n) => sum + n, 0) / percentages.length).toFixed(1) + " %" : "—"
    const success = percentages.length ? (percentages.filter(n => n >= 50).length / percentages.length * 100).toFixed(1) + " %" : "—"
    const escape = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char] || char))
    const bands = [
      ["0–19 %", percentages.filter((v) => v < 20).length],
      ["20–39 %", percentages.filter((v) => v >= 20 && v < 40).length],
      ["40–59 %", percentages.filter((v) => v >= 40 && v < 60).length],
      ["60–79 %", percentages.filter((v) => v >= 60 && v < 80).length],
      ["80–100 %", percentages.filter((v) => v >= 80).length],
    ]
    const maxBandCount = Math.max(1, ...bands.map((band) => Number(band[1])))
    const distribution = bands.map(([label, count]) => `<div class="distribution-row"><span>${label}</span><div class="distribution-track"><i style="width:${Number(count) / maxBandCount * 100}%"></i></div><b>${count}</b></div>`).join("")
    const sortedForWord = [...attempts].sort((a,b) => (b.score != null && (b.maxScore ?? 0)>0 ? Number(b.score)/Number(b.maxScore) : -1) - (a.score != null && (a.maxScore ?? 0)>0 ? Number(a.score)/Number(a.maxScore) : -1))
    const rows = sortedForWord.map((a, i) => {
      const percent = a.score != null && (a.maxScore ?? 0) > 0 ? (Number(a.score) / Number(a.maxScore) * 100).toFixed(1) + " %" : "—"
      const status = a.leftEarly ? "Soumis automatiquement" : a.status === "COMPLETED" || a.status === "GRADED" ? "Terminé" : "En cours"
      const result = a.score == null || (a.maxScore ?? 0) <= 0 ? "Non corrigée" : Number(a.score) / Number(a.maxScore) >= 0.5 ? "Admis" : "À reprendre"
      return `<tr><td>${a.score == null || (a.maxScore ?? 0) <= 0 ? "—" : sortedForWord.slice(0, i + 1).filter(candidate => candidate.score != null && (candidate.maxScore ?? 0) > 0).length}</td><td>${escape(a.firstName)} ${escape(a.lastName)}</td><td>${escape(a.matricule)}</td><td>${a.score == null ? "—" : escape(a.score + " / " + (a.maxScore ?? "—"))}</td><td>${percent}</td><td>${status}</td><td>${result}</td><td>${a.timeSpent == null ? "—" : Math.floor(a.timeSpent / 60) + " min"}</td><td>${new Date(a.startedAt).toLocaleDateString("fr-FR")}</td></tr>`
    }).join("")
    const questionRows = questionStats.map((item) => "<tr><td>" + item.number + "</td><td>" + escape(item.text) + "</td><td>" + escape(item.type) + "</td><td>" + item.totalResponses + "</td><td>" + item.gradedResponses + "</td><td>" + item.correctResponses + "</td><td>" + (item.successRate == null ? "—" : item.successRate.toFixed(1) + " %") + "</td></tr>").join("")
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Résultats - ${escape(evaluationTitle)}</title><style>
      :root{color-scheme:light}
      *{box-sizing:border-box}
      body{font-family:Arial,"Aptos",sans-serif;color:#172536;background:#fff;margin:0;font-size:10pt;line-height:1.55}
      .brand{position:relative;background:#102b40;color:#fff;padding:25px 30px 23px;margin:0 0 28px;border-bottom:4px solid #16a6a0}
      .brand strong{display:block;font-size:20pt;letter-spacing:1.8px;font-weight:800}
      .brand span{display:block;color:#b9e8e4;font-size:8pt;letter-spacing:2.2px;margin-top:5px}
      h1{font-size:25pt;line-height:1.18;color:#102b40;margin:0 0 9px;font-weight:750;letter-spacing:-.45px}
      .meta{color:#637487;font-size:9pt;margin:0 0 24px;padding-bottom:14px;border-bottom:1px solid #dce5eb}
      h2{font-size:13pt;color:#123c50;margin:29px 0 12px;padding:0 0 8px;border-bottom:1px solid #b9d2d8;page-break-after:avoid;letter-spacing:.1px}
      h3{font-size:11pt;color:#123c50;margin:18px 0 7px;page-break-after:avoid}
      .metrics{display:table;width:100%;table-layout:fixed;border-collapse:collapse;margin:18px 0 28px}
      .metric{display:table-cell;background:transparent;border:0;border-left:1px solid #d9e5e9;padding:7px 15px 8px;vertical-align:top}
      .metric:first-child{border-left:3px solid #139b98;padding-left:12px}
      .metric small{display:block;color:#657789;font-size:7.5pt;font-weight:700;letter-spacing:1px}
      .metric b{display:block;color:#123f58;font-size:19pt;margin-top:6px;font-weight:750}
      table{width:100%;border-collapse:collapse;table-layout:auto;margin:11px 0 24px;font-size:8.4pt;color:#182433}
      thead{display:table-header-group}
      th{background:#eaf1f4;color:#173b55;text-align:left;padding:9px 8px;border:0;border-bottom:2px solid #477383;font-size:7.8pt;font-weight:750}
      td{color:#243447;padding:8px;border:0;border-bottom:1px solid #e0e7eb;vertical-align:top;overflow-wrap:anywhere;word-break:normal}
      tbody tr:nth-child(even) td{background:#f8fafb}
      .foot{margin-top:28px;color:#718096;font-size:8pt;border-top:1px solid #d9e3e8;padding-top:11px}
      .distribution{border:0;background:#f7fafb;padding:15px 18px;margin:10px 0 24px}.distribution-row{display:grid;grid-template-columns:75px 1fr 28px;align-items:center;gap:12px;margin:10px 0;font-size:8.5pt;color:#425466}.distribution-track{height:9px;background:#e3ebef;border-radius:20px;overflow:hidden}.distribution-row i{display:block;height:100%;background:#159b98;border-radius:20px}.distribution-row b{text-align:right;color:#173b55}
      .copy-block{page-break-before:always;break-before:page;padding-top:2px}
      .copy-block:first-of-type{page-break-before:always;break-before:page}
      .copy-block h3{font-size:14pt;color:#123047;margin:0 0 7px;padding-bottom:8px;border-bottom:1px solid #b9d2d8}
      .copy-block p{margin:7px 0 14px;color:#4b5d6d;font-size:9pt}
      .copy-block table{font-size:8.2pt;margin-top:12px}
      .copy-block td{padding:9px 8px}
      @page{size:A4 landscape;margin:15mm 14mm 16mm}
      @media print{
        body{margin:0;background:#fff!important;color:#182433!important}
        .brand,.metric,th{print-color-adjust:exact;-webkit-print-color-adjust:exact}
        h2,h3{page-break-after:avoid;break-after:avoid}
        thead{display:table-header-group}
        tr{break-inside:avoid;page-break-inside:avoid}
        table{page-break-inside:auto}
        .copy-block{page-break-before:always;break-before:page}
      }
      </style></head><body><div class="brand"><strong>ONLINE QUIZ</strong><span>RAPPORT ACADÉMIQUE · SYNTHÈSE DES RÉSULTATS</span></div>
      <h1>${escape(evaluationTitle)}</h1><p class="meta">Édité le ${new Date().toLocaleString("fr-FR")} · ${attempts.length} participant(s) · ${graded.length} copie(s) corrigée(s)</p>
      <div class="metrics"><div class="metric"><small>PARTICIPANTS</small><b>${attempts.length}</b></div><div class="metric"><small>COPIES CORRIGÉES</small><b>${graded.length}</b></div><div class="metric"><small>MOYENNE</small><b>${average}</b></div><div class="metric"><small>TAUX DE RÉUSSITE</small><b>${success}</b></div></div>
      <h2>Répartition des notes</h2><div class="distribution">${distribution || "<p>Aucune note disponible.</p>"}</div>
      <h2>Analyse par question</h2><table><thead><tr><th>N°</th><th>Question</th><th>Type</th><th>Réponses</th><th>Évaluées</th><th>Correctes</th><th>Réussite</th></tr></thead><tbody>${questionRows || '<tr><td colspan="7">Aucune question à analyser.</td></tr>'}</tbody></table><h2>Liste des participants</h2><table><thead><tr><th>N°</th><th>Prénom et nom</th><th>Matricule</th><th>Note</th><th>Pourcentage</th><th>État</th><th>Décision</th><th>Durée</th><th>Date</th></tr></thead><tbody>${rows || '<tr><td colspan="8">Aucun participant enregistré.</td></tr>'}</tbody></table>
      ${includeCopies ? "<h2>Copies individuelles</h2>" : ""}${(includeCopies ? sortedForWord : []).map((a, index) => { const answerRows = a.answers.map((answer, j) => { const display = (value: string | null) => { if (!value) return "Aucune réponse"; try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.join(", ") : String(parsed) } catch { return value } }; return `<tr><td>${j+1}</td><td>${escape(answer.questionText)}</td><td>${escape(display(answer.studentAnswer))}</td><td>${escape(display(answer.expectedAnswer))}</td><td>${answer.pointsAwarded ?? "—"} / ${answer.maxPoints}</td><td>${!answer.gradedByTeacher ? "En attente" : answer.isCorrect === true ? "Correcte" : answer.isCorrect === false ? "Incorrecte" : "Corrigée"}</td></tr>` }).join(""); return `<section class="copy-block"><h3>${index+1}. ${escape(a.firstName)} ${escape(a.lastName)} — ${escape(a.matricule || "Sans matricule")}</h3><p>Note : ${a.score ?? "—"} / ${a.maxScore ?? "—"} · Décision : ${a.score == null || (a.maxScore ?? 0) <= 0 ? "Non corrigée" : Number(a.score)/Number(a.maxScore) >= 0.5 ? "Admis" : "À reprendre"}</p><table><thead><tr><th>N°</th><th>Question</th><th>Réponse de l’étudiant</th><th>Réponse attendue</th><th>Points</th><th>État</th></tr></thead><tbody>${answerRows || '<tr><td colspan="6">Aucune réponse enregistrée.</td></tr>'}</tbody></table></section>` }).join("")}
      <p class="foot">Document généré par Online Quiz · Confidentiel</p></body></html>`
    const blob = new Blob(["\uFEFF", html], { type: "application/msword;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `resultats-${safeFileName(evaluationTitle)}.doc`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex w-full flex-col gap-3 print:hidden lg:w-auto lg:items-end">
      <label className="inline-flex min-h-11 w-full items-center gap-2 rounded-xl border border-violet-300/20 bg-violet-300/[.06] px-3 text-xs font-medium leading-5 text-slate-300 lg:w-auto"><input type="checkbox" checked={includeCopies} onChange={(event) => setIncludeCopies(event.target.checked)} className="h-4 w-4 shrink-0 accent-violet-400" /> Inclure les copies individuelles dans les exports</label>
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4 lg:w-auto">
        <button type="button" onClick={exportExcel} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-3 py-2.5 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-cyan-200 sm:text-sm">
          <Download className="h-4 w-4 shrink-0" /> Excel (.xlsx)
        </button>
        <button type="button" onClick={exportPdfReport} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-300/[.07] px-3 py-2.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-300/15 sm:text-sm">
          <Download className="h-4 w-4 shrink-0" /> PDF
        </button>
        <button type="button" onClick={exportWordReport} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800/70 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 sm:text-sm">
          <Download className="h-4 w-4 shrink-0" /> Word (.doc)
        </button>
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800/70 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 sm:text-sm">
          <Printer className="h-4 w-4 shrink-0" /> Imprimer
        </button>
      </div>
    </div>
  )
}
