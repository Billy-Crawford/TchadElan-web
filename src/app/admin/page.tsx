import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Administration",
  description: "Espace d'administration et de modération éditoriale TchadElan.",
  robots: { index: false, follow: false },
};

export default function AdminEntryPage() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
        Back-office TchadElan
      </p>
      <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
        Espace administration éditoriale
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
        Cet espace est réservé aux administrateurs et rédacteurs habilités
        (tableau de bord KPI &amp; coûts IA, workflow éditorial brouillon →
        vérifié → publié, questions sans réponse, journal des mises en relation
        et gestion des comptes).
      </p>

      <div className="mt-8 border-t border-[var(--line)] pt-6 text-sm text-[var(--muted)]">
        <p>
          Le portail de connexion et les écrans d’administration complets sont
          en cours de déploiement (Jalon W2).
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href="/annuaire"
            className="inline-flex h-10 items-center rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] hover:opacity-90"
          >
            Consulter l’annuaire public
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
          >
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </section>
  );
}
