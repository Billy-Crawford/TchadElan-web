import { Suspense } from "react";
import type { Metadata } from "next";

import { ParentalConsentClient } from "@/components/ParentalConsentClient";

export const metadata: Metadata = {
  title: "Consentement parental",
  description:
    "Validation parentale sécurisée avant toute transmission d'une demande de mise en relation pour un élève mineur sur TchadElan.",
  robots: { index: false, follow: false },
};

export default function ParentalConsentPage() {
  return (
    <article className="mx-auto max-w-2xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Protection des mineurs · EF-16
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
          Validation du parent ou tuteur légal
        </h1>
      </header>

      <Suspense
        fallback={
          <div className="border-y border-[var(--line)] py-8 text-sm text-[var(--muted)]">
            Vérification du lien en cours…
          </div>
        }
      >
        <ParentalConsentClient />
      </Suspense>
    </article>
  );
}
