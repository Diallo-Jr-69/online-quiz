"use client";
import { useEffect, useState } from "react";
import { ChevronDown, FileText, Search, X } from "lucide-react";

type P = {
  id:string; firstName:string; lastName:string; matricule:string; score:number|null;
  maxScore:number|null; status:string; timeSpent:number|null; startedAt:string;
  finishedAt:string|null; leftEarly:boolean;
  answers:{id:string;questionText:string;studentAnswer:string|null;expectedAnswer:string|null;
    pointsAwarded:number|null;maxPoints:number;isCorrect:boolean|null;gradedByTeacher:boolean}[]
};
function show(value:string|null) {
  if (!value) return "Aucune réponse";
  try { const parsed=JSON.parse(value); return Array.isArray(parsed)?parsed.join(", "):String(parsed); }
  catch { return value; }
}
function statusLabel(p:P) {
  if (p.leftEarly) return "Soumission automatique";
  if (p.status==="COMPLETED" || p.status==="GRADED") return "Terminé";
  return "En cours";
}
export function ParticipantsList({participants}:{participants:P[]}) {
  const [opened,setOpened]=useState<string|null>(null);
  const [search,setSearch]=useState("");
  const [statusFilter,setStatusFilter]=useState("ALL");
  const [sortBy,setSortBy]=useState("RECENT");
  const filteredParticipants=participants.filter(p=>{
    const term=search.trim().toLocaleLowerCase("fr");
    const matchesSearch=!term||`${p.firstName} ${p.lastName} ${p.matricule}`.toLocaleLowerCase("fr").includes(term);
    const done=!p.leftEarly&&(p.status==="COMPLETED"||p.status==="GRADED");
    const matchesStatus=statusFilter==="ALL"||(statusFilter==="DONE"&&done)||(statusFilter==="PENDING"&&!done&&!p.leftEarly)||(statusFilter==="AUTO"&&p.leftEarly);
    return matchesSearch&&matchesStatus;
  });
  const percentage=(p:P)=>p.score!=null&&p.maxScore!=null&&p.maxScore>0?(p.score/p.maxScore)*100:null;
  const sortedParticipants=[...filteredParticipants].sort((a,b)=>{
    if(sortBy==="SCORE") return (percentage(b)??-1)-(percentage(a)??-1);
    if(sortBy==="NAME") return (a.lastName+" "+a.firstName).localeCompare(b.lastName+" "+b.firstName,"fr");
    if(sortBy==="DURATION") return (b.timeSpent??-1)-(a.timeSpent??-1);
    return new Date(b.startedAt).getTime()-new Date(a.startedAt).getTime();
  });
  const ranked=[...participants].filter(p=>percentage(p)!==null).sort((a,b)=>(percentage(b)??0)-(percentage(a)??0));
  const ranks=new Map<string,number>();
  ranked.forEach((p,index)=>{if(index===0)ranks.set(p.id,1);else ranks.set(p.id,percentage(p)===percentage(ranked[index-1])?ranks.get(ranked[index-1].id)!:index+1);});
  const selected=participants.find(p=>p.id===opened) || null;
  useEffect(()=>{
    if(!opened) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const onKey=(event:KeyboardEvent)=>{ if(event.key==="Escape") setOpened(null); };
    window.addEventListener("keydown",onKey);
    return ()=>{ document.body.style.overflow=previous; window.removeEventListener("keydown",onKey); };
  },[opened]);
  if (!participants.length) return <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111c2d] p-8 text-center text-sm text-slate-400">Aucun étudiant n’a encore passé cette évaluation.</div>;
  return <>
    <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#101a29] shadow-xl shadow-black/20">
      <div className="space-y-4 border-b border-slate-700/70 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-semibold text-slate-100">Liste des participants</h3><p className="mt-1 text-xs text-slate-400">Recherchez un étudiant ou filtrez les participations, puis ouvrez une copie.</p></div>
          <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200">{filteredParticipants.length} / {participants.length} participant{participants.length>1?"s":""}</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_200px_200px]">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
            <input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Nom, prénom ou matricule..." aria-label="Rechercher un participant" className="min-h-11 w-full rounded-xl border border-slate-700 bg-[#0b1422] py-2.5 pl-10 pr-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10"/>
          </label>
          <select value={statusFilter} onChange={event=>setStatusFilter(event.target.value)} aria-label="Filtrer par statut" className="min-h-11 w-full rounded-xl border border-slate-700 bg-[#0b1422] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10">
            <option value="ALL">Tous les statuts</option>
            <option value="DONE">Terminés</option>
            <option value="PENDING">En cours</option>
            <option value="AUTO">Soumis automatiquement</option>
          </select>
          <select value={sortBy} onChange={event=>setSortBy(event.target.value)} aria-label="Trier les participants" className="min-h-11 w-full rounded-xl border border-slate-700 bg-[#0b1422] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10">
            <option value="RECENT">Plus récents</option><option value="SCORE">Meilleures notes</option><option value="NAME">Ordre alphabétique</option><option value="DURATION">Durée décroissante</option>
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead><tr className="bg-[#17263a] text-xs uppercase tracking-wider text-slate-300">
            <th className="w-14 px-4 py-3">N°</th><th className="px-4 py-3">Participant</th><th className="px-4 py-3">Matricule</th><th className="px-4 py-3">Rang</th><th className="px-4 py-3">Note / progression</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Durée</th><th className="px-4 py-3 text-right">Copie</th>
          </tr></thead>
          <tbody>{sortedParticipants.map((p,i)=>{
            const done=p.status==="COMPLETED"||p.status==="GRADED";
            return <tr key={p.id} className="transition-colors duration-150 hover:bg-cyan-300/[.055]">
              <td className="border-b border-slate-700/60 px-4 py-4 text-slate-400">{i+1}</td>
              <td className="border-b border-slate-700/60 px-4 py-4 font-semibold text-slate-100">{p.firstName} {p.lastName}</td>
              <td className="border-b border-slate-700/60 px-4 py-4 font-mono text-xs text-slate-300">{p.matricule||"—"}</td>
              <td className="border-b border-slate-700/60 px-4 py-4 font-semibold tabular-nums text-cyan-200">{ranks.has(p.id)?"#"+ranks.get(p.id):"—"}</td>
              <td className="border-b border-slate-700/60 px-4 py-4"><div className="font-semibold tabular-nums text-slate-100">{p.score==null?"En attente":p.score+" / "+(p.maxScore??"—")}</div>{percentage(p)!==null&&<div className="mt-2 flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-700"><div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400" style={{width:Math.max(0,Math.min(100,percentage(p)!))+"%"}}/></div><span className="text-[11px] tabular-nums text-slate-400">{percentage(p)!.toFixed(1)} %</span></div>}</td>
              <td className="border-b border-slate-700/60 px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${p.leftEarly?"bg-amber-400/10 text-amber-300":done?"bg-emerald-400/10 text-emerald-300":"bg-sky-400/10 text-sky-300"}`}>{statusLabel(p)}</span></td>
              <td className="border-b border-slate-700/60 px-4 py-4 text-slate-300">{p.timeSpent==null?"—":Math.floor(p.timeSpent/60)+" min "+p.timeSpent%60+" s"}</td>
              <td className="border-b border-slate-700/60 px-4 py-4 text-right"><button type="button" onClick={()=>setOpened(p.id)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-cyan-300/25 bg-cyan-300/[.08] px-3 text-xs font-semibold text-cyan-200 transition hover:border-cyan-200/60 hover:bg-cyan-300/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">Voir la copie <ChevronDown size={15}/></button></td>
            </tr>;
          })}{sortedParticipants.length===0&&<tr><td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-400">Aucun participant ne correspond à ces critères.</td></tr>}</tbody>
        </table>
      </div>
      <p className="border-t border-slate-700/70 px-4 py-3 text-xs text-slate-500 sm:hidden">Faites défiler horizontalement le tableau pour afficher toutes les colonnes et le classement.</p>
    </div>
    {selected&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6" onMouseDown={e=>{if(e.target===e.currentTarget)setOpened(null);}} role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="copy-dialog-title" className="oq-copy-modal flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan-300/25 bg-[#0c1421] shadow-[0_24px_100px_rgba(0,0,0,.65)]">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-700/80 bg-[#111d2e] px-4 py-4 sm:px-6">
          <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-[.2em] text-cyan-300">Copie de l’étudiant</p><h3 id="copy-dialog-title" className="mt-1 truncate text-lg font-bold text-white sm:text-xl">{selected.firstName} {selected.lastName}</h3><p className="mt-1 text-xs text-slate-400">Matricule : {selected.matricule||"—"} · {selected.score==null?"Note en attente":`Note : ${selected.score} / ${selected.maxScore??"—"}`}</p></div>
          <button type="button" autoFocus onClick={()=>setOpened(null)} aria-label="Fermer la copie" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-600 bg-white/5 text-slate-300 transition hover:border-cyan-300/50 hover:text-white"><X size={20}/></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="mb-5 grid gap-3 text-xs text-slate-400 sm:grid-cols-3">
            <p className="rounded-xl bg-[#111c2d] p-3"><span className="block text-slate-500">Début</span><strong className="mt-1 block font-medium text-slate-200">{new Date(selected.startedAt).toLocaleString("fr-FR")}</strong></p>
            <p className="rounded-xl bg-[#111c2d] p-3"><span className="block text-slate-500">Fin</span><strong className="mt-1 block font-medium text-slate-200">{selected.finishedAt?new Date(selected.finishedAt).toLocaleString("fr-FR"):"En cours"}</strong></p>
            <p className="rounded-xl bg-[#111c2d] p-3"><span className="block text-slate-500">État</span><strong className="mt-1 block font-medium text-slate-200">{statusLabel(selected)}</strong></p>
          </div>
          <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-100"><FileText size={17} className="text-cyan-300"/>Copie détaillée ({selected.answers.length} réponse{selected.answers.length>1?"s":""})</h4>
          {selected.answers.length===0?<p className="rounded-xl border border-slate-700 bg-[#111c2d] p-4 text-sm text-slate-400">Aucune réponse enregistrée.</p>:
            <div className="space-y-3">{selected.answers.map((a,j)=><section key={a.id} className="rounded-xl border border-slate-700/80 bg-[#111c2d] p-4">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2"><b className="text-sm text-slate-100">Question {j+1} — {a.questionText}</b><span className="rounded-lg bg-cyan-300/10 px-2.5 py-1 text-xs font-bold text-cyan-200">{a.pointsAwarded??0} / {a.maxPoints} pt(s)</span></div>
              <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-[#0b1422] p-3"><small className="font-semibold uppercase tracking-wide text-slate-400">Réponse de l’étudiant</small><p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-200">{show(a.studentAnswer)}</p></div><div className="rounded-lg border border-emerald-400/10 bg-emerald-400/[.06] p-3"><small className="font-semibold uppercase tracking-wide text-emerald-300">Réponse attendue</small><p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-200">{show(a.expectedAnswer)}</p></div></div>
              <p className="mt-3 text-xs font-medium text-slate-400">{a.gradedByTeacher?(a.isCorrect===true?"Correcte":a.isCorrect===false?"Incorrecte":"Corrigée"):"En attente de correction"}</p>
            </section>)}</div>}
        </div>
        <footer className="flex shrink-0 justify-end border-t border-slate-700/80 bg-[#0b121e] px-4 py-3 sm:px-6"><button type="button" onClick={()=>setOpened(null)} className="min-h-11 rounded-xl bg-cyan-300 px-5 text-sm font-bold text-slate-950 transition hover:bg-cyan-200">Fermer</button></footer>
      </section>
    </div>}
  </>;
}
