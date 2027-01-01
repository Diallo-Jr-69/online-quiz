import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BookFlipShowcase } from "@/components/BookFlipShowcase";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  Users
} from "lucide-react";

export const metadata: Metadata = {
  title: "Plateforme d’évaluation et d’examens en ligne",
  description:
    "Online Quiz aide les enseignants à créer et gérer des évaluations en ligne et permet aux étudiants de passer des examens chronométrés et de consulter leurs résultats.",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    title: "Online Quiz – Plateforme d’évaluation en ligne",
    description:
      "Créez et gérez vos évaluations en ligne, organisez des examens chronométrés et suivez les résultats.",
    url: "/",
    type: "website",
  },
};

const features = [
  {
    icon: Clock3,
    title: "Évaluations chronométrées",
    description:
      "Définissez une durée et gérez le temps accordé aux questions pour garder un déroulement clair.",
  },
  {
    icon: ShieldCheck,
    title: "Déroulement sécurisé",
    description:
      "Des mécanismes de suivi aident à repérer les sorties de l’évaluation et les changements d’appareil.",
  },
  {
    icon: CheckCircle2,
    title: "Correction automatique",
    description:
      "Les QCM et les questions à choix sont corrigés automatiquement. Les réponses ouvertes restent à vérifier.",
  },
  {
    icon: Users,
    title: "Suivi des résultats",
    description:
      "Consultez les participants, leurs notes, le temps passé et les copies qui nécessitent une correction.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="sticky top-0 z-50 border-b border-cyan-400/10 bg-[#080d16]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-8 sm:py-4">
          <Link href="/" className="flex min-h-11 min-w-0 shrink items-center gap-2 sm:gap-3" aria-label="Online Quiz, accueil">
            <BrandLogo size={40} />
            <span className="whitespace-nowrap text-[15px] font-extrabold tracking-tight text-white sm:text-xl">
              Online<span className="text-cyan-300">Quiz</span>
            </span>
          </Link>

          <nav aria-label="Navigation principale" className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-3"><div className="hidden items-center gap-5 lg:flex"><Link href="/a-propos" className="text-sm font-medium text-slate-400 transition hover:text-cyan-200">À propos</Link><Link href="/contact" className="text-sm font-medium text-slate-400 transition hover:text-cyan-200">Contact</Link></div>
            <Link href="/auth/login" className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/15 px-2.5 text-[11px] font-bold text-slate-200 transition hover:border-cyan-300/40 hover:bg-white/[0.06] sm:px-4 sm:text-sm">
              Connexion
            </Link>
            <Link href="/auth/register" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-cyan-300 px-2.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-cyan-200 sm:px-4 sm:text-sm">
              Créer un compte
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[30rem] w-[30rem] rounded-full bg-cyan-400/10 blur-[110px]" />
        <div className="pointer-events-none absolute -left-40 top-56 -z-10 h-[24rem] w-[24rem] rounded-full bg-blue-500/10 blur-[100px]" />

        <div className="mx-auto flex max-w-7xl flex-col items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:flex-row lg:gap-8 lg:pb-28 lg:pt-28">
          <div className="max-w-2xl flex-1">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs font-semibold tracking-wide text-cyan-200 sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
              PLATEFORME DE GESTION DES ÉVALUATIONS
            </div>

            <h1 className="text-4xl font-black leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Organisez vos évaluations.
              <span className="mt-2 block text-cyan-300">Suivez les résultats.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Créez et organisez vos évaluations en ligne, faites passer vos étudiants
              dans un environnement chronométré et retrouvez leurs résultats depuis un seul espace.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/auth/register"
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-cyan-300 px-7 text-base font-extrabold text-slate-950 shadow-xl shadow-cyan-500/15 transition hover:-translate-y-0.5 hover:bg-cyan-200"
              >
                Découvrir la plateforme <ArrowRight size={19} />
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] px-7 text-base font-bold text-white transition hover:border-cyan-300/40 hover:bg-white/[0.08]"
              >
                J’ai déjà un compte
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-400">
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-300" /> Espace enseignant</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-300" /> Espace étudiant</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-300" /> Consultation des notes</span>
            </div>
          </div>
          <div className="w-full flex-1 lg:min-w-0"><BookFlipShowcase /></div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0b111c] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Des outils utiles</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Tous vos outils au même endroit</h2>
            <p className="mt-4 leading-7 text-slate-400">Un espace conçu pour accompagner les enseignants dans la création des sujets et les étudiants pendant leurs évaluations.</p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="group rounded-2xl border border-white/10 bg-[#101a29] p-6 transition duration-200 hover:-translate-y-1 hover:border-cyan-300/30 hover:bg-[#132033]">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/10 text-cyan-200 transition group-hover:bg-cyan-300 group-hover:text-slate-950">
                  <Icon size={23} />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#080d16] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Un parcours adapté à chacun</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Deux espaces. Un même objectif : mieux évaluer.</h2>
            <p className="mt-4 leading-7 text-slate-400">Chaque profil dispose d’un environnement pensé pour ses tâches, sans mélanger la préparation des sujets et la participation aux examens.</p>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <article className="relative overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-300/[0.10] to-[#101a29] p-7 sm:p-9">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-300 text-slate-950"><Users size={24}/></div>
              <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">Pour les enseignants</p>
              <h3 className="mt-3 text-2xl font-extrabold text-white">Préparez et pilotez vos évaluations.</h3>
              <p className="mt-3 max-w-lg leading-7 text-slate-300">Créez vos sujets, organisez les questions et les durées, partagez l’accès aux étudiants puis consultez les participations et les résultats.</p>
              <Link href="/auth/register" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-cyan-300 px-5 font-bold text-slate-950 transition hover:bg-cyan-200">Accéder à l’espace enseignant <ArrowRight size={17}/></Link>
            </article>
            <article className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-400/[0.10] to-[#101a29] p-7 sm:p-9">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-300 text-slate-950"><CheckCircle2 size={24}/></div>
              <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Pour les étudiants</p>
              <h3 className="mt-3 text-2xl font-extrabold text-white">Passez vos examens en toute clarté.</h3>
              <p className="mt-3 max-w-lg leading-7 text-slate-300">Rejoignez une évaluation avec son code, répondez aux questions dans un espace dédié et consultez votre fiche de résultats lorsqu’elle est disponible.</p>
              <Link href="/etudiant" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl border border-blue-200/30 bg-white/[0.06] px-5 font-bold text-white transition hover:bg-white/10">Rejoindre une évaluation <ArrowRight size={17}/></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-[2rem] border border-cyan-300/20 bg-gradient-to-br from-cyan-300/10 via-[#101a29] to-blue-500/10 p-8 sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Prêt à commencer ?</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Vos évaluations, dans un seul espace.</h2>
            <p className="mt-4 leading-7 text-slate-300">Connectez-vous à votre compte ou créez-en un pour accéder à la plateforme.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/auth/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 transition hover:bg-cyan-200">Créer un compte <ArrowRight size={17} /></Link>
            <Link href="/auth/login" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-6 font-bold text-white transition hover:bg-white/5">Connexion</Link>
          </div>
        </div>
      </section>


      <section className="border-t border-white/10 bg-[#0b111c] px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Questions fréquentes</p>
          <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">Comment fonctionne Online Quiz ?</h2>
          <div className="mt-8 space-y-4">
            <article className="rounded-2xl border border-white/10 bg-[#101a29] p-6">
              <h3 className="text-lg font-bold text-white">À qui s’adresse la plateforme ?</h3>
              <p className="mt-2 leading-7 text-slate-400">Online Quiz propose un espace de travail aux enseignants pour préparer et suivre des évaluations, ainsi qu’un espace de participation destiné aux étudiants.</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-[#101a29] p-6">
              <h3 className="text-lg font-bold text-white">Quels types de questions peut-on utiliser ?</h3>
              <p className="mt-2 leading-7 text-slate-400">La plateforme prend en charge des questions à choix et des réponses qui peuvent nécessiter une vérification par l’enseignant. Les modalités dépendent du type de question créé.</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-[#101a29] p-6">
              <h3 className="text-lg font-bold text-white">Comment consulter les résultats ?</h3>
              <p className="mt-2 leading-7 text-slate-400">Les enseignants disposent d’outils de suivi des participants et des notes. Les étudiants peuvent consulter les résultats lorsqu’ils sont disponibles selon les paramètres de l’évaluation.</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-[#101a29] p-6">
              <h3 className="text-lg font-bold text-white">Comment poser une question sur mes données ?</h3>
              <p className="mt-2 leading-7 text-slate-400">Vous pouvez contacter l’équipe à l’adresse online.quiz.0.test@gmail.com. La politique de confidentialité détaille les catégories d’informations utilisées par le service.</p>
            </article>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#080d16] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <span className="font-bold tracking-wide text-slate-300">Online<span className="text-cyan-300">Quiz</span></span>
          <span>© {new Date().getFullYear()} Online Quiz — Plateforme d’évaluation en ligne.</span>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2" aria-label="Informations">
            <Link href="/a-propos" className="min-h-11 inline-flex items-center text-slate-400 transition hover:text-cyan-200">À propos</Link>
            <Link href="/confidentialite" className="min-h-11 inline-flex items-center text-slate-400 transition hover:text-cyan-200">Confidentialité</Link>
            <Link href="/conditions" className="min-h-11 inline-flex items-center text-slate-400 transition hover:text-cyan-200">Conditions</Link>
            <Link href="/contact" className="min-h-11 inline-flex items-center text-slate-400 transition hover:text-cyan-200">Contact</Link>
            <Link href="/auth/login" className="min-h-11 inline-flex items-center text-slate-400 transition hover:text-cyan-200">Accéder à mon compte</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
