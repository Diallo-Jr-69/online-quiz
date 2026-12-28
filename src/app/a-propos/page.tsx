import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "À propos",
  description: "Découvrez Online Quiz, une plateforme destinée à organiser des évaluations en ligne pour les enseignants et les étudiants.",
  alternates: { canonical: "/a-propos" },
  robots: { index: true, follow: true },
};

export default function AboutPage() {
  return <main className="min-h-screen bg-[#080d16] px-5 py-16 text-slate-200 sm:px-8">
    <article className="mx-auto max-w-3xl">
      <Link href="/" aria-label="Accueil Online Quiz" className="mb-8 inline-flex items-center gap-3 rounded-xl border border-cyan-300/15 bg-cyan-300/[.06] px-4 py-3 text-cyan-100"><BrandLogo size={48}/><span className="font-extrabold tracking-wide">ONLINE QUIZ</span></Link>
      <Link href="/" className="text-sm text-cyan-300 hover:underline">← Accueil</Link>
      <p className="mt-10 text-sm font-bold uppercase tracking-widest text-cyan-300">À propos</p>
      <h1 className="mt-3 text-4xl font-extrabold text-white">À propos d’Online Quiz</h1>
      <p className="mt-6 leading-8 text-slate-300">Online Quiz est une plateforme web conçue pour faciliter l’organisation d’évaluations pédagogiques en ligne. Elle met à disposition des espaces distincts pour les enseignants et les étudiants.</p>
      <h2 className="mt-10 text-2xl font-bold text-white">Pour les enseignants</h2>
      <p className="mt-3 leading-8 text-slate-300">Les enseignants peuvent préparer des sujets, rédiger des questions, définir les points et les durées, organiser les évaluations et consulter les copies ainsi que les résultats des participants.</p>
      <h2 className="mt-8 text-2xl font-bold text-white">Pour les étudiants</h2>
      <p className="mt-3 leading-8 text-slate-300">Les étudiants utilisent les informations d’accès communiquées pour participer aux évaluations et consulter les résultats disponibles selon les paramètres de leur enseignant.</p>
      <h2 className="mt-8 text-2xl font-bold text-white">Notre objectif</h2>
      <p className="mt-3 leading-8 text-slate-300">L’objectif du service est de rassembler les principales étapes d’une évaluation — préparation, participation et consultation des résultats — dans une interface accessible depuis un navigateur web.</p>
      <p className="mt-10 text-sm text-slate-400">Pour toute question relative au service, consultez la page <Link className="text-cyan-300 underline" href="/contact">Contact</Link>.</p>
    </article>
  </main>;
}