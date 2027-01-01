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
  const featuredPrograms = programs.slice(0, 6);

  return (
    <div>
      {/* Hero éditorial asymétrique */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-block border-b-2 border-[var(--ochre)] pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ochre)]">
              Orientation scolaire · Seconde à Terminale
            </p>
            <h1 className="font-serif-editorial mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[56px]">
              L’orientation après le Bac,{" "}
              <em className="font-normal italic text-[var(--cobalt)]">
                claire, vérifiée
              </em>{" "}
              et neutre.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              TchadElan accompagne les lycéens tchadiens et leurs familles dans
              le choix de leur filière au Tchad, en Afrique et en Europe — avec
              des fiches datées, un conseiller IA sourcé et zéro publicité
              déguisée.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                href="/annuaire"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[var(--ink)] px-7 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
              >
                Explorer l’annuaire neutre
              </Link>
              <Link
                href="/neutralite"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-6 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--cobalt)] hover:text-[var(--cobalt)]"
              >
                Charte de neutralité
              </Link>
            </div>
          </div>

          {/* Carnet éditorial chiffré */}
          <aside className="atelier-card overflow-hidden rounded-2xl lg:col-span-5">
            <div className="h-1 w-full bg-[var(--cobalt)]" />
            <div className="p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-2 border-b border-[var(--line)] pb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Référentiel vérifié
                </p>
                <span className="rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sage)]">
                  Sources datées
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-4 border-b border-[var(--line)] pb-5">
                <div>
                  <p className="font-serif-editorial tabular-nums text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                    {apiAvailable ? programCount : "20"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[var(--muted)]">
                    Filières
                  </p>
                </div>
                <div className="border-l border-[var(--line)] pl-4">
                  <p className="font-serif-editorial tabular-nums text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                    {apiAvailable ? careerCount : "26"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[var(--muted)]">
                    Métiers
                  </p>
                </div>
                <div className="border-l border-[var(--line)] pl-4">
                  <p className="font-serif-editorial tabular-nums text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                    {apiAvailable ? schoolCount : "18"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[var(--muted)]">
                    Écoles
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                    Zones couvertes
                  </span>
                  <span className="font-semibold text-[var(--ink)]">
                    Tchad · Afrique · Europe
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                    Accès élève
                  </span>
                  <span className="font-semibold text-[var(--sage)]">
                    100 % gratuit
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                    Classement
                  </span>
                  <span className="font-semibold text-[var(--ink)]">
                    Indépendant, non sponsorisé
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--line)] pt-5">
                <Link
                  href="/annuaire?tab=programs"
                  className="rounded-full bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--cobalt-soft)] hover:text-[var(--cobalt)]"
                >
                  Filières post-Bac →
                </Link>
                <Link
                  href="/annuaire?tab=careers"
                  className="rounded-full bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--cobalt-soft)] hover:text-[var(--cobalt)]"
                >
                  Débouchés &amp; métiers →
                </Link>
                <Link
                  href="/annuaire?tab=schools"
                  className="rounded-full bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--cobalt-soft)] hover:text-[var(--cobalt)]"
                >
                  Établissements →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Bandeau contrasté Encre profonde — Les 3 piliers */}
      <section className="border-y border-[var(--band-line)] bg-[var(--band-bg)] text-[var(--band-ink)]">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--band-accent)]">
                Notre méthode éditoriale
              </p>
              <h2 className="font-serif-editorial mt-3 text-3xl font-semibold leading-tight text-[var(--band-ink)] sm:text-4xl">
                Décider sereinement, sans influence commerciale ni promesse
                irréaliste.
              </h2>
            </div>
            <Link
              href="/neutralite"
              className="text-sm font-semibold text-[var(--band-accent)] underline-offset-4 hover:underline"
            >
              Lire la charte complète →
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="rounded-xl border border-[var(--band-line)] bg-[var(--band-surface)] p-6">
              <p className="tabular-nums text-xs font-bold uppercase tracking-[0.14em] text-[var(--band-accent)]">
                01 · Neutralité stricte
              </p>
              <h3 className="font-serif-editorial mt-3 text-xl font-semibold text-[var(--band-ink)]">
                Aucun établissement favorisé
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--band-muted)]">
                Les partenariats éventuels n’influencent jamais la sélection ni
                l’ordre d’affichage des filières ou des écoles proposées aux
                lycéens.
              </p>
            </article>

            <article className="rounded-xl border border-[var(--band-line)] bg-[var(--band-surface)] p-6">
              <p className="tabular-nums text-xs font-bold uppercase tracking-[0.14em] text-[var(--band-accent)]">
                02 · Fiches vérifiées
              </p>
              <h3 className="font-serif-editorial mt-3 text-xl font-semibold text-[var(--band-ink)]">
                Sources citées et datées
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--band-muted)]">
                Chaque fiche passe par un contrôle éditorial strict. Le
                conseiller IA répond uniquement à partir de cette base vérifiée
                et refuse d’inventer.
              </p>
            </article>

            <article className="rounded-xl border border-[var(--band-line)] bg-[var(--band-surface)] p-6">
              <p className="tabular-nums text-xs font-bold uppercase tracking-[0.14em] text-[var(--band-accent)]">
                03 · Protection des mineurs
              </p>
              <h3 className="font-serif-editorial mt-3 text-xl font-semibold text-[var(--band-ink)]">
                Consentement parental tracé
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--band-muted)]">
                Aucune donnée nominative n’est envoyée à un modèle d’IA. Pour
                tout élève mineur, l’accord explicite d’un parent est requis
                avant toute mise en relation.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Grille des filières vérifiées */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--cobalt)]">
              Annuaire public
            </p>
            <h2 className="font-serif-editorial mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
              Explorer les filières vérifiées
            </h2>
          </div>
          <Link
            href="/annuaire"
            className="inline-flex h-10 items-center self-start rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--cobalt)] hover:text-[var(--cobalt)] sm:self-auto"
          >
            Voir tout le catalogue →
          </Link>
        </div>

        {featuredPrograms.length > 0 ? (
          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2">
            {featuredPrograms.map((program) => (
              <Link
                key={program.id}
                href={`/annuaire?tab=programs&q=${encodeURIComponent(program.title)}`}
                className="atelier-card group flex flex-col justify-between rounded-xl p-6 transition-colors hover:border-[var(--cobalt)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--cobalt)]">
                      {program.level || "Formation supérieure"}
                      {program.duration_years
                        ? ` · ${program.duration_years} ans`
                        : ""}
                    </span>
                    <span className="rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sage)]">
                      {formatConfidenceLevel(program.confidence_level)}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial mt-3 text-xl font-semibold text-[var(--ink)] group-hover:text-[var(--cobalt)]">
                    {program.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
                    {program.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {program.compatible_series.slice(0, 4).map((serie) => (
                      <span
                        key={serie}
                        className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink)]"
                      >
                        Série {serie}
                      </span>
                    ))}
                  </div>

                  <div className="text-right">
                    <p className="tabular-nums text-xs font-bold text-[var(--ink)]">
                      {formatCostRange(program)}
                    </p>
                    {program.verified_at ? (
                      <p className="text-[11px] text-[var(--subtle)]">
                        Vérifiée le {formatFrenchDate(program.verified_at)}
                      </p>
                    ) : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="atelier-card mt-8 rounded-xl p-8 text-sm text-[var(--muted)]">
            Consultez toutes les filières, métiers et écoles dans{" "}
            <Link
              href="/annuaire"
              className="font-semibold text-[var(--cobalt)] underline underline-offset-4"
            >
              l’annuaire neutre
            </Link>
            .
          </div>
        )}
      </section>

      {/* Double parcours : Élève (Mobile) & Parents/Tuteurs */}
      <section className="mx-auto max-w-6xl px-5 pb-8 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="atelier-card rounded-2xl p-7 sm:p-9">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--cobalt)]">
              Application mobile élève (Android)
            </p>
            <h2 className="font-serif-editorial mt-3 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
              Pensée pour les connexions mobiles au Tchad
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Légère, utilisable avec cache hors-ligne et adaptée aux
              smartphones d’entrée de gamme.
            </p>

            <ol className="mt-6 space-y-3 border-t border-[var(--line)] pt-5 text-sm">
              <li className="flex gap-3">
                <span className="tabular-nums font-bold text-[var(--cobalt)]">
                  01
                </span>
                <span className="text-[var(--ink)]">
                  Passer le test d’intérêts RIASEC adapté aux séries du Bac
                  tchadien.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="tabular-nums font-bold text-[var(--cobalt)]">
                  02
                </span>
                <span className="text-[var(--ink)]">
                  Échanger avec le conseiller IA strictement basé sur nos fiches
                  vérifiées.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="tabular-nums font-bold text-[var(--cobalt)]">
                  03
                </span>
                <span className="text-[var(--ink)]">
                  Préparer son dossier et demander une mise en relation encadrée.
                </span>
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-[var(--line-strong)] bg-[var(--surface-subtle)] p-7 sm:p-9">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ochre)]">
              Parents &amp; tuteurs légaux
            </p>
            <h2 className="font-serif-editorial mt-3 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
              Un contrôle clair, sans création de compte
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Parce que la protection des mineurs n’est pas négociable, chaque
              demande d’un élève de moins de 18 ans est soumise à votre accord
              préalable.
            </p>

            <ol className="mt-6 space-y-3 border-t border-[var(--line-strong)] pt-5 text-sm">
              <li className="flex gap-3">
                <span className="tabular-nums font-bold text-[var(--ochre)]">
                  01
                </span>
                <span className="text-[var(--ink)]">
                  Réception d’un lien sécurisé par e-mail détaillant la demande
                  de votre enfant.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="tabular-nums font-bold text-[var(--ochre)]">
                  02
                </span>
                <span className="text-[var(--ink)]">
                  Validation en un clic avec preuve horodatée, sans inscription.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="tabular-nums font-bold text-[var(--ochre)]">
                  03
                </span>
                <span className="text-[var(--ink)]">
                  Droit d’accès et de suppression des données à tout moment.
                </span>
              </li>
            </ol>

            <Link
              href="/confidentialite"
              className="mt-6 inline-block text-sm font-semibold text-[var(--cobalt)] underline-offset-4 hover:underline"
            >
              Consulter la politique de protection des mineurs →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
