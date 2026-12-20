import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, Plus, LogOut, ClipboardList, Users, ArrowUpRight, CalendarClock } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function TeacherDashboard() {
 const session=await getServerSession(authOptions);
 if(!session?.user || (session.user as any).role==="REVOKED") redirect("/auth/login");
 if((session.user as any).role==="ADMIN") redirect("/admin");
 const teacherId=(session.user as any).id;
 const evaluations=await prisma.evaluation.findMany({where:{teacherId,isDeleted:false},orderBy:{createdAt:"desc"},include:{_count:{select:{attempts:true,questions:true}}}});
 const totalAttempts=evaluations.reduce((s,e)=>s+e._count.attempts,0);
 const totalQuestions créées=evaluations.reduce((s,e)=>s+e._count.questions,0);
 return <main className="min-h-screen bg-[#07090e] text-slate-100">
  <header className="sticky top-0 z-30 border-b border-cyan-400/15 bg-[#090c13]/95"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4"><Link href="/teacher" className="flex items-center gap-3 text-cyan-300"><BookOpen/><b>ONLINE QUIZ</b></Link><div className="flex items-center gap-3"><span className="hidden text-sm text-slate-400 sm:block">{session.user.name}</span><Link href="/api/auth/signout" className="rounded-lg border border-slate-700 p-2 text-slate-400"><LogOut size={17}/></Link></div></div></header>
  <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
   <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.3em] text-cyan-300">Espace enseignant</p><h1 className="mt-3 text-3xl font-bold">Tableau de bord</h1><p className="mt-2 text-sm text-slate-400">Créez vos sujets, partagez les liens d’accès et consultez les résultats de vos étudiants.</p></div><Link href="/teacher/evaluations/new" className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 font-bold text-black"><Plus size={18}/>Créer une évaluation</Link></section>
   <section className="grid gap-4 sm:grid-cols-3">{[[ "Évaluations",evaluations.length,ClipboardList ],["Étudiants étudiants",totalAttempts,Users],["Questions créées",totalQuestions créées,CalendarClock]].map(([label,value,Icon]:any)=><div key={label} className="flex items-center gap-3 rounded-2xl border border-cyan-400/15 bg-[#0e131d] p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-300/10 text-cyan-300"><Icon/></span><div><p className="text-2xl font-bold">{value}</p><p className="text-xs text-slate-400">{label}</p></div></div>)}</section>
   <section><h2 className="mb-4 text-xl font-bold">Mes évaluations</h2>{evaluations.length===0?<div className="rounded-2xl border border-dashed border-slate-700 bg-[#0e131d] p-12 text-center"><p className="font-semibold">Vous n’avez pas encore créé d’évaluation</p><p className="mt-2 text-sm text-slate-400">Commencez par créer une évaluation pour la partager avec vos étudiants.</p></div>:<div className="grid gap-4">{evaluations.map(ev=><Link key={ev.id} href={"/teacher/evaluations/"+ev.id} className="rounded-2xl border border-slate-800 bg-[#0e131d] p-5 hover:border-cyan-300/40"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold text-cyan-100">{ev.title}</h3><p className="mt-2 text-sm text-slate-400">{ev.level?ev.level+" · ":""}{ev._count.questions} questions · {ev._count.attempts} étudiants</p><p className="mt-2 text-xs text-slate-500">Code : <span className="font-mono text-cyan-200">{ev.slug}</span></p></div><span className="inline-flex items-center gap-2 text-sm text-cyan-200">Gérer <ArrowUpRight size={16}/></span></div></Link>)}</div>}</section>
  </div>
 </main>;
}
