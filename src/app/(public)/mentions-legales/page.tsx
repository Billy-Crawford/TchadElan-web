import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales de la plateforme TchadElan.",
};

export default function LegalNoticePage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="pb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Informations légales
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
          Mentions légales
        </h1>
      </header>

      <dl className="divide-y divide-[var(--line)] border-y border-[var(--line)] text-sm">
        <div className="py-6">
          <dt className="font-semibold text-[var(--ink)]">Éditeur de la plateforme</dt>
          <dd className="mt-1.5 leading-relaxed text-[var(--muted)]">
            Projet TchadElan — Plateforme indépendante d’orientation scolaire et
            universitaire pour les lycéens du Tchad.
            <br />
            Contact éditorial et protection des données : contact@tchadelan.td
          </dd>
        </div>

        <div className="py-6">
          <dt className="font-semibold text-[var(--ink)]">Hébergement technique</dt>
          <dd className="mt-1.5 leading-relaxed text-[var(--muted)]">
            API applicative hébergée sur Render (services cloud sécurisés HTTPS).
            <br />
            Base de données relationnelle hébergée sur Neon (PostgreSQL managé,
            région Europe).
          </dd>
        </div>

        <div className="py-6">
          <dt className="font-semibold text-[var(--ink)]">Responsabilité éditoriale</dt>
          <dd className="mt-1.5 leading-relaxed text-[var(--muted)]">
            Les fiches filières, métiers et établissements sont compilées et
            vérifiées à partir de sources institutionnelles (MESRI, établissements
            d’enseignement supérieur, enquêtes sectorielles). Les montants en
            FCFA et les modalités d’admission restent indicatifs et doivent être
            confirmés auprès des établissements concernés.
          </dd>
        </div>
      </dl>
    </article>
  );
}
