"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api";
import {
  fetchAdminUsers,
  fetchAuditLogs,
  updateAdminUserRole,
  type AdminUserSummary,
  type AuditLogEntry,
} from "@/lib/admin-api";
import { formatFrenchDate } from "@/lib/formatters";

interface Props {
  token: string;
  currentRole: string;
  currentUserId: string;
  onUnauthorized: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  student: "Élève",
  content_editor: "Éditeur contenu",
  admin: "Administrateur",
  super_admin: "Super-Admin",
  parent: "Parent (V2)",
  school_viewer: "École lecture (V2)",
  teacher: "Enseignant (V2)",
};

const EDITABLE_ROLES = ["student", "content_editor", "admin", "super_admin"];

export function UsersAuditSection({
  token,
  currentRole,
  currentUserId,
  onUnauthorized,
}: Props) {
  const [roleFilter, setRoleFilter] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${roleFilter}|${reloadTick}`;
  const [settledKey, setSettledKey] = useState("");

  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isSuperAdmin = currentRole === "super_admin";
  const loading = settledKey !== requestKey;

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const [usersData, logsData] = await Promise.all([
          fetchAdminUsers(token, roleFilter),
          fetchAuditLogs(token),
        ]);
        if (!cancelled) {
          setUsers(usersData);
          setLogs(logsData);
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
            : "Impossible de charger les comptes et le journal d’audit.",
        );
        setSettledKey(requestKey);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [token, roleFilter, requestKey, onUnauthorized]);

  async function handleRoleChange(userId: string, nextRole: string) {
    setBusyId(userId);
    setFeedback(null);
    try {
      await updateAdminUserRole(token, userId, nextRole);
      setFeedback("Rôle RBAC mis à jour et enregistré dans le journal d’audit.");
      setReloadTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setFeedback(
        err instanceof ApiError
          ? err.message
          : "Impossible de modifier ce rôle.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-12 py-6">
      {/* Gestion des comptes RBAC (EF-26) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Comptes &amp; rôles RBAC (EF-26)
            </p>
            {!isSuperAdmin ? (
              <p className="mt-1 text-xs text-[var(--muted)]">
                Lecture seule : seul un Super-Admin peut modifier les rôles.
              </p>
            ) : null}
          </div>

          <select
            aria-label="Filtrer par rôle"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
          >
            <option value="">Tous les rôles</option>
            {EDITABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r] || r}
              </option>
            ))}
          </select>
        </div>

        {feedback ? (
          <p className="text-xs font-medium text-[var(--cobalt)]">{feedback}</p>
        ) : null}

        {loading ? (
          <p className="py-4 text-sm text-[var(--muted)]">
            Chargement des comptes…
          </p>
        ) : error ? (
          <p className="py-4 text-sm text-[var(--error-fg)]">{error}</p>
        ) : users.length === 0 ? (
          <p className="py-6 text-sm text-[var(--muted)]">Aucun compte trouvé.</p>
        ) : (
          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {`${u.first_name} ${u.last_name}`.trim() || u.email}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {u.email}
                    {u.phone_e164 ? ` · ${u.phone_e164}` : ""} · inscrit le{" "}
                    {formatFrenchDate(u.created_at)}
                    {!u.is_email_verified ? " · e-mail non vérifié" : ""}
                  </p>
                </div>

                <div>
                  {isSuperAdmin && u.id !== currentUserId ? (
                    <select
                      aria-label={`Rôle de ${u.email}`}
                      value={u.role}
                      disabled={busyId === u.id}
                      onChange={(e) => void handleRoleChange(u.id, e.target.value)}
                      className="h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] disabled:opacity-50"
                    >
                      {EDITABLE_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r] || r}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs font-semibold text-[var(--ink)]">
                      {ROLE_LABELS[u.role] || u.role}
                      {u.id === currentUserId ? " (vous)" : ""}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Journal d'audit */}
      <section className="space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Journal d’audit récent
        </p>

        {logs.length === 0 ? (
          <p className="py-4 text-sm text-[var(--muted)]">
            Aucune action sensible enregistrée pour le moment.
          </p>
        ) : (
          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {logs.slice(0, 20).map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--ink)]">
                    {entry.action}{" "}
                    <span className="font-normal text-[var(--muted)]">
                      sur {entry.target_type} ({entry.target_id.slice(0, 8)}…)
                    </span>
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    Par {entry.actor_email || "Système"}
                  </p>
                </div>
                <span className="text-xs text-[var(--muted)]">
                  {formatFrenchDate(entry.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
