"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Plus, Trash2, Loader2 } from "lucide-react";

type Q = {
  type: "QCM" | "SELECT" | "OPEN";
  text: string;
  options: string[];
  correctAnswer: string;
  points: number;
  timeLimit: number;
};

export default function NewEvaluationPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("");
  const [description, setDescription] = useState("");
  const [questionsPerStudent, setQuestionsPerStudent] = useState(10);
  const [totalDuration, setTotalDuration] = useState(60);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [questions, setQuestions] = useState<Q[]>([
    { type: "QCM", text: "", options: ["", "", "", ""], correctAnswer: "", points: 1, timeLimit: 60 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function addQuestion() {
    setQuestions([
      ...questions,
      { type: "QCM", text: "", options: ["", "", "", ""], correctAnswer: "", points: 1, timeLimit: 60 },
    ]);
  }

  function updateQuestion(idx: number, field: string, value: any) {
    const next = [...questions];
    (next[idx] as any)[field] = value;
    setQuestions(next);
  }

  function updateOption(qIdx: number, oIdx: number, value: string) {
    const next = [...questions];
    next[qIdx].options[oIdx] = value;
    setQuestions(next);
  }

  function removeQuestion(idx: number) {
    setQuestions(questions.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, level, description, questionsPerStudent, totalDuration, startAt, endAt, questions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur");
        setLoading(false);
        return;
      }
      router.push(`/teacher/evaluations/${data.id}`);
    } catch {
      setError("Erreur réseau");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-2">
          <Link href="/teacher" className="font-bold text-indigo-700 flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Online Quiz
          </Link>
          <span className="text-slate-400">/</span>
          <span className="text-slate-600">Nouvelle évaluation</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Créer une évaluation</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

          <div className="bg-white rounded-xl border p-6 space-y-4">
            <h2 className="font-semibold">Informations générales</h2>
            <div>
              <label className="block text-sm font-medium mb-1">Titre *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Niveau</label>
                <input value={level} onChange={(e) => setLevel(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="ex: Terminale S" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Nombre de questions par étudiant</label>
                <input type="number" min={1} value={questionsPerStudent} onChange={(e) => setQuestionsPerStudent(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Durée de l’évaluation (minutes)</label>
                <input type="number" min={5} value={totalDuration} onChange={(e) => setTotalDuration(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date et heure de début *</label>
                <input type="datetime-local" required value={startAt} onChange={(e) => setStartAt(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date et heure de fin *</label>
                <input type="datetime-local" required value={endAt} onChange={(e) => setEndAt(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Questions ({questions.length})</h2>
              <button type="button" onClick={addQuestion} className="inline-flex items-center gap-1 text-sm text-indigo-600 font-medium">
                <Plus className="w-4 h-4" /> Ajouter
              </button>
            </div>

            {questions.map((q, idx) => (
              <div key={idx} className="border rounded-lg p-4 space-y-3 relative">
                <button type="button" onClick={() => removeQuestion(idx)} className="absolute top-3 right-3 text-slate-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex gap-3">
                  <select value={q.type} onChange={(e) => updateQuestion(idx, "type", e.target.value)} className="px-2 py-1.5 border rounded-lg text-sm">
                    <option value="QCM">QCM</option>
                    <option value="SELECT">Choix unique</option>
                    <option value="OPEN">Question ouverte</option>
                  </select>
                  <input type="number" min={0.5} step={0.5} value={q.points} onChange={(e) => updateQuestion(idx, "points", Number(e.target.value))} className="w-20 px-2 py-1.5 border rounded-lg text-sm" placeholder="Points" />
                  <input type="number" min={10} value={q.timeLimit} onChange={(e) => updateQuestion(idx, "timeLimit", Number(e.target.value))} className="w-24 px-2 py-1.5 border rounded-lg text-sm" placeholder="Temps (secondes)" />
                </div>
                <textarea required value={q.text} onChange={(e) => updateQuestion(idx, "text", e.target.value)} rows={2} className="w-full px-3 py-2 border rounded-lg" placeholder="Saisissez l’énoncé de la question…" />
                {(q.type === "QCM" || q.type === "SELECT") && (
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input type="radio" name={`correct-${idx}`} checked={q.correctAnswer === opt && opt !== ""} onChange={() => updateQuestion(idx, "correctAnswer", opt)} />
                        <input value={opt} onChange={(e) => updateOption(idx, oIdx, e.target.value)} className="flex-1 px-3 py-1.5 border rounded-lg text-sm" placeholder={`Option ${oIdx + 1}`} />
                      </div>
                    ))}
                    <p className="text-xs text-slate-500">Sélectionnez la bonne réponse pour la correction automatique.</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-60 flex items-center justify-center gap-2">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Créer l&apos;évaluation
          </button>
        </form>
      </main>
    </div>
  );
}
