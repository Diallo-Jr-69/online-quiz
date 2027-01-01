"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { Loader2, Clock, CheckCircle, XCircle, Download, AlertTriangle } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { BrandLogo } from "@/components/BrandLogo";

type Question = {
  id: string;
  type: string;
  text: string;
  options: string[] | null;
  points: number;
  timeLimit: number | null;
};

type EvaluationInfo = {
  id: string;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string;
  totalDuration: number;
  level: string | null;
  teacherName: string;
  questionsPerStudent: number;
  maxPoints: number;
  status: "not_started" | "open" | "closed";
};

export default function StudentEvalPage() {
  const params = useParams();
  const slug = params.slug as string;
  const resultRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<"loading" | "info" | "form" | "waiting" | "quiz" | "result" | "error">("loading");
  const [evalInfo, setEvalInfo] = useState<EvaluationInfo | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({ name: "", firstName: "", matricule: "" });
  const [deviceId, setDeviceId] = useState("");
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [questionTimeLeft, setQuestionTimeLeft] = useState(0);
  const [score, setScore] = useState<any>(null);
  const [countdown, setCountdown] = useState(0);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [focusAlert, setFocusAlert] = useState(false);
  const focusAwayRef = useRef(false);
  const focusCountRef = useRef(0);
  const submissionStartedRef = useRef(false);

  useEffect(() => {
    async function loadFp() {
      try {
        const FingerprintJS = (await import("@fingerprintjs/fingerprintjs")).default;
        const fp = await FingerprintJS.load();
        const result = await fp.get();
        setDeviceId(result.visitorId);
      } catch {
        setDeviceId("fallback-" + Math.random().toString(36).slice(2));
      }
    }
    loadFp();
  }, []);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/eval/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setErrorMsg(data.error);
          setStep("error");
          return;
        }
        setEvalInfo(data);
        if (data.status === "closed") {
          setStep("error");
          setErrorMsg("Cette évaluation est fermée.");
        } else if (data.status === "not_started") {
          setStep("waiting");
          const diff = new Date(data.startAt).getTime() - Date.now();
          setCountdown(Math.max(0, Math.floor(diff / 1000)));
        } else {
          setStep("form");
        }
      })
      .catch(() => {
        setErrorMsg("Impossible de charger cette évaluation. Vérifiez le lien ou réessayez plus tard.");
        setStep("error");
      });
  }, [slug]);

  useEffect(() => {
    if (step !== "waiting" || countdown <= 0) return;
    const t = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          setStep("form");
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [step, countdown]);

  useEffect(() => {
    if (step !== "quiz" || questions.length === 0) return;
    const q = questions[currentIdx];
    if (!q?.timeLimit) return;
    setQuestionTimeLeft(q.timeLimit);
    const t = setInterval(() => {
      setQuestionTimeLeft((prev) => {
        if (prev <= 1) {
          if (currentIdx < questions.length - 1) setCurrentIdx((i) => i + 1);
          else submitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [step, currentIdx, questions]);


  const latestAnswers = useRef<Record<string, string | string[]>>({});
  useEffect(() => { latestAnswers.current = answers; }, [answers]);

  useEffect(() => {
    if (step !== "quiz" || !attemptId || !deviceId) return;
    const onExit = () => {
      const payload = JSON.stringify({ deviceId, answers: latestAnswers.current, autoExit: true });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(`/api/eval/${slug}/submit`, new Blob([payload], { type: "application/json" }));
      }
    };
    window.addEventListener("pagehide", onExit);
    const beat = () => fetch("/api/student-presence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, deviceId }),
      keepalive: true,
    }).catch(() => {});
    beat();
    const timer = window.setInterval(beat, 30000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", onExit);
    };
  }, [step, attemptId, deviceId, slug]);

  // Détecte le changement d’onglet, la minimisation du navigateur et la perte de focus.
  // Un seul signal est envoyé tant que la page reste hors focus.
  useEffect(() => {
    if (step !== "quiz" || !attemptId || !deviceId) return;

    const reportFocusLoss = () => {
      if (focusAwayRef.current) return;
      focusAwayRef.current = true;
      focusCountRef.current += 1;
      submitQuiz(true);
      const payload = JSON.stringify({
        attemptId,
        deviceId,
        event: document.hidden ? "TAB_HIDDEN" : "WINDOW_BLUR",
      });
      fetch(`/api/eval/${slug}/focus-loss`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    };

    const onVisibilityChange = () => {
      if (document.hidden) reportFocusLoss();
      else if (focusAwayRef.current) {
        focusAwayRef.current = false;
        // L'évaluation a déjà été soumise lors de la perte de focus.
      }
    };
    const onBlur = () => reportFocusLoss();
    const onFocus = () => {
      if (focusAwayRef.current && !document.hidden) {
        focusAwayRef.current = false;
        setFocusAlert(true);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [step, attemptId, deviceId, slug]);

  async function startQuiz() {
    const studentInfo = {
      name: form.name.trim(),
      firstName: form.firstName.trim(),
      matricule: form.matricule.trim().toUpperCase(),
    };
    if (!studentInfo.name || !studentInfo.firstName || !studentInfo.matricule || !deviceId) return;
    setStep("loading");
    setErrorMsg("");
    try {
      const res = await fetch(`/api/eval/${slug}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...studentInfo, deviceId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Impossible de valider vos informations. Vérifiez-les puis réessayez.");
        setStep("error");
        return;
      }
      if (data.alreadyCompleted) {
        setScore(data);
        setStep("result");
        return;
      }
      if (!data.attemptId || !Array.isArray(data.questions) || data.questions.length === 0) {
        setErrorMsg("L’évaluation n’a pas pu être préparée. Veuillez réessayer ou contacter votre enseignant.");
        setStep("error");
        return;
      }
      submissionStartedRef.current = false;
      setAttemptId(data.attemptId);
      setQuestions(data.questions);
      setStep("quiz");
    } catch {
      setErrorMsg("Connexion impossible au serveur. Vérifiez votre accès Internet puis réessayez.");
      setStep("error");
    }
  }

  async function submitQuiz(autoExit = false) {
    if (submissionStartedRef.current) return;
    submissionStartedRef.current = true;
    setStep("loading");
    try {
      const res = await fetch(`/api/eval/${slug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, answers: latestAnswers.current, autoExit }),
      });
      const data = await res.json();
      if (res.ok && data.score !== undefined) {
        setScore(data);
        setStep("result");
      } else {
        submissionStartedRef.current = false;
        setErrorMsg(data.error || "Erreur de soumission");
        setStep("error");
      }
    } catch {
      submissionStartedRef.current = false;
      setErrorMsg("L’envoi de vos réponses a échoué. Vérifiez votre connexion, puis réessayez.");
      setStep("error");
    }
  }

  function nextQuestion() {
    if (currentIdx < questions.length - 1) setCurrentIdx((i) => i + 1);
    else submitQuiz();
  }

  async function downloadPdf() {
    if (!score) return;
    setPdfLoading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      let y = 20;

      const addPageHeading = (continued = false) => {
        doc.setFillColor(8, 18, 32);
        doc.rect(0, 0, pageWidth, 15, "F");
        doc.setTextColor(34, 211, 238);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text("ONLINE QUIZ", margin, 9.5);
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text(continued ? "RELEVÉ DE RÉSULTATS · SUITE" : "RELEVÉ DE RÉSULTATS", pageWidth - margin, 9.5, { align: "right" });
        doc.setTextColor(25, 35, 50);
      };

      const ensureSpace = (height: number) => {
        if (y + height > pageHeight - 18) {
          doc.addPage();
          addPageHeading(true);
          y = 23;
        }
      };

      const writeWrapped = (value: string, options?: { bold?: boolean; fontSize?: number; indent?: number; color?: [number, number, number] }) => {
        const text = String(value ?? "");
        const indent = options?.indent ?? 0;
        doc.setFont("helvetica", options?.bold ? "bold" : "normal");
        doc.setFontSize(options?.fontSize ?? 9);
        doc.setTextColor(...(options?.color ?? [45, 55, 70]));
        const lines = doc.splitTextToSize(text, contentWidth - indent);
        const lineHeight = (options?.fontSize ?? 9) * 0.48;
        ensureSpace(lines.length * lineHeight + 2);
        doc.text(lines, margin + indent, y);
        y += lines.length * lineHeight + 2;
      };

      const details = Array.isArray(score.details) ? score.details : [];
      const counts = details.reduce((acc: { correct: number; partial: number; incorrect: number; pending: number }, item: any) => {
        if (item.isCorrect === null || item.isCorrect === undefined) acc.pending += 1;
        else if (item.isCorrect === true) acc.correct += 1;
        else if ((item.pointsAwarded ?? 0) > 0) acc.partial += 1;
        else acc.incorrect += 1;
        return acc;
      }, { correct: 0, partial: 0, incorrect: 0, pending: 0 });

      addPageHeading();
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      const titleLines = doc.splitTextToSize(score.evaluationTitle || "Fiche d'évaluation", contentWidth);
      doc.text(titleLines, margin, 27);
      y = 27 + titleLines.length * 7 + 5;

      doc.setFillColor(240, 248, 252);
      doc.roundedRect(margin, y, contentWidth, 29, 3, 3, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(20, 45, 65);
      doc.text("PARTICIPANT", margin + 5, y + 7);
      doc.setFont("helvetica", "normal");
      doc.text(doc.splitTextToSize(`${score.student.firstName} ${score.student.name}`, contentWidth - 10), margin + 5, y + 13);
      doc.setFont("helvetica", "bold");
      doc.text("MATRICULE", margin + contentWidth / 2, y + 7);
      doc.setFont("helvetica", "normal");
      doc.text(String(score.student.matricule || "—"), margin + contentWidth / 2, y + 13);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(8, 145, 178);
      doc.text(`NOTE : ${score.score} / ${score.max}`, margin + 5, y + 23);
      y += 36;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text("SYNTHÈSE", margin, y);
      y += 5;
      const summaryItems = [
        [String(counts.correct), "Correctes"],
        [String(counts.partial), "Partielles"],
        [String(counts.incorrect), "Incorrectes"],
        [String(counts.pending), "En attente"],
      ];
      const gap = 3;
      const cardWidth = (contentWidth - gap * 3) / 4;
      summaryItems.forEach(([value, label], index) => {
        const x = margin + index * (cardWidth + gap);
        doc.setFillColor(246, 248, 251);
        doc.roundedRect(x, y, cardWidth, 17, 2, 2, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(8, 145, 178);
        doc.text(value, x + 3, y + 7);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        doc.text(label, x + 3, y + 13);
      });
      y += 24;

      doc.setDrawColor(210, 220, 230);
      doc.line(margin, y, pageWidth - margin, y);
      y += 7;

      details.forEach((item: any, index: number) => {
        const status = item.isCorrect === true
          ? `Correct · ${item.pointsAwarded ?? 0} / ${item.maxPoints} pt`
          : item.isCorrect === false && (item.pointsAwarded ?? 0) > 0
            ? `Partiellement correct · ${item.pointsAwarded} / ${item.maxPoints} pt`
            : item.isCorrect === false
              ? `Incorrect · 0 / ${item.maxPoints} pt`
              : `Correction en attente · ${item.pointsAwarded ?? 0} / ${item.maxPoints} pt`;

        ensureSpace(15);
        doc.setFillColor(8, 18, 32);
        doc.roundedRect(margin, y - 3, contentWidth, 8, 1.5, 1.5, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text(`QUESTION ${index + 1}`, margin + 3, y + 2.5);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(status, pageWidth - margin - 3, y + 2.5, { align: "right" });
        y += 10;

        writeWrapped(item.questionText || "Question sans intitulé", { bold: true, fontSize: 9 });
        writeWrapped(`Votre réponse : ${item.studentAnswer || "(aucune réponse)"}`, { indent: 2, fontSize: 8 });
        writeWrapped(`Réponse attendue : ${item.expectedAnswer || "Non renseignée par l’enseignant"}`, { indent: 2, fontSize: 8, color: [8, 105, 130] });
        y += 3;
      });

      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.setDrawColor(220, 226, 232);
        doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.text(`Généré le ${new Date().toLocaleDateString("fr-FR")}`, margin, pageHeight - 8);
        doc.text(`Page ${page} / ${pageCount}`, pageWidth - margin, pageHeight - 8, { align: "right" });
      }

      doc.save(`fiche-${score.student.matricule || "evaluation"}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la génération du PDF");
    } finally {
      setPdfLoading(false);
    }
  }

  if (step === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07090e] text-slate-100">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (step === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07090e] px-4 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-cyan-300/15 bg-[#101824] p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,.3)]">
          <div className="mb-5 flex justify-center"><BrandLogo size={58}/></div>
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="mb-2 text-xl font-bold text-white">Impossible de continuer</h1>
          <p role="alert" className="text-slate-300">{errorMsg}</p>
          <div className="mt-6 flex flex-col gap-3">
            {evalInfo && <button type="button" onClick={() => setStep("form")} className="min-h-11 rounded-xl bg-cyan-300 px-5 font-bold text-slate-950 transition hover:bg-cyan-200">Vérifier mes informations et réessayer</button>}
            <a href="/etudiant" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-600 px-5 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/50 hover:text-cyan-200">Retour à l’accès étudiant</a>
          </div>
        </div>
      </div>
    );
  }

  if (step === "waiting" && evalInfo) {
    return (
      <div className="student-waiting-screen flex min-h-screen items-center justify-center px-4 py-10">
        <section className="student-waiting-card w-full max-w-lg rounded-3xl border p-6 text-center shadow-xl sm:p-9">
          <div className="mb-6 flex justify-center"><BrandLogo size={58}/></div>
          <span className="student-waiting-kicker inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.16em]">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" /> Évaluation programmée
          </span>
          <div className="mx-auto mb-4 mt-5 grid h-14 w-14 place-items-center rounded-2xl bg-cyan-50 text-cyan-700">
            <Clock className="h-7 w-7" />
          </div>
          <h1 className="break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{evalInfo.title}</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">Cette évaluation n’a pas encore commencé. Vous pourrez renseigner vos informations dès son ouverture.</p>
          <div className="student-waiting-countdown mt-7 rounded-2xl border px-5 py-6">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[.18em]">Début dans</p>
            <div className="font-mono text-4xl font-extrabold tabular-nums sm:text-5xl">{formatTime(countdown)}</div>
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-400">Gardez cette page ouverte. Le formulaire d’accès sera disponible automatiquement.</p>
        </section>
      </div>
    );
  }

  if (step === "form" && evalInfo) {
    return (
      <div className="student-entry-screen">
        <div className="student-entry-layout">
          <aside className="student-entry-aside">
            <div className="student-brand-lockup"><BrandLogo size={48}/><span>ONLINE <b>QUIZ</b></span></div>
            <div className="student-entry-intro">
              <span className="student-eyebrow">ESPACE PARTICIPANT</span>
              <h1>Votre évaluation.<br/><em>Votre réussite.</em></h1>
              <p>Identifiez-vous pour accéder à votre espace d’évaluation. Prenez quelques secondes pour vérifier vos informations avant de continuer.</p>
            </div>
            <div className="student-entry-steps">
              <div><span>01</span><p><b>Identifiez-vous</b><small>Renseignez vos informations exactes.</small></p></div>
              <div><span>02</span><p><b>Répondez aux questions</b><small>Suivez les consignes de l’enseignant.</small></p></div>
              <div><span>03</span><p><b>Consultez vos résultats</b><small>Retrouvez votre relevé à la fin.</small></p></div>
            </div>
            <div className="student-entry-footnote">Accès sécurisé · Une participation par matricule et par appareil</div>
          </aside>
          <main className="student-entry-main">
            <div className="student-entry-card">
              <div className="student-entry-card-top">
                <span className="student-entry-icon"><CheckCircle size={22}/></span>
                <span className="student-entry-status">ÉVALUATION DISPONIBLE</span>
              </div>
              <p className="student-entry-kicker">BIENVENUE</p>
              <h2>Commençons par<br/>vous identifier.</h2>
              <p className="student-entry-subtitle">Complétez les trois champs ci-dessous pour rejoindre l’évaluation.</p>
              <div className="student-evaluation-chip">
                <span className="student-evaluation-chip-mark">Q</span>
                <span><small>ÉVALUATION</small><b>{evalInfo.title}</b></span>
              </div>
              <div className="student-evaluation-details">
                <div><small>NIVEAU</small><strong>{evalInfo.level || "Non précisé"}</strong></div>
                <div><small>ENSEIGNANT</small><strong>{evalInfo.teacherName || "Non précisé"}</strong></div>
                <div><small>DURÉE</small><strong>{evalInfo.totalDuration} min</strong></div>
                <div><small>BARÈME TOTAL</small><strong>{evalInfo.maxPoints} point(s)</strong></div>
                <div><small>QUESTIONS POUR VOUS</small><strong>{evalInfo.questionsPerStudent}</strong></div>
              </div>
              {evalInfo.description && <p className="student-entry-description">{evalInfo.description}</p>}
              <form className="student-entry-form" onSubmit={(e) => { e.preventDefault(); startQuiz(); }}>
                <label>
                  <span>Prénom</span>
                  <input autoComplete="given-name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Ex. : Mamadou" required />
                </label>
                <label>
                  <span>Nom</span>
                  <input autoComplete="family-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex. : Diallo" required />
                </label>
                <label>
                  <span>Matricule</span>
                  <input autoComplete="off" value={form.matricule} onChange={(e) => setForm({ ...form, matricule: e.target.value.toUpperCase() })} placeholder="Votre numéro matricule" required />
                  <small>Utilisez votre matricule personnel. Il ne peut servir qu’une seule fois pour cette évaluation.</small>
                </label>
                <button type="submit" disabled={!form.name.trim() || !form.firstName.trim() || !form.matricule.trim() || !deviceId}>
                  <span>Accéder à l’évaluation</span><span aria-hidden="true">→</span>
                </button>
              </form>
              <div className="student-entry-privacy"><span>●</span> Vos informations servent uniquement à identifier votre participation.</div>
            </div>
            <div className="student-entry-mobile-brand"><BrandLogo size={28}/> ONLINE QUIZ</div>
          </main>
        </div>
      </div>
    );
  }

  if (step === "quiz" && questions.length > 0) {
    const q = questions[currentIdx];
    return (
      <div className="student-quiz-screen min-h-screen bg-[#07090e] text-slate-100">
        <header className="student-quiz-header sticky top-0 z-40 border-b border-cyan-300/15 bg-[#0b111b]/95 px-4 py-3 shadow-[0_8px_30px_rgba(0,0,0,.2)] backdrop-blur">
          <div className="student-quiz-header-row max-w-3xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2"><BrandLogo size={38}/><span className="hidden text-xs font-extrabold tracking-wide text-cyan-100 sm:inline">ONLINE QUIZ</span></div>
            <span className="student-quiz-counter font-medium" aria-live="polite">Question {currentIdx + 1} / {questions.length}</span>
            {q.timeLimit && (() => {
              const remaining = Math.max(0, Math.min(q.timeLimit, questionTimeLeft));
              const percentage = Math.max(0, Math.min(100, (remaining / q.timeLimit) * 100));
              const urgent = remaining <= 10;
              return (
                <span className={`student-quiz-timer ${urgent ? "is-urgent" : ""}`}>
                  <Clock className="w-4 h-4" />
                  <strong>{formatTime(remaining)}</strong>
                </span>
              );
            })()}
          </div>
          {q.timeLimit && (() => {
            const remaining = Math.max(0, Math.min(q.timeLimit, questionTimeLeft));
            const percentage = Math.max(0, Math.min(100, (remaining / q.timeLimit) * 100));
            const urgent = remaining <= 10;
            return (
              <div className="student-time-progress-wrap max-w-3xl mx-auto" role="progressbar" aria-label="Temps restant pour cette question" aria-valuemin={0} aria-valuemax={q.timeLimit} aria-valuenow={remaining}>
                <div className={`student-time-progress-track ${urgent ? "is-urgent" : ""}`}>
                  <div className="student-time-progress-fill" style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })()}
        </header>
        <section className="student-question-progress mx-auto mt-4 w-full max-w-3xl px-4" aria-label="Progression de l’évaluation">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs font-semibold text-slate-500">
            <span>Progression de l’évaluation</span>
            <span aria-live="polite">{Math.round(((currentIdx + 1) / questions.length) * 100)} %</span>
          </div>
          <div className="student-question-progress-track" role="progressbar" aria-label="Questions parcourues" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={currentIdx + 1}>
            <div className="student-question-progress-fill" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
          </div>
          <p className="mt-2 text-right text-[11px] text-slate-500">{questions.length - currentIdx - 1} question(s) restante(s)</p>
        </section>
        <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
          <div className="student-paper rounded-2xl border border-cyan-300/15 bg-[#101824] p-5 shadow-[0_20px_60px_rgba(0,0,0,.28)] sm:p-8">
            <p className="mb-6 whitespace-pre-wrap text-lg font-semibold leading-8 text-white">{q.text}</p>
            {(q.type === "QCM" || q.type === "SELECT") ? (
              <div className="space-y-3">
                {q.type === "QCM" && <p className="text-sm text-slate-400">Plusieurs réponses peuvent être correctes.</p>}
                {(q.options || []).map((opt, i) => {
                  const selected = answers[q.id];
                  const checked = q.type === "QCM" ? Array.isArray(selected) && selected.includes(opt) : selected === opt;
                  return <label key={i} className={`flex items-center gap-3 rounded-lg border p-3 transition cursor-pointer ${checked ? "border-cyan-300 bg-cyan-300/10 shadow-[0_0_0_1px_rgba(103,232,249,.12)]" : "border-slate-700 bg-[#0b111b] hover:border-cyan-300/40 hover:bg-white/[.03]"}`}>
                    <input type={q.type === "QCM" ? "checkbox" : "radio"} name={q.id} checked={checked} onChange={(e) => {
                      if (q.type === "QCM") {
                        const current = Array.isArray(selected) ? selected : [];
                        setAnswers({ ...answers, [q.id]: e.target.checked ? [...current, opt] : current.filter((v) => v !== opt) });
                      } else setAnswers({ ...answers, [q.id]: opt });
                    }} className="accent-cyan-300" />
                    <span>{opt}</span>
                  </label>;
                })}
              </div>
            ) : (
              <textarea value={typeof answers[q.id] === "string" ? answers[q.id] as string : ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} rows={5} className="w-full rounded-xl border border-slate-700 bg-[#0b111b] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" placeholder="Votre réponse..." />
            )}
            <div className="student-quiz-actions mt-8 flex justify-end">
              <button type="button" onClick={nextQuestion} aria-label={currentIdx < questions.length - 1 ? "Passer à la question suivante" : "Soumettre mes réponses"} className="min-h-12 rounded-xl bg-cyan-300 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-200 focus:ring-offset-2 focus:ring-offset-[#101824]">
                {currentIdx < questions.length - 1 ? "Passer à la question suivante" : "Soumettre mes réponses"}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (step === "result" && score) {
    return (
      <div className="student-result-screen min-h-screen bg-slate-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div ref={resultRef} className="student-result-card bg-white rounded-2xl border shadow-sm p-8">
            <div className="mb-5 flex items-center justify-center gap-3"><BrandLogo size={54}/><span className="font-extrabold tracking-wide text-slate-900">ONLINE QUIZ</span></div>
            <div className="text-center mb-6">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <h1 className="text-xl font-bold">Évaluation soumise</h1>
              <p className="text-slate-600">{score.evaluationTitle}</p>
            </div>
            <div className="student-result-score bg-indigo-50 rounded-xl p-6 text-center mb-8">
              <p className="text-sm text-indigo-700 mb-1">Note obtenue</p>
              <p className="text-4xl font-bold text-indigo-700">{score.score} <span className="text-2xl font-normal">/ {score.max}</span></p>
              {score.details.some((d: any) => d.isCorrect === null) && (
                <p className="text-xs text-amber-700 mt-2 flex items-center justify-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Certaines réponses ouvertes sont en attente de correction par l’enseignant.
                </p>
              )}
            </div>
            <div className="mb-6 text-sm text-slate-600 space-y-1">
              <p><strong>Étudiant :</strong> {score.student.firstName} {score.student.name}</p>
              <p><strong>Matricule :</strong> {score.student.matricule}</p>
            </div>
            <div className="student-result-section-heading">
              <div><span className="student-result-section-kicker">CORRECTION</span><h2>Vos sujets et vos réponses</h2></div>
              <span className="student-result-question-count">{score.details.length} question(s)</span>
            </div>
            <div className="student-answer-list">
              {score.details.map((d: any, i: number) => (
                <article key={d.questionId} className={`student-answer-card ${d.isCorrect === true ? "is-correct" : d.isCorrect === false ? "is-incorrect" : "is-pending"}`}>
                  <div className="student-answer-heading">
                    <span className="student-question-number">QUESTION {String(i + 1).padStart(2, "0")}</span>
                    <span className={`student-question-points ${d.isCorrect === true ? "points-correct" : d.isCorrect === false ? (d.pointsAwarded > 0 ? "points-partial" : "points-incorrect") : "points-pending"}`}>
                      {d.isCorrect === true ? `+${d.pointsAwarded} pt` : d.isCorrect === false ? `${d.pointsAwarded ?? 0} / ${d.maxPoints} pt` : "En attente"}
                    </span>
                  </div>
                  <h3 className="student-question-title">{d.questionText}</h3>
                  <div className="student-answer-columns">
                    <section className="student-answer-box student-answer-given">
                      <span className="student-answer-label">VOTRE RÉPONSE</span>
                      <p>{d.studentAnswer || <em>Aucune réponse fournie</em>}</p>
                    </section>
                    <section className="student-answer-box student-answer-expected">
                      <span className="student-answer-label">RÉPONSE ATTENDUE</span>
                      <p>{d.expectedAnswer || "Réponse de référence non renseignée par l’enseignant."}</p>
                    </section>
                  </div>
                  <footer className="student-answer-footer">
                    <span>Barème : <b>{d.maxPoints} pt</b></span>
                    <span>Obtenu : <b>{d.pointsAwarded ?? 0} / {d.maxPoints} pt</b></span>
                  </footer>
                </article>
              ))}
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <button onClick={downloadPdf} disabled={pdfLoading} className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-60">
              {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Télécharger mon relevé de résultats
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
