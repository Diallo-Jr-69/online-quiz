import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BookFlipShowcase } from "@/components/BookFlipShowcase";
import { ArrowRight, BookOpenCheck, ChartNoAxesCombined, CheckCircle2, Clock3, ShieldCheck, Users, Menu, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Online Quiz — La plateforme d’évaluation en ligne",
  description: "Créez vos évaluations, accompagnez les participants et suivez les résultats avec Online Quiz.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: { title: "Online Quiz — Évaluations en ligne", description: "Une plateforme claire pour préparer, organiser et suivre vos évaluations.", url: "/", type: "website" },
};

const features = [
  { icon: BookOpenCheck, number: "01", title: "Préparez vos sujets", description: "Créez vos évaluations, structurez les questions et définissez les consignes de participation." },
  { icon: Clock3, number: "02", title: "Maîtrisez le temps", description: "Définissez la durée globale et le temps accordé à chaque question." },
  { icon: Users, number: "03", title: "Suivez les participants", description: "Retrouvez les participations et consultez les copies depuis un espace organisé." },
  { icon: ChartNoAxesCombined, number: "04", title: "Analysez les résultats", description: "Consultez les notes et repérez rapidement les réponses à vérifier." },
];

export default function HomePage() {
  return <main className="min-h-screen overflow-hidden bg-[#f6f8fb] text-[#152238]">
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Online Quiz, accueil"><BrandLogo size={42}/><span className="text-lg font-black tracking-tight text-[#152238]">ONLINE <span className="text-teal-600">QUIZ</span></span></Link>
        <nav aria-label="Accès au compte" className="flex shrink-0 items-center gap-2"><Link href="/auth/login" className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 sm:px-5">Connexion</Link><Link href="/auth/register" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#123b50] px-4 text-sm font-extrabold text-white shadow-lg shadow-slate-900/10 transition hover:bg-[#0d3042] sm:px-5">Créer un compte <ArrowRight size={16}/></Link></nav>
      </div>
    </header>

    <section className="relative isolate overflow-hidden border-b border-slate-200 bg-white">
      <div className="pointer-events-none absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-teal-100/70 blur-3xl"/>
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[28rem] w-[28rem] rounded-full bg-sky-100/70 blur-3xl"/>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.02fr_.98fr] lg:gap-8 lg:py-28">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-bold uppercase tracking-[.13em] text-teal-800"><Sparkles size={14}/> Plateforme d’évaluation en ligne</div>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-[#14243a] sm:text-5xl lg:text-[3.8rem]">Vos évaluations, <span className="block text-teal-700">en toute simplicité.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">Préparez vos sujets, organisez les participations et consultez les résultats dans un espace clair, pratique et accessible sur ordinateur comme sur téléphone.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/auth/register" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#123b50] px-6 font-extrabold text-white shadow-xl shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-[#0d3042]">Créer mon espace enseignant <ArrowRight size={18}/></Link><Link href="/auth/login" className="inline-flex min-h-14 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 font-bold text-[#193148] transition hover:border-slate-400 hover:bg-slate-50">Accéder à mon compte</Link></div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-500"><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-teal-600"/> Espace enseignant</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-teal-600"/> Espace étudiant</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-teal-600"/> Suivi des notes</span></div>
        </div>
        <div className="relative min-w-0"><div className="absolute -inset-5 rounded-[2rem] bg-teal-200/50 blur-2xl"/><div className="relative overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/10 sm:p-3"><BookFlipShowcase/></div><div className="absolute -bottom-5 -left-2 hidden items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl sm:flex"><span className="grid h-9 w-9 place-items-center rounded-lg bg-teal-50 text-teal-700"><Users size={18}/></span><span><strong className="block text-sm text-[#152238]">Tout au même endroit</strong><small className="text-xs text-slate-500">Sujets, participants et résultats</small></span></div></div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-teal-700">Un espace de travail structuré</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[#152238] sm:text-4xl">De la préparation aux résultats.</h2><p className="mt-4 leading-7 text-slate-600">Les outils essentiels pour gérer chaque étape d’une évaluation depuis une seule plateforme.</p></div><div className="hidden items-center gap-2 text-sm font-semibold text-slate-500 md:flex"><ShieldCheck size={18} className="text-teal-700"/> Un environnement organisé</div></div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{features.map(({icon:Icon,number,title,description})=><article key={title} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-xl hover:shadow-slate-900/5"><span className="grid h-12 w-12 place-items-center rounded-xl bg-[#edf7f6] text-teal-800 transition group-hover:bg-teal-700 group-hover:text-white"><Icon size={23}/></span><p className="mt-5 text-xs font-extrabold tracking-widest text-teal-700">{number}</p><h3 className="mt-2 text-lg font-extrabold text-[#17283d]">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{description}</p></article>)}</div>
    </section>

    <section className="px-5 pb-20 sm:px-8 sm:pb-24"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-[1.8rem] bg-[#123b50] p-7 text-white shadow-xl shadow-slate-900/10 sm:p-10 lg:flex-row lg:items-center"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-teal-200">Commencez maintenant</p><h2 className="mt-3 text-3xl font-black">Une meilleure organisation de vos évaluations.</h2><p className="mt-3 leading-7 text-slate-200">Créez votre espace enseignant ou connectez-vous pour retrouver vos activités.</p></div><div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"><Link href="/auth/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-bold text-[#123b50] transition hover:bg-teal-50">Créer un compte <ArrowRight size={17}/></Link><Link href="/auth/login" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 px-6 font-bold text-white transition hover:bg-white/10">Connexion</Link></div></div></section>

    <section className="border-t border-slate-200 bg-white px-5 py-16 sm:px-8"><div className="mx-auto max-w-4xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-teal-700">Questions fréquentes</p><h2 className="mt-3 text-3xl font-black text-[#152238]">À propos d’Online Quiz</h2><div className="mt-7 grid gap-4 sm:grid-cols-2">{[{q:"À qui s’adresse la plateforme ?",a:"Aux enseignants qui préparent et suivent des évaluations, et aux étudiants qui y participent."},{q:"Comment suivre les résultats ?",a:"Les enseignants retrouvent les participants, les notes et les copies à vérifier dans leur espace."},{q:"Quels types de questions ?",a:"La plateforme prend en charge des questions à choix et des réponses pouvant nécessiter une vérification."},{q:"Besoin d’aide ?",a:"Contactez l’équipe à online.quiz.0.test@gmail.com."}].map(item=><article key={item.q} className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-5"><h3 className="font-bold text-[#17283d]">{item.q}</h3><p className="mt-2 text-sm leading-7 text-slate-600">{item.a}</p></article>)}</div></div></section>
    <footer className="border-t border-slate-200 bg-[#f6f8fb] px-5 py-8 sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center text-xs text-slate-500 sm:flex-row sm:text-left"><span className="font-black text-[#152238]">ONLINE <span className="text-teal-700">QUIZ</span></span><span>© {new Date().getFullYear()} Online Quiz — Plateforme d’évaluation en ligne.</span><nav className="flex flex-wrap justify-center gap-x-5 gap-y-2" aria-label="Informations"><Link href="/a-propos" className="hover:text-teal-700">À propos</Link><Link href="/confidentialite" className="hover:text-teal-700">Confidentialité</Link><Link href="/conditions" className="hover:text-teal-700">Conditions</Link><Link href="/contact" className="hover:text-teal-700">Contact</Link></nav></div></footer>
  </main>;
}
