import { Suspense } from "react";
import type { Metadata } from "next";

import { DirectoryClient } from "@/components/DirectoryClient";

export const metadata: Metadata = {
  title: "Annuaire neutre",
  description:
    "Explorez les filières, métiers et établissements vérifiés pour les lycéens tchadiens au Tchad, en Afrique et en Europe.",
};

export default function DirectoryPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="max-w-2xl pb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Catalogue vérifié
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
          Annuaire neutre d’orientation
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          Consultez les filières, les débouchés professionnels et les
          établissements recensés par l’équipe éditoriale TchadElan.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="py-8 text-sm text-[var(--muted)]">
            Chargement de l’annuaire…
          </div>
        }
      >
        <DirectoryClient />
      </Suspense>
    </div>
  );
}
