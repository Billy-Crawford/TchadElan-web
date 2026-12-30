"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  ApiError,
  confirmParentalConsent,
  type ParentalConsentResult,
} from "@/lib/api";
import { formatFrenchDate } from "@/lib/formatters";

export function ParentalConsentClient() {
  const searchParams = useSearchParams();
  const [token] = useState(() => (searchParams.get("token") || "").trim());

  // Retire immédiatement le secret ?token=... de la barre d'adresse et de l'historique
  useEffect(() => {
    if (token && typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", "/parent-consent");
    }
  }, [token]);

  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ParentalConsentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (!token || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await confirmParentalConsent(token);
      setConfirmed(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          "Impossible d’enregistrer votre validation pour le moment. Réessayez dans quelques instants.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="border-y border-[var(--line)] py-8">
        <p className="text-base font-semibold text-[var(--ink)]">
          Lien de validation incomplet
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Cette page s’ouvre à partir du lien sécurisé envoyé par e-mail au
          parent ou tuteur légal lorsqu’un élève mineur prépare une demande de
          mise en relation dans l’application TchadElan.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block text-sm font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
        >
          Retourner à l’accueil
        </Link>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div
        role="status"
        className="border-y border-[var(--line)] py-8"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--sage)]">
          Consentement enregistré
        </p>
        <h2 className="font-serif-editorial mt-2 text-2xl font-bold text-[var(--ink)]">
          Votre autorisation parentale est confirmée.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          L’équipe TchadElan peut désormais transmettre la demande de mise en
          relation à l’établissement choisi par votre enfant.
        </p>

        <dl className="mt-6 space-y-2 border-t border-[var(--line)] pt-5 text-sm">
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold text-[var(--ink)]">Parent / tuteur :</dt>
            <dd className="text-[var(--muted)]">{confirmed.parent_name}</dd>
          </div>
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold text-[var(--ink)]">Adresse e-mail :</dt>
            <dd className="text-[var(--muted)]">{confirmed.parent_email}</dd>
          </div>
          {confirmed.granted_at ? (
            <div className="flex flex-wrap gap-2">
              <dt className="font-semibold text-[var(--ink)]">Date de validation :</dt>
              <dd className="text-[var(--muted)]">
                {formatFrenchDate(confirmed.granted_at)}
              </dd>
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold text-[var(--ink)]">Version du consentement :</dt>
            <dd className="text-[var(--muted)]">{confirmed.consent_version}</dd>
          </div>
        </dl>

        <p className="mt-6 text-xs text-[var(--muted)]">
          Vous pouvez fermer cette page. Pour toute demande de retrait ou de
          suppression de données, consultez la{" "}
          <Link
            href="/confidentialite"
            className="text-[var(--cobalt)] underline underline-offset-4"
          >
            politique de confidentialité
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="border-y border-[var(--line)] py-8">
      <h2 className="font-serif-editorial text-2xl font-bold text-[var(--ink)]">
        Confirmer la mise en relation de votre enfant
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
        Votre enfant (mineur) a demandé à entrer en contact avec un établissement
        référencé sur TchadElan. Conformément à notre politique de protection
        des mineurs, aucune information n’est transmise sans votre accord
        explicite.
      </p>

      <div className="mt-6 space-y-2 border-l-2 border-[var(--line-strong)] pl-4 text-sm text-[var(--muted)]">
        <p className="font-semibold text-[var(--ink)]">
          Ce que couvre votre validation :
        </p>
        <ul className="list-disc space-y-1 pl-4">
          <li>
            Transmission encadrée du message et des coordonnées de contact
            nécessaires uniquement à l’établissement concerné.
          </li>
          <li>
            Horodatage et traçabilité de votre accord (aucune création de compte
            requise).
          </li>
          <li>
            Aucune vente de données, aucune publicité, aucune garantie
            d’admission.
          </li>
        </ul>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] p-4 text-sm text-[var(--error-fg)]"
        >
          {error}
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting
            ? "Enregistrement en cours…"
            : "Je confirme en tant que parent ou tuteur légal"}
        </button>

        <Link
          href="/confidentialite"
          className="text-sm font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
        >
          Consulter la politique de protection des mineurs
        </Link>
      </div>
    </div>
  );
}
