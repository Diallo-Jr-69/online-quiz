import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BookFlipShowcase } from "@/components/BookFlipShowcase";
import { ArrowRight, BookOpenCheck, ChartNoAxesCombined, CheckCircle2, Clock3, ShieldCheck, Users, Layers3, Target, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Online Quiz | La plateforme moderne d’évaluation",
  description: "Préparez, organisez et analysez vos évaluations avec une plateforme en ligne claire, structurée et accessible.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: { title: "Online Quiz | Évaluez avec méthode", description: "Une expérience structurée pour les enseignants et les participants.", url: "/", type: "website" },
};

const features = [
  { icon: BookOpenCheck, number: "01", title: "Créez des évaluations structurées", description: "Préparez vos sujets, organisez les questions et définissez les consignes selon vos besoins." },
  { icon: Clock3, number: "02", title: "Gardez la maîtrise du temps", description: "Configurez la durée des évaluations et le temps accordé à chaque question." },
  { icon: Users, number: "03", title: "Centralisez les participations", description: "Retrouvez les participants, leurs copies et les informations liées à chaque évaluation." },
  { icon: ChartNoAxesCombined, number: "04", title: "Pilotez les résultats", description: "Consultez les notes, examinez les réponses et suivez les performances depuis votre espace." },
];

const advantages = [
  { icon: Layers3, title: "Un espace centralisé", text: "Sujets, participants et résultats réunis dans une interface cohérente." },
  { icon: Target, title: "Un suivi plus clair", text: "Retrouvez rapidement les informations utiles à chaque étape." },
  { icon: Zap, title: "Une expérience fluide", text: "Une interface conçue pour travailler sur ordinateur, tablette et téléphone." },
];

export default function HomePage() {
  return <main className="marketing-page min-h-screen overflow-hidden bg-[#f5f7fb] text-[#14243a]">
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[78px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Online Quiz, accueil"><BrandLogo size={43}/><span className="text-lg font-black tracking-tight text-[#14243a]">ONLINE <span className="text-teal-700">QUIZ</span></span></Link>
        <nav aria-label="Accès au compte" className="flex shrink-0 items-center gap-2"><Link href="/auth/login" className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 sm:px-5">Connexion</Link><Link href="/auth/register" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#123b50] px-4 text-sm font-extrabold text-white shadow-lg shadow-[#123b50]/15 transition hover:bg-[#0b2d40] sm:px-5">Créer un compte <ArrowRight size={16}/></Link></nav>
      </div>
    </header>

    <section className="relative isolate overflow-hidden bg-[#101f35] text-white">
      <div className="pointer-events-none absolute -right-36 -top-48 h-[42rem] w-[42rem] rounded-full border border-white/[.07]"/>
      <div className="pointer-events-none absolute -right-16 -top-28 h-[30rem] w-[30rem] rounded-full border border-teal-300/10"/>
      <div className="pointer-events-none absolute -left-48 bottom-[-18rem] h-[38rem] w-[38rem] rounded-full bg-teal-500/15 blur-3xl"/>
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[.92fr_1.08fr] lg:gap-10 lg:py-28">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-300/10 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[.16em] text-teal-200"><span className="h-2 w-2 rounded-full bg-teal-300"/> La plateforme d’évaluation en ligne</div>
          <h1 className="max-w-2xl text-[2.65rem] font-black leading-[1.07] tracking-[-.045em] sm:text-5xl lg:text-[3.75rem]">Faites de chaque évaluation une expérience <span className="text-teal-300">mieux organisée.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">Online Quiz accompagne les enseignants dans la préparation des sujets, la gestion des participations et l’analyse des résultats. Une plateforme claire, conçue pour simplifier le travail et valoriser chaque étape.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link href="/auth/register" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-teal-300 px-6 font-extrabold text-[#092b31] shadow-xl shadow-teal-950/25 transition hover:-translate-y-0.5 hover:bg-teal-200">Créer mon espace enseignant <ArrowRight size={18}/></Link><Link href="/auth/login" className="inline-flex min-h-14 items-center justify-center rounded-xl border border-white/20 bg-white/[.06] px-6 font-bold text-white transition hover:bg-white/[.12]">Accéder à mon compte</Link></div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-sm font-medium text-slate-300"><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-teal-300"/> Espace enseignant</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-teal-300"/> Espace étudiant</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-teal-300"/> Suivi des résultats</span></div>
        </div>
        <div className="relative min-w-0 lg:pl-4"><div className="absolute -inset-8 rounded-[2.5rem] bg-teal-400/20 blur-3xl"/><div className="relative overflow-hidden rounded-[1.65rem] border border-white/15 bg-white p-2 shadow-[0_35px_100px_rgba(0,0,0,.35)] sm:p-3"><BookFlipShowcase/></div><div className="absolute -bottom-6 -left-2 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-2xl sm:flex"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-800"><ShieldCheck size={20}/></span><span><strong className="block text-sm text-[#14243a]">Une gestion centralisée</strong><small className="text-xs text-slate-500">De la préparation au suivi</small></span></div></div>
      </div>
    </section>

    <section className="border-b border-slate-200 bg-white px-5 py-12 sm:px-8"><div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">{advantages.map(({icon:Icon,title,text})=><article key={title} className="flex gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#eaf5f4] text-teal-800"><Icon size={22}/></span><div><h2 className="font-extrabold text-[#14243a]">{title}</h2><p className="mt-1.5 text-sm leading-6 text-slate-600">{text}</p></div></article>)}</div></section>

    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-teal-700">Une méthode de travail plus simple</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[#14243a] sm:text-4xl">Tout le parcours d’évaluation, dans un seul espace.</h2><p className="mt-4 leading-7 text-slate-600">Des outils pensés pour vous aider à organiser le travail, garder une vue d’ensemble et consacrer plus de temps à l’essentiel.</p></div><div className="hidden items-center gap-2 text-sm font-semibold text-slate-500 md:flex"><ShieldCheck size={18} className="text-teal-700"/> Une interface claire et structurée</div></div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{features.map(({icon:Icon,number,title,description})=><article key={title} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal-300 hover:shadow-xl hover:shadow-slate-900/[.07]"><div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-xl bg-[#eaf5f4] text-teal-800 transition group-hover:bg-teal-700 group-hover:text-white"><Icon size={23}/></span><span className="text-xs font-black tracking-widest text-slate-300">{number}</span></div><h3 className="mt-6 text-lg font-extrabold leading-snug text-[#17283d]">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{description}</p></article>)}</div>
    </section>

    <section className="px-5 pb-20 sm:px-8 sm:pb-24"><div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#123b50] p-7 text-white shadow-2xl shadow-[#123b50]/15 sm:p-11"><div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/10"/><div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border border-white/10"/><div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-teal-200">Passez à une organisation plus efficace</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Prêt à mieux gérer vos évaluations ?</h2><p className="mt-4 leading-7 text-slate-200">Créez votre espace enseignant et retrouvez vos outils de préparation et de suivi au même endroit.</p></div><div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"><Link href="/auth/register" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-extrabold text-[#123b50] transition hover:bg-teal-50">Créer un compte <ArrowRight size={17}/></Link><Link href="/auth/login" className="inline-flex min-h-13 items-center justify-center rounded-xl border border-white/30 px-6 py-3 font-bold text-white transition hover:bg-white/10">Connexion</Link></div></div></div></section>

    <section className="border-t border-slate-200 bg-white px-5 py-16 sm:px-8"><div className="mx-auto max-w-4xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-teal-700">Besoin d’en savoir plus ?</p><h2 className="mt-3 text-3xl font-black text-[#14243a]">Questions fréquentes</h2><div className="mt-7 grid gap-4 sm:grid-cols-2">{[{q:"À qui s’adresse Online Quiz ?",a:"Aux enseignants qui préparent et suivent des évaluations, ainsi qu’aux étudiants qui y participent."},{q:"Comment suivre les résultats ?",a:"Les enseignants retrouvent les participants, les notes et les copies à consulter depuis leur espace."},{q:"Quels types de questions sont pris en charge ?",a:"La plateforme propose des questions à choix et des réponses pouvant nécessiter une vérification."},{q:"Comment contacter l’équipe ?",a:"Écrivez à online.quiz.0.test@gmail.com pour toute demande d’information."}].map(item=><article key={item.q} className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-5"><h3 className="font-bold text-[#17283d]">{item.q}</h3><p className="mt-2 text-sm leading-7 text-slate-600">{item.a}</p></article>)}</div></div></section>
    <footer className="border-t border-slate-200 bg-[#f5f7fb] px-5 py-8 sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center text-xs text-slate-500 sm:flex-row sm:text-left"><span className="font-black text-[#14243a]">ONLINE <span className="text-teal-700">QUIZ</span></span><span>© {new Date().getFullYear()} Online Quiz — Plateforme d’évaluation en ligne.</span><nav className="flex flex-wrap justify-center gap-x-5 gap-y-2" aria-label="Informations"><Link href="/a-propos" className="hover:text-teal-700">À propos</Link><Link href="/confidentialite" className="hover:text-teal-700">Confidentialité</Link><Link href="/conditions" className="hover:text-teal-700">Conditions</Link><Link href="/contact" className="hover:text-teal-700">Contact</Link></nav></div></footer>
  </main>;
}
