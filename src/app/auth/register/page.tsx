"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { ArrowRight, ArrowLeft, CheckCircle2, GraduationCap, KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";

type FormData = { name:string; firstName:string; email:string; subject:string; phone:string; phoneCountry:string };

const fieldClass = "mt-2 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10";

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
    e.preventDefault();setError("");
    const callingDigits=form.phoneCountry.replace(/\D/g,"");
    const callingCode=callingDigits ? `+${callingDigits}` : "";
    if(!/^\+[1-9]\d{0,3}$/.test(callingCode)){setError("Indicatif invalide. Saisissez le signe + suivi de 1 à 4 chiffres, par exemple +224.");return;}
    setLoading(true);
    try{
      const r=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,phoneCountry:callingCode})});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Inscription impossible");
      setForm(p=>({...p,phoneCountry:callingCode}));setStep(2);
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

  const steps=[{n:1,label:"Profil",icon:GraduationCap},{n:2,label:"E-mail",icon:Mail},{n:3,label:"Sécurité",icon:KeyRound}];
  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f8fb] px-4 py-8 text-[#152238] sm:px-6">
    <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-teal-400/10 blur-[110px]"/>
    <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-blue-500/10 blur-[110px]"/>
    <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 lg:grid-cols-[.82fr_1.18fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e5f2f2] via-[#edf4f7] to-[#e8eef8] p-10 lg:flex">
        <div className="absolute -right-24 top-32 h-72 w-72 rounded-full border border-teal-700/10"/><div className="absolute -right-12 top-44 h-48 w-48 rounded-full border border-teal-700/10"/>
        <Link href="/" className="relative inline-flex items-center gap-3"><BrandLogo size={46}/><span className="text-xl font-black text-[#152238]">ONLINE <span className="text-teal-300">QUIZ</span></span></Link>
        <div className="relative my-12"><div className="mb-5 inline-flex rounded-full border border-teal-200/20 bg-teal-200/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-teal-100">ESPACE ENSEIGNANT</div><h1 className="text-4xl font-black leading-tight text-[#152238]">Vos évaluations commencent ici.</h1><p className="mt-5 max-w-sm leading-7 text-slate-600">Créez vos sujets, organisez les participations et suivez les résultats depuis un espace unique.</p></div>
        <div className="relative flex items-center gap-3 text-sm text-slate-600"><ShieldCheck size={19} className="text-teal-300"/> Inscription protégée par confirmation e-mail</div>
      </aside>
      <section className="p-5 sm:p-9 lg:p-11">
        <div className="mb-7 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2 lg:hidden"><BrandLogo size={36}/><span className="font-black">ONLINE <span className="text-teal-300">QUIZ</span></span></Link>
          <Link href="/auth/login" className="ml-auto text-sm font-semibold text-slate-500 transition hover:text-teal-700">Déjà inscrit ? Se connecter</Link>
        </div>
        <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-teal-300">Créer un compte enseignant</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#152238] sm:text-4xl">{step===1?"Commençons par vous.":step===2?"Confirmez votre e-mail.":"Sécurisez votre compte."}</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">{step===1?"Renseignez vos coordonnées et votre matière d’enseignement.":step===2?"Saisissez le code à six chiffres envoyé à votre adresse e-mail.":"Choisissez un mot de passe pour finaliser votre inscription."}</p></div>
        <div className="mb-8 grid grid-cols-3 gap-2">{steps.map(s=><div key={s.n} className={`rounded-xl border px-2 py-3 text-center ${step===s.n?"border-teal-300/50 bg-teal-300/10 text-teal-200":step>s.n?"border-emerald-400/30 bg-emerald-400/5 text-emerald-300":"border-slate-200 bg-slate-50 text-slate-500"}`}><div className="flex items-center justify-center gap-2 text-xs font-bold"><s.icon size={15}/><span>{s.label}</span>{step>s.n&&<CheckCircle2 size={14}/>}</div></div>)}</div>
        {error&&<div role="alert" className="mb-5 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm leading-6 text-rose-200">{error}</div>}
        {step===1&&<form onSubmit={submitProfile} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold text-slate-300">Prénom<input required maxLength={80} value={form.firstName} onChange={e=>update("firstName",e.target.value)} className={fieldClass} placeholder="Votre prénom"/></label><label className="block text-sm font-semibold text-slate-300">Nom<input required maxLength={80} value={form.name} onChange={e=>update("name",e.target.value)} className={fieldClass} placeholder="Votre nom"/></label></div>
          <label className="block text-sm font-semibold text-slate-300">Adresse e-mail<input type="email" required maxLength={254} value={form.email} onChange={e=>update("email",e.target.value)} className={fieldClass} placeholder="nom@exemple.com"/></label>
          <label className="block text-sm font-semibold text-slate-300">Matière enseignée<input required maxLength={100} value={form.subject} onChange={e=>update("subject",e.target.value)} className={fieldClass} placeholder="Ex. Mathématiques, Physique, Français"/></label>
          <div><label className="block text-sm font-semibold text-slate-300">Téléphone</label><div className="mt-2 grid grid-cols-[minmax(104px,.34fr)_minmax(0,1fr)] gap-3 sm:grid-cols-[150px_minmax(0,1fr)]"><div><span className="mb-1.5 block text-xs font-medium text-slate-500">Indicatif pays</span><input aria-label="Indicatif téléphonique" required type="tel" inputMode="tel" autoComplete="tel-country-code" maxLength={8} value={form.phoneCountry} onChange={e=>update("phoneCountry",e.target.value.replace(/[^+0-9\s()-]/g,"").slice(0,8))} onBlur={()=>{const digits=form.phoneCountry.replace(/\D/g,"");update("phoneCountry",digits?`+${digits}`:"");}} className={fieldClass+" mt-0 px-3 font-semibold tracking-wide"} placeholder="+224"/></div><div><span className="mb-1.5 block text-xs font-medium text-slate-500">Numéro de téléphone</span><input required minLength={6} maxLength={30} value={form.phone} onChange={e=>update("phone",e.target.value)} className={fieldClass+" mt-0"} placeholder="612 34 56 78"/></div></div><p className="mt-2 text-xs leading-5 text-slate-500">Entrez le code international avec le signe +. Exemple pour la Guinée : <strong className="text-teal-200">+224</strong>. Aucun menu déroulant.</p></div>
          <button disabled={loading} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-teal-300 px-5 font-extrabold text-[#06201f] transition hover:bg-teal-200 disabled:opacity-60">{loading?<Loader2 className="animate-spin" size={18}/>:<>Continuer et recevoir le code <ArrowRight size={18}/></>}</button>
        </form>}
        {step===2&&<form onSubmit={verifyCode} className="space-y-5"><div className="rounded-2xl border border-teal-300/15 bg-teal-300/[.06] p-5 text-center"><Mail className="mx-auto text-teal-300" size={30}/><p className="mt-3 text-sm leading-6 text-slate-300">Un code de confirmation a été envoyé à <strong className="break-all text-white">{form.email}</strong>. Il expire dans 10 minutes.</p></div><label className="block text-sm font-semibold text-slate-300">Code à 6 chiffres<input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} className={fieldClass+" py-5 text-center font-mono text-3xl tracking-[.45em] text-teal-200"} placeholder="000000"/></label><button disabled={loading||code.length!==6} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-teal-300 px-5 font-extrabold text-[#06201f] hover:bg-teal-200 disabled:opacity-50">{loading?<Loader2 className="animate-spin" size={18}/>:<>Vérifier mon adresse <ArrowRight size={18}/></>}</button><button type="button" onClick={()=>{setStep(1);setError("");}} className="flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-slate-400 hover:text-white"><ArrowLeft size={16}/> Modifier mes informations</button></form>}
        {step===3&&<form onSubmit={createPassword} className="space-y-5"><div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/[.06] p-5 text-center"><ShieldCheck className="mx-auto text-emerald-300" size={30}/><p className="mt-3 font-semibold text-emerald-200">Adresse e-mail confirmée</p><p className="mt-1 text-sm text-slate-400">Votre compte est presque prêt.</p></div><label className="block text-sm font-semibold text-slate-300">Mot de passe<input type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className={fieldClass} placeholder="10 caractères minimum"/></label><label className="block text-sm font-semibold text-slate-300">Confirmer le mot de passe<input type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} className={fieldClass} placeholder="Répétez le mot de passe"/></label><button disabled={loading} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-teal-300 px-5 font-extrabold text-[#06201f] hover:bg-teal-200 disabled:opacity-60">{loading?<Loader2 className="animate-spin" size={18}/>:<>Finaliser mon inscription <CheckCircle2 size={18}/></>}</button></form>}
        <p className="mt-8 border-t border-slate-200 pt-5 text-center text-xs leading-5 text-slate-500">En créant un compte, vous pourrez accéder à votre espace enseignant Online Quiz.</p>
      </section>
    </div>
  </main>;
}
