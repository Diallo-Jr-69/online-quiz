import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  GraduationCap,
  MonitorCheck,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";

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
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex min-h-11 items-center gap-3" aria-label="Online Quiz, accueil">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-400/20">
              <BookOpen size={22} strokeWidth={2.4} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
              Online<span className="text-cyan-300">Quiz</span>
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4" aria-label="Navigation principale">
            <Link
              href="/auth/login"
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white sm:px-5"
            >
              Connexion
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-400/15 transition hover:bg-cyan-200 sm:px-5"
            >
              Créer un compte <ArrowRight size={16} />
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[30rem] w-[30rem] rounded-full bg-cyan-400/10 blur-[110px]" />
        <div className="pointer-events-none absolute -left-40 top-56 -z-10 h-[24rem] w-[24rem] rounded-full bg-blue-500/10 blur-[100px]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.05fr_.95fr] lg:gap-10 lg:pb-28 lg:pt-28">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs font-semibold tracking-wide text-cyan-200 sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
              LA PLATEFORME D’ÉVALUATION EN LIGNE
            </div>

            <h1 className="text-4xl font-black leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Évaluez les connaissances.
              <span className="mt-2 block text-cyan-300">Suivez chaque progrès.</span>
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
                Accéder à la plateforme <ArrowRight size={19} />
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
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-300" /> Suivi des notes</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] bg-cyan-400/10 blur-2xl" />
            <div className="relative rounded-[2rem] border border-cyan-300/15 bg-[#101a29] p-4 shadow-2xl shadow-black/40 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200">
                    <GraduationCap size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Espace d’évaluation</p>
                    <p className="text-xs text-slate-400">Aperçu de la plateforme</p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-200">En ligne</span>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0b1220] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">Évaluation</p>
                    <h2 className="mt-2 text-xl font-bold text-white">Test de connaissances</h2>
                    <p className="mt-1 text-sm text-slate-400">Exemple d’interface étudiant</p>
                  </div>
                  <div className="rounded-xl bg-cyan-300/10 p-3 text-cyan-200"><MonitorCheck size={23} /></div>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3">
                  <span className="text-sm text-slate-300">Temps restant</span>
                  <span className="flex items-center gap-2 font-mono text-lg font-bold text-cyan-200"><Clock3 size={17} /> 24:59</span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs text-slate-400"><span>Progression</span><span>Question 2 sur 10</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[20%] rounded-full bg-cyan-300" /></div>
                </div>

                <div className="mt-6">
                  <p className="text-sm font-semibold leading-6 text-white">Quelle méthode permet de vérifier automatiquement une réponse à un QCM ?</p>
                  <div className="mt-4 space-y-2">
                    {["La comparaison avec la réponse attendue", "La correction manuelle uniquement", "L’absence de réponse"].map((answer, index) => (
                      <div key={answer} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${index === 0 ? "border-cyan-300/50 bg-cyan-300/10 text-cyan-100" : "border-white/10 bg-white/[0.03] text-slate-300"}`}>
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${index === 0 ? "border-cyan-300 bg-cyan-300 text-slate-950" : "border-slate-500"}`}>{index === 0 ? "✓" : String.fromCharCode(65 + index)}</span>
                        {answer}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <Zap size={18} className="text-cyan-300" />
                  <p className="mt-2 text-sm font-bold text-white">Correction auto</p>
                  <p className="mt-1 text-xs text-slate-400">Pour les QCM</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <Users size={18} className="text-cyan-300" />
                  <p className="mt-2 text-sm font-bold text-white">Suivi étudiant</p>
                  <p className="mt-1 text-xs text-slate-400">Résultats centralisés</p>
                </div>
              </div>
              <p className="mt-3 text-center text-[10px] text-slate-500">Illustration d’interface — données fictives</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0b111c] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Des outils utiles</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Tout le nécessaire pour vos évaluations</h2>
            <p className="mt-4 leading-7 text-slate-400">Une expérience pensée pour simplifier le travail des enseignants et le passage des évaluations par les étudiants.</p>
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

      <footer className="border-t border-white/10 bg-[#080d16] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <span className="font-bold tracking-wide text-slate-300">Online<span className="text-cyan-300">Quiz</span></span>
          <span>© {new Date().getFullYear()} Online Quiz — Plateforme d’évaluation en ligne.</span>
          <Link href="/auth/login" className="min-h-11 inline-flex items-center text-slate-400 transition hover:text-cyan-200">Accéder à mon compte</Link>
        </div>
      </footer>
    </main>
  );
}
