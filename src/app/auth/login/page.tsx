"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  const verificationSent = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("verification")==="sent";

  async function handleSubmit(e:React.FormEvent){
    e.preventDefault();setLoading(true);setError("");
    let deviceId = localStorage.getItem("onlinequiz_device_id");
    if (!deviceId) { deviceId = crypto.randomUUID(); localStorage.setItem("onlinequiz_device_id", deviceId); }
    const statusResponse = await fetch("/api/auth/account-status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const accountStatus = await statusResponse.json().catch(() => ({}));
    if (accountStatus.status === "SUSPENDED") { setLoading(false); setError("Votre compte est temporairement mis en pause par l’administrateur. Vos activités sont suspendues. Contactez l’administrateur pour rétablir votre accès."); return; }
    if (accountStatus.status === "BANNED") { setLoading(false); setError("L’accès à votre compte est bloqué. Contactez l’administrateur de la plateforme."); return; }
    const res=await signIn("credentials",{email,password,deviceId,redirect:false});
    if(res?.error){setLoading(false);setError("Connexion impossible. Vérifiez votre adresse e-mail et votre mot de passe, puis réessayez.");return;}
    const sessionResponse=await fetch("/api/auth/session",{cache:"no-store"});
    const session=await sessionResponse.json();setLoading(false);
    router.replace(session?.user?.role==="ADMIN"?"/admin":"/teacher");router.refresh();
  }
  return <main className="min-h-screen flex items-center justify-center px-4 bg-[#07070b] text-white">
    <div className="w-full max-w-md">
      <div className="mb-8 text-center"><Link href="/" className="inline-flex items-center gap-2 text-xl font-bold text-cyan-300"><BookOpen className="h-7 w-7"/>Online Quiz</Link><h1 className="mt-6 text-2xl font-bold">Connexion</h1><p className="mt-1 text-slate-400">Connectez-vous pour accéder à votre espace de travail.</p></div>
      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-cyan-400/20 bg-[#101019] p-8 shadow-[0_0_40px_rgba(34,211,238,.10)]">
        {verificationSent&&<div className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-300">Un lien de confirmation a été envoyé. Vérifiez votre boîte Gmail et vos courriers indésirables.</div>}
        {error&&<div className="rounded-lg border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-300">{error}</div>}
        <div><label className="mb-1.5 block text-sm">Adresse e-mail</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-black/40 px-3 py-3 text-white outline-none focus:border-cyan-300" placeholder="nom@exemple.com"/></div>
        <div><div className="mb-1.5 flex items-center justify-between"><label className="text-sm">Mot de passe</label><Link href="/auth/forgot-password" className="text-xs text-cyan-300 hover:underline">Mot de passe oublié ?</Link></div><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-black/40 px-3 py-3 text-white outline-none focus:border-cyan-300" placeholder="Votre mot de passe"/></div>
        <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-300 py-3 font-bold text-black disabled:opacity-50">{loading&&<Loader2 className="h-4 w-4 animate-spin"/>}Se connecter</button>
        <p className="text-center text-sm text-slate-400">Vous n’avez pas encore de compte ? <Link href="/auth/register" className="font-semibold text-cyan-300 hover:underline">Créer un compte</Link></p>
      </form>
    </div>
  </main>;
}
