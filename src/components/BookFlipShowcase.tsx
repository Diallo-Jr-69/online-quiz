"use client";

import { useEffect, useState } from "react";

const questions = [
  ["Quelle est la capitale de la Guinée ?", "Conakry", true],
  ["Combien font 8 × 7 ?", "56", true],
  ["Quel est le résultat de 12 + 9 ?", "21", true],
  ["Quel est le symbole chimique de l’eau ?", "H₂O", true],
  ["Combien de côtés possède un hexagone ?", "6", true],
  ["Quelle planète est la plus proche du Soleil ?", "Mercure", true],
  ["Quel est le résultat de 15 − 8 ?", "7", true],
  ["Combien font 9 × 9 ?", "81", true],
  ["Quelle est la langue officielle du Brésil ?", "Le portugais", true],
  ["Combien de jours compte une année bissextile ?", "366", true],
  ["Quel organe permet de pomper le sang ?", "Le cœur", true],
  ["Quelle est la formule du dioxyde de carbone ?", "CO₂", true],
  ["Combien font  vena 5 × 6 ?", "30", true],
  ["Quel continent abrite la Guinée ?", "L’Afrique", true],
  ["Quel est le contraire de « augmenter » ?", "Diminuer", true],
  ["Combien de minutes y a-t-il dans une heure ?", "60", true],
  ["Quelle étoile éclaire la Terre le jour ?", "Le Soleil", true],
  ["Combien font 100 ÷ 4 ?", "25", true],
  ["Quel est le premier mois de l’année ?", "Janvier", true],
  ["Quel instrument mesure la température ?", "Le thermomètre", true],
] as const;

const pages = questions.flatMap(([question, answer, correct], index) => [
  { number: index * 2 + 1, question: `Question ${index + 1} — ${question}`, answer, status: "Réponse corrigée", correct },
  { number: index * 2 + 2, question: `Correction de la question ${index + 1}`, answer: `Réponse attendue : ${answer}`, status: "Correction consultable", correct },
]);

function Mark({ correct }: { correct: boolean }) {
  return (
    <span className={`oq-real-mark ${correct ? "oq-real-mark-good" : "oq-real-mark-bad"}`} aria-label={correct ? "Réponse correcte" : "Réponse incorrecte"}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {correct
          ? <path d="M8 20.5 16.2 28 32 11.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          : <path d="m11 11 18 18M29 11 11 29" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />}
      </svg>
    </span>
  );
}

function PrintedPage({ item, side }: { item: typeof pages[number]; side: "recto" | "verso" }) {
  return (
    <div className={`oq-real-paper-face ${side === "verso" ? "oq-real-paper-reverse" : "oq-real-paper-front"}`}>
      <div className="oq-real-paper-head"><span>ONLINE QUIZ · CAHIER</span><b>{item.number}</b></div>
      <div className="oq-real-paper-rule" />
      <p className="oq-real-paper-kicker">{side === "recto" ? "RECTO" : "VERSO"} · PAGE {item.number}</p>
      <h3>{item.question}</h3>
      <div className="oq-real-answer-row">
        <span className="oq-real-answer-letter">{side === "recto" ? "Q" : "R"}</span>
        <span className="oq-real-answer-text">{item.answer}</span>
        <Mark correct={item.correct} />
      </div>
      <div className="oq-real-explanation">
        <b>{item.status}</b>
        <span>{side === "recto" ? "Contenu de la page." : "Vous êtes maintenant au verso de cette feuille."}</span>
      </div>
      <div className="oq-real-writing-lines"><i /><i /><i /></div>
      <div className="oq-real-paper-foot"><span>CAHIER DE CORRECTION</span><span>PAGE {item.number} / {pages.length}</span></div>
    </div>
  );
}

export function BookFlipShowcase() {
  const [motion, setMotion] = useState({ step: 0, direction: "forward" as "forward" | "backward" });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMotion((current) => {
        if (current.direction === "forward") {
          return current.step >= questions.length
            ? { step: current.step, direction: "backward" }
            : { step: current.step + 1, direction: "forward" };
        }
        return current.step <= 0
          ? { step: 0, direction: "forward" }
          : { step: current.step - 1, direction: "backward" };
      });
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const activePage = pages[Math.min(pages.length - 1, motion.step === 0 ? 0 : motion.step * 2 - 1)];

  return (
    <div className="oq-book-scene oq-real-scene" role="img" aria-label="Livre animé de vingt feuilles et quarante pages. Chaque feuille tourne une fois : son verso reste visible à gauche et la page suivante apparaît à droite.">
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
            {questions.map((_, index) => {
              const turned = index < motion.step;
              const turning = motion.direction === "forward"
                ? index === motion.step && motion.step < questions.length
                : index === motion.step - 1 && motion.step > 0;
              const front = pages[index * 2];
              const back = pages[index * 2 + 1];
              return (
                <div
                  className={`oq-real-leaf ${turned ? "is-turned" : ""} ${turning ? (motion.direction === "forward" ? "is-turning" : "is-turning-back") : ""}`}
                  key={front.number}
                  style={{
                    zIndex: turned ? 20 + index : 100 - index,
                    transform: turned ? "rotateY(-180deg)" : "rotateY(0deg)",
                  }}
                >
                  <PrintedPage item={front} side="recto" />
                  <PrintedPage item={back} side="verso" />
                </div>
              );
            })}
          </div>
          <div className="oq-real-spine" />
          <div className="oq-real-cover-edge" />
        </div>
      </div>
      <div className="oq-book-result oq-real-status" key={activePage.number}>
        <Mark correct={activePage.correct} />
        <span><b>{activePage.status}</b><small>Page {activePage.number} / {pages.length} · {motion.step} feuille(s) tournée(s)</small></span>
      </div>
    </div>
  );
}
