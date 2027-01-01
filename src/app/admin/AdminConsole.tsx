"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { Activity, Users, ClipboardList, ShieldCheck, RefreshCw, LockKeyhole, Pause, Play, Ban, RotateCcw, Trash2, LogOut } from "lucide-react";

function questionOptions(value?: string | null): string[] { try { const parsed = JSON.parse(value || "[]"); return Array.isArray(parsed) ? parsed : []; } catch { return []; } }

type Payload = {
  stats: { users: number; online: number; evaluations: number; attempts: number; completedAttempts?: number; onlineTeachers?: number; onlineStudents?: number; suspendedTeachers?: number; lockedAdminAttempts?: number };
  teachers: any[];
  recentActivity: any[];
  studentRecords: any[];
  loginDevices?: any[];
};

export default function AdminConsole({ initialUnlocked = false }: { initialUnlocked?: boolean }) {
  const [data,setData]=useState<Payload|null>(null);
  const [password,setPassword]=useState("");
  const [unlocked,setUnlocked]=useState(initialUnlocked);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState("");
  const [notice,setNotice]=useState("");
  const [studentSearch,setStudentSearch]=useState("");
  const [teacherSearch,setTeacherSearch]=useState("");

  async function load(){
    setLoading(true);setError("");
    try{const r=await fetch("/api/admin/overview",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Chargement impossible");setData(d);}
    catch(e:any){setError(e.message||"Erreur");}finally{setLoading(false);}
  }
  useEffect(()=>{ if(initialUnlocked) void load(); }, []);

  async function unlock(e:React.FormEvent){
    e.preventDefault();setLoading(true);setError("");
    try{const r=await fetch("/api/admin/unlock",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Accès refusé");setUnlocked(true);setPassword("");await load();}
    catch(e:any){setError(e.message||"Mot de passe incorrect");}finally{setLoading(false);}
  }
  async function action(actionName:string,id:string){
    const labels:any={suspend_teacher:"Suspendre temporairement cet enseignant ?",restore_teacher:"Rétablir l'accès de cet enseignant ?",ban_teacher:"Bloquer définitivement cet enseignant ?",pause_evaluation:"Mettre cette évaluation en pause ?",resume_evaluation:"Réactiver cette évaluation ?",delete_evaluation:"Archiver cette évaluation ? Son historique sera conservé.",delete_history:"Supprimer définitivement toutes les tentatives et notes de cette évaluation ? Cette action est irréversible.",delete_teacher:"SUPPRESSION DÉFINITIVE : ce compte enseignant, ses évaluations, questions, tentatives et notes seront supprimés. Cette action est irréversible."};
    if(!window.confirm(labels[actionName]||"Confirmer cette action ?"))return;
    setBusy(id+actionName);setNotice("");setError("");
    try{const r=await fetch("/api/admin/actions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:actionName,id})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Action impossible");setNotice("Action effectuée avec succès.");await load();}
    catch(e:any){setError(e.message||"Erreur");}finally{setBusy("");}
  }

  if(!unlocked)return <main className="min-h-screen bg-[#06070b] text-white flex items-center justify-center p-5"><form onSubmit={unlock} className="w-full max-w-md rounded-3xl border border-cyan-400/30 bg-[#10141e] p-8 shadow-[0_0_55px_rgba(34,211,238,.12)]"><div className="mb-5 flex items-center gap-3"><BrandLogo size={54}/><div><p className="font-extrabold tracking-wide text-cyan-200">ONLINE QUIZ</p><p className="text-xs text-slate-400">Sécurité renforcée</p></div></div><LockKeyhole className="mb-5 text-cyan-300"/><h1 className="mt-3 text-2xl font-bold">Accès administrateur</h1><p className="mt-2 text-sm leading-6 text-slate-400">Cette zone est réservée à la gestion de la plateforme. Saisissez le mot de passe administrateur pour continuer.</p><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mot de passe administrateur" className="mt-6 w-full rounded-xl border border-slate-700 bg-black/40 px-4 py-3 outline-none focus:border-cyan-300"/>{error&&<p className="mt-3 text-sm text-rose-400">{error}</p>}<button disabled={loading} className="mt-5 w-full rounded-xl bg-cyan-300 py-3 font-bold text-slate-950 disabled:opacity-50">{loading?"Vérification...":"Déverrouiller la console"}</button><p className="mt-4 text-center text-xs text-slate-500">L’accès aux données administratives reste protégé par cette vérification.</p></form></main>;

  return <main className="min-h-screen bg-[#06070b] text-slate-100">
    <header className="sticky top-0 z-20 border-b border-cyan-400/15 bg-[#090c13]/95 backdrop-blur"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4"><div className="flex items-center gap-3"><BrandLogo size={46}/><div><p className="font-bold tracking-wide">ONLINE QUIZ <span className="text-cyan-300">/ ADMIN</span></p><p className="text-xs text-slate-500">Console sécurisée · accès par mot de passe</p></div></div><div className="flex items-center gap-3"><span className="hidden text-xs text-slate-400 sm:block">Administrateur</span><button onClick={load} className="rounded-lg border border-slate-700 p-2 text-cyan-300"><RefreshCw size={17}/></button><button onClick={async()=>{await fetch("/api/admin/lock",{method:"POST"});setUnlocked(false);setData(null);}} className="rounded-lg border border-slate-700 p-2 text-slate-400" title="Verrouiller la console"><LogOut size={17}/></button></div></div></header>
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      {error&&<div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>}
      {notice&&<div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">{notice}</div>}
      <section><p className="text-xs font-bold uppercase tracking-[.3em] text-cyan-300">Vue générale</p><h1 className="mt-2 text-3xl font-bold">Centre de contrôle</h1><p className="mt-2 text-sm text-slate-400">Suivi des comptes, des évaluations, des participations et des résultats de la plateforme.</p></section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
        ["Comptes",data?.stats.users??"—",Users],["Actifs récemment",data?.stats.online??"—",Activity],["Évaluations",data?.stats.evaluations??"—",ClipboardList],["Participations",data?.stats.attempts??"—",ShieldCheck]
      ].map(([label,value,Icon]:any)=><div key={label} className="rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-[#111a26] to-[#0b0e15] p-5 shadow-[0_0_28px_rgba(34,211,238,.05)]"><div className="flex items-center justify-between"><span className="text-sm text-slate-400">{label}</span><Icon className="text-cyan-300" size={20}/></div><p className="mt-3 text-3xl font-bold">{value}</p></div>)}</section>
      <section className="rounded-2xl border border-cyan-400/15 bg-[#0d111a] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-xl font-bold">Registre des participations étudiantes</h2><p className="mt-1 text-xs text-slate-500">Les 300 participations les plus récentes, toutes évaluations confondues.</p></div>
          <input aria-label="Rechercher un étudiant" autoComplete="off" value={studentSearch} onChange={e=>setStudentSearch(e.target.value)} placeholder="Nom, prénom ou matricule..." className="w-full rounded-xl border border-slate-700 bg-black/30 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10 sm:max-w-xs"/>
        </div>
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs">
          <thead className="text-slate-500"><tr><th className="p-2">Étudiant</th><th className="p-2">Matricule</th><th className="p-2">Évaluation</th><th className="p-2">Enseignant</th><th className="p-2">Note</th><th className="p-2">Statut</th><th className="p-2">Date</th></tr></thead>
          <tbody>{(data?.studentRecords||[]).filter((s:any)=>[s.studentFirstName,s.studentName,s.matricule,s.evaluation?.title].join(" ").toLowerCase().includes(studentSearch.toLowerCase())).map((s:any)=><tr key={s.id} className="border-t border-slate-800"><td className="p-2 font-medium">{s.studentFirstName} {s.studentName}</td><td className="p-2 font-mono">{s.matricule}</td><td className="p-2">{s.evaluation?.title}</td><td className="p-2">{s.evaluation?.teacher?.firstName} {s.evaluation?.teacher?.name}</td><td className="p-2">{s.score===null?"—":s.score+" / "+(s.maxScore??"?")}</td><td className="p-2">{s.status}</td><td className="p-2">{new Date(s.finishedAt||s.startedAt).toLocaleString("fr-FR")}</td></tr>)}</tbody>
        </table></div>
      </section>
      <section className="space-y-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div className="min-w-0"><h2 className="text-xl font-bold">Gestion des comptes des enseignants</h2><p className="mt-1 text-xs text-slate-500">Suspendre, bloquer, rétablir ou supprimer définitivement un compte.</p></div><div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3"><input aria-label="Rechercher un enseignant" autoComplete="off" value={teacherSearch} onChange={e=>setTeacherSearch(e.target.value)} placeholder="Rechercher un enseignant..." className="w-full rounded-xl border border-slate-700 bg-black/30 px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10 sm:w-72"/><span className="whitespace-nowrap text-xs text-slate-500">{data?.teachers.length??0} compte(s)</span></div></div>
      {data?.teachers.filter((t:any)=>[t.firstName,t.name,t.email,t.phone].join(" ").toLowerCase().includes(teacherSearch.toLowerCase())).map((teacher:any)=><article key={teacher.id} className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#0d111a]">
        <div className="flex flex-col gap-3 border-b border-slate-800 p-5 lg:flex-row lg:items-center lg:justify-between"><div><h3 className="font-bold">{teacher.firstName} {teacher.name}</h3><p className="mt-1 text-sm text-slate-400">{teacher.email} · {teacher.phone||"Aucun numéro renseigné"}</p><p className="mt-1 text-xs text-slate-500">Inscrit le {new Date(teacher.createdAt).toLocaleString("fr-FR")} · État : <span className={teacher.status==="ACTIVE"?"text-emerald-300":"text-rose-300"}>{teacher.status}</span></p></div><div className="flex flex-wrap gap-2">{teacher.status==="ACTIVE"?<><button disabled={!!busy} onClick={()=>action("suspend_teacher",teacher.id)} className="rounded-lg border border-amber-400/30 px-3 py-2 text-xs text-amber-300"><Pause size={14} className="mr-1 inline"/>Suspendre</button><button disabled={!!busy} onClick={()=>action("ban_teacher",teacher.id)} className="rounded-lg border border-rose-500/30 px-3 py-2 text-xs text-rose-300"><Ban size={14} className="mr-1 inline"/>Bloquer définitivement</button></>:<button disabled={!!busy||teacher.status==="BANNED"} onClick={()=>action("restore_teacher",teacher.id)} className="rounded-lg border border-emerald-400/30 px-3 py-2 text-xs text-emerald-300"><RotateCcw size={14} className="mr-1 inline"/>Rétablir</button>}<button disabled={!!busy} onClick={()=>action("delete_teacher",teacher.id)} className="rounded-lg border border-rose-500/50 px-3 py-2 text-xs font-semibold text-rose-200"><Trash2 size={14} className="mr-1 inline"/>Supprimer le compte</button></div></div>
        <div className="space-y-3 p-4">{teacher.evaluations.length===0&&<p className="text-sm text-slate-500">Aucune évaluation active ou archivée.</p>}{teacher.evaluations.map((ev:any)=><div key={ev.id} className="rounded-xl border border-slate-800 bg-black/20 p-4"><div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between"><div><h4 className="font-semibold text-cyan-100">{ev.title}</h4>
          <p className="mt-1 text-xs text-slate-500">{ev.level||"Niveau non précisé"} · {ev._count.attempts} étudiant(s) · {ev.isDeleted?"Archivée":ev.isActive?"Active":"En pause"}</p>
          {ev.description&&<p className="mt-2 max-w-3xl text-sm text-slate-300">{ev.description}</p>}
          <p className="mt-1 text-xs text-slate-500">Créée le {new Date(ev.createdAt).toLocaleString("fr-FR")} · Durée : {ev.totalDuration} min · Période : {new Date(ev.startAt).toLocaleString("fr-FR")} — {new Date(ev.endAt).toLocaleString("fr-FR")}</p>
          <details className="mt-3 rounded-lg border border-cyan-400/15 bg-[#080c13] p-3">
            <summary className="cursor-pointer text-sm font-semibold text-cyan-200">Afficher le sujet et les {ev.questions?.length||0} questions</summary>
            <div className="mt-3 space-y-3">
              {(ev.questions||[]).map((q:any,index:number)=><div key={q.id} className="rounded-lg border border-slate-800 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-wide text-slate-500"><span>Question {index+1} · {q.type}</span><span>{q.points} point(s)</span></div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{q.text}</p>
                {questionOptions(q.options).length>0&&<ul className="mt-2 grid gap-1 sm:grid-cols-2">{questionOptions(q.options).map((option:string,i:number)=><li key={i} className="rounded bg-white/5 px-2 py-1 text-xs text-slate-400">{String.fromCharCode(65+i)}. {option}</li>)}</ul>}
              </div>)}
            </div>
          </details></div><div className="flex flex-wrap gap-2">{ev.isActive?<button onClick={()=>action("pause_evaluation",ev.id)} className="rounded-lg border border-amber-400/30 px-3 py-2 text-xs text-amber-300"><Pause size={13} className="mr-1 inline"/>Pause</button>:<button onClick={()=>action("resume_evaluation",ev.id)} className="rounded-lg border border-emerald-400/30 px-3 py-2 text-xs text-emerald-300"><Play size={13} className="mr-1 inline"/>Réactiver</button>}<button onClick={()=>action("delete_evaluation",ev.id)} className="rounded-lg border border-rose-500/30 px-3 py-2 text-xs text-rose-300"><Trash2 size={13} className="mr-1 inline"/>Archiver</button><button onClick={()=>action("delete_history",ev.id)} className="rounded-lg border border-rose-500/50 px-3 py-2 text-xs text-rose-200"><Trash2 size={13} className="mr-1 inline"/>Effacer l’historique</button></div></div>
        {ev.attempts.length>0&&<div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead className="text-slate-500"><tr><th className="pb-2">Étudiant</th><th className="pb-2">Matricule</th><th className="pb-2">Note</th><th className="pb-2">État</th><th className="pb-2">Date</th></tr></thead><tbody>{ev.attempts.map((a:any)=><tr key={a.id} className="border-t border-slate-800"><td className="py-2">{a.studentFirstName} {a.studentName}</td><td className="py-2 font-mono">{a.matricule}</td><td className="py-2">{a.score===null?"—":`${a.score} / ${a.maxScore??"?"}`}</td><td className="py-2">{a.status}</td><td className="py-2">{a.finishedAt?new Date(a.finishedAt).toLocaleString("fr-FR"):"En cours"}</td></tr>)}</tbody></table></div>}</div>)}</div>
      </article>)}</section>
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-cyan-400/15 bg-[#0d111a] p-5">
          <div className="flex items-center gap-2"><ShieldCheck className="text-cyan-300" size={19}/><h2 className="text-lg font-bold">Sécurité et accès</h2></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-black/25 p-3"><p className="text-xs text-slate-500">Enseignants suspendus / bloqués</p><p className="mt-1 text-2xl font-bold text-amber-300">{data?.stats.suspendedTeachers??0}</p></div>
            <div className="rounded-xl bg-black/25 p-3"><p className="text-xs text-slate-500">Verrous administrateur actifs</p><p className="mt-1 text-2xl font-bold text-rose-300">{data?.stats.lockedAdminAttempts??0}</p></div>
            <div className="rounded-xl bg-black/25 p-3"><p className="text-xs text-slate-500">Enseignants en ligne</p><p className="mt-1 text-2xl font-bold">{data?.stats.onlineTeachers??0}</p></div>
            <div className="rounded-xl bg-black/25 p-3"><p className="text-xs text-slate-500">Étudiants en évaluation</p><p className="mt-1 text-2xl font-bold">{data?.stats.onlineStudents??0}</p></div>
          </div>
          <p className="mt-3 text-xs text-slate-500">Les sessions révoquées et les comptes suspendus sont signalés ci-dessous. Les adresses réseau et empreintes techniques ne sont pas exposées dans cette console.</p>
        </div>
        <div className="rounded-2xl border border-cyan-400/15 bg-[#0d111a] p-5">
          <div className="flex items-center gap-2"><Activity className="text-cyan-300" size={19}/><h2 className="text-lg font-bold">Appareils et connexions récents</h2></div>
          <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {(data?.loginDevices||[]).slice(0,30).map((device:any)=><div key={device.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-black/20 px-3 py-2">
              <div className="min-w-0"><p className="truncate text-sm">{device.user?.firstName} {device.user?.name} <span className="text-slate-500">· {device.label}</span></p><p className="text-xs text-slate-500">{device.user?.email} · Dernière activité : {new Date(device.lastSeenAt).toLocaleString("fr-FR")}</p></div>
              <span className={device.revokedAt?"text-rose-300":"text-emerald-300"}>{device.revokedAt?"Révoqué":"Actif"}</span>
            </div>)}
            {(!data?.loginDevices||data.loginDevices.length===0)&&<p className="text-sm text-slate-500">Aucun appareil enregistré.</p>}
          </div>
        </div>
      </section>
      <section className="rounded-2xl border border-cyan-400/15 bg-[#0d111a] p-5">
        <h2 className="text-xl font-bold">Indicateurs de la plateforme</h2>
        <p className="mt-1 text-xs text-slate-500">État opérationnel calculé à partir des données enregistrées.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 p-4"><p className="text-xs text-slate-500">Taux de participation terminée</p><p className="mt-2 text-2xl font-bold">{data?.stats.attempts?Math.round((data.studentRecords.filter((a:any)=>a.status==="COMPLETED"||a.status==="GRADED").length/data.stats.attempts)*100):0}%</p></div>
          <div className="rounded-xl border border-slate-800 p-4"><p className="text-xs text-slate-500">Évaluations par compte enseignant</p><p className="mt-2 text-2xl font-bold">{data?.teachers.length?((data?.stats.evaluations||0)/data.teachers.length).toFixed(1):"0"}</p></div>
          <div className="rounded-xl border border-slate-800 p-4"><p className="text-xs text-slate-500">Participations par évaluation</p><p className="mt-2 text-2xl font-bold">{data?.stats.evaluations?((data?.stats.attempts||0)/data.stats.evaluations).toFixed(1):"0"}</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-800 bg-[#0d111a] p-5"><h2 className="mb-4 text-xl font-bold">Journal des activités récentes</h2><div className="divide-y divide-slate-800">{data?.recentActivity.map((a:any)=><div key={a.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium">{a.type}</p><p className="text-xs text-slate-500">{a.user? a.user.firstName+" "+a.user.name+" · "+a.user.email : "Système / compte supprimé"} {a.details? "· "+a.details:""}</p></div><time className="text-xs text-slate-500">{new Date(a.createdAt).toLocaleString("fr-FR")}</time></div>)}</div></section>
      <p className="text-center text-xs text-slate-600">Présence calculée sur les deux dernières minutes via un signal périodique. Les étudiants sont identifiés par les informations de leurs tentatives d'évaluation.</p>
    </div>
  </main>;
}
