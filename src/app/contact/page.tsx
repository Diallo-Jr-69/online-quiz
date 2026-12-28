import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contacter l’équipe Online Quiz pour une question sur la plateforme, un compte ou la confidentialité.",
  alternates: { canonical: "/contact" },
  robots: { index: true, follow: true },
};

export default function ContactPage() {
  return <main className="min-h-screen bg-[#080d16] px-5 py-16 text-slate-200 sm:px-8">
    <article className="mx-auto max-w-3xl">
      <Link href="/" aria-label="Accueil Online Quiz" className="mb-8 inline-flex items-center gap-3 rounded-xl border border-cyan-300/15 bg-cyan-300/[.06] px-4 py-3 text-cyan-100"><BrandLogo size={48}/><span className="font-extrabold tracking-wide">ONLINE QUIZ</span></Link>
      <Link href="/" className="text-sm text-cyan-300 hover:underline">← Accueil</Link>
      <p className="mt-10 text-sm font-bold uppercase tracking-widest text-cyan-300">Nous contacter</p>
      <h1 className="mt-3 text-4xl font-extrabold text-white">Contact Online Quiz</h1>
      <p className="mt-6 leading-8 text-slate-300">Pour une question concernant le fonctionnement de la plateforme, un problème de compte ou une demande relative aux données personnelles, vous pouvez écrire à l’équipe.</p>
      <div className="mt-8 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] p-6">
        <p className="text-sm text-slate-400">Adresse e-mail de contact</p>
        <a className="mt-2 inline-block break-all text-xl font-bold text-cyan-300 underline" href="mailto:online.quiz.0.test@gmail.com">online.quiz.0.test@gmail.com</a>
      </div>
      <p className="mt-8 leading-8 text-slate-300">Dans votre message, décrivez clairement le problème et indiquez, si nécessaire, l’adresse e-mail associée à votre compte. Ne transmettez jamais votre mot de passe ni un code de vérification.</p>
      <p className="mt-8 text-sm text-slate-400">Pour comprendre le traitement des informations, consultez notre <Link className="text-cyan-300 underline" href="/confidentialite">politique de confidentialité</Link>.</p>
    </article>
  </main>;
}