"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function ForgotPasswordPage() {
  const [email,setEmail]=useState("");
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  async function submit(e:React.FormEvent){
    e.preventDefault();setLoading(true);setError("");setMessage("");
    try{
      const r=await fetch("/api/auth/forgot-password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email})});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Demande impossible");
      setMessage(d.message);
    }catch(e:any){setError(e.message||"Erreur");}finally{setLoading(false);}
  }
  return <main className="min-h-screen bg-[#07070b] text-white flex items-center justify-center p-5"><form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-cyan-400/20 bg-[#101019] p-8 shadow-[0_0_40px_rgba(34,211,238,.1)]"><div className="mb-5 flex items-center gap-3"><BrandLogo size={54}/><div><p className="font-extrabold tracking-wide text-cyan-200">ONLINE QUIZ</p><p className="text-xs text-slate-400">Sécurité du compte</p></div></div><Mail className="mb-5 text-cyan-300" size={30}/><h1 className="mt-3 text-2xl font-bold">Mot de passe oublié</h1><p className="mt-2 text-sm text-slate-400">Saisissez l’adresse e-mail associée à votre compte. Un lien temporaire sera envoyé si le compte existe.</p><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nom@exemple.com" className="mt-6 w-full rounded-xl border border-slate-700 bg-black/40 px-4 py-3 outline-none focus:border-cyan-300"/>{message&&<p className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-300">{message}</p>}{error&&<p className="mt-4 text-sm text-rose-300">{error}</p>}<button disabled={loading} className="mt-5 w-full rounded-xl bg-cyan-300 py-3 font-bold text-black disabled:opacity-50">{loading?"Envoi...":"Envoyer le lien"}</button><Link href="/auth/login" className="mt-5 flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-cyan-300"><ArrowLeft size={15}/>Revenir à la connexion</Link></form></main>;
}
