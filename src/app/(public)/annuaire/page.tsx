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
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="max-w-2xl pb-8">
        <p className="inline-block border-b-2 border-[var(--cobalt)] pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--cobalt)]">
          Catalogue vérifié
        </p>
        <h1 className="font-serif-editorial mt-4 text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
          Annuaire neutre d’orientation
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          Comparez les filières, les débouchés professionnels et les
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
