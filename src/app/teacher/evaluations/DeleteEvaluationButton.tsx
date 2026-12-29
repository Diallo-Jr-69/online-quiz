"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";

export function DeleteEvaluationButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    const confirmed = window.confirm(
      `Supprimer l’évaluation « ${title} » ?\n\nElle disparaîtra de votre espace et ne sera plus accessible aux étudiants. Les copies et l’historique seront conservés.`
    );
    if (!confirmed) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/evaluations/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "La suppression n’a pas abouti.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span role="alert" className="max-w-40 text-xs text-rose-300">{error}</span>}
      <button type="button" disabled={busy} onClick={remove}
        aria-label={`Supprimer ${title}`}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-400/[.08] px-3 text-xs font-semibold text-rose-200 transition hover:border-rose-300/50 hover:bg-rose-400/[.15] disabled:opacity-50">
        {busy ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
        <span className="hidden sm:inline">Supprimer</span>
      </button>
    </div>
  );
}
