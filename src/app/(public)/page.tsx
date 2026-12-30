import Link from "next/link";

import {
  fetchPublicCareers,
  fetchPublicPrograms,
  fetchPublicSchools,
  type PublicProgram,
} from "@/lib/api";
import {
  formatConfidenceLevel,
  formatFcfa,
  formatFrenchDate,
} from "@/lib/formatters";

export const revalidate = 300;

async function loadOverview() {
  const [programsRes, careersRes, schoolsRes] = await Promise.allSettled([
    fetchPublicPrograms(),
    fetchPublicCareers(),
    fetchPublicSchools(),
  ]);

  const programs =
    programsRes.status === "fulfilled" ? programsRes.value : [];
  const careers =
    careersRes.status === "fulfilled" ? careersRes.value : [];
  const schools =
    schoolsRes.status === "fulfilled" ? schoolsRes.value : [];

  return {
    programs,
    programCount: programs.length,
    careerCount: careers.length,
    schoolCount: schools.length,
    apiAvailable:
      programsRes.status === "fulfilled" ||
      careersRes.status === "fulfilled" ||
      schoolsRes.status === "fulfilled",
  };
}

function formatCostRange(program: PublicProgram): string {
  const min = program.indicative_cost_min_fcfa;
  const max = program.indicative_cost_max_fcfa;
  if (min == null && max == null) return "Coût non précisé";
  if (min != null && max != null && min !== max) {
    return `${formatFcfa(min, false)} – ${formatFcfa(max)}`;
  }
  return formatFcfa(min ?? max ?? 0);
}

export default async function HomePage() {
  const { programs, programCount, careerCount, schoolCount, apiAvailable } =
    await loadOverview();
  const featuredPrograms = programs.slice(0, 5);

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
      {/* En-tête éditorial */}
      <section className="max-w-3xl pb-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Orientation scolaire · Tchad, Afrique, Europe
        </p>
        <h1 className="font-serif-editorial mt-4 text-4xl font-bold leading-[1.12] tracking-tight text-[var(--ink)] sm:text-5xl">
          L’orientation après le Bac, claire et neutre.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
          TchadElan aide les lycéens tchadiens de la Seconde à la Terminale et
          leurs familles à explorer des filières, métiers et établissements
          vérifiés, sans publicité déguisée ni promesse irréaliste.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/annuaire"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            Explorer l’annuaire
          </Link>
          <Link
            href="/neutralite"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line-strong)] px-6 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            Lire la charte de neutralité
          </Link>
        </div>
      </section>

      {/* Repères du catalogue vérifié */}
      <section
        aria-label="Catalogue vérifié"
        className="grid grid-cols-1 gap-6 border-y border-[var(--line)] py-8 sm:grid-cols-3"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Filières documentées
          </p>
          <p className="font-serif-editorial tabular-nums mt-1.5 text-3xl font-bold text-[var(--ink)]">
            {apiAvailable ? programCount : "—"}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Séries compatibles, débouchés et coûts en FCFA
          </p>
        </div>

        <div className="border-t border-[var(--line)] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Métiers analysés
          </p>
          <p className="font-serif-editorial tabular-nums mt-1.5 text-3xl font-bold text-[var(--ink)]">
            {apiAvailable ? careerCount : "—"}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Réalités du marché local, régional et international
          </p>
        </div>

        <div className="border-t border-[var(--line)] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Établissements référencés
          </p>
          <p className="font-serif-editorial tabular-nums mt-1.5 text-3xl font-bold text-[var(--ink)]">
            {apiAvailable ? schoolCount : "—"}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Publics et privés, sans classement sponsorisé
          </p>
        </div>
      </section>

      {/* Trois engagements éditoriaux */}
      <section className="py-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Engagements
            </p>
            <h2 className="font-serif-editorial mt-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              Une méthode transparente pour décider sereinement
            </h2>
          </div>
          <Link
            href="/neutralite"
            className="text-sm font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
          >
            Consulter la charte complète
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 border-t border-[var(--line)] pt-8 md:grid-cols-3">
          <article>
            <p className="tabular-nums text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              01 · Neutralité
            </p>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink)]">
              Aucun établissement favorisé
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Les partenariats éventuels n’influencent jamais la sélection ni
              l’ordre des filières ou des écoles proposées aux élèves.
            </p>
          </article>

          <article className="border-t border-[var(--line)] pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <p className="tabular-nums text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              02 · Sources vérifiées
            </p>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink)]">
              Fiches datées et reliées aux sources
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Chaque fiche indique son niveau de fiabilité et sa date de
              vérification. Le conseiller IA ne répond qu’à partir de cette base.
            </p>
          </article>

          <article className="border-t border-[var(--line)] pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <p className="tabular-nums text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              03 · Protection des mineurs
            </p>
            <h3 className="mt-2 text-base font-semibold text-[var(--ink)]">
              Consentement parental tracé
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Aucune donnée nominative n’est envoyée à un modèle d’IA. Pour tout
              élève mineur, la mise en relation avec une école exige l’accord
              explicite d’un parent ou tuteur.
            </p>
          </article>
        </div>
      </section>

      {/* Aperçu de l'annuaire */}
      <section className="border-t border-[var(--line)] py-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Annuaire neutre
            </p>
            <h2 className="font-serif-editorial mt-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              Aperçu des filières vérifiées
            </h2>
          </div>
          <Link
            href="/annuaire"
            className="text-sm font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
          >
            Voir tout l’annuaire
          </Link>
        </div>

        {featuredPrograms.length > 0 ? (
          <div className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {featuredPrograms.map((program) => (
              <div
                key={program.id}
                className="flex flex-col gap-3 py-5 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    <span className="font-semibold text-[var(--ink)]">
                      {program.level || "Formation supérieure"}
                    </span>
                    {program.duration_years ? (
                      <span>· {program.duration_years} ans</span>
                    ) : null}
                    {program.compatible_series.length > 0 ? (
                      <span>
                        · Séries {program.compatible_series.join(", ")}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-[var(--ink)]">
                    <Link
                      href={`/annuaire?tab=programs&q=${encodeURIComponent(program.title)}`}
                      className="hover:underline"
                    >
                      {program.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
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
            ))}
          </div>
        ) : (
          <div className="mt-8 border-y border-[var(--line)] py-8 text-sm text-[var(--muted)]">
            Le catalogue est accessible directement dans{" "}
            <Link
              href="/annuaire"
              className="font-medium text-[var(--cobalt)] underline underline-offset-4"
            >
              l’annuaire public
            </Link>
            .
          </div>
        )}
      </section>

      {/* Parcours mobile élève & espace parents */}
      <section className="grid grid-cols-1 gap-10 border-t border-[var(--line)] pt-14 md:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Application mobile élève
          </p>
          <h2 className="font-serif-editorial mt-2 text-2xl font-bold text-[var(--ink)]">
            Conçue pour les connexions mobiles au Tchad
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Sur l’application Android TchadElan, l’élève passe un questionnaire
            d’intérêts RIASEC, consulte ses recommandations de filières, pose
            ses questions au conseiller IA sourcé et prépare ses demandes de
            mise en relation.
          </p>
        </div>

        <div className="border-t border-[var(--line)] pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Parents &amp; tuteurs légaux
          </p>
          <h2 className="font-serif-editorial mt-2 text-2xl font-bold text-[var(--ink)]">
            Validation parentale sans création de compte
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Lorsqu’un élève mineur demande à être mis en relation avec un
            établissement, un lien sécurisé est envoyé par e-mail à son parent
            ou tuteur légal afin d’examiner et de confirmer la demande en toute
            transparence.
          </p>
          <Link
            href="/confidentialite"
            className="mt-4 inline-block text-sm font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
          >
            En savoir plus sur la protection des mineurs
          </Link>
        </div>
      </section>
    </div>
  );
}
