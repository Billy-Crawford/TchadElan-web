import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Charte de neutralité",
  description:
    "Engagements d'indépendance, de vérification éditoriale et de protection des élèves sur TchadElan.",
};

const COMMITMENTS = [
  {
    number: "01",
    title: "Indépendance absolue des recommandations",
    body: "Les filières et les établissements sont recommandés uniquement selon le profil déclaré par l'élève (série du Bac, matières appréciées, centres d'intérêt, budget indicatif et mobilité). Aucune école ne peut payer pour améliorer sa position ou apparaître en priorité.",
  },
  {
    number: "02",
    title: "Transparence sur les partenaires",
    body: "Lorsqu'un établissement accepte de recevoir des demandes de mise en relation via TchadElan, son statut de partenaire est mentionné clairement, sans jamais modifier l'ordre ni la pertinence des résultats.",
  },
  {
    number: "03",
    title: "Vérification éditoriale et fraîcheur des données",
    body: "Chaque fiche suit un cycle strict : brouillon, vérification documentée avec source, puis publication. Les fiches non revues depuis plus de 12 mois affichent un avertissement visible afin d'inviter les familles à confirmer les frais ou modalités d'inscription.",
  },
  {
    number: "04",
    title: "Conseiller IA strictement sourcé",
    body: "L'assistant conversationnel répond uniquement à partir des fiches vérifiées de TchadElan et cite sa source ainsi que la date de vérification. En l'absence d'information fiable dans la base, il refuse d'inventer et transmet la question à l'équipe éditoriale.",
  },
  {
    number: "05",
    title: "Aucune promesse irréaliste",
    body: "TchadElan informe et éclaire les choix d'orientation. La plateforme ne garantit ni l'admission dans un établissement, ni l'obtention d'une bourse, ni l'accès à un emploi.",
  },
];

export default function NeutralityPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="pb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Charte éditoriale · EF-02
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
          Charte de neutralité et de fiabilité
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
          L’orientation d’un lycéen engage son avenir et celui de sa famille.
          TchadElan applique cinq règles non négociables pour garantir une
          information fiable et impartiale.
        </p>
      </header>

      <ol className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {COMMITMENTS.map((item) => (
          <li key={item.number} className="py-7">
            <p className="tabular-nums text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Engagement {item.number}
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-[var(--ink)]">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              {item.body}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap items-center gap-4 text-sm">
        <Link
          href="/annuaire"
          className="inline-flex h-10 items-center rounded-full bg-[var(--ink)] px-5 font-semibold text-[var(--bg)] hover:opacity-90"
        >
          Explorer l’annuaire neutre
        </Link>
        <Link
          href="/confidentialite"
          className="font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
        >
          Lire la politique de protection des mineurs
        </Link>
      </div>
    </article>
  );
}
