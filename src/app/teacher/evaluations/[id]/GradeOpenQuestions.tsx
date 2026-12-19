"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

type Item = {
  answerId: string;
  attemptId: string;
  studentName: string;
  matricule: string;
  questionText: string;
  studentAnswer: string;
  maxPoints: number;
};

export function GradeOpenQuestions({
  items,
  evaluationId,
}: {
  items: Item[];
  evaluationId: string;
}) {
  const router = useRouter();
  const [grades, setGrades] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<string | null>(null);

  async function submitGrade(answerId: string, attemptId: string, maxPoints: number) {
    const points = grades[answerId];
    if (points == null || points < 0 || points > maxPoints) return;

    setLoading(answerId);
    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answerId, attemptId, pointsAwarded: points }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.answerId} className="bg-white rounded-xl border p-5">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <p className="font-medium">
                {item.studentName}{" "}
                <span className="text-slate-500 font-normal">({item.matricule})</span>
              </p>
              <p className="text-sm text-slate-600 mt-1">{item.questionText}</p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 mb-4 text-sm">
            <span className="font-medium text-slate-500">Réponse :</span>
            <p className="mt-1 whitespace-pre-wrap">{item.studentAnswer || "(vide)"}</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Note :</label>
            <input
              type="number"
              min={0}
              max={item.maxPoints}
              step={0.5}
              value={grades[item.answerId] ?? ""}
              onChange={(e) =>
                setGrades({ ...grades, [item.answerId]: Number(e.target.value) })
              }
              className="w-24 px-2 py-1.5 border rounded-lg text-sm"
              placeholder={`0-${item.maxPoints}`}
            />
            <span className="text-sm text-slate-500">/ {item.maxPoints}</span>
            <button
              onClick={() => submitGrade(item.answerId, item.attemptId, item.maxPoints)}
              disabled={loading === item.answerId || grades[item.answerId] == null}
              className="ml-auto px-4 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-1"
            >
              {loading === item.answerId && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Valider
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
