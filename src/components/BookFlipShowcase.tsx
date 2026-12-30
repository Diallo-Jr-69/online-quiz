"use client";

import {
  ArrowUpRight, Bell, BookOpen, CalendarDays, CheckCircle2, ChevronDown,
  CircleHelp, ClipboardList, Clock3, FileCheck2, LayoutDashboard, Plus,
  Search, Settings2, ShieldCheck, Users,
} from "lucide-react";

const evaluations = [
  { name: "Mathématiques — Série A", group: "Terminale · Groupe 1", date: "Aujourd’hui, 10:30", state: "En cours", tone: "green", icon: ClipboardList },
  { name: "Français — Compréhension", group: "Première · Groupe 2", date: "Demain, 08:00", state: "Brouillon", tone: "amber", icon: BookOpen },
  { name: "Sciences — Évaluation 02", group: "Terminale · Groupe 3", date: "12 janvier, 09:00", state: "Terminée", tone: "slate", icon: FileCheck2 },
];

export function BookFlipShowcase() {
  return (
    <div className="w-full overflow-hidden rounded-[1.1rem] bg-[#f4f7fb] text-slate-800 shadow-[0_18px_55px_rgba(10,25,45,.16)]" aria-label="Aperçu de l’espace enseignant Online Quiz">
      <div className="flex min-h-[420px]">
        <aside className="hidden w-[174px] shrink-0 flex-col bg-[#10263d] p-4 text-white sm:flex">
          <div className="mb-8 flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-teal-300 text-[#10263d]"><ClipboardList size={17}/></div>
            <span className="text-[11px] font-black tracking-[.12em]">ONLINE QUIZ</span>
          </div>
          <p className="mb-3 px-2 text-[9px] font-bold uppercase tracking-[.16em] text-slate-400">Espace de travail</p>
          <div className="space-y-1 text-[11px] font-semibold">
            <div className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2.5 text-teal-200"><LayoutDashboard size={14}/> Tableau de bord</div>
            <div className="flex items-center gap-2.5 px-3 py-2.5 text-slate-300"><ClipboardList size={14}/> Évaluations</div>
            <div className="flex items-center gap-2.5 px-3 py-2.5 text-slate-300"><Users size={14}/> Participants</div>
            <div className="flex items-center gap-2.5 px-3 py-2.5 text-slate-300"><FileCheck2 size={14}/> Résultats</div>
          </div>
          <div className="mt-auto rounded-xl border border-white/10 bg-white/[.06] p-3">
            <ShieldCheck size={17} className="mb-2 text-teal-300"/>
            <p className="text-[10px] font-bold">Votre espace, organisé</p>
            <p className="mt-1 text-[9px] leading-4 text-slate-400">Retrouvez vos sujets et vos copies au même endroit.</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex h-[54px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
            <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400"><span className="hidden sm:inline">Espace enseignant</span><span className="text-slate-300">/</span><span className="text-slate-700">Vue d’ensemble</span></div>
            <div className="flex items-center gap-3"><Search size={15} className="text-slate-400"/><Bell size={15} className="text-slate-400"/><span className="grid h-7 w-7 place-items-center rounded-full bg-[#dcefeb] text-[10px] font-black text-teal-900">EN</span></div>
          </header>

          <div className="p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-teal-700">Votre activité</p><h3 className="mt-1 text-lg font-black tracking-tight text-[#14243a] sm:text-xl">Bonjour, enseignant</h3><p className="mt-1 text-[10px] text-slate-500">Préparez, suivez et corrigez vos évaluations.</p></div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#123b50] px-3 py-2 text-[10px] font-bold text-white shadow-md"><Plus size={13}/> Nouvelle évaluation</div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-white p-3"><div className="flex items-center justify-between text-slate-400"><ClipboardList size={15}/><span className="text-[8px] font-semibold">Sujets</span></div><p className="mt-2 text-xl font-black text-[#14243a]">—</p><p className="mt-0.5 text-[9px] text-slate-500">Vos évaluations</p></div>
              <div className="rounded-xl border border-slate-200 bg-white p-3"><div className="flex items-center justify-between text-slate-400"><Users size={15}/><span className="text-[8px] font-semibold">Copies</span></div><p className="mt-2 text-xl font-black text-[#14243a]">—</p><p className="mt-0.5 text-[9px] text-slate-500">Participations</p></div>
              <div className="rounded-xl border border-slate-200 bg-white p-3"><div className="flex items-center justify-between text-slate-400"><FileCheck2 size={15}/><span className="text-[8px] font-semibold">À corriger</span></div><p className="mt-2 text-xl font-black text-[#14243a]">—</p><p className="mt-0.5 text-[9px] text-slate-500">Réponses ouvertes</p></div>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-3"><div><h4 className="text-[11px] font-extrabold text-[#14243a]">Vos évaluations</h4><p className="mt-0.5 text-[9px] text-slate-400">Un aperçu de votre espace de travail</p></div><span className="flex items-center gap-1 text-[9px] font-bold text-teal-800">Tout afficher <ArrowUpRight size={12}/></span></div>
              {evaluations.map((item) => {
                const Icon = item.icon;
                return <div key={item.name} className="flex items-center gap-2.5 border-b border-slate-100 px-3.5 py-3 last:border-0">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#edf5f5] text-teal-800"><Icon size={15}/></div>
                  <div className="min-w-0 flex-1"><p className="truncate text-[10px] font-bold text-slate-700">{item.name}</p><p className="mt-0.5 truncate text-[9px] text-slate-400">{item.group} · {item.date}</p></div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[8px] font-bold ${item.tone === "green" ? "bg-emerald-50 text-emerald-700" : item.tone === "amber" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{item.state}</span>
                </div>;
              })}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-teal-100 bg-teal-50/70 px-3 py-2.5"><span className="flex items-center gap-2 text-[9px] font-semibold text-teal-900"><CheckCircle2 size={13}/> Un suivi clair, de la création aux résultats</span><ChevronDown size={13} className="text-teal-700"/></div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-[9px] text-slate-400"><span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-teal-500"/> Aperçu de l’interface enseignant</span><span className="flex items-center gap-1"><CalendarDays size={11}/> Exemple visuel <CircleHelp size={11}/></span></div>
    </div>
  );
}
