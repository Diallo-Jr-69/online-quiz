"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, ClipboardCheck, Loader2 } from "lucide-react";

type Item = {
  answerId: string;
  attemptId: string;
  studentName: string;
  matricule: string;
  questionText: string;
  studentAnswer: string;
  maxPoints: number;
};

export function GradeOpenQuestions({ items }: { items: Item[]; evaluationId: string }) {
  const router = useRouter();
  const [grades, setGrades] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<string | null>(null);

  async function submitGrade(answerId: string, attemptId: string, maxPoints: number) {
    const raw = grades[answerId];
    const points = raw === undefined || raw.trim() === "" ? NaN : Number(raw);
    if (!Number.isFinite(points) || points < 0 || points > maxPoints) {
      setErrors((current) => ({ ...current, [answerId]: `Saisissez une note entre 0 et ${maxPoints}.` }));
      return;
    }

    setLoading(answerId);
    setSuccess(null);
    setErrors((current) => ({ ...current, [answerId]: "" }));
    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answerId, attemptId, pointsAwarded: points }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors((current) => ({ ...current, [answerId]: data.error || "La correction n’a pas pu être enregistrée." }));
        return;
      }
      setSuccess(answerId);
      router.refresh();
    } catch {
      setErrors((current) => ({ ...current, [answerId]: "Connexion impossible. Réessayez." }));
    } finally {
      setLoading(null);
    }
  }

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-700" />
          <div><p className="font-semibold">Aucune réponse en attente</p><p className="mt-1 text-sm text-emerald-800">Toutes les réponses ouvertes reçues ont été corrigées. Les prochaines réponses apparaîtront ici.</p></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
        <div className="flex items-center gap-2 text-amber-950"><ClipboardCheck className="h-5 w-5" /><span className="text-sm font-semibold">{items.length} réponse(s) attendent votre correction</span></div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800">À traiter</span>
      </div>
      {items.map((item, index) => (
        <article key={item.answerId} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 sm:px-5">
            <div><p className="text-xs font-bold uppercase tracking-wide text-indigo-700">Copie à corriger · {index + 1}</p><p className="mt-1 font-semibold text-slate-900">{item.studentName}</p><p className="text-xs text-slate-500">Matricule : {item.matricule || "—"}</p></div>
            <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">Barème : {item.maxPoints} point(s)</span>
          </header>
          <div className="p-4 sm:p-5">
            <h3 className="text-sm font-bold leading-6 text-slate-900">{item.questionText}</h3>
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Réponse de l’étudiant</p><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">{item.studentAnswer || "Aucune réponse fournie."}</p></div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="w-full sm:max-w-[220px]"><label htmlFor={`grade-${item.answerId}`} className="mb-1.5 block text-sm font-semibold text-slate-800">Note attribuée</label><div className="flex items-center gap-2"><input id={`grade-${item.answerId}`} type="number" inputMode="decimal" min={0} max={item.maxPoints} step="0.25" value={grades[item.answerId] ?? ""} onChange={(event) => setGrades((current) => ({ ...current, [item.answerId]: event.target.value }))} className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-base font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="Ex. 2" /><span className="whitespace-nowrap text-sm font-medium text-slate-500">/ {item.maxPoints}</span></div>{errors[item.answerId] && <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-700"><AlertCircle className="h-3.5 w-3.5" />{errors[item.answerId]}</p>}</div>
              <button type="button" onClick={() => submitGrade(item.answerId, item.attemptId, item.maxPoints)} disabled={loading === item.answerId} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60 sm:ml-auto">{loading === item.answerId ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}{loading === item.answerId ? "Enregistrement…" : "Enregistrer la note"}</button>
            </div>
            {success === item.answerId && <p className="mt-3 text-sm font-medium text-emerald-700">Note enregistrée.</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
