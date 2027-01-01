"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowRight, ShieldCheck, LockKeyhole } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  const verificationSent = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("verification")==="sent";

  async function handleSubmit(e:React.FormEvent){
    e.preventDefault();setLoading(true);setError("");
    let deviceId = localStorage.getItem("onlinequiz_device_id");
    if (!deviceId) { deviceId = crypto.randomUUID(); localStorage.setItem("onlinequiz_device_id", deviceId); }
    const res=await signIn("credentials",{email,password,deviceId,redirect:false});
    if(res?.error){
      setLoading(false);
      const code = decodeURIComponent(res.error);
      if (code.includes("TEACHER_LOGIN_LOCKED")) setError("Trop de tentatives de connexion incorrectes. Pour protéger votre compte, l’accès est temporairement bloqué pendant 15 minutes. Réessayez après ce délai.");
      else if (code.includes("ACCOUNT_SUSPENDED")) setError("Compte suspendu par l’administrateur. Vos activités sont temporairement désactivées. Contactez l’administration pour rétablir votre accès.");
      else if (code.includes("ACCOUNT_BANNED")) setError("L’accès à ce compte enseignant a été révoqué définitivement par l’administrateur.");
      else if (code.includes("EMAIL_NOT_VERIFIED")) setError("Votre adresse e-mail n’est pas encore confirmée. Consultez votre boîte de réception.");
      else setError("Connexion impossible. Vérifiez votre adresse e-mail et votre mot de passe, puis réessayez.");
      return;
    }
    const sessionResponse=await fetch("/api/auth/session",{cache:"no-store"});
    const session=await sessionResponse.json();setLoading(false);
    router.replace(session?.user?.role==="ADMIN"?"/admin":"/teacher");router.refresh();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060a12] px-4 py-10 text-white">
      <div className="pointer-events-none absolute -left-36 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl"/>
      <div className="pointer-events-none absolute -right-36 bottom-0 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"/>
      <section className="relative w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-flex items-center gap-3 text-xl font-black tracking-tight">
            <BrandLogo size={52}/><span>ONLINE <span className="text-cyan-300">QUIZ</span></span>
          </Link>
          <div className="mx-auto mt-7 grid h-14 w-14 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
            <LockKeyhole size={25}/>
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-tight">Content de vous revoir</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Connectez-vous pour retrouver votre espace et gérer vos activités.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-white/10 bg-[#0d1421]/95 p-6 shadow-2xl shadow-black/40 sm:p-8">
          {verificationSent&&<div role="status" className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">Un lien de confirmation a été envoyé. Vérifiez votre boîte de réception et vos courriers indésirables.</div>}
          {error&&<div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm leading-6 text-rose-200">{error}</div>}
          <label className="block text-sm font-medium text-slate-300">Adresse e-mail
            <input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" placeholder="nom@exemple.com"/>
          </label>
          <label className="block text-sm font-medium text-slate-300">Mot de passe
            <input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" placeholder="Votre mot de passe"/>
          </label>
          <div className="-mt-1 flex justify-end"><Link href="/auth/forgot-password" className="text-sm font-medium text-cyan-300 transition hover:text-cyan-200">Mot de passe oublié ?</Link></div>
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">
            {loading?<Loader2 className="h-5 w-5 animate-spin"/>:<>Se connecter <ArrowRight size={18}/></>}
          </button>
          <div className="flex items-center gap-3 text-xs text-slate-600"><div className="h-px flex-1 bg-white/10"/><span>ACCÈS SÉCURISÉ</span><div className="h-px flex-1 bg-white/10"/></div>
          <p className="flex items-center justify-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="text-cyan-300"/> Vos identifiants restent protégés.</p>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">Vous n’avez pas encore de compte ? <Link href="/auth/register" className="font-semibold text-cyan-300 transition hover:text-cyan-200">Créer un compte</Link></p>
        <Link href="/" className="mt-5 block text-center text-xs text-slate-600 transition hover:text-slate-300">Retour à l’accueil</Link>
      </section>
    </main>
  );
}
