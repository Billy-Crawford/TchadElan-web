import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation",
  description:
    "Conditions Générales d'Utilisation de la plateforme d'orientation scolaire TchadElan (version 2026-v1).",
};

const SECTIONS = [
  {
    title: "1. Objet du service",
    body: "TchadElan est une plateforme d'information et d'orientation scolaire destinée aux lycéens tchadiens (de la Seconde à la Terminale) et à leurs familles. Elle propose un questionnaire d'intérêts, un annuaire neutre de filières, métiers et établissements, un conseiller conversationnel basé exclusivement sur les fiches vérifiées de la plateforme, ainsi qu'un service encadré de mise en relation.",
  },
  {
    title: "2. Nature informative et absence de garantie",
    body: "Les informations publiées (coûts indicatifs en FCFA, conditions d'admission, débouchés, bourses) sont fournies à titre indicatif et s'accompagnent de leur source et date de vérification. TchadElan ne garantit en aucun cas l'admission dans un établissement, l'obtention d'une bourse ou d'un visa, ni l'insertion professionnelle.",
  },
  {
    title: "3. Compte utilisateur et exactitude des informations",
    body: "L'accès aux fonctionnalités personnalisées sur l'application mobile nécessite la création d'un compte avec validation de l'adresse e-mail. L'utilisateur s'engage à fournir des informations sincères et à conserver la confidentialité de ses identifiants.",
  },
  {
    title: "4. Élèves mineurs et consentement parental",
    body: "Pour tout utilisateur mineur (moins de 18 ans), aucune demande de mise en relation avec un établissement ne peut être transmise sans la validation préalable et tracée d'un parent ou tuteur légal via le lien sécurisé envoyé par e-mail.",
  },
  {
    title: "5. Usage responsable du conseiller IA",
    body: "Le conseiller IA est limité à l'orientation scolaire et répond uniquement à partir des fiches vérifiées TchadElan. Un quota quotidien s'applique pour préserver la disponibilité du service. Toute tentative de détournement, de harcèlement ou d'utilisation automatisée abusive peut entraîner la suspension du compte.",
  },
  {
    title: "6. Propriété intellectuelle et évolution des CGU",
    body: "Les contenus éditoriaux, fiches structurées et éléments graphiques de TchadElan sont protégés par le droit de la propriété intellectuelle. Les présentes conditions (version 2026-v1) peuvent être actualisées ; en cas d'évolution substantielle, les utilisateurs en sont informés dans l'application.",
  },
];

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="pb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Cadre légal · Version 2026-v1
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
          Conditions Générales d’Utilisation
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Dernière mise à jour : décembre 2026.
        </p>
      </header>

      <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {SECTIONS.map((section) => (
          <section key={section.title} className="py-6">
            <h2 className="text-base font-semibold text-[var(--ink)]">
              {section.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
