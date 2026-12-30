import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Confidentialité & Protection des mineurs",
  description:
    "Politique de confidentialité, collecte minimale, protection des élèves mineurs et confidentialité du conseiller IA sur TchadElan.",
};

const SECTIONS = [
  {
    title: "1. Collecte minimale des données",
    body: "TchadElan collecte uniquement les informations strictement nécessaires à l'orientation scolaire : adresse e-mail, téléphone facultatif, prénom/nom, classe, série du Bac, matières préférées, budget indicatif et préférences de mobilité. Aucune donnée sensible inutile n'est demandée.",
  },
  {
    title: "2. Protection renforcée des élèves mineurs",
    body: "Les profils d'élèves mineurs font l'objet d'une vigilance particulière. Aucune donnée de contact n'est transmise à un établissement sans le consentement explicite et horodaté d'un parent ou tuteur légal. Les données ne sont jamais vendues ni partagées à des fins publicitaires.",
  },
  {
    title: "3. Confidentialité vis-à-vis de l'intelligence artificielle",
    body: "Lors d'une conversation avec le conseiller IA, aucune donnée permettant d'identifier personnellement l'élève (nom, prénom, e-mail, numéro de téléphone) n'est envoyée au modèle de langage. Seuls les critères anonymisés d'orientation (série, matières, budget, mobilité) et la question posée sont utilisés pour rechercher les fiches pertinentes.",
  },
  {
    title: "4. Conservation et sécurité",
    body: "Les échanges avec la plateforme sont chiffrés en transit (HTTPS). Les mots de passe sont hachés de manière sécurisée et les jetons de session mobile sont stockés dans le coffre sécurisé du téléphone. Les données sont conservées uniquement le temps nécessaire à l'accompagnement scolaire.",
  },
  {
    title: "5. Vos droits (accès, rectification, suppression)",
    body: "Conformément aux principes de protection des données personnelles applicables au Tchad et aux standards internationaux (RGPD), chaque élève ou parent/tuteur légal peut demander l'accès, la rectification ou la suppression définitive de son compte et de ses données en écrivant à contact@tchadelan.td.",
  },
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="pb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Données personnelles &amp; mineurs
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
          Politique de confidentialité et protection des mineurs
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
