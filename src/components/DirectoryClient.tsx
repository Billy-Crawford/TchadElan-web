"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  ApiError,
  fetchPublicCareers,
  fetchPublicProgramDetail,
  fetchPublicPrograms,
  fetchPublicSchools,
  type PublicCareer,
  type PublicProgram,
  type PublicProgramDetail,
  type PublicSchool,
} from "@/lib/api";
import {
  formatCity,
  formatConfidenceLevel,
  formatFcfa,
  formatFrenchDate,
  formatZone,
} from "@/lib/formatters";

type DirectoryTab = "programs" | "careers" | "schools";

const TABS: Array<{ id: DirectoryTab; label: string }> = [
  { id: "programs", label: "Filières" },
  { id: "careers", label: "Métiers" },
  { id: "schools", label: "Écoles" },
];

const ZONES: Array<{ id: string; label: string }> = [
  { id: "", label: "Toutes les zones" },
  { id: "tchad", label: "Tchad" },
  { id: "africa", label: "Afrique" },
  { id: "europe", label: "Europe" },
];

function formatCostRange(program: PublicProgram): string {
  const min = program.indicative_cost_min_fcfa;
  const max = program.indicative_cost_max_fcfa;
  if (min == null && max == null) return "Coût indicatif non précisé";
  if (min != null && max != null && min !== max) {
    return `${formatFcfa(min, false)} – ${formatFcfa(max)}`;
  }
  return formatFcfa(min ?? max ?? 0);
}

export function DirectoryClient() {
  const searchParams = useSearchParams();
  const initialTab =
    (searchParams.get("tab") as DirectoryTab | null) || "programs";
  const initialQuery = searchParams.get("q") || "";

  const [activeTab, setActiveTab] = useState<DirectoryTab>(
    initialTab === "careers" || initialTab === "schools"
      ? initialTab
      : "programs",
  );
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [zone, setZone] = useState("");

  const [programs, setPrograms] = useState<PublicProgram[]>([]);
  const [careers, setCareers] = useState<PublicCareer[]>([]);
  const [schools, setSchools] = useState<PublicSchool[]>([]);
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${activeTab}|${debouncedQuery}|${zone}|${reloadTick}`;
  const [settledKey, setSettledKey] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const loading = settledKey !== requestKey;

  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [programDetails, setProgramDetails] = useState<
    Record<string, PublicProgramDetail>
  >({});
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 280);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        if (activeTab === "programs") {
          const list = await fetchPublicPrograms({
            q: debouncedQuery,
            zone,
          });
          if (!cancelled) {
            setPrograms(list);
            setError(null);
            setSettledKey(requestKey);
          }
        } else if (activeTab === "careers") {
          const list = await fetchPublicCareers({ q: debouncedQuery });
          if (!cancelled) {
            setCareers(list);
            setError(null);
            setSettledKey(requestKey);
          }
        } else {
          const list = await fetchPublicSchools({
            q: debouncedQuery,
            zone,
          });
          if (!cancelled) {
            setSchools(list);
            setError(null);
            setSettledKey(requestKey);
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError) {
            setError(err.message);
          } else {
            setError("Impossible de charger l’annuaire pour le moment.");
          }
          setSettledKey(requestKey);
        }
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [activeTab, debouncedQuery, zone, requestKey]);

  async function toggleProgramDetail(slug: string) {
    if (expandedSlug === slug) {
      setExpandedSlug(null);
      return;
    }
    setExpandedSlug(slug);
    if (programDetails[slug]) return;

    setLoadingSlug(slug);
    try {
      const detail = await fetchPublicProgramDetail(slug);
      setProgramDetails((prev) => ({ ...prev, [slug]: detail }));
    } catch {
      // Le résumé reste affiché même si le détail échoue.
    } finally {
      setLoadingSlug(null);
    }
  }

  function resetFilters() {
    setQuery("");
    setDebouncedQuery("");
    setZone("");
  }

  const currentCount =
    activeTab === "programs"
      ? programs.length
      : activeTab === "careers"
        ? careers.length
        : schools.length;

  return (
    <div>
      {/* Panneau de navigation et filtres */}
      <div className="atelier-card rounded-2xl p-5 sm:p-6">
        <div
          role="tablist"
          aria-label="Catégories de l'annuaire"
          className="flex items-center gap-7 border-b border-[var(--line)]"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveTab(tab.id);
                  setExpandedSlug(null);
                }}
                className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors ${
                  selected
                    ? "border-[var(--cobalt)] text-[var(--ink)]"
                    : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-md">
            <label htmlFor="directory-search" className="sr-only">
              Rechercher dans l’annuaire
            </label>
            <input
              id="directory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeTab === "programs"
                  ? "Rechercher une filière (ex. Génie Civil, Informatique)…"
                  : activeTab === "careers"
                    ? "Rechercher un métier (ex. Développeur, Infirmier)…"
                    : "Rechercher une école ou une ville…"
              }
              className="h-11 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-4 text-sm text-[var(--ink)] placeholder:text-[var(--subtle)]"
            />
          </div>

          {activeTab !== "careers" ? (
            <div className="flex flex-wrap items-center gap-2">
              {ZONES.map((z) => {
                const active = zone === z.id;
                return (
                  <button
                    key={z.id || "all"}
                    type="button"
                    onClick={() => setZone(z.id)}
                    className={`h-9 rounded-full border px-4 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[var(--cobalt)] bg-[var(--cobalt)] text-white"
                        : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {z.label}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3.5 text-xs text-[var(--muted)]">
          <span>
            Classement neutre — aucun établissement n’est mis en avant contre
            rémunération.
          </span>
          {!loading && !error ? (
            <span className="tabular-nums font-semibold text-[var(--ink)]">
              {currentCount} résultat{currentCount > 1 ? "s" : ""}
            </span>
          ) : null}
        </div>
      </div>

      {/* État 1 : Chargement */}
      {loading ? (
        <div
          aria-busy="true"
          className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="atelier-card space-y-3 rounded-xl p-6">
              <div className="h-3 w-36 animate-pulse rounded bg-[var(--surface-subtle)]" />
              <div className="h-6 w-64 animate-pulse rounded bg-[var(--surface-subtle)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--surface-subtle)]" />
            </div>
          ))}
        </div>
      ) : null}

      {/* État 2 : Erreur */}
      {!loading && error ? (
        <div
          role="alert"
          className="mt-8 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] p-6"
        >
          <p className="text-sm font-semibold text-[var(--error-fg)]">
            Chargement impossible
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">{error}</p>
          <button
            type="button"
            onClick={() => setReloadTick((prev) => prev + 1)}
            className="mt-4 inline-flex h-9 items-center rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]"
          >
            Réessayer
          </button>
        </div>
      ) : null}

      {/* État 3 : Vide */}
      {!loading && !error && currentCount === 0 ? (
        <div className="atelier-card mt-8 rounded-2xl py-16 text-center">
          <p className="font-serif-editorial text-2xl font-semibold text-[var(--ink)]">
            Aucun résultat trouvé
          </p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Essaie un autre mot-clé ou élargis la zone géographique.
          </p>
          {query || zone ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex h-10 items-center rounded-full border border-[var(--line-strong)] px-5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
            >
              Réinitialiser les filtres
            </button>
          ) : null}
        </div>
      ) : null}

      {/* État 4 : Contenu — Filières */}
      {!loading && !error && activeTab === "programs" && programs.length > 0 ? (
        <div className="mt-6 space-y-4">
          {programs.map((program) => {
            const isOpen = expandedSlug === program.slug;
            const detail = programDetails[program.slug];
            return (
              <article
                key={program.id}
                className="atelier-card rounded-xl p-6 transition-colors hover:border-[var(--line-strong)]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[var(--cobalt)]">
                        {program.level || "Formation supérieure"}
                      </span>
                      {program.duration_years ? (
                        <span className="text-[var(--muted)]">
                          · {program.duration_years} ans
                        </span>
                      ) : null}
                      <span className="rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sage)]">
                        {formatConfidenceLevel(program.confidence_level)}
                      </span>
                    </div>

                    <h2 className="font-serif-editorial mt-2 text-2xl font-semibold text-[var(--ink)]">
                      {program.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                      {program.summary}
                    </p>

                    {program.compatible_series.length > 0 ? (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {program.compatible_series.map((s) => (
                          <span
                            key={s}
                            className="rounded bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)]"
                          >
                            Série {s}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="shrink-0 rounded-xl bg-[var(--surface-subtle)]/70 px-4 py-3 text-left sm:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                      Coût indicatif
                    </p>
                    <p className="tabular-nums mt-0.5 text-sm font-bold text-[var(--ink)]">
                      {formatCostRange(program)}
                    </p>
                    {program.verified_at ? (
                      <p className="mt-1 text-[11px] text-[var(--subtle)]">
                        Vérifiée le {formatFrenchDate(program.verified_at)}
                      </p>
                    ) : null}
                  </div>
                </div>

                {program.is_stale_warning ? (
                  <p className="mt-4 rounded-lg bg-[var(--warning-bg)] px-3.5 py-2 text-xs font-medium text-[var(--warning-fg)]">
                    Fiche en cours d’actualisation : vérifie les conditions
                    directement auprès de l’établissement.
                  </p>
                ) : null}

                <div className="mt-4 border-t border-[var(--line)] pt-3.5">
                  <button
                    type="button"
                    onClick={() => void toggleProgramDetail(program.slug)}
                    aria-expanded={isOpen}
                    className="text-xs font-semibold text-[var(--cobalt)] underline-offset-4 hover:underline"
                  >
                    {isOpen
                      ? "Masquer la fiche détaillée"
                      : "Voir débouchés, admission et sources →"}
                  </button>
                </div>

                {isOpen ? (
                  <div className="mt-4 rounded-xl bg-[var(--bg)] p-5 text-sm">
                    {loadingSlug === program.slug && !detail ? (
                      <p className="text-xs text-[var(--muted)]">
                        Chargement de la fiche vérifiée…
                      </p>
                    ) : detail ? (
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {detail.admission_requirements ? (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                              Conditions d’admission
                            </p>
                            <p className="mt-1.5 leading-relaxed text-[var(--ink)]">
                              {detail.admission_requirements}
                            </p>
                          </div>
                        ) : null}

                        {detail.key_subjects &&
                        detail.key_subjects.length > 0 ? (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                              Matières clés
                            </p>
                            <p className="mt-1.5 text-[var(--ink)]">
                              {detail.key_subjects.join(" · ")}
                            </p>
                          </div>
                        ) : null}

                        {detail.outlets_by_zone &&
                        Object.keys(detail.outlets_by_zone).length > 0 ? (
                          <div className="md:col-span-2">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                              Débouchés par zone
                            </p>
                            <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                              {Object.entries(detail.outlets_by_zone).map(
                                ([zKey, value]) => (
                                  <div
                                    key={zKey}
                                    className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3"
                                  >
                                    <dt className="text-xs font-bold text-[var(--cobalt)]">
                                      {formatZone(zKey)}
                                    </dt>
                                    <dd className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                                      {Array.isArray(value)
                                        ? value.join(", ")
                                        : value}
                                    </dd>
                                  </div>
                                ),
                              )}
                            </dl>
                          </div>
                        ) : null}

                        {detail.sources && detail.sources.length > 0 ? (
                          <div className="border-t border-[var(--line)] pt-3 md:col-span-2">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                              Sources officielles
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[var(--muted)]">
                              {detail.sources.map((src, idx) => {
                                const label =
                                  typeof src === "string"
                                    ? src
                                    : src.label ||
                                      src.title ||
                                      src.url ||
                                      "Source officielle";
                                return <li key={idx}>{label}</li>;
                              })}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--muted)]">
                        Détails complémentaires indisponibles pour cette fiche.
                      </p>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      {/* État 4 : Contenu — Métiers */}
      {!loading && !error && activeTab === "careers" && careers.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {careers.map((career) => (
            <article key={career.id} className="atelier-card rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sage)]">
                  {formatConfidenceLevel(career.confidence_level)}
                </span>
                {career.verified_at ? (
                  <span className="text-[11px] text-[var(--subtle)]">
                    Vérifiée le {formatFrenchDate(career.verified_at)}
                  </span>
                ) : null}
              </div>
              <h2 className="font-serif-editorial mt-3 text-xl font-semibold text-[var(--ink)]">
                {career.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {career.description}
              </p>
            </article>
          ))}
        </div>
      ) : null}

      {/* État 4 : Contenu — Écoles */}
      {!loading && !error && activeTab === "schools" && schools.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {schools.map((school) => (
            <article
              key={school.id}
              className="atelier-card flex flex-col justify-between rounded-xl p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--cobalt)]">
                    {formatZone(school.zone)} · {formatCity(school.city)}
                    {school.country ? `, ${school.country}` : ""}
                  </span>
                  {school.is_partner ? (
                    <span className="rounded-full bg-[var(--ochre-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ochre)]">
                      Partenaire
                    </span>
                  ) : null}
                </div>
                <h2 className="font-serif-editorial mt-2.5 text-xl font-semibold text-[var(--ink)]">
                  {school.name}
                </h2>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">
                <span className="font-medium text-[var(--sage)]">
                  {formatConfidenceLevel(school.confidence_level)}
                </span>
                {school.verified_at ? (
                  <span>{formatFrenchDate(school.verified_at)}</span>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
