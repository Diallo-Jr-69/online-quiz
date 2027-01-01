"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { Plus, Trash2, Loader2 } from "lucide-react";

type Q = {
  type: "QCM" | "SELECT" | "OPEN";
  text: string;
  options: string[];
  correctAnswer: string | string[];
  points: number;
  timeLimit: number;
  clientKey?: string;
};

function NewEvaluationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const [loadingExisting, setLoadingExisting] = useState(Boolean(editId));
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("");
  const [description, setDescription] = useState("");
  const [questionsPerStudent, setQuestionsPerStudent] = useState(10);
  const [totalDuration, setTotalDuration] = useState(60);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [questions, setQuestions] = useState<Q[]>([
    { type: "QCM", text: "", options: ["", "", "", ""], correctAnswer: [], points: 0, timeLimit: 60, clientKey: "initial-question" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedEvaluations, setSavedEvaluations] = useState<any[]>([]);
  const [sourceEvaluationId, setSourceEvaluationId] = useState("");
  const [selectedSavedQuestions, setSelectedSavedQuestions] = useState<string[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(true);
  const [formReady, setFormReady] = useState(false);
  const [draftMode, setDraftMode] = useState(!editId);
  const [autoDraftId, setAutoDraftId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState("En attente de modifications");
  const autoSaveInFlight = useRef(false);
  const changeVersion = useRef(0);

  // La durée totale est estimée à partir du temps moyen par question
  // et du nombre de questions présentées à chaque étudiant.
  useEffect(() => {
    const filledQuestions = questions.filter((q) => q.text.trim());
    const durations = (filledQuestions.length ? filledQuestions : questions)
      .map((q) => Math.max(1, Number(q.timeLimit) || 60));
    const averageSeconds = durations.length
      ? durations.reduce((sum, seconds) => sum + seconds, 0) / durations.length
      : 60;
    setTotalDuration(Math.max(1, Math.ceil((averageSeconds * Math.max(1, questionsPerStudent || 1)) / 60)));
  }, [questions, questionsPerStudent]);

  useEffect(() => {
    let cancelled = false;
    async function loadFormData() {
      try {
        const libraryResponse = await fetch("/api/evaluations", { cache: "no-store" });
        if (libraryResponse.ok) {
          const items = await libraryResponse.json();
          if (!cancelled && Array.isArray(items)) setSavedEvaluations(items);
        } else if (!cancelled) {
          // La bibliothèque est facultative : son échec ne doit pas signaler
          // que le sujet en cours n'a pas été chargé.
          setSavedEvaluations([]);
        }
        if (editId) {
          const response = await fetch(`/api/evaluations/${encodeURIComponent(editId)}`, { cache: "no-store" });
          const item = await response.json().catch(() => null);
          if (!response.ok || !item?.id) {
            if (!cancelled) setError(item?.error || "Le sujet demandé n’a pas pu être chargé. Vérifiez votre connexion puis réessayez.");
            return;
          }
          if (cancelled) return;
          setDraftMode(Boolean(item.isDraft));
          setTitle(item.title || "");
          setLevel(item.level || "");
          setDescription(item.description || "");
          setQuestionsPerStudent(Number(item.questionsPerStudent || 10));
          setTotalDuration(Number(item.totalDuration || 1));
          setStartAt(item.startAt ? new Date(item.startAt).toISOString().slice(0,16) : "");
          setEndAt(item.endAt && new Date(item.endAt).getFullYear() < 2999 ? new Date(item.endAt).toISOString().slice(0,16) : "");
          setQuestions(item.questions.length ? item.questions.map((q: any) => ({
            type: q.type, text: q.text, options: q.options || [], correctAnswer: q.correctAnswer,
            points: Number(q.points ?? 0), timeLimit: Number(q.timeLimit ?? 60), clientKey: q.id || crypto.randomUUID()
          })) : [{type:"QCM",text:"",options:["","","",""],correctAnswer:[],points:0,timeLimit:60,clientKey:crypto.randomUUID()}]);
        }
      } catch {
        if (!cancelled) setError("Une erreur réseau a empêché le chargement du sujet. Réessayez.");
      } finally {
        if (!cancelled) { setLoadingLibrary(false); setLoadingExisting(false); setFormReady(true); setDirty(false); }
      }
    }
    loadFormData();
    return () => { cancelled = true; };
  }, [editId]);

  const sourceEvaluation = savedEvaluations.find((item) => item.id === sourceEvaluationId);
  function copyQuestionsFromEvaluation(evaluation: any) {
    return evaluation.questions.map((question: any) => ({
      type: question.type, text: question.text, options: [...(question.options || [])],
      correctAnswer: Array.isArray(question.correctAnswer) ? [...question.correctAnswer] : question.correctAnswer,
      points: Number(question.points ?? 0), timeLimit: Number(question.timeLimit ?? 60), clientKey: crypto.randomUUID(),
    } as Q));
  }

  function importSelectedQuestions() {
    if (!sourceEvaluation) return;
    changeVersion.current += 1; setDirty(true);
    const copies = copyQuestionsFromEvaluation(sourceEvaluation).filter((_question: Q, index: number) =>
      selectedSavedQuestions.includes(sourceEvaluation.questions[index].id)
    );
    if (copies.length) setQuestions((current) => [...copies, ...current]);
    setSelectedSavedQuestions([]);
  }

  function reuseWholeEvaluation() {
    if (!sourceEvaluation) return;
    changeVersion.current += 1; setDirty(true);
    setTitle(`${sourceEvaluation.title} (copie)`);
    setLevel(sourceEvaluation.level || "");
    setDescription(sourceEvaluation.description || "");
    setQuestions(copyQuestionsFromEvaluation(sourceEvaluation));
    setQuestionsPerStudent(Number(sourceEvaluation.questionsPerStudent || sourceEvaluation.questions.length || 10));
    setTotalDuration(Number(sourceEvaluation.totalDuration || 60));
    setStartAt("");
    setEndAt("");
    setSelectedSavedQuestions([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addQuestion() {
    changeVersion.current += 1; setDirty(true);
    setQuestions([
      { type: "QCM", text: "", options: ["", "", "", ""], correctAnswer: "", points: 0, timeLimit: 60, clientKey: crypto.randomUUID() },
      ...questions,
    ]);
  }

  function updateQuestion(idx: number, field: string, value: any) {
    const next = [...questions];
    (next[idx] as any)[field] = value;
    setQuestions(next);
  }

  function updateOption(qIdx: number, oIdx: number, value: string) {
    const next = [...questions];
    const previousValue = next[qIdx].options[oIdx];
    next[qIdx].options[oIdx] = value;
    // Keep the teacher-selected correct choice synchronized if its text is edited.
    if (Array.isArray(next[qIdx].correctAnswer)) {
      next[qIdx].correctAnswer = next[qIdx].correctAnswer.map((answer) => answer === previousValue ? value : answer);
    } else if (next[qIdx].correctAnswer === previousValue && previousValue !== "") {
      next[qIdx].correctAnswer = value;
    }
    setQuestions(next);
  }

  function removeQuestion(idx: number) {
    changeVersion.current += 1; setDirty(true);
    setQuestions(questions.filter((_, i) => i !== idx));
  }

  async function saveEvaluation(asDraft: boolean, e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true); setError("");
    try {
      const targetId = editId || autoDraftId;
      const payload = { id: targetId, title, level, description, questionsPerStudent, totalDuration, startAt, endAt,
        questions: questions.filter((q) => q.text.trim()), isDraft: asDraft };
      const res = await fetch("/api/evaluations", {
        method: targetId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur lors de l’enregistrement"); setLoading(false); return; }
      setAutoDraftId(data.id); setDirty(false); setAutoSaveStatus("Enregistré");
      router.push(asDraft ? "/teacher" : `/teacher/evaluations/${data.id}`);
      router.refresh();
    } catch {
      setError("Erreur réseau"); setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) { return saveEvaluation(false, e); }

  useEffect(() => {
    if (!formReady || !draftMode || !dirty || !title.trim() || loading || autoSaveInFlight.current) return;
    const timer = window.setTimeout(async () => {
      if (autoSaveInFlight.current) return;
      autoSaveInFlight.current = true;
      const savedVersion = changeVersion.current;
      setAutoSaveStatus("Enregistrement…");
      try {
        const targetId = editId || autoDraftId;
        const response = await fetch("/api/evaluations", {
          method: targetId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: targetId, title, level, description, questionsPerStudent, totalDuration, startAt, endAt, questions: questions.filter((q) => q.text.trim()), isDraft: true }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Sauvegarde automatique impossible");
        if (data.id) setAutoDraftId(data.id);
        if (changeVersion.current === savedVersion) setDirty(false);
        else { setDirty(false); window.setTimeout(() => setDirty(true), 0); }
        setAutoSaveStatus("Brouillon sauvegardé automatiquement");
      } catch (err) {
        setAutoSaveStatus(err instanceof Error ? err.message : "Sauvegarde en attente");
      } finally {
        autoSaveInFlight.current = false;
      }
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [formReady, draftMode, dirty, title, level, description, questionsPerStudent, totalDuration, startAt, endAt, questions, loading, editId, autoDraftId]);



  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100">
      <header className="border-b border-cyan-300/15 bg-[#0c1420]">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-2">
          <Link href="/teacher" className="flex items-center gap-2 font-bold text-cyan-200 transition hover:text-cyan-100">
            <BrandLogo size={40}/> Online Quiz
          </Link>
          <span className="text-slate-400">/</span>
          <span className="text-slate-400">/ Préparation</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Espace enseignant · Création</p><h1 className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl">{editId ? "Modifier le sujet" : "Préparer une évaluation"}</h1>
        <p className="mb-2 text-sm text-slate-400">Votre brouillon est sauvegardé automatiquement pendant la préparation. Vous pourrez le reprendre plus tard et le publier lorsque le sujet sera prêt.</p>
        <p aria-live="polite" className="mb-6 text-xs text-cyan-300">{autoSaveStatus}</p>

        <form onSubmit={handleSubmit} onChange={() => { changeVersion.current += 1; setDirty(true); }} className="space-y-8">
          {loadingExisting && <p className="rounded-xl border border-white/10 bg-white/[.04] p-4 text-sm text-slate-300">Chargement du sujet et de ses questions…</p>}
          
          {error && <div className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200">{error}</div>}

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e131d] p-6">
            <h2 className="font-semibold">Informations générales</h2>
            <div>
              <label className="block text-sm font-medium mb-1">Titre *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#080e18] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1">Niveau</label>
                <input value={level} onChange={(e) => setLevel(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#080e18] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" placeholder="ex: Terminale S" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Nombre de questions par étudiant</label>
                <input type="number" min={1} value={questionsPerStudent} onChange={(e) => setQuestionsPerStudent(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-[#080e18] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full rounded-xl border border-slate-700 bg-[#080e18] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium mb-1">Durée de l’évaluation (minutes)</label>
                <input type="number" min={1} value={totalDuration} readOnly aria-readonly="true" className="w-full cursor-not-allowed rounded-lg border border-cyan-300/30 bg-slate-800 px-3 py-2 text-cyan-100" />
                <p className="mt-1 text-xs text-slate-400">Calcul automatique : {questionsPerStudent} question(s) × durée moyenne de {Math.round((questions.filter((q) => q.text.trim()).length ? questions.filter((q) => q.text.trim()) : questions).reduce((sum, q) => sum + (Number(q.timeLimit) || 60), 0) / Math.max(1, (questions.filter((q) => q.text.trim()).length ? questions.filter((q) => q.text.trim()) : questions).length))} s par question.</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date et heure de début {""}</label>
                <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#080e18] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date et heure de fin</label>
                <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#080e18] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" />
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-cyan-300/20 bg-[#0e1925] p-5">
            <h2 className="font-semibold text-white">Réutiliser des questions existantes</h2>
            <p className="mt-1 text-sm text-slate-400">Importez des questions de vos anciennes évaluations. Les nouvelles copies restent modifiables sans changer les anciennes.</p>
            {loadingLibrary ? <p className="mt-3 text-sm text-slate-400">Chargement…</p> : savedEvaluations.length === 0 ? <p className="mt-3 text-sm text-slate-400">Aucune ancienne évaluation disponible.</p> : <>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <select value={sourceEvaluationId} onChange={(e) => { setSourceEvaluationId(e.target.value); setSelectedSavedQuestions([]); }} className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-600 bg-[#111a26] px-3 py-2 text-sm text-white">
                  <option value="">Choisir une ancienne évaluation</option>
                  {savedEvaluations.map((evaluation) => <option key={evaluation.id} value={evaluation.id}>{evaluation.title} · {evaluation.questions.length} question(s)</option>)}
                </select>
                <button type="button" disabled={!selectedSavedQuestions.length} onClick={importSelectedQuestions} className="min-h-11 rounded-xl bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-40">Importer ({selectedSavedQuestions.length})</button>
              </div>
              {sourceEvaluation && <button type="button" onClick={reuseWholeEvaluation} className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl border border-cyan-300/30 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-300/10">Reprendre toute cette évaluation comme modèle</button>}
              {sourceEvaluation && <div className="mt-3 max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-700 p-3">
                <label className="flex items-center gap-2 border-b border-slate-700 pb-2 text-sm font-semibold text-cyan-200"><input type="checkbox" checked={sourceEvaluation.questions.length > 0 && selectedSavedQuestions.length === sourceEvaluation.questions.length} onChange={(e) => setSelectedSavedQuestions(e.target.checked ? sourceEvaluation.questions.map((q: any) => q.id) : [])} /> Tout sélectionner</label>
                {sourceEvaluation.questions.map((question: any) => <label key={question.id} className="flex cursor-pointer items-start gap-2 rounded-lg p-2 text-sm text-slate-200 hover:bg-white/5"><input type="checkbox" className="mt-1" checked={selectedSavedQuestions.includes(question.id)} onChange={(e) => setSelectedSavedQuestions((current) => e.target.checked ? [...current, question.id] : current.filter((id) => id !== question.id))} /><span className="min-w-0 flex-1"><span className="mr-2 rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">{question.type}</span>{question.text}<span className="mt-1 block text-xs text-slate-500">{question.points} point(s) · {question.timeLimit ?? 60} s</span></span></label>)}
              </div>}
            </>}
          </section>

          <div className="space-y-6 rounded-2xl border border-slate-800 bg-[#0e131d] p-6">
            <div className="sticky top-0 z-20 -mx-6 -mt-6 mb-2 flex flex-col gap-3 border-b border-cyan-300/15 bg-[#0c1420]/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="min-w-0">
                <h2 className="font-semibold text-white">Questions ({questions.length})</h2>
                <p className="mt-1 text-xs leading-5 text-slate-400">Les nouvelles questions sont ajoutées au début de la liste.</p>
              </div>
              <button type="button" onClick={addQuestion} className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 sm:w-auto">
                <Plus className="h-4 w-4 shrink-0" /> Ajouter une question
              </button>
            </div>

            {questions.map((q, idx) => (
              <div key={q.clientKey || idx} className="border border-slate-700 bg-[#111a26] rounded-xl p-4 space-y-3 relative">
                <button type="button" onClick={() => removeQuestion(idx)} className="absolute top-3 right-3 text-slate-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex gap-3">
                  <select value={q.type} onChange={(e) => updateQuestion(idx, "type", e.target.value)} className="px-2 py-1.5 border rounded-lg text-sm">
                    <option value="QCM">QCM</option>
                    <option value="SELECT">Choix unique</option>
                    <option value="OPEN">Question ouverte</option>
                  </select>
                  <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">Points
                    <input aria-label={`Points de la question ${idx + 1}`} type="number" min={0} step={0.5} value={q.points} onChange={(e) => updateQuestion(idx, "points", Number(e.target.value))} className="w-24 rounded-lg border px-2 py-2 text-sm text-slate-900" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">Durée (secondes)
                    <input aria-label={`Durée de la question ${idx + 1} en secondes`} type="number" min={1} step={1} value={q.timeLimit} onChange={(e) => updateQuestion(idx, "timeLimit", Number(e.target.value))} className="w-28 rounded-lg border px-2 py-2 text-sm text-slate-900" />
                  </label>
                </div>
                <textarea value={q.text} onChange={(e) => updateQuestion(idx, "text", e.target.value)} rows={2} className="w-full rounded-xl border border-slate-700 bg-[#080e18] px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/10" placeholder="Saisissez l’énoncé de la question…" />
                {(q.type === "QCM" || q.type === "SELECT") && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-300">{q.type === "QCM" ? "Cochez toutes les bonnes réponses (plusieurs réponses possibles)." : "Sélectionnez une seule bonne réponse."}</p>
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input type={q.type === "QCM" ? "checkbox" : "radio"} name={"correct-" + idx}
                          checked={q.type === "QCM" ? Array.isArray(q.correctAnswer) && q.correctAnswer.includes(opt) && opt !== "" : q.correctAnswer === opt && opt !== ""}
                          onChange={(e) => {
                            if (q.type === "QCM") {
                              const selected = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
                              updateQuestion(idx, "correctAnswer", e.target.checked ? [...selected, opt].filter(Boolean) : selected.filter((v) => v !== opt));
                            } else updateQuestion(idx, "correctAnswer", opt);
                          }} />
                        <input value={opt} onChange={(e) => updateOption(idx, oIdx, e.target.value)} className="flex-1 rounded-lg border border-slate-600 bg-[#111a26] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500" placeholder={"Option " + (oIdx + 1)} />
                      </div>
                    ))}
                    <p className="text-xs text-slate-400">{q.type === "QCM" ? "Les points seront répartis équitablement entre les bonnes réponses." : "La correction automatique attribuera les points si la réponse est exacte."}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="sticky bottom-0 z-30 grid grid-cols-1 gap-3 border-t border-cyan-300/15 bg-[#07090e]/95 py-3 backdrop-blur sm:grid-cols-2">
            <button type="button" disabled={loading || loadingExisting || !title.trim()} onClick={() => saveEvaluation(true)} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-cyan-300/50 bg-[#111a26] px-4 py-3 font-semibold text-cyan-200 transition hover:bg-cyan-300/10 disabled:opacity-50">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Enregistrer en brouillon
            </button>
            <button type="submit" disabled={loading || loadingExisting} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-60">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {editId ? "Publier / enregistrer les modifications" : "Publier l’évaluation"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}


export default function NewEvaluationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#07090e] p-8 text-slate-300">Chargement du formulaire…</div>}>
      <NewEvaluationForm />
    </Suspense>
  );
}
