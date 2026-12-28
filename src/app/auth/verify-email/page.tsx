"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function VerifyEmailPage() {
  const [message, setMessage] = useState("Vérification de votre adresse email...");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) { setMessage("Lien de vérification manquant."); return; }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Vérification impossible.");
      setDone(true);
      setMessage("Votre adresse e-mail est confirmée. Vous pouvez maintenant vous connecter.");
    }).catch((e) => setMessage(e.message));
  }, []);

  return <main className="min-h-screen bg-[#07070b] text-white flex items-center justify-center p-6">
    <section className="w-full max-w-md rounded-2xl border border-cyan-400/30 bg-[#101019] p-8 text-center shadow-[0_0_35px_rgba(34,211,238,.12)]">
      <div className="mb-4 flex items-center justify-center gap-3"><BrandLogo size={58}/><span className="font-extrabold tracking-wide text-cyan-200">ONLINE QUIZ</span></div>
      <h1 className="mt-4 text-2xl font-bold">Confirmation de l’adresse e-mail</h1>
      <p className="mt-4 text-slate-300">{message}</p>
      {done && <Link className="mt-6 inline-block rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-black" href="/auth/login">Se connecter</Link>}
    </section>
  </main>;
}
