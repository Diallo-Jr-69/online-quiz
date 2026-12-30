"use client";

import { ArrowDown, ArrowRight, BookOpenCheck, ClipboardList, GraduationCap, LineChart, ShieldCheck, Users } from "lucide-react";

const stages = [
  { number: "01", title: "Préparer", subtitle: "L’enseignant construit son sujet", detail: "Questions · Barème · Durées", icon: ClipboardList, tone: "teal" },
  { number: "02", title: "Partager", subtitle: "Les étudiants rejoignent l’évaluation", detail: "Code d’accès · Consignes · Session", icon: Users, tone: "blue" },
  { number: "03", title: "Évaluer", subtitle: "Chaque réponse est enregistrée", detail: "Chronomètre · Sauvegarde · Suivi", icon: GraduationCap, tone: "violet" },
  { number: "04", title: "Analyser", subtitle: "Les résultats deviennent exploitables", detail: "Copies · Corrections · Rapports", icon: LineChart, tone: "amber" },
];

export function BookFlipShowcase() {
  return (
    <div className="journey-showcase relative w-full overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#0b1727] p-5 text-white shadow-[0_35px_100px_rgba(0,0,0,.4)] sm:p-7" aria-label="Parcours d’une évaluation sur Online Quiz">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl"/>
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl"/>
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl border border-teal-300/20 bg-teal-300/10 text-teal-200"><BookOpenCheck size={20}/></div><div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-200">Un seul parcours</p><p className="mt-1 text-sm font-semibold text-white">De la préparation aux résultats</p></div></div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-200"><ShieldCheck size={13}/> Processus structuré</span>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            return <div key={stage.number} className="relative rounded-2xl border border-white/10 bg-white/[.045] p-4 transition duration-300 hover:-translate-y-1 hover:border-teal-200/30 hover:bg-white/[.075] sm:p-5">
              <div className="flex items-start justify-between gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl border border-teal-200/15 bg-teal-200/10 text-teal-200"><Icon size={21}/></div><span className="font-mono text-xs font-bold tracking-widest text-slate-500">{stage.number}</span></div>
              <h3 className="mt-5 text-lg font-extrabold tracking-tight">{stage.title}</h3><p className="mt-1 text-sm text-slate-300">{stage.subtitle}</p><p className="mt-4 border-t border-white/10 pt-3 text-[11px] font-medium tracking-wide text-slate-400">{stage.detail}</p>
              {index < stages.length - 1 && <span className="pointer-events-none absolute -bottom-[17px] left-1/2 z-10 hidden -translate-x-1/2 text-teal-200/60 sm:block"><ArrowDown size={15}/></span>}
            </div>;
          })}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200/15 bg-teal-200/[.07] px-4 py-3"><span className="text-xs font-semibold text-teal-50">Chaque étape alimente naturellement la suivante.</span><span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-200">Un espace cohérent <ArrowRight size={14}/></span></div>
      </div>
    </div>
  );
}
