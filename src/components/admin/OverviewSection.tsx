"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api";
import {
  fetchOverviewStats,
  triggerKnowledgeReindex,
  type OverviewStats,
} from "@/lib/admin-api";

interface Props {
  token: string;
  onUnauthorized: () => void;
}

export function OverviewSection({ token, onUnauthorized }: Props) {
  const [reloadTick, setReloadTick] = useState(0);
  const [settledTick, setSettledTick] = useState(-1);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reindexing, setReindexing] = useState(false);
  const [reindexNotice, setReindexNotice] = useState<string | null>(null);

  const loading = settledTick !== reloadTick;

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const data = await fetchOverviewStats(token);
        if (!cancelled) {
          setStats(data);
          setError(null);
          setSettledTick(reloadTick);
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
            : "Impossible de charger les indicateurs.",
        );
        setSettledTick(reloadTick);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [token, reloadTick, onUnauthorized]);

  async function handleReindex() {
    if (reindexing) return;
    setReindexing(true);
    setReindexNotice(null);
    try {
      const res = await triggerKnowledgeReindex(token);
      setReindexNotice(
        `Indexation RAG terminée : ${res.indexed_chunks} segments indexés, ${res.deactivated_chunks} désactivés.`,
      );
      setReloadTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setReindexNotice(
        err instanceof ApiError
          ? `Échec de réindexation : ${err.message}`
          : "Échec de réindexation de la base RAG.",
      );
    } finally {
      setReindexing(false);
    }
  }

  if (loading && !stats) {
    return (
      <div className="grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 w-24 animate-pulse rounded bg-[var(--surface-subtle)]" />
            <div className="h-8 w-16 animate-pulse rounded bg-[var(--surface-subtle)]" />
          </div>
        ))}
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div
        role="alert"
        className="my-6 rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] p-5"
      >
        <p className="text-sm font-semibold text-[var(--error-fg)]">
          Erreur de chargement
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">{error}</p>
        <button
          type="button"
          onClick={() => setReloadTick((t) => t + 1)}
          className="mt-4 inline-flex h-9 items-center rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)]"
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const statusEntries = Object.entries(stats.contact_requests_by_status || {});

  return (
    <div className="space-y-10 py-6">
      {/* Ligne 1 : Élèves & orientation */}
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Élèves &amp; test d’orientation (EF-24)
        </p>
        <div className="mt-4 grid grid-cols-2 gap-6 border-y border-[var(--line)] py-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[var(--muted)]">Élèves inscrits</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-3xl font-bold text-[var(--ink)]">
              {stats.students_registered}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {stats.students_email_verified} e-mail vérifié
            </p>
          </div>

          <div className="border-l border-[var(--line)] pl-5">
            <p className="text-xs text-[var(--muted)]">Tests complétés</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-3xl font-bold text-[var(--ink)]">
              {stats.students_completed_orientation_test}
            </p>
            <p className="mt-1 tabular-nums text-xs text-[var(--muted)]">
              {stats.orientation_completion_rate_percent.toFixed(1)} % de complétion
            </p>
          </div>

          <div className="border-t border-[var(--line)] pt-5 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <p className="text-xs text-[var(--muted)]">Catalogue publié</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-3xl font-bold text-[var(--ink)]">
              {stats.published_programs_count +
                stats.published_careers_count +
                stats.published_schools_count}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {stats.published_programs_count} filières ·{" "}
              {stats.published_careers_count} métiers ·{" "}
              {stats.published_schools_count} écoles
            </p>
          </div>

          <div className="border-l border-t border-[var(--line)] pl-5 pt-5 sm:border-t-0 sm:pt-0">
            <p className="text-xs text-[var(--muted)]">Fiches à actualiser</p>
            <p
              className={`font-serif-editorial tabular-nums mt-1 text-3xl font-bold ${
                stats.stale_programs_count > 0
                  ? "text-[var(--ochre)]"
                  : "text-[var(--ink)]"
              }`}
            >
              {stats.stale_programs_count}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {stats.partner_schools_count} écoles partenaires
            </p>
          </div>
        </div>
      </section>

      {/* Ligne 2 : Conseiller IA & coûts LLM */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Conseiller IA RAG &amp; coûts estimés
          </p>
          <button
            type="button"
            onClick={() => void handleReindex()}
            disabled={reindexing}
            className="inline-flex h-9 items-center rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] disabled:opacity-50"
          >
            {reindexing
              ? "Réindexation en cours…"
              : "Réindexer la base vectorielle RAG"}
          </button>
        </div>

        {reindexNotice ? (
          <p className="mt-3 text-xs font-medium text-[var(--sage)]">
            {reindexNotice}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-2 gap-6 border-y border-[var(--line)] py-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[var(--muted)]">Questions posées</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-3xl font-bold text-[var(--ink)]">
              {stats.chat_questions_total}
            </p>
          </div>

          <div className="border-l border-[var(--line)] pl-5">
            <p className="text-xs text-[var(--muted)]">Refus hors base</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-3xl font-bold text-[var(--ink)]">
              {stats.chat_refusals_total}
            </p>
          </div>

          <div className="border-t border-[var(--line)] pt-5 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <p className="text-xs text-[var(--muted)]">File EF-23 ouverte</p>
            <p
              className={`font-serif-editorial tabular-nums mt-1 text-3xl font-bold ${
                stats.unanswered_questions_open > 0
                  ? "text-[var(--ochre)]"
                  : "text-[var(--ink)]"
              }`}
            >
              {stats.unanswered_questions_open}
            </p>
          </div>

          <div className="border-l border-t border-[var(--line)] pl-5 pt-5 sm:border-t-0 sm:pt-0">
            <p className="text-xs text-[var(--muted)]">Coût IA cumulé</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-3xl font-bold text-[var(--ink)]">
              ${stats.chat_estimated_cost_usd_total}
            </p>
          </div>
        </div>
      </section>

      {/* Ligne 3 : Mises en relation */}
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Demandes de mise en relation (EF-25)
        </p>
        <div className="mt-4 flex flex-wrap items-baseline gap-8 border-y border-[var(--line)] py-6">
          <div>
            <p className="text-xs text-[var(--muted)]">Total demandes</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-2xl font-bold text-[var(--ink)]">
              {stats.contact_requests_total}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted)]">Transmises aux écoles</p>
            <p className="font-serif-editorial tabular-nums mt-1 text-2xl font-bold text-[var(--ink)]">
              {stats.contact_requests_transmitted}
            </p>
          </div>
          {statusEntries.map(([statusKey, count]) => (
            <div key={statusKey}>
              <p className="text-xs text-[var(--muted)]">{statusKey}</p>
              <p className="tabular-nums mt-1 text-lg font-semibold text-[var(--ink)]">
                {count}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
