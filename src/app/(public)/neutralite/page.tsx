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
    <article className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="max-w-2xl pb-10">
        <p className="inline-block border-b-2 border-[var(--ochre)] pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ochre)]">
          Charte éditoriale · EF-02
        </p>
        <h1 className="font-serif-editorial mt-4 text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
          Charte de neutralité et de fiabilité
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
          L’orientation d’un lycéen engage son avenir et celui de sa famille.
          TchadElan applique cinq règles non négociables pour garantir une
          information fiable et impartiale.
        </p>
      </header>

      <ol className="space-y-4">
        {COMMITMENTS.map((item) => (
          <li key={item.number} className="atelier-card rounded-xl p-6 sm:p-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-6">
              <span className="font-serif-editorial tabular-nums text-2xl font-bold text-[var(--cobalt)]">
                {item.number}
              </span>
              <div>
                <h2 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {item.body}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap items-center gap-4 text-sm">
        <Link
          href="/annuaire"
          className="inline-flex h-11 items-center rounded-full bg-[var(--ink)] px-6 font-semibold text-[var(--bg)] hover:opacity-90"
        >
          Explorer l’annuaire neutre
        </Link>
        <Link
          href="/confidentialite"
          className="font-semibold text-[var(--cobalt)] underline-offset-4 hover:underline"
        >
          Lire la politique de protection des mineurs →
        </Link>
      </div>
    </article>
  );
}
