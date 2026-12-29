"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { Loader2, Mail, ShieldCheck, KeyRound, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";

type FormData = { name:string; firstName:string; email:string; subject:string; phone:string; phoneCountry:string };
export default function RegisterPage() {
  const router = useRouter();
  const [step,setStep]=useState<1|2|3>(1);
  const [form,setForm]=useState<FormData>({name:"",firstName:"",email:"",subject:"",phone:"",phoneCountry:"+224"});
  const [code,setCode]=useState("");
  const [setupToken,setSetupToken]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  const update=(field:keyof FormData,value:string)=>setForm(p=>({...p,[field]:value}));

  async function submitProfile(e:React.FormEvent){
    e.preventDefault();setError("");setLoading(true);
    try{
      const r=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Inscription impossible");
      setStep(2);
    }catch(e:any){setError(e.message||"Erreur réseau");}finally{setLoading(false);}
  }
  async function verifyCode(e:React.FormEvent){
    e.preventDefault();setError("");
    if(!/^\d{6}$/.test(code)){setError("Le code doit contenir exactement 6 chiffres.");return;}
    setLoading(true);
    try{
      const r=await fetch("/api/auth/verify-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:form.email,code})});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Code invalide");
      setSetupToken(d.setupToken);setStep(3);
    }catch(e:any){setError(e.message||"Vérification impossible");}finally{setLoading(false);}
  }
  async function createPassword(e:React.FormEvent){
    e.preventDefault();setError("");
    if(password.length<10){setError("Utilisez au moins 10 caractères.");return;}
    if(password!==confirm){setError("Les deux mots de passe ne correspondent pas.");return;}
    setLoading(true);
    try{
      const r=await fetch("/api/auth/setup-password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({setupToken,password})});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Création impossible");
      router.push("/auth/login?registered=success");
    }catch(e:any){setError(e.message||"Erreur réseau");}finally{setLoading(false);}
  }

  const steps=[{n:1,label:"Informations",icon:Mail},{n:2,label:"Confirmation",icon:ShieldCheck},{n:3,label:"Mot de passe",icon:KeyRound}];
  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060a12] px-4 py-10 text-white">
    <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl"/><div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"/>
    <section className="relative w-full max-w-xl">
      <div className="mb-7 text-center"><Link href="/" className="inline-flex items-center gap-3 text-xl font-black tracking-tight"><BrandLogo size={52}/><span>ONLINE <span className="text-cyan-300">QUIZ</span></span></Link><h1 className="mt-6 text-3xl font-bold tracking-tight">Créer votre compte</h1><p className="mt-2 text-sm text-slate-400">Créez votre compte en trois étapes : informations, confirmation de l’adresse e-mail et mot de passe.</p></div>
      <div className="mb-5 grid grid-cols-3 gap-2">{steps.map(s=><div key={s.n} className={`rounded-xl border p-3 text-center transition ${step===s.n?"border-cyan-300/60 bg-cyan-300/10 text-cyan-200":step>s.n?"border-emerald-400/30 bg-emerald-400/5 text-emerald-300":"border-white/10 bg-white/[.03] text-slate-500"}`}><div className="flex items-center justify-center gap-2 text-xs font-semibold"><s.icon size={15}/><span>{s.label}</span>{step>s.n&&<CheckCircle2 size={14}/>}</div></div>)}</div>
      <div className="rounded-3xl border border-white/10 bg-[#0d1421]/95 p-6 shadow-2xl shadow-black/40 sm:p-8">
        {error&&<div role="alert" className="mb-5 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
        {step===1&&<form onSubmit={submitProfile} className="space-y-4"><div><h2 className="text-xl font-bold">Vos informations</h2><p className="mt-1 text-sm text-slate-400">Nous allons d’abord confirmer votre adresse e-mail.</p></div>
          <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm text-slate-300">Prénom<input required maxLength={80} value={form.firstName} onChange={e=>update("firstName",e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3 text-white outline-none transition focus:border-cyan-300" placeholder="Votre prénom"/></label><label className="text-sm text-slate-300">Nom<input required maxLength={80} value={form.name} onChange={e=>update("name",e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3 text-white outline-none focus:border-cyan-300" placeholder="Votre nom"/></label></div>
          <label className="block text-sm text-slate-300">Adresse e-mail<input type="email" required maxLength={254} value={form.email} onChange={e=>update("email",e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3 text-white outline-none focus:border-cyan-300" placeholder="nom@exemple.com"/></label>
          <label className="block text-sm text-slate-300">Matière enseignée<input required maxLength={100} value={form.subject} onChange={e=>update("subject",e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3 text-white outline-none focus:border-cyan-300" placeholder="Ex. Mathématiques, Physique, Français..."/></label>
          <label className="block text-sm text-slate-300">Téléphone<div className="mt-2 grid grid-cols-[minmax(0,112px)_1fr] gap-2 sm:grid-cols-[minmax(0,140px)_1fr]"><input aria-label="Indicatif téléphonique du pays" required type="text" inputMode="tel" pattern="\\+[0-9]{1,4}" maxLength={5} value={form.phoneCountry} onChange={e=>update("phoneCountry",e.target.value.replace(/[^+0-9]/g,"").slice(0,5))} className="min-w-0 w-full rounded-xl border border-white/10 bg-[#080e18] px-3 py-3 text-white outline-none focus:border-cyan-300" placeholder="+224"/><input required minLength={6} maxLength={30} value={form.phone} onChange={e=>update("phone",e.target.value)} className="min-w-0 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3 text-white outline-none focus:border-cyan-300" placeholder="612 34 56 78"/></div><span className="mt-1.5 block text-xs text-slate-500">Saisissez l’indicatif international de votre pays (ex. +224).</span></label>
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-60">{loading?<Loader2 className="animate-spin" size={18}/>:<>Envoyer le code de confirmation <ArrowRight size={18}/></>}</button>
        </form>}
        {step===2&&<form onSubmit={verifyCode} className="space-y-5"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-300"><Mail size={27}/></div><div className="text-center"><h2 className="text-xl font-bold">Vérifiez votre adresse e-mail</h2><p className="mt-2 text-sm leading-6 text-slate-400">Un code à 6 chiffres a été envoyé à <strong className="text-slate-200">{form.email}</strong>. Il est valable pendant 10 minutes.</p></div><label className="block text-sm font-medium text-slate-300">Code de confirmation<input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} className="mt-3 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-5 text-center font-mono text-3xl tracking-[.45em] text-cyan-200 outline-none focus:border-cyan-300" placeholder="••••••"/></label><button disabled={loading||code.length!==6} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3.5 font-bold text-slate-950 hover:bg-cyan-200 disabled:opacity-50">{loading?<Loader2 className="animate-spin" size={18}/>:<>Confirmer l’adresse e-mail <ArrowRight size={18}/></>}</button><button type="button" onClick={()=>{setStep(1);setError("");}} className="flex w-full items-center justify-center gap-2 py-2 text-sm text-slate-400 hover:text-white"><ArrowLeft size={16}/> Modifier mes informations</button></form>}
        {step===3&&<form onSubmit={createPassword} className="space-y-4"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300"><ShieldCheck size={27}/></div><div className="text-center"><h2 className="text-xl font-bold">Adresse e-mail confirmée</h2><p className="mt-2 text-sm text-slate-400">Créez maintenant le mot de passe de votre compte.</p></div><label className="block text-sm text-slate-300">Mot de passe<input type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3 text-white outline-none focus:border-cyan-300" placeholder="10 caractères minimum"/></label><label className="block text-sm text-slate-300">Confirmer le mot de passe<input type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080e18] px-4 py-3 text-white outline-none focus:border-cyan-300" placeholder="Répétez le mot de passe"/></label><p className="text-xs text-slate-500">Choisissez un mot de passe d'au moins 10 caractères.</p><button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3.5 font-bold text-slate-950 hover:bg-cyan-200 disabled:opacity-60">{loading?<Loader2 className="animate-spin" size={18}/>:<>Créer mon compte <CheckCircle2 size={18}/></>}</button></form>}
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">Vous avez déjà un compte ? <Link href="/auth/login" className="font-semibold text-cyan-300 hover:text-cyan-200">Se connecter</Link></p>
    </section>
  </main>;
}
