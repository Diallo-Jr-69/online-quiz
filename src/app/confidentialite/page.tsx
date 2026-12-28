import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Informations sur les données personnelles utilisées dans le cadre du fonctionnement d’Online Quiz.",
  alternates: { canonical: "/confidentialite" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return <main className="min-h-screen bg-[#080d16] px-5 py-16 text-slate-200 sm:px-8">
    <article className="mx-auto max-w-3xl">
      <Link href="/" aria-label="Accueil Online Quiz" className="mb-8 inline-flex items-center gap-3 rounded-xl border border-cyan-300/15 bg-cyan-300/[.06] px-4 py-3 text-cyan-100"><BrandLogo size={48}/><span className="font-extrabold tracking-wide">ONLINE QUIZ</span></Link>
      <Link href="/" className="text-sm text-cyan-300 hover:underline">← Accueil</Link>
      <p className="mt-10 text-sm font-bold uppercase tracking-widest text-cyan-300">Données personnelles</p>
      <h1 className="mt-3 text-4xl font-extrabold text-white">Politique de confidentialité</h1>
      <p className="mt-4 text-sm text-slate-400">Dernière mise à jour : 28 décembre 2026</p>
      <p className="mt-6 leading-8 text-slate-300">Cette page explique, en termes généraux, quelles catégories d’informations peuvent être traitées lorsque vous utilisez Online Quiz. Les données effectivement demandées dépendent des fonctionnalités utilisées et des informations saisies par les utilisateurs.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Informations susceptibles d’être collectées</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-slate-300">
        <li>Informations de compte : nom, prénom, adresse e-mail, numéro de téléphone et données nécessaires à l’authentification.</li>
        <li>Informations techniques et de sécurité : données de session, identifiants d’appareil lorsqu’ils sont utilisés par les fonctions de sécurité, et journaux d’activité.</li>
        <li>Messages et informations que les utilisateurs transmettent volontairement au service.</li>
      </ul>
      <h2 className="mt-9 text-2xl font-bold text-white">Utilisation des informations</h2>
      <p className="mt-3 leading-8 text-slate-300">Ces informations peuvent être utilisées pour créer et sécuriser les comptes, organiser les évaluations, enregistrer les réponses, calculer ou faire vérifier les résultats, permettre le suivi pédagogique, assurer le fonctionnement technique et prévenir les usages abusifs.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Accès et partage</h2>
      <p className="mt-3 leading-8 text-slate-300">Les informations relatives aux évaluations sont accessibles aux personnes autorisées dans le cadre de la plateforme, notamment aux enseignants concernés pour le suivi de leurs évaluations. Les utilisateurs doivent éviter de communiquer leurs identifiants à des tiers. Les données peuvent également être traitées par les prestataires techniques nécessaires à l’hébergement et au fonctionnement du service. Les modalités exactes dépendent des services effectivement utilisés.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Conservation et sécurité</h2>
      <p className="mt-3 leading-8 text-slate-300">Les informations sont conservées aussi longtemps que nécessaire au fonctionnement du compte, à la gestion des évaluations, à la sécurité et au respect des obligations applicables. Des mesures techniques et organisationnelles sont mises en œuvre pour limiter les accès non autorisés. Aucun système en ligne ne peut toutefois garantir une sécurité absolue.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Vos demandes</h2>
      <p className="mt-3 leading-8 text-slate-300">Pour poser une question sur vos données ou demander une correction, contactez l’équipe à l’adresse <a className="text-cyan-300 underline" href="mailto:online.quiz.0.test@gmail.com">online.quiz.0.test@gmail.com</a>. Pour faciliter le traitement, indiquez l’adresse e-mail du compte concerné et décrivez votre demande sans transmettre votre mot de passe.</p>
      <h2 className="mt-9 text-2xl font-bold text-white">Mise à jour de cette politique</h2>
      <p className="mt-3 leading-8 text-slate-300">Cette politique peut être mise à jour lorsque les fonctionnalités ou les pratiques du service évoluent. La date de mise à jour sera alors modifiée.</p>
      <p className="mt-10 text-sm text-slate-400">Voir également les <Link className="text-cyan-300 underline" href="/conditions">conditions d’utilisation</Link> et la page <Link className="text-cyan-300 underline" href="/contact">Contact</Link>.</p>
    </article>
  </main>;
}