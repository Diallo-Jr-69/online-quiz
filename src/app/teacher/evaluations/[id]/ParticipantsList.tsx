"use client"
import { useState } from "react"
import { ChevronDown, ChevronUp, FileText } from "lucide-react"

type P = {
  id:string; firstName:string; lastName:string; matricule:string; score:number|null;
  maxScore:number|null; status:string; timeSpent:number|null; startedAt:string;
  finishedAt:string|null; leftEarly:boolean;
  answers:{id:string;questionText:string;studentAnswer:string|null;expectedAnswer:string|null;
    pointsAwarded:number|null;maxPoints:number;isCorrect:boolean|null;gradedByTeacher:boolean}[]
}
function show(value:string|null) {
  if (!value) return "Aucune réponse"
  try { const parsed=JSON.parse(value); return Array.isArray(parsed)?parsed.join(", "):String(parsed) }
  catch { return value }
}
function statusLabel(p:P) {
  if (p.leftEarly) return "Soumission automatique"
  if (p.status==="COMPLETED" || p.status==="GRADED") return "Terminé"
  return "En cours"
}
export function ParticipantsList({participants}:{participants:P[]}) {
  const [opened,setOpened]=useState<string|null>(null)
  if (!participants.length) return <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111c2d] p-8 text-center text-sm text-slate-400">Aucun étudiant n’a encore passé cette évaluation.</div>
  return <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#101a29] shadow-xl shadow-black/20">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/70 px-4 py-4 sm:px-5">
      <div><h3 className="font-semibold text-slate-100">Liste des participants</h3><p className="mt-1 text-xs text-slate-400">Sélectionnez une ligne pour consulter la copie détaillée.</p></div>
      <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200">{participants.length} participant{participants.length>1?"s":""}</span>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead><tr className="bg-[#17263a] text-xs uppercase tracking-wider text-slate-300">
          <th className="w-14 px-4 py-3">N°</th><th className="px-4 py-3">Participant</th>
          <th className="px-4 py-3">Matricule</th><th className="px-4 py-3">Note</th>
          <th className="px-4 py-3">Statut</th><th className="px-4 py-3">Durée</th><th className="px-4 py-3 text-right">Copie</th>
        </tr></thead>
        <tbody>{participants.map((p,i)=>{
          const active=opened===p.id
          const done=p.status==="COMPLETED"||p.status==="GRADED"
          return <tr key={p.id} className={active?"bg-cyan-300/[.08]":"hover:bg-white/[.035]"}>
            <td colSpan={7} className="p-0">
              <button type="button" onClick={()=>setOpened(active?null:p.id)} aria-expanded={active} className="grid w-full grid-cols-[3.5rem_minmax(12rem,1.4fr)_minmax(8rem,1fr)_minmax(6rem,.8fr)_minmax(9rem,1fr)_minmax(6rem,.8fr)_7rem] items-center text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                <span className="border-b border-slate-700/60 px-4 py-4 text-slate-400">{i+1}</span>
                <span className="border-b border-slate-700/60 px-4 py-4 font-semibold text-slate-100">{p.firstName} {p.lastName}</span>
                <span className="border-b border-slate-700/60 px-4 py-4 font-mono text-xs text-slate-300">{p.matricule||"—"}</span>
                <span className="border-b border-slate-700/60 px-4 py-4 font-semibold tabular-nums text-slate-100">{p.score==null?"En attente":`${p.score} / ${p.maxScore??"—"}`}</span>
                <span className="border-b border-slate-700/60 px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${p.leftEarly?"bg-amber-400/10 text-amber-300":done?"bg-emerald-400/10 text-emerald-300":"bg-sky-400/10 text-sky-300"}`}>{statusLabel(p)}</span></span>
                <span className="border-b border-slate-700/60 px-4 py-4 text-slate-300">{p.timeSpent==null?"—":Math.floor(p.timeSpent/60)+" min "+p.timeSpent%60+" s"}</span>
                <span className="flex items-center justify-end gap-2 border-b border-slate-700/60 px-4 py-4 text-xs font-semibold text-cyan-300">{active?"Fermer":"Voir la copie"}{active?<ChevronUp size={16}/>:<ChevronDown size={16}/>}</span>
              </button>
              {active&&<div className="border-b border-cyan-300/20 bg-[#0b1422] p-4 sm:p-6">
                <div className="mb-5 grid gap-3 text-xs text-slate-400 sm:grid-cols-3">
                  <p><span className="block text-slate-500">Début</span><strong className="mt-1 block font-medium text-slate-200">{new Date(p.startedAt).toLocaleString("fr-FR")}</strong></p>
                  <p><span className="block text-slate-500">Fin</span><strong className="mt-1 block font-medium text-slate-200">{p.finishedAt?new Date(p.finishedAt).toLocaleString("fr-FR"):"En cours"}</strong></p>
                  <p><span className="block text-slate-500">État</span><strong className="mt-1 block font-medium text-slate-200">{statusLabel(p)}</strong></p>
                </div>
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-100"><FileText size={17} className="text-cyan-300"/>Copie détaillée ({p.answers.length} réponse{p.answers.length>1?"s":""})</h4>
                {p.answers.length===0?<p className="rounded-xl border border-slate-700 bg-[#111c2d] p-4 text-sm text-slate-400">Aucune réponse enregistrée.</p>:
                  <div className="space-y-3">{p.answers.map((a,j)=><section key={a.id} className="rounded-xl border border-slate-700/80 bg-[#111c2d] p-4">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2"><b className="text-sm text-slate-100">Question {j+1} — {a.questionText}</b><span className="rounded-lg bg-cyan-300/10 px-2.5 py-1 text-xs font-bold text-cyan-200">{a.pointsAwarded??0} / {a.maxPoints} pt(s)</span></div>
                    <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-[#0b1422] p-3"><small className="font-semibold uppercase tracking-wide text-slate-400">Réponse de l’étudiant</small><p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{show(a.studentAnswer)}</p></div><div className="rounded-lg border border-emerald-400/10 bg-emerald-400/[.06] p-3"><small className="font-semibold uppercase tracking-wide text-emerald-300">Réponse attendue</small><p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{show(a.expectedAnswer)}</p></div></div>
                    <p className="mt-3 text-xs font-medium text-slate-400">{a.gradedByTeacher?(a.isCorrect===true?"Correcte":a.isCorrect===false?"Incorrecte":"Corrigée"):"En attente de correction"}</p>
                  </section>)}</div>}
              </div>}
            </td>
          </tr>
        })}</tbody>
      </table>
    </div>
    <p className="border-t border-slate-700/70 px-4 py-3 text-xs text-slate-500 sm:hidden">Faites défiler horizontalement le tableau pour afficher toutes les colonnes.</p>
  </div>
}
