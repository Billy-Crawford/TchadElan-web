"use client";

import { useEffect, useState, type FormEvent } from "react";

import { ApiError } from "@/lib/api";
import {
  createEditorialItem,
  fetchAdminCareers,
  fetchAdminPrograms,
  fetchAdminSchools,
  runEditorialAction,
  type AdminCareer,
  type AdminProgram,
  type AdminSchool,
} from "@/lib/admin-api";
import {
  formatCity,
  formatConfidenceLevel,
  formatFrenchDate,
  formatZone,
} from "@/lib/formatters";

type ResourceTab = "programs" | "careers" | "schools";

interface Props {
  token: string;
  onUnauthorized: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  verified: "Vérifiée",
  published: "Publiée",
  archived: "Archivée",
};

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function EditorialSection({ token, onUnauthorized }: Props) {
  const [resource, setResource] = useState<ResourceTab>("programs");
  const [statusFilter, setStatusFilter] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${resource}|${reloadTick}`;
  const [settledKey, setSettledKey] = useState("");

  const [programs, setPrograms] = useState<AdminProgram[]>([]);
  const [careers, setCareers] = useState<AdminCareer[]>([]);
  const [schools, setSchools] = useState<AdminSchool[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Formulaire de création rapide
  const [showCreate, setShowCreate] = useState(false);
  const [titleOrName, setTitleOrName] = useState("");
  const [summaryOrDesc, setSummaryOrDesc] = useState("");
  const [level, setLevel] = useState("Licence (Bac+3)");
  const [city, setCity] = useState("N'Djamena");
  const [country, setCountry] = useState("Tchad");
  const [zone, setZone] = useState("tchad");
  const [sourceLabel, setSourceLabel] = useState("Référentiel TchadElan MESRI 2026");
  const [creating, setCreating] = useState(false);

  const loading = settledKey !== requestKey;

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        if (resource === "programs") {
          const list = await fetchAdminPrograms(token);
          if (!cancelled) {
            setPrograms(list);
            setError(null);
            setSettledKey(requestKey);
          }
        } else if (resource === "careers") {
          const list = await fetchAdminCareers(token);
          if (!cancelled) {
            setCareers(list);
            setError(null);
            setSettledKey(requestKey);
          }
        } else {
          const list = await fetchAdminSchools(token);
          if (!cancelled) {
            setSchools(list);
            setError(null);
            setSettledKey(requestKey);
          }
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
            : "Impossible de charger les fiches éditoriales.",
        );
        setSettledKey(requestKey);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [token, resource, requestKey, onUnauthorized]);

  async function handleAction(id: string, action: "verify" | "publish") {
    setBusyId(id);
    setFeedback(null);
    try {
      await runEditorialAction(token, resource, id, action);
      setFeedback(
        action === "verify"
          ? "Fiche marquée comme vérifiée."
          : "Fiche publiée dans le catalogue public.",
      );
      setReloadTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setFeedback(
        err instanceof ApiError
          ? err.message
          : "Impossible d’exécuter cette transition éditoriale.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!titleOrName.trim() || creating) return;
    setCreating(true);
    setFeedback(null);

    const slug = slugify(titleOrName);
    const sources = sourceLabel.trim()
      ? [{ label: sourceLabel.trim() }]
      : [];

    let payload: Record<string, unknown>;
    if (resource === "programs") {
      payload = {
        title: titleOrName.trim(),
        slug,
        level: level.trim() || "Licence (Bac+3)",
        duration_years: 3,
        summary: summaryOrDesc.trim(),
        sources,
      };
    } else if (resource === "careers") {
      payload = {
        title: titleOrName.trim(),
        slug,
        description: summaryOrDesc.trim(),
        sources,
      };
    } else {
      payload = {
        name: titleOrName.trim(),
        slug,
        country: country.trim() || "Tchad",
        city: city.trim() || "N'Djamena",
        zone,
        description: summaryOrDesc.trim(),
        sources,
      };
    }

    try {
      await createEditorialItem(token, resource, payload);
      setTitleOrName("");
      setSummaryOrDesc("");
      setShowCreate(false);
      setFeedback("Nouvelle fiche créée en brouillon.");
      setReloadTick((t) => t + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setFeedback(
        err instanceof ApiError
          ? err.message
          : "Impossible de créer la fiche (vérifie que le titre est unique).",
      );
    } finally {
      setCreating(false);
    }
  }

  const rawItems: Array<{
    id: string;
    title: string;
    subtitle: string;
    status: string;
    confidence: string;
    verifiedAt: string | null;
  }> =
    resource === "programs"
      ? programs.map((p) => ({
          id: p.id,
          title: p.title,
          subtitle: `${p.level || "Filière"}${p.duration_years ? ` · ${p.duration_years} ans` : ""}`,
          status: p.status,
          confidence: p.confidence_level,
          verifiedAt: p.verified_at,
        }))
      : resource === "careers"
        ? careers.map((c) => ({
            id: c.id,
            title: c.title,
            subtitle: c.description.slice(0, 120),
            status: c.status,
            confidence: c.confidence_level,
            verifiedAt: c.verified_at,
          }))
        : schools.map((s) => ({
            id: s.id,
            title: s.name,
            subtitle: `${formatZone(s.zone)} · ${formatCity(s.city)}, ${s.country}${s.is_partner ? " · Partenaire" : ""}`,
            status: s.status,
            confidence: s.confidence_level,
            verifiedAt: s.verified_at,
          }));

  const items = statusFilter
    ? rawItems.filter((item) => item.status === statusFilter)
    : rawItems;

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "programs", label: "Filières" },
              { id: "careers", label: "Métiers" },
              { id: "schools", label: "Écoles" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setResource(tab.id);
                setShowCreate(false);
                setFeedback(null);
              }}
              className={`h-9 rounded-full border px-4 text-xs font-semibold transition-colors ${
                resource === tab.id
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <select
            aria-label="Filtrer par statut éditorial"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
          >
            <option value="">Tous les statuts</option>
            <option value="draft">Brouillon</option>
            <option value="verified">Vérifiée</option>
            <option value="published">Publiée</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex h-9 items-center rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
        >
          {showCreate ? "Fermer le formulaire" : "+ Nouvelle fiche"}
        </button>
      </div>

      {feedback ? (
        <p className="text-xs font-medium text-[var(--cobalt)]">{feedback}</p>
      ) : null}

      {/* Formulaire de création sobre */}
      {showCreate ? (
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="space-y-4 border-y border-[var(--line-strong)] py-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Créer un brouillon ({resource === "programs" ? "Filière" : resource === "careers" ? "Métier" : "Établissement"})
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                {resource === "schools" ? "Nom de l’établissement" : "Titre"}
              </label>
              <input
                type="text"
                required
                value={titleOrName}
                onChange={(e) => setTitleOrName(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--muted)]">
                Source officielle
              </label>
              <input
                type="text"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            {resource === "programs" ? (
              <div>
                <label className="block text-xs font-medium text-[var(--muted)]">
                  Niveau
                </label>
                <input
                  type="text"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            ) : null}

            {resource === "schools" ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)]">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)]">
                    Pays
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)]">
                    Zone
                  </label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
                  >
                    <option value="tchad">Tchad</option>
                    <option value="africa">Afrique</option>
                    <option value="europe">Europe</option>
                  </select>
                </div>
              </>
            ) : null}
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)]">
              Résumé / description
            </label>
            <textarea
              rows={3}
              required
              value={summaryOrDesc}
              onChange={(e) => setSummaryOrDesc(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] p-3 text-sm text-[var(--ink)]"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex h-10 items-center rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] disabled:opacity-50"
          >
            {creating ? "Création…" : "Enregistrer en brouillon"}
          </button>
        </form>
      ) : null}

      {loading ? (
        <p className="py-6 text-sm text-[var(--muted)]">
          Chargement des fiches…
        </p>
      ) : error ? (
        <p className="py-6 text-sm text-[var(--error-fg)]">{error}</p>
      ) : items.length === 0 ? (
        <p className="py-8 text-sm text-[var(--muted)]">
          Aucune fiche dans cette vue.
        </p>
      ) : (
        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="max-w-2xl">
                <p className="text-xs text-[var(--muted)]">
                  <span className="font-semibold text-[var(--ink)]">
                    {STATUS_LABELS[item.status] || item.status}
                  </span>
                  {" · "}
                  {formatConfidenceLevel(item.confidence)}
                  {item.verifiedAt
                    ? ` · vérifiée le ${formatFrenchDate(item.verifiedAt)}`
                    : ""}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                  {item.title}
                </p>
                {item.subtitle ? (
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {item.subtitle}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.status === "draft" ? (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleAction(item.id, "verify")}
                    className="inline-flex h-8 items-center rounded-full border border-[var(--line-strong)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] disabled:opacity-50"
                  >
                    Vérifier
                  </button>
                ) : null}

                {item.status === "verified" ? (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleAction(item.id, "publish")}
                    className="inline-flex h-8 items-center rounded-full bg-[var(--ink)] px-3.5 text-xs font-semibold text-[var(--bg)] disabled:opacity-50"
                  >
                    Publier
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
