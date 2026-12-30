"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api";
import {
  fetchUnansweredQuestions,
  updateUnansweredQuestion,
  type UnansweredQuestion,
} from "@/lib/admin-api";
import { formatFrenchDate } from "@/lib/formatters";

interface Props {
  token: string;
  onUnauthorized: () => void;
}

const STATUS_OPTIONS: Array<{
  value: "open" | "in_progress" | "resolved";
  label: string;
}> = [
  { value: "open", label: "À traiter" },
  { value: "in_progress", label: "En recherche" },
  { value: "resolved", label: "Résolue & intégrée" },
];

export function UnansweredSection({ token, onUnauthorized }: Props) {
  const [statusFilter, setStatusFilter] = useState("open");
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${statusFilter}|${reloadTick}`;
  const [settledKey, setSettledKey] = useState("");

  const [questions, setQuestions] = useState<UnansweredQuestion[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loading = settledKey !== requestKey;

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const list = await fetchUnansweredQuestions(token, statusFilter);
        if (!cancelled) {
          setQuestions(list);
          setError(null);
          setSettledKey(requestKey);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized();
          return;
        }
        setError(
          err instanceof ApiError
            ? err.message
            : "Impossible de charger la file des questions sans réponse.",
        );
        setSettledKey(requestKey);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [token, statusFilter, requestKey, onUnauthorized]);

  async function handleStatusUpdate(
    q: UnansweredQuestion,
    nextStatus: "open" | "in_progress" | "resolved",
  ) {
    setBusyId(q.id);
    setFeedback(null);
    try {
      await updateUnansweredQuestion(token, q.id, {
        status: nextStatus,
        resolution_note: (notes[q.id] ?? q.resolution_note ?? "").trim(),
      });
      setFeedback("Question mise à jour.");
      setReloadTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setFeedback(
        err instanceof ApiError
          ? err.message
          : "Impossible de mettre à jour cette question.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--muted)]">
          File EF-23 — questions anonymisées où le conseiller IA n’a pas trouvé
          de fiche vérifiée suffisante.
        </p>

        <select
          aria-label="Filtrer les questions sans réponse"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
        >
          <option value="">Tous les statuts</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {feedback ? (
        <p className="text-xs font-medium text-[var(--cobalt)]">{feedback}</p>
      ) : null}

      {loading ? (
        <p className="py-6 text-sm text-[var(--muted)]">
          Chargement de la file EF-23…
        </p>
      ) : error ? (
        <p className="py-6 text-sm text-[var(--error-fg)]">{error}</p>
      ) : questions.length === 0 ? (
        <p className="py-8 text-sm text-[var(--muted)]">
          Aucune question dans cette file.
        </p>
      ) : (
        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {questions.map((q) => (
            <article key={q.id} className="space-y-3 py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--muted)]">
                <span>
                  Posée le {formatFrenchDate(q.created_at)}
                  {q.max_similarity != null
                    ? ` · similarité max ${q.max_similarity.toFixed(2)}`
                    : ""}
                </span>
                <span className="font-semibold text-[var(--ink)]">
                  {STATUS_OPTIONS.find((s) => s.value === q.status)?.label ||
                    q.status}
                </span>
              </div>

              <p className="text-sm font-semibold text-[var(--ink)]">
                « {q.question_text} »
              </p>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  placeholder="Note de résolution éditoriale (fiche ajoutée, source…)"
                  value={notes[q.id] ?? q.resolution_note ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  className="h-9 flex-1 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
                />

                <div className="flex items-center gap-2">
                  {q.status !== "in_progress" ? (
                    <button
                      type="button"
                      disabled={busyId === q.id}
                      onClick={() => void handleStatusUpdate(q, "in_progress")}
                      className="inline-flex h-9 items-center rounded-full border border-[var(--line-strong)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] disabled:opacity-50"
                    >
                      En cours
                    </button>
                  ) : null}
                  {q.status !== "resolved" ? (
                    <button
                      type="button"
                      disabled={busyId === q.id}
                      onClick={() => void handleStatusUpdate(q, "resolved")}
                      className="inline-flex h-9 items-center rounded-full bg-[var(--ink)] px-3.5 text-xs font-semibold text-[var(--bg)] disabled:opacity-50"
                    >
                      Marquer résolue
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
