"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api";
import {
  fetchAdminContacts,
  transmitAdminContact,
  updateAdminContactStatus,
  type AdminContactRequest,
} from "@/lib/admin-api";
import { formatFrenchDate } from "@/lib/formatters";

interface Props {
  token: string;
  onUnauthorized: () => void;
}

const CONTACT_STATUS_LABELS: Record<string, string> = {
  awaiting_parental_consent: "En attente consentement parental",
  ready_for_transmission: "Prête à transmettre",
  transmitted: "Transmise à l’école",
  in_review: "En étude par l’école",
  accepted: "Admis(e)",
  enrolled: "Inscrit(e)",
  rejected: "Refusée",
};

export function ContactsSection({ token, onUnauthorized }: Props) {
  const [statusFilter, setStatusFilter] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${statusFilter}|${reloadTick}`;
  const [settledKey, setSettledKey] = useState("");

  const [contacts, setContacts] = useState<AdminContactRequest[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loading = settledKey !== requestKey;

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const list = await fetchAdminContacts(token, statusFilter);
        if (!cancelled) {
          setContacts(list);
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
            : "Impossible de charger le journal des mises en relation.",
        );
        setSettledKey(requestKey);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [token, statusFilter, requestKey, onUnauthorized]);

  async function handleTransmit(item: AdminContactRequest) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      await transmitAdminContact(token, item.id, notes[item.id] ?? item.admin_notes ?? "");
      setFeedback("Demande transmise à l’établissement et journalisée.");
      setReloadTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setFeedback(
        err instanceof ApiError
          ? err.message
          : "Impossible de transmettre cette demande.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(
    item: AdminContactRequest,
    nextStatus: "in_review" | "accepted" | "enrolled" | "rejected",
  ) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      await updateAdminContactStatus(token, item.id, {
        status: nextStatus,
        admin_notes: notes[item.id] ?? item.admin_notes ?? "",
        confirm_school_enrollment: nextStatus === "enrolled",
      });
      setFeedback("Statut de la demande mis à jour.");
      setReloadTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setFeedback(
        err instanceof ApiError
          ? err.message
          : "Impossible de mettre à jour le statut.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--muted)]">
          Journal EF-25 — aucune transmission n’est autorisée sans consentement
          élève et, pour les mineurs, validation parentale confirmée.
        </p>

        <select
          aria-label="Filtrer les demandes de contact"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
        >
          <option value="">Tous les statuts</option>
          {Object.entries(CONTACT_STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {feedback ? (
        <p className="text-xs font-medium text-[var(--cobalt)]">{feedback}</p>
      ) : null}

      {loading ? (
        <p className="py-6 text-sm text-[var(--muted)]">
          Chargement des demandes…
        </p>
      ) : error ? (
        <p className="py-6 text-sm text-[var(--error-fg)]">{error}</p>
      ) : contacts.length === 0 ? (
        <p className="py-8 text-sm text-[var(--muted)]">
          Aucune demande de mise en relation enregistrée.
        </p>
      ) : (
        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {contacts.map((item) => {
            const parentOk =
              !item.parental_consent ||
              item.parental_consent.status === "granted";
            return (
              <article key={item.id} className="space-y-3 py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {item.student_full_name || item.student_email} →{" "}
                      {item.school_name}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {item.program_title ? `${item.program_title} · ` : ""}
                      {item.student_email} · {formatFrenchDate(item.created_at)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    {CONTACT_STATUS_LABELS[item.status] || item.status}
                  </span>
                </div>

                {item.motivation_message ? (
                  <p className="border-l-2 border-[var(--line)] pl-3 text-xs leading-relaxed text-[var(--muted)]">
                    {item.motivation_message}
                  </p>
                ) : null}

                <div className="flex flex-wrap gap-4 text-xs text-[var(--muted)]">
                  <span>
                    Consentement élève :{" "}
                    <strong className="text-[var(--ink)]">
                      {item.student_consent_at ? "Confirmé" : "Manquant"}
                    </strong>
                  </span>
                  {item.parental_consent ? (
                    <span>
                      Consentement parental ({item.parental_consent.parent_name})
                      :{" "}
                      <strong
                        className={
                          parentOk
                            ? "text-[var(--sage)]"
                            : "text-[var(--ochre)]"
                        }
                      >
                        {item.parental_consent.status === "granted"
                          ? "Confirmé"
                          : item.parental_consent.status}
                      </strong>
                    </span>
                  ) : null}
                  {item.is_double_confirmed_enrolled ? (
                    <span className="font-semibold text-[var(--sage)]">
                      Double confirmation d’inscription validée
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    placeholder="Note administrative interne…"
                    value={notes[item.id] ?? item.admin_notes ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    className="h-9 flex-1 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "ready_for_transmission" && parentOk ? (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleTransmit(item)}
                        className="inline-flex h-9 items-center rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)] disabled:opacity-50"
                      >
                        Transmettre à l’école
                      </button>
                    ) : null}

                    {item.transmitted_at ? (
                      <select
                        aria-label="Mettre à jour le statut de la demande"
                        defaultValue=""
                        disabled={busyId === item.id}
                        onChange={(e) => {
                          const val = e.target.value as
                            | "in_review"
                            | "accepted"
                            | "enrolled"
                            | "rejected"
                            | "";
                          if (val) {
                            void handleStatusChange(item, val);
                            e.target.value = "";
                          }
                        }}
                        className="h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
                      >
                        <option value="">Changer le statut…</option>
                        <option value="in_review">En étude</option>
                        <option value="accepted">Admis(e)</option>
                        <option value="enrolled">
                          Inscrit(e) (confirmation école)
                        </option>
                        <option value="rejected">Refusée</option>
                      </select>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
