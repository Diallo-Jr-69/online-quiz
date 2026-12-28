"use client";

import { useEffect, useState } from "react";

const pages = [
  { number: "01", title: "Question 1", question: "Quelle est la capitale de la Guinée ?", answer: "Conakry", status: "Bonne réponse", correct: true },
  { number: "02", title: "Question 2", question: "Combien font 8 × 7 ?", answer: "54", status: "Réponse incorrecte", correct: false },
  { number: "03", title: "Question 3", question: "Quel est le résultat de 12 + 9 ?", answer: "21", status: "Bonne réponse", correct: true },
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
      <div className="oq-real-paper-foot"><span>CAHIER DE CORRECTION</span><span>{item.number} / 03</span></div>
    </div>
  );
}

export function BookFlipShowcase() {
  const [turned, setTurned] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTurned((value) => (value + 1) % pages.length), 2850);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="oq-book-scene oq-real-scene" role="img" aria-label="Livre ouvert en trois dimensions. Plusieurs pages se tournent successivement et montrent les corrections avec des coches vertes et des croix rouges.">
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
            {pages.map((item, index) => (
              <div
                className={`oq-real-leaf ${index < turned ? "is-turned" : ""} ${index === turned ? "is-turning" : ""}`}
                key={item.number}
                style={{ zIndex: pages.length - index, transform: index < turned ? "rotateY(-180deg)" : "rotateY(0deg)" }}
              >
                <PrintedPage item={item} />
                <PrintedPage item={item} reverse />
              </div>
            ))}
          </div>
          <div className="oq-real-spine" />
          <div className="oq-real-cover-edge" />
        </div>
      </div>
      <div className="oq-real-floating-label oq-real-label-top"><span className="oq-real-live-dot" /> PAGES EN MOUVEMENT</div>
      <div className="oq-real-floating-label oq-real-label-bottom"><span className="oq-real-label-check"><Mark correct={true} /></span> Correction visuelle instantanée</div>
      <div className="oq-book-result oq-real-status" key={turned}>
        <Mark correct={pages[turned].correct} />
        <span><b>{pages[turned].status}</b><small>{pages[turned].correct ? "Réponse validée · Point accordé" : "Réponse fausse · Point non accordé"}</small></span>
      </div>
    </div>
  );
}
