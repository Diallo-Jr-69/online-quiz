"use client";

import { useEffect, useState } from "react";

const pages = [
  { number: "01", title: "Question 1", question: "Quelle est la capitale de la Guinée ?", answer: "Conakry", status: "Bonne réponse", correct: true },
  { number: "02", title: "Question 2", question: "Combien font 8 × 7 ?", answer: "54", status: "Réponse incorrecte", correct: false },
  { number: "03", title: "Question 3", question: "Quel est le résultat de 12 + 9 ?", answer: "21", status: "Bonne réponse", correct: true },
  { number: "04", title: "Question 4", question: "Quel est le symbole chimique de l’eau ?", answer: "H₂O", status: "Bonne réponse", correct: true },
  { number: "05", title: "Question 5", question: "Combien de côtés possède un hexagone ?", answer: "5", status: "Réponse incorrecte", correct: false },
  { number: "06", title: "Question 6", question: "Quelle planète est la plus proche du Soleil ?", answer: "Mercure", status: "Bonne réponse", correct: true },
  { number: "07", title: "Question 7", question: "Quel est le résultat de 15 − 8 ?", answer: "6", status: "Réponse incorrecte", correct: false },
  { number: "08", title: "Question 8", question: "Combien font 9 × 9 ?", answer: "81", status: "Bonne réponse", correct: true },
];

function Mark({ correct }: { correct: boolean }) {
  return (
    <span className={`oq-real-mark ${correct ? "oq-real-mark-good" : "oq-real-mark-bad"}`} aria-label={correct ? "Réponse correcte" : "Réponse incorrecte"}>
      {correct ? (
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 20.5 16.2 28 32 11.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : (
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="m11 11 18 18M29 11 11 29" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>
      )}
    </span>
  );
}

function PrintedPage({ item, reverse = false }: { item: typeof pages[number]; reverse?: boolean }) {
  const correct = reverse ? !item.correct : item.correct;
  return (
    <div className={`oq-real-paper-face ${reverse ? "oq-real-paper-reverse" : "oq-real-paper-front"}`}>
      <div className="oq-real-paper-head"><span>ONLINE QUIZ · CORRECTION</span><b>{item.number}</b></div>
      <div className="oq-real-paper-rule" />
      <p className="oq-real-paper-kicker">{reverse ? "VÉRIFICATION" : item.title.toUpperCase()}</p>
      <h3>{item.question}</h3>
      <div className="oq-real-answer-row">
        <span className="oq-real-answer-letter">{reverse ? "✕" : "B"}</span>
        <span className="oq-real-answer-text">{reverse ? "Réponse proposée" : item.answer}</span>
        <Mark correct={correct} />
      </div>
      <div className="oq-real-explanation">
        <b>{reverse ? (correct ? "Réponse validée" : "Réponse à corriger") : item.status}</b>
        <span>{reverse ? "La correction est affichée sur cette page." : correct ? "Le point est accordé." : "Le point n’est pas accordé."}</span>
      </div>
      <div className="oq-real-writing-lines"><i /><i /><i /></div>
      <div className="oq-real-paper-foot"><span>CAHIER DE CORRECTION</span><span>{item.number} / 08</span></div>
    </div>
  );
}

export function BookFlipShowcase() {
  const [motion, setMotion] = useState({ step: 0, direction: "forward" as "forward" | "backward" });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMotion((current) => {
        if (current.direction === "forward") {
          if (current.step >= pages.length) return { step: pages.length, direction: "backward" };
          return { step: current.step + 1, direction: "forward" };
        }
        if (current.step <= 0) return { step: 0, direction: "forward" };
        return { step: current.step - 1, direction: "backward" };
      });
    }, 2050);
    return () => window.clearInterval(timer);
  }, []);

  const activeIndex = motion.direction === "forward"
    ? Math.min(motion.step, pages.length - 1)
    : Math.max(0, motion.step - 1);
  const activePage = pages[activeIndex];

  return (
    <div className="oq-book-scene oq-real-scene" role="img" aria-label="Livre ouvert en trois dimensions. Huit pages de correction se tournent une à une, puis reviennent dans l’autre sens. Les bonnes réponses portent une coche verte et les mauvaises une croix rouge.">
      <div className="oq-real-light" />
      <div className="oq-real-stage">
        <div className="oq-real-shadow" />
        <div className="oq-real-book">
          <div className="oq-real-cover-base" />
          <div className="oq-real-left-stack"><span /><span /><span /><span /></div>
          <div className="oq-real-right-stack"><span /><span /><span /><span /></div>
          <div className="oq-real-left-page">
            <div className="oq-real-page-brand">ONLINE QUIZ</div>
            <div className="oq-real-left-title">Carnet de<br /><strong>correction</strong></div>
            <div className="oq-real-left-seal"><svg viewBox="0 0 48 48"><path d="m10 25 9 9L39 13" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            <div className="oq-real-left-lines"><i /><i /><i /><i /></div>
            <div className="oq-real-left-footer">APPRENDRE · ÉVALUER · PROGRESSER</div>
          </div>
          <div className="oq-real-gutter" />
          <div className="oq-real-pages">
            {pages.map((item, index) => {
              const turned = motion.direction === "forward"
                ? index < motion.step
                : index < motion.step;
              const turning = motion.direction === "forward"
                ? index === motion.step && motion.step < pages.length
                : index === motion.step - 1 && motion.step > 0;
              return (
                <div
                  className={`oq-real-leaf ${turned ? "is-turned" : ""} ${turning ? (motion.direction === "forward" ? "is-turning" : "is-turning-back") : ""}`}
                  key={item.number}
                  style={{ zIndex: pages.length - index, transform: turned ? "rotateY(-180deg)" : "rotateY(0deg)" }}
                >
                  <PrintedPage item={item} />
                  <PrintedPage item={item} reverse />
                </div>
              );
            })}
          </div>
          <div className="oq-real-spine" />
          <div className="oq-real-cover-edge" />
        </div>
      </div>
      <div className="oq-real-floating-label oq-real-label-top"><span className="oq-real-live-dot" /> 8 PAGES EN MOUVEMENT</div>
      <div className="oq-real-floating-label oq-real-label-bottom"><span className="oq-real-label-check"><Mark correct={true} /></span> Correction visuelle instantanée</div>
      <div className="oq-book-result oq-real-status" key={activePage.number + motion.direction + motion.step}>
        <Mark correct={activePage.correct} />
        <span><b>{activePage.status}</b><small>Question {activePage.number} · {activePage.correct ? "Point accordé" : "Point non accordé"}</small></span>
      </div>
    </div>
  );
}
