"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError(""); setMessage("");
    try {
      const r = await fetch("/api/auth/request-reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await r.json(); if (!r.ok) throw new Error(data.error);
      setMessage(data.message);
    } catch (e: any) { setError(e.message || "Erreur"); } finally { setLoading(false); }
  }
  return <main className="min-h-screen bg-[#07070b] text-white flex items-center justify-center p-5"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-cyan-400/20 bg-[#101019] p-8 shadow-[0_0_40px_rgba(34,211,238,.12)]"><p className="text-xs uppercase tracking-[.3em] text-cyan-300">Online Quiz</p><h1 className="mt-4 text-2xl font-bold">Mot de passe oublié</h1><p className="mt-2 text-sm text-slate-400">Saisissez l'adresse associée à votre compte. Si elle existe, vous recevrez un lien sécurisé.</p><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="adresse@email.com" className="mt-6 w-full rounded-lg border border-slate-700 bg-black/40 px-4 py-3 text-white outline-none focus:border-cyan-300"/>{error&&<p className="mt-3 text-sm text-red-400">{error}</p>}{message&&<p className="mt-3 text-sm text-emerald-300">{message}</p>}<button disabled={loading} className="mt-5 w-full rounded-lg bg-cyan-300 py-3 font-semibold text-black disabled:opacity-50">{loading?"Envoi...":"Envoyer le lien"}</button><Link href="/auth/login" className="mt-5 block text-center text-sm text-cyan-300">Retour à la connexion</Link></form></main>;
}
