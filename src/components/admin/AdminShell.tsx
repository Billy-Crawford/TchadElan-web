"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { ApiError } from "@/lib/api";
import {
  adminLoginStep1,
  adminLogout,
  adminVerify2FA,
  confirmPasswordReset,
  purgeLegacyBrowserStorage,
  requestPasswordReset,
  type AdminLoginChallenge,
  type AdminSession,
} from "@/lib/admin-api";
import { ContactsSection } from "./ContactsSection";
import { EditorialSection } from "./EditorialSection";
import { OverviewSection } from "./OverviewSection";
import { UnansweredSection } from "./UnansweredSection";
import { UsersAuditSection } from "./UsersAuditSection";

type AdminTab = "overview" | "editorial" | "unanswered" | "contacts" | "users";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes d'inactivité max

const ADMIN_TABS: Array<{ id: AdminTab; label: string; adminOnly?: boolean }> = [
  { id: "overview", label: "Vue d’ensemble", adminOnly: true },
  { id: "editorial", label: "Éditorial" },
  { id: "unanswered", label: "Questions IA (EF-23)" },
  { id: "contacts", label: "Mises en relation", adminOnly: true },
  { id: "users", label: "Comptes & Audit", adminOnly: true },
];

export function AdminShell() {
  // Session strictement en RAM (jamais en localStorage/sessionStorage) :
  // chaque visite ou rechargement impose une authentification 2FA explicite.
  const [session, setSession] = useState<AdminSession | null>(null);
  const sessionRef = useRef<AdminSession | null>(null);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState<AdminLoginChallenge | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  useEffect(() => {
    purgeLegacyBrowserStorage();
  }, []);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    return () => {
      if (sessionRef.current) {
        void adminLogout(sessionRef.current);
        sessionRef.current = null;
      }
    };
  }, []);

  // Déconnexion automatique après 15 min d'inactivité
  useEffect(() => {
    if (!session) return;

    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const current = sessionRef.current;
        setSession(null);
        setChallenge(null);
        setOtpCode("");
        setLoginError(
          "Session verrouillée après 15 minutes d’inactivité. Veuillez vous reconnecter.",
        );
        if (current) {
          void adminLogout(current);
        }
      }, IDLE_TIMEOUT_MS);
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
    ];
    events.forEach((evt) =>
      window.addEventListener(evt, resetTimer, { passive: true }),
    );
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [session]);

  const handleUnauthorized = useCallback(() => {
    const current = sessionRef.current;
    setSession(null);
    setChallenge(null);
    setOtpCode("");
    setLoginError("Votre session a expiré. Veuillez vous reconnecter.");
    if (current) {
      void adminLogout(current);
    }
  }, []);

  async function handleStep1(e: FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password || submitting) return;
    setSubmitting(true);
    setLoginError(null);
    try {
      const nextChallenge = await adminLoginStep1(identifier, password);
      setChallenge(nextChallenge);
      setPassword("");
      setOtpCode("");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          setLoginError(err.message);
        } else {
          setLoginError(err.message);
        }
      } else {
        setLoginError("Connexion impossible. Vérifiez vos identifiants.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStep2(e: FormEvent) {
    e.preventDefault();
    if (!challenge || otpCode.trim().length !== 6 || submitting) return;
    setSubmitting(true);
    setLoginError(null);
    try {
      const nextSession = await adminVerify2FA(challenge.challenge_id, otpCode);
      setSession(nextSession);
      setChallenge(null);
      setOtpCode("");
      setActiveTab(
        nextSession.user.role === "content_editor" ? "editorial" : "overview",
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setLoginError(err.message);
      } else {
        setLoginError("Impossible de vérifier le code 2FA.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetRequest(e: FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || submitting) return;
    setSubmitting(true);
    setLoginError(null);
    setInfoMessage(null);
    try {
      const res = await requestPasswordReset(identifier);
      setResetCodeSent(true);
      setInfoMessage(res.detail);
    } catch (err) {
      setLoginError(
        err instanceof ApiError
          ? err.message
          : "Impossible d’envoyer le code de réinitialisation.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetConfirm(e: FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || resetCode.length !== 6 || !newPassword || submitting) {
      return;
    }
    setSubmitting(true);
    setLoginError(null);
    try {
      const res = await confirmPasswordReset(identifier, resetCode, newPassword);
      setResetMode(false);
      setResetCodeSent(false);
      setResetCode("");
      setNewPassword("");
      setPassword("");
      setInfoMessage(res.detail);
    } catch (err) {
      setLoginError(
        err instanceof ApiError
          ? err.message
          : "Impossible de réinitialiser le mot de passe.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    const current = session;
    setSession(null);
    setChallenge(null);
    setOtpCode("");
    setLoginError(null);
    if (current) {
      await adminLogout(current);
    }
  }

  if (!session) {
    return (
      <section className="mx-auto max-w-md px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Back-office TchadElan ·{" "}
          {resetMode ? "Réinitialisation sécurisée" : "Double authentification (2FA)"}
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)]">
          {resetMode
            ? resetCodeSent
              ? "Définir un nouveau mot de passe"
              : "Mot de passe oublié"
            : challenge
              ? "Code de vérification"
              : "Authentification requise"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          {resetMode
            ? resetCodeSent
              ? "Saisissez le code à 6 chiffres reçu par e-mail ainsi que votre nouveau mot de passe."
              : "Indiquez votre adresse e-mail administrateur pour recevoir un code à usage unique valable 15 minutes."
            : challenge
              ? challenge.detail
              : "Accès réservé aux administrateurs et éditeurs habilités. Par sécurité, chaque connexion exige un code à 6 chiffres envoyé par e-mail et n’est jamais mémorisée dans le navigateur."}
        </p>

        {infoMessage ? (
          <p className="mt-5 border-l-2 border-[var(--sage)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--ink)]">
            {infoMessage}
          </p>
        ) : null}

        {resetMode ? (
          !resetCodeSent ? (
            <form
              onSubmit={(e) => void handleResetRequest(e)}
              autoComplete="off"
              className="mt-8 space-y-5"
            >
              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Adresse e-mail
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="off"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@tchadelan.td"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)]"
                />
              </div>

              {loginError ? (
                <p
                  role="alert"
                  className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-3.5 py-2.5 text-xs text-[var(--error-fg)]"
                >
                  {loginError}
                </p>
              ) : null}

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? "Envoi en cours…" : "Envoyer le code par e-mail"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setLoginError(null);
                    setInfoMessage(null);
                  }}
                  className="text-xs font-medium text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
                >
                  Retour à la connexion
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={(e) => void handleResetConfirm(e)}
              autoComplete="off"
              className="mt-8 space-y-5"
            >
              <div>
                <label
                  htmlFor="reset-code"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Code à 6 chiffres
                </label>
                <input
                  id="reset-code"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(e) =>
                    setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  className="tabular-nums mt-1.5 h-12 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-4 text-center text-xl font-bold tracking-[0.35em] text-[var(--ink)]"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Nouveau mot de passe (8 caractères min.)
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)]"
                />
              </div>

              {loginError ? (
                <p
                  role="alert"
                  className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-3.5 py-2.5 text-xs text-[var(--error-fg)]"
                >
                  {loginError}
                </p>
              ) : null}

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={submitting || resetCode.length !== 6}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {submitting
                    ? "Enregistrement…"
                    : "Enregistrer le nouveau mot de passe"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setResetCodeSent(false);
                    setResetCode("");
                    setNewPassword("");
                    setLoginError(null);
                  }}
                  className="text-xs font-medium text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
                >
                  Annuler
                </button>
              </div>
            </form>
          )
        ) : !challenge ? (
          <form
            onSubmit={(e) => void handleStep1(e)}
            autoComplete="off"
            className="mt-8 space-y-5"
          >
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Adresse e-mail
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="off"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@tchadelan.td"
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Mot de passe
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setResetCodeSent(false);
                    setLoginError(null);
                    setInfoMessage(null);
                  }}
                  className="text-xs font-medium text-[var(--cobalt)] underline-offset-4 hover:underline"
                >
                  Mot de passe oublié ?
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)]"
              />
            </div>

            {loginError ? (
              <p
                role="alert"
                className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-3.5 py-2.5 text-xs text-[var(--error-fg)]"
              >
                {loginError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Envoi du code 2FA…" : "Recevoir le code 2FA"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => void handleStep2(e)}
            autoComplete="off"
            className="mt-8 space-y-5"
          >
            <div>
              <label
                htmlFor="admin-otp"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Code à 6 chiffres (valable 5 minutes)
              </label>
              <input
                id="admin-otp"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                autoComplete="one-time-code"
                required
                value={otpCode}
                onChange={(e) =>
                  setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="tabular-nums mt-1.5 h-12 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-4 text-center text-xl font-bold tracking-[0.35em] text-[var(--ink)]"
              />
            </div>

            {loginError ? (
              <p
                role="alert"
                className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-3.5 py-2.5 text-xs text-[var(--error-fg)]"
              >
                {loginError}
              </p>
            ) : null}

            <div className="flex flex-col gap-3">
              <button
                type="submit"
                disabled={submitting || otpCode.length !== 6}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Vérification…" : "Valider et ouvrir la console"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setChallenge(null);
                  setOtpCode("");
                  setLoginError(null);
                }}
                className="text-xs font-medium text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
              >
                Recommencer la connexion
              </button>
            </div>
          </form>
        )}
      </section>
    );
  }

  const isEditorOnly = session.user.role === "content_editor";
  const visibleTabs = ADMIN_TABS.filter((t) => !isEditorOnly || !t.adminOnly);
  const currentTab: AdminTab = visibleTabs.some((t) => t.id === activeTab)
    ? activeTab
    : visibleTabs[0].id;

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Back-office TchadElan · {session.user.role} · Session 2FA volatile
          </p>
          <h1 className="font-serif-editorial mt-2 text-3xl font-bold tracking-tight text-[var(--ink)]">
            Pilotage éditorial &amp; opérations
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Connecté en tant que {session.user.first_name}{" "}
            {session.user.last_name} ({session.user.email})
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="inline-flex h-9 items-center self-start rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)] sm:self-auto"
        >
          Verrouiller &amp; déconnecter
        </button>
      </header>

      <nav
        aria-label="Sections du back-office"
        className="flex items-center gap-6 overflow-x-auto border-b border-[var(--line)]"
      >
        {visibleTabs.map((tab) => {
          const selected = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-colors ${
                selected
                  ? "border-[var(--ink)] text-[var(--ink)]"
                  : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {currentTab === "overview" ? (
        <OverviewSection
          token={session.access}
          onUnauthorized={handleUnauthorized}
        />
      ) : null}

      {currentTab === "editorial" ? (
        <EditorialSection
          token={session.access}
          onUnauthorized={handleUnauthorized}
        />
      ) : null}

      {currentTab === "unanswered" ? (
        <UnansweredSection
          token={session.access}
          onUnauthorized={handleUnauthorized}
        />
      ) : null}

      {currentTab === "contacts" ? (
        <ContactsSection
          token={session.access}
          onUnauthorized={handleUnauthorized}
        />
      ) : null}

      {currentTab === "users" ? (
        <UsersAuditSection
          token={session.access}
          currentRole={session.user.role}
          currentUserId={session.user.id}
          onUnauthorized={handleUnauthorized}
        />
      ) : null}
    </div>
  );
}
