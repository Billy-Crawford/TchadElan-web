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
  const initialTab = (searchParams.get("tab") as DirectoryTab | null) || "programs";
  const initialQuery = searchParams.get("q") || "";

  const [activeTab, setActiveTab] = useState<DirectoryTab>(
    initialTab === "careers" || initialTab === "schools" ? initialTab : "programs",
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
      {/* Onglets éditoriaux soulignés */}
      <div
        role="tablist"
        aria-label="Catégories de l'annuaire"
        className="flex items-center gap-6 border-b border-[var(--line)]"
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
                  ? "border-[var(--ink)] text-[var(--ink)]"
                  : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Barre de recherche et filtre de zone */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
            className="h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--subtle)]"
          />
        </div>

        {activeTab !== "careers" ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {ZONES.map((z) => {
              const active = zone === z.id;
              return (
                <button
                  key={z.id || "all"}
                  type="button"
                  onClick={() => setZone(z.id)}
                  className={`h-9 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--line)] bg-transparent text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                  }`}
                >
                  {z.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Mention de neutralité sobre */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-y border-[var(--line)] py-2.5 text-xs text-[var(--muted)]">
        <span>
          Classement neutre — aucun établissement n’est mis en avant contre
          rémunération.
        </span>
        {!loading && !error ? (
          <span className="tabular-nums font-medium text-[var(--ink)]">
            {currentCount} résultat{currentCount > 1 ? "s" : ""}
          </span>
        ) : null}
      </div>

      {/* État 1 : Chargement */}
      {loading ? (
        <div
          aria-busy="true"
          className="divide-y divide-[var(--line)] py-4"
        >
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="space-y-2.5 py-5">
              <div className="h-3 w-36 animate-pulse rounded bg-[var(--surface-subtle)]" />
              <div className="h-5 w-72 animate-pulse rounded bg-[var(--surface-subtle)]" />
              <div className="h-4 w-full max-w-xl animate-pulse rounded bg-[var(--surface-subtle)]" />
            </div>
          ))}
        </div>
      ) : null}

      {/* État 2 : Erreur */}
      {!loading && error ? (
        <div
          role="alert"
          className="my-8 rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] p-5"
        >
          <p className="text-sm font-semibold text-[var(--error-fg)]">
            Chargement impossible
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">{error}</p>
          <button
            type="button"
            onClick={() => setReloadTick((prev) => prev + 1)}
            className="mt-4 inline-flex h-9 items-center rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)]"
          >
            Réessayer
          </button>
        </div>
      ) : null}

      {/* État 3 : Vide */}
      {!loading && !error && currentCount === 0 ? (
        <div className="py-14 text-center">
          <p className="font-serif-editorial text-xl font-bold text-[var(--ink)]">
            Aucun résultat trouvé
          </p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Essaie un autre mot-clé ou élargis la zone géographique.
          </p>
          {(query || zone) ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex h-9 items-center rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
            >
              Réinitialiser les filtres
            </button>
          ) : null}
        </div>
      ) : null}

      {/* État 4 : Contenu — Filières */}
      {!loading && !error && activeTab === "programs" && programs.length > 0 ? (
        <div className="divide-y divide-[var(--line)]">
          {programs.map((program) => {
            const isOpen = expandedSlug === program.slug;
            const detail = programDetails[program.slug];
            return (
              <article key={program.id} className="py-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs text-[var(--muted)]">
                      <span className="font-semibold text-[var(--ink)]">
                        {program.level || "Formation supérieure"}
                      </span>
                      {program.duration_years
                        ? ` · ${program.duration_years} ans`
                        : ""}
                      {program.compatible_series.length > 0
                        ? ` · Séries ${program.compatible_series.join(", ")}`
                        : ""}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-[var(--ink)]">
                      {program.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                      {program.summary}
                    </p>
                  </div>

                  <div className="shrink-0 text-left sm:text-right">
                    <p className="tabular-nums text-sm font-semibold text-[var(--ink)]">
                      {formatCostRange(program)}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {formatConfidenceLevel(program.confidence_level)}
                      {program.verified_at
                        ? ` · ${formatFrenchDate(program.verified_at)}`
                        : ""}
                    </p>
                  </div>
                </div>

                {program.is_stale_warning ? (
                  <p className="mt-3 text-xs font-medium text-[var(--warning-fg)]">
                    Fiche en cours d’actualisation : vérifie les conditions
                    directement auprès de l’établissement.
                  </p>
                ) : null}

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => void toggleProgramDetail(program.slug)}
                    aria-expanded={isOpen}
                    className="text-xs font-semibold text-[var(--cobalt)] underline-offset-4 hover:underline"
                  >
                    {isOpen
                      ? "Masquer la fiche détaillée"
                      : "Voir débouchés, admission et sources"}
                  </button>
                </div>

                {isOpen ? (
                  <div className="mt-4 border-l-2 border-[var(--line-strong)] pl-4 text-sm">
                    {loadingSlug === program.slug && !detail ? (
                      <p className="text-xs text-[var(--muted)]">
                        Chargement de la fiche vérifiée…
                      </p>
                    ) : detail ? (
                      <div className="space-y-4">
                        {detail.admission_requirements ? (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                              Conditions d’admission
                            </p>
                            <p className="mt-1 leading-relaxed text-[var(--ink)]">
                              {detail.admission_requirements}
                            </p>
                          </div>
                        ) : null}

                        {detail.key_subjects && detail.key_subjects.length > 0 ? (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                              Matières clés
                            </p>
                            <p className="mt-1 text-[var(--ink)]">
                              {detail.key_subjects.join(" · ")}
                            </p>
                          </div>
                        ) : null}

                        {detail.outlets_by_zone &&
                        Object.keys(detail.outlets_by_zone).length > 0 ? (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                              Débouchés par zone
                            </p>
                            <dl className="mt-1.5 space-y-1.5">
                              {Object.entries(detail.outlets_by_zone).map(
                                ([zKey, value]) => (
                                  <div key={zKey}>
                                    <dt className="inline font-semibold text-[var(--ink)]">
                                      {formatZone(zKey)} :{" "}
                                    </dt>
                                    <dd className="inline text-[var(--muted)]">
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
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                              Sources
                            </p>
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[var(--muted)]">
                              {detail.sources.map((src, idx) => {
                                const label =
                                  typeof src === "string"
                                    ? src
                                    : src.label || src.title || src.url || "Source officielle";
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
        <div className="divide-y divide-[var(--line)]">
          {careers.map((career) => (
            <article key={career.id} className="py-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <h2 className="text-lg font-semibold text-[var(--ink)]">
                  {career.title}
                </h2>
                <p className="shrink-0 text-xs text-[var(--muted)]">
                  {formatConfidenceLevel(career.confidence_level)}
                  {career.verified_at
                    ? ` · ${formatFrenchDate(career.verified_at)}`
                    : ""}
                </p>
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
                {career.description}
              </p>
            </article>
          ))}
        </div>
      ) : null}

      {/* État 4 : Contenu — Écoles */}
      {!loading && !error && activeTab === "schools" && schools.length > 0 ? (
        <div className="divide-y divide-[var(--line)]">
          {schools.map((school) => (
            <article
              key={school.id}
              className="flex flex-col gap-2 py-6 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div>
                <p className="text-xs text-[var(--muted)]">
                  {formatZone(school.zone)} · {formatCity(school.city)}
                  {school.country ? `, ${school.country}` : ""}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[var(--ink)]">
                  {school.name}
                </h2>
                {school.is_partner ? (
                  <p className="mt-1 text-xs text-[var(--sage)]">
                    Établissement partenaire (classement neutre inchangé)
                  </p>
                ) : null}
              </div>

              <p className="shrink-0 text-xs text-[var(--muted)]">
                {formatConfidenceLevel(school.confidence_level)}
                {school.verified_at
                  ? ` · ${formatFrenchDate(school.verified_at)}`
                  : ""}
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
