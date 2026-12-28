"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function ResetPasswordPage() {
  const [token,setToken]=useState("");
  useEffect(()=>{setToken(new URLSearchParams(window.location.search).get("token")||"");},[]);
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [done,setDone]=useState(false);
  const [loading,setLoading]=useState(false);
  async function submit(e:React.FormEvent){
    e.preventDefault();setError("");setMessage("");
    if(password.length<10){setError("Le mot de passe doit contenir au moins 10 caractères.");return;}
    if(password!==confirm){setError("Les deux mots de passe ne correspondent pas.");return;}
    if(!token){setError("Lien de réinitialisation manquant.");return;}
    setLoading(true);
    try{const r=await fetch("/api/auth/reset-password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token,password})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Réinitialisation impossible");setDone(true);setMessage("Votre mot de passe a été modifié. Les anciennes sessions ont été déconnectées.");}
    catch(e:any){setError(e.message||"Erreur");}finally{setLoading(false);}
  }
  return <main className="min-h-screen bg-[#07070b] text-white flex items-center justify-center p-5"><form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-cyan-400/20 bg-[#101019] p-8 shadow-[0_0_40px_rgba(34,211,238,.1)]"><div className="mb-5 flex items-center gap-3"><BrandLogo size={54}/><div><p className="font-extrabold tracking-wide text-cyan-200">ONLINE QUIZ</p><p className="text-xs text-slate-400">Sécurité du compte</p></div></div><LockKeyhole className="mb-5 text-cyan-300" size={30}/><h1 className="mt-3 text-2xl font-bold">Nouveau mot de passe</h1><p className="mt-2 text-sm text-slate-400">Choisissez un mot de passe contenant au moins 10 caractères.</p>{!done&&<><input required minLength={10} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Nouveau mot de passe" className="mt-6 w-full rounded-xl border border-slate-700 bg-black/40 px-4 py-3 outline-none focus:border-cyan-300"/><input required minLength={10} type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Confirmer le mot de passe" className="mt-3 w-full rounded-xl border border-slate-700 bg-black/40 px-4 py-3 outline-none focus:border-cyan-300"/><button disabled={loading} className="mt-5 w-full rounded-xl bg-cyan-300 py-3 font-bold text-black disabled:opacity-50">{loading?"Modification...":"Enregistrer le nouveau mot de passe"}</button></>}{message&&<p className="mt-4 text-sm text-emerald-300">{message}</p>}{error&&<p className="mt-4 text-sm text-rose-300">{error}</p>}{done&&<Link href="/auth/login" className="mt-5 block text-center text-cyan-300">Se connecter</Link>}</form></main>;
}
