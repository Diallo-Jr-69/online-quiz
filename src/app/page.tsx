import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BookFlipShowcase } from "@/components/BookFlipShowcase";
import { ArrowRight, BookOpenCheck, ChartNoAxesCombined, Check, ChevronRight, Clock3, GraduationCap, Layers3, LockKeyhole, ShieldCheck, Users, Workflow } from "lucide-react";

export const metadata: Metadata = {
  title: "Online Quiz | The Future of Digital Assessment",
  description: "Une plateforme pour préparer, organiser, conduire et analyser les évaluations en ligne.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: { title: "Online Quiz — The Future of Digital Assessment", description: "Du sujet aux résultats, chaque étape de l’évaluation est reliée.", url: "/", type: "website" },
};

const pillars = [
  { icon: BookOpenCheck, n: "01", title: "Concevoir avec méthode", text: "Composez vos sujets, organisez les questions, définissez les points et les durées dans un même espace." },
  { icon: Clock3, n: "02", title: "Conduire sereinement", text: "Donnez aux participants un accès par code et suivez le déroulement de chaque évaluation." },
  { icon: ChartNoAxesCombined, n: "03", title: "Comprendre les résultats", text: "Retrouvez les copies, corrigez les réponses ouvertes et consultez les résultats enregistrés." },
];

export default function HomePage() {
  return <main className="marketing-page min-h-screen overflow-hidden bg-[#07111e] text-white">
    <header className="relative z-30 border-b border-white/[.08] bg-[#07111e]/90 backdrop-blur-2xl">
      <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Online Quiz, accueil"><BrandLogo size={42}/><span className="text-base font-black tracking-[.08em]">ONLINE <span className="text-teal-300">QUIZ</span></span></Link>
        <nav aria-label="Navigation principale" className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex"><a href="#parcours" className="transition hover:text-white">Le parcours</a><a href="#fonctionnalites" className="transition hover:text-white">Fonctionnalités</a><a href="#espaces" className="transition hover:text-white">Les espaces</a></nav>
        <div className="flex shrink-0 items-center gap-2"><Link href="/auth/login" className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-semibold text-slate-200 transition hover:bg-white/[.07] sm:px-4">Connexion</Link><Link href="/auth/register" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-teal-300 px-4 text-sm font-extrabold text-[#08202a] shadow-[0_8px_30px_rgba(45,212,191,.18)] transition hover:-translate-y-0.5 hover:bg-teal-200">Commencer <ArrowRight size={15}/></Link></div>
      </div>
    </header>

    <section className="relative isolate">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_18%,rgba(20,184,166,.15),transparent_36%),radial-gradient(ellipse_at_12%_70%,rgba(59,130,246,.10),transparent_35%)]"/>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-300/50 to-transparent"/>
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24 lg:grid-cols-[.88fr_1.12fr] lg:gap-12 lg:px-12 lg:pt-28">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-teal-200/20 bg-teal-200/[.07] px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-teal-200"><span className="h-1.5 w-1.5 rounded-full bg-teal-300 shadow-[0_0_12px_rgba(94,234,212,.9)]"/> The Future of Digital Assessment</div>
          <h1 className="max-w-2xl text-[2.8rem] font-black leading-[1.04] tracking-[-.055em] sm:text-6xl xl:text-[4.5rem]">L’évaluation mérite une <span className="bg-gradient-to-r from-teal-200 via-cyan-200 to-sky-300 bg-clip-text text-transparent">meilleure expérience.</span></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">De la création du sujet à l’analyse des copies, Online Quiz relie chaque étape dans un environnement de travail clair pour les enseignants et simple d’accès pour les étudiants.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link href="/auth/register" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-teal-300 px-6 font-extrabold text-[#08202a] shadow-[0_12px_35px_rgba(45,212,191,.18)] transition hover:-translate-y-1 hover:bg-teal-200">Créer mon espace enseignant <ArrowRight size={18}/></Link><Link href="/étudiant" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[.045] px-6 font-bold text-white transition hover:border-white/30 hover:bg-white/[.09]"><GraduationCap size={18}/> Rejoindre une évaluation</Link></div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-xs font-semibold text-slate-400"><span className="inline-flex items-center gap-2"><Check size={14} className="text-teal-300"/> Un parcours relié</span><span className="inline-flex items-center gap-2"><Check size={14} className="text-teal-300"/> Des données centralisées</span><span className="inline-flex items-center gap-2"><Check size={14} className="text-teal-300"/> Multi-écrans</span></div>
        </div>
        <div className="relative min-w-0 lg:pl-2"><div className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-teal-400/[.09] blur-3xl"/><div className="relative"><BookFlipShowcase/></div><div className="pointer-events-none absolute -bottom-5 -right-3 hidden h-20 w-28 rounded-2xl border border-white/10 bg-white/[.025] backdrop-blur-xl lg:block"/></div>
      </div>
    </section>

    <section id="parcours" className="scroll-mt-24 border-y border-white/[.07] bg-white/[.025] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[.7fr_1.3fr] lg:items-start">
        <div className="max-w-lg"><p className="text-[11px] font-extrabold uppercase tracking-[.22em] text-teal-300">Un flux de travail cohérent</p><h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">Une étape prépare naturellement la suivante.</h2><p className="mt-5 text-sm leading-7 text-slate-400">Pas de parcours dispersé : les sujets, les participations et les résultats restent liés à l’évaluation concernée.</p></div>
        <div className="grid gap-3 sm:grid-cols-2">{[{n:"01",t:"Préparer",d:"Créer le sujet et configurer les règles."},{n:"02",t:"Distribuer",d:"Communiquer le code d’accès aux étudiants."},{n:"03",t:"Recueillir",d:"Centraliser les tentatives et les réponses."},{n:"04",t:"Évaluer",d:"Corriger, consulter et exporter les résultats."}].map((x,i)=><div key={x.n} className="group flex gap-4 rounded-2xl border border-white/[.08] bg-[#0b1929] p-5 transition hover:border-teal-200/25"><span className="font-mono text-xs font-bold text-teal-300">{x.n}</span><div><h3 className="font-extrabold">{x.t}</h3><p className="mt-1 text-sm leading-6 text-slate-400">{x.d}</p></div><ChevronRight className="ml-auto mt-1 shrink-0 text-slate-600 transition group-hover:translate-x-1 group-hover:text-teal-200" size={17}/></div>)}</div>
      </div>
    </section>

    <section id="fonctionnalites" className="scroll-mt-24 mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="max-w-2xl"><p className="text-[11px] font-extrabold uppercase tracking-[.22em] text-teal-300">Conçu autour du travail réel</p><h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Les bons outils, au bon moment.</h2><p className="mt-5 text-sm leading-7 text-slate-400">Une interface qui accompagne le cycle de vie d’une évaluation, sans multiplier les espaces inutiles.</p></div>
      <div className="mt-11 grid gap-4 md:grid-cols-3">{pillars.map(({icon:Icon,n,title,text})=><article key={n} className="group relative overflow-hidden rounded-2xl border border-white/[.09] bg-gradient-to-b from-white/[.055] to-white/[.02] p-6 transition duration-300 hover:-translate-y-1 hover:border-teal-200/25 sm:p-7"><span className="absolute right-5 top-5 font-mono text-xs font-bold tracking-widest text-slate-600">{n}</span><div className="grid h-12 w-12 place-items-center rounded-xl border border-teal-200/15 bg-teal-200/[.08] text-teal-200 transition group-hover:bg-teal-200 group-hover:text-[#08202a]"><Icon size={22}/></div><h3 className="mt-7 text-lg font-extrabold">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-400">{text}</p></article>)}</div>
    </section>

    <section id="espaces" className="scroll-mt-24 border-y border-white/[.07] bg-[#0a1726] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1440px]"><div className="max-w-2xl"><p className="text-[11px] font-extrabold uppercase tracking-[.22em] text-teal-300">Trois espaces, un même écosystème</p><h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Chaque rôle retrouve son point d’entrée.</h2><p className="mt-5 text-sm leading-7 text-slate-400">Les accès sont séparés selon le rôle et les actions disponibles dans la plateforme.</p></div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <article className="rounded-2xl border border-teal-200/20 bg-gradient-to-br from-teal-200/[.10] to-transparent p-6"><div className="flex items-center justify-between"><div className="grid h-12 w-12 place-items-center rounded-xl bg-teal-200/10 text-teal-200"><BookOpenCheck size={23}/></div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-teal-200">Enseignant</span></div><h3 className="mt-6 text-xl font-extrabold">Créer & piloter</h3><p className="mt-2 min-h-[52px] text-sm leading-6 text-slate-400">Préparez les évaluations, suivez les participations et consultez les copies.</p><Link href="/auth/login" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-teal-200 hover:text-white">Accéder à mon espace <ArrowRight size={16}/></Link></article>
          <article className="rounded-2xl border border-sky-200/15 bg-gradient-to-br from-sky-200/[.08] to-transparent p-6"><div className="flex items-center justify-between"><div className="grid h-12 w-12 place-items-center rounded-xl bg-sky-200/10 text-sky-200"><GraduationCap size={23}/></div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-sky-200">Étudiant</span></div><h3 className="mt-6 text-xl font-extrabold">Participer</h3><p className="mt-2 min-h-[52px] text-sm leading-6 text-slate-400">Rejoignez une évaluation avec le code transmis par votre enseignant.</p><Link href="/étudiant" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sky-200 hover:text-white">Saisir un code d’accès <ArrowRight size={16}/></Link></article>
          <article className="rounded-2xl border border-violet-200/15 bg-gradient-to-br from-violet-200/[.08] to-transparent p-6"><div className="flex items-center justify-between"><div className="grid h-12 w-12 place-items-center rounded-xl bg-violet-200/10 text-violet-200"><LockKeyhole size={23}/></div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-violet-200">Administration</span></div><h3 className="mt-6 text-xl font-extrabold">Superviser</h3><p className="mt-2 min-h-[52px] text-sm leading-6 text-slate-400">Un espace réservé à la gestion et à la supervision de la plateforme.</p><Link href="/admin" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-violet-200 hover:text-white">Accès administrateur <ArrowRight size={16}/></Link></article>
        </div>
      </div>
    </section>

    <section className="px-5 py-20 sm:px-8 lg:px-12 lg:py-24"><div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 overflow-hidden rounded-[2rem] border border-teal-200/15 bg-[radial-gradient(ellipse_at_90%_0%,rgba(45,212,191,.16),transparent_45%),linear-gradient(120deg,#102438,#0b1726)] p-7 sm:p-11 lg:flex-row lg:items-center"><div className="max-w-2xl"><p className="text-[11px] font-extrabold uppercase tracking-[.22em] text-teal-200">Prêt à commencer ?</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Faites passer vos évaluations à une nouvelle étape.</h2><p className="mt-4 text-sm leading-7 text-slate-300">Créez votre espace enseignant ou rejoignez directement une évaluation avec votre code d’accès.</p></div><div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"><Link href="/auth/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-teal-300 px-5 font-extrabold text-[#08202a] transition hover:bg-teal-200">Créer un compte <ArrowRight size={16}/></Link><Link href="/étudiant" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 font-bold text-white transition hover:bg-white/10">Espace étudiant <GraduationCap size={16}/></Link></div></div></section>

    <footer className="border-t border-white/[.08] bg-[#050d17] px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 text-center text-xs text-slate-500 sm:flex-row sm:text-left"><Link href="/" className="flex items-center gap-2 font-black tracking-widest text-slate-200"><BrandLogo size={30}/> ONLINE QUIZ</Link><span>© {new Date().getFullYear()} Online Quiz — The Future of Digital Assessment.</span><nav className="flex flex-wrap justify-center gap-x-5 gap-y-2" aria-label="Informations"><Link href="/a-propos" className="hover:text-teal-200">À propos</Link><Link href="/confidentialite" className="hover:text-teal-200">Confidentialité</Link><Link href="/conditions" className="hover:text-teal-200">Conditions</Link><Link href="/contact" className="hover:text-teal-200">Contact</Link></nav></div></footer>
  </main>;
}
