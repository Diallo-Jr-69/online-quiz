"use client";
import { useEffect, useState } from "react";
const examples = [
  { label: "Réponse correcte", detail: "Bonne réponse détectée", ok: true, number: "01" },
  { label: "Réponse incorrecte", detail: "Réponse à revoir", ok: false, number: "02" },
  { label: "Copie évaluée", detail: "Résultat enregistré", ok: true, number: "03" },
];
function StatusMark({ ok }: { ok: boolean }) {
  return <span className={"oq-book-status-mark " + (ok ? "is-correct" : "is-wrong")} aria-hidden="true">
    {ok ? <svg viewBox="0 0 32 32" fill="none"><path d="m7 16.5 6 6L25.5 9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg> : <svg viewBox="0 0 32 32" fill="none"><path d="m9 9 14 14M23 9 9 23" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg>}
  </span>;
}
export function BookFlipShowcase() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive(value => (value + 1) % examples.length), 3200);
    return () => window.clearInterval(timer);
  }, []);
  const current = examples[active];
  return <div className="oq-book-scene" role="img" aria-label="Animation d’un cahier en trois dimensions qui tourne ses pages et affiche des corrections vertes et rouges">
    <div className="oq-book-glow" /><div className="oq-book-orbit oq-book-orbit-one" /><div className="oq-book-orbit oq-book-orbit-two" />
    <div className="oq-book">
      <div className="oq-book-cover"><div className="oq-book-cover-inner">
        <span className="oq-book-brand">ONLINE QUIZ</span><span className="oq-book-cover-title">Carnet<br />d’évaluation</span>
        <span className="oq-book-cover-rule" /><span className="oq-book-cover-subtitle">APPRENDRE · ÉVALUER · PROGRESSER</span><span className="oq-book-cover-emblem">✓</span>
      </div></div>
      <div className="oq-book-pages">
        <div className="oq-book-page oq-book-page-back"><i /><i /><i /><i /><i /></div>
        <div className="oq-book-page oq-book-page-middle"><i /><i /><i /><i /><i /></div>
        <div className="oq-book-page oq-book-page-front">
          <div className="oq-page-heading"><span>ÉVALUATION</span><b>{current.number}</b></div>
          <div className="oq-page-question">Quelle réponse est correcte ?</div>
          <div className="oq-page-answer"><span>A.</span><i /></div><div className="oq-page-answer selected"><span>B.</span><i /></div><div className="oq-page-answer"><span>C.</span><i /></div>
          <div className="oq-page-footer"><span>ONLINE QUIZ</span><span>PAGE {Number(current.number)}</span></div>
        </div>
        <div className="oq-book-page-flip"><div className="oq-flip-front" /><div className="oq-flip-back" /></div>
      </div>
      <div className="oq-book-spine" /><div className="oq-book-bottom" />
    </div>
    <div className={"oq-book-result " + (current.ok ? "result-correct" : "result-wrong")} key={active}>
      <StatusMark ok={current.ok} /><span><b>{current.label}</b><small>{current.detail}</small></span>
    </div>
    <div className="oq-book-chip oq-book-chip-top"><span className="oq-chip-dot" /> Correction intelligente</div>
    <div className="oq-book-chip oq-book-chip-bottom"><span>3D</span> Expérience interactive</div>
    <div className="oq-book-reflection" />
  </div>;
}
