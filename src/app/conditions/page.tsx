import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Conditions d’utilisation",
  description: "Règles générales d’utilisation de la plateforme Online Quiz.",
  alternates: { canonical: "/conditions" },
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return <main className="min-h-screen bg-[#080d16] px-5 py-16 text-slate-200 sm:px-8">
    <article className="mx-auto max-w-3xl">
      <Link href="/" aria-label="Accueil Online Quiz" className="mb-8 inline-flex items-center gap-3 rounded-xl border border-cyan-300/15 bg-cyan-300/[.06] px-4 py-3 text-cyan-100"><BrandLogo size={48}/><span className="font-extrabold tracking-wide">ONLINE QUIZ</span></Link>
      <Link href="/" className="text-sm text-cyan-300 hover:underline">← Accueil</Link>
      <p className="mt-10 text-sm font-bold uppercase tracking-widest text-cyan-300">Règles du service</p>
      <h1 className="mt-3 text-4xl font-extrabold text-white">Conditions d’utilisation</h1>
      <p className="mt-4 text-sm text-slate-400">Dernière mise à jour : 28 décembre 2026</p>
      <p className="mt-6 leading-8 text-slate-300">En accédant à Online Quiz, vous acceptez de respecter les présentes règles. Si vous ne les acceptez pas, n’utilisez pas le service.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Utilisation du compte</h2>
      <p className="mt-3 leading-8 text-slate-300">Chaque utilisateur doit fournir des informations exactes, protéger ses identifiants et signaler toute utilisation non autorisée de son compte. Un compte est personnel et ne doit pas être partagé de manière à compromettre la sécurité du service.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Utilisation pédagogique</h2>
      <p className="mt-3 leading-8 text-slate-300">Les enseignants sont responsables du contenu des sujets qu’ils créent, des consignes communiquées aux participants et de la vérification des corrections qui nécessitent une appréciation humaine. Les étudiants doivent respecter les consignes de chaque évaluation.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Comportements interdits</h2>
      <p className="mt-3 leading-8 text-slate-300">Il est interdit d’utiliser la plateforme pour perturber son fonctionnement, accéder sans autorisation aux comptes ou données d’autrui, transmettre des contenus illicites, contourner les mesures de sécurité ou tenter de compromettre le service.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Disponibilité et résultats</h2>
      <p className="mt-3 leading-8 text-slate-300">Le service peut connaître des interruptions pour maintenance, incident technique ou évolution. Les fonctions automatiques facilitent la gestion des évaluations, mais les enseignants restent responsables de la validation pédagogique des sujets et des résultats.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Évolution des conditions</h2>
      <p className="mt-3 leading-8 text-slate-300">Ces conditions peuvent être modifiées pour refléter les évolutions du service. La version publiée sur cette page est la version applicable à la date de consultation.</p>
      <p className="mt-10 text-sm text-slate-400">Pour toute question, écrivez à <a className="text-cyan-300 underline" href="mailto:online.quiz.0.test@gmail.com">online.quiz.0.test@gmail.com</a>. Consultez aussi la <Link className="text-cyan-300 underline" href="/confidentialite">politique de confidentialité</Link>.</p>
    </article>
  </main>;
}