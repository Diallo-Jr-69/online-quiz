import Link from "next/link";
import { BookOpen, Clock, Shield, Users, CheckCircle, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-indigo-700">
            <BookOpen className="w-7 h-7" />
            Online Quiz
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600">
              Connexion
            </Link>
            <Link href="/auth/register" className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
              Créer un compte
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">
          Évaluations en ligne
          <span className="block text-indigo-600 mt-2">sécurisées et chronométrées</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10">
          Créez des évaluations avec questions aléatoires, chronomètre par question,
          détection d&apos;appareil et correction automatique. Idéal pour les enseignants.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/auth/register" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
            Commencer gratuitement
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/auth/login" className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 font-medium rounded-xl hover:bg-white transition">
            Se connecter
          </Link>
        </div>
      </section>

      <section className="bg-white border-y py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-12">Fonctionnalités principales</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Feature icon={<Clock className="w-6 h-6 text-indigo-600" />} title="Chronométré" desc="Temps par question + durée totale. Passage automatique à la question suivante." />
            <Feature icon={<Shield className="w-6 h-6 text-indigo-600" />} title="Anti-triche" desc="Fingerprint appareil, détection de sortie, questions aléatoires par étudiant." />
            <Feature icon={<CheckCircle className="w-6 h-6 text-indigo-600" />} title="Correction auto" desc="QCM et choix unique corrigés automatiquement. Questions ouvertes par le prof." />
            <Feature icon={<Users className="w-6 h-6 text-indigo-600" />} title="Suivi complet" desc="Liste des étudiants, notes, temps passé, copies à corriger en un clic." />
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-slate-500">
        Online Quiz © {new Date().getFullYear()} — Plateforme d&apos;évaluation en ligne
      </footer>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="p-6 rounded-2xl border bg-slate-50/50 hover:shadow-md transition">
      <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-4">{icon}</div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}
