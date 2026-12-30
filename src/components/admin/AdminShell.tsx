"use client";

import { useCallback, useState, useSyncExternalStore, type FormEvent } from "react";

import { ApiError } from "@/lib/api";
import {
  adminLogin,
  adminLogout,
  clearStoredSession,
  loadStoredSession,
  type AdminSession,
} from "@/lib/admin-api";
import { ContactsSection } from "./ContactsSection";
import { EditorialSection } from "./EditorialSection";
import { OverviewSection } from "./OverviewSection";
import { UnansweredSection } from "./UnansweredSection";
import { UsersAuditSection } from "./UsersAuditSection";

type AdminTab = "overview" | "editorial" | "unanswered" | "contacts" | "users";

const ADMIN_TABS: Array<{ id: AdminTab; label: string; adminOnly?: boolean }> = [
  { id: "overview", label: "Vue d’ensemble", adminOnly: true },
  { id: "editorial", label: "Éditorial" },
  { id: "unanswered", label: "Questions IA (EF-23)" },
  { id: "contacts", label: "Mises en relation", adminOnly: true },
  { id: "users", label: "Comptes & Audit", adminOnly: true },
];

const sessionListeners = new Set<() => void>();
let cachedSessionRaw: string | null | undefined = undefined;
let cachedSessionObj: AdminSession | null = null;

function subscribeSession(cb: () => void) {
  sessionListeners.add(cb);
  return () => {
    sessionListeners.delete(cb);
  };
}

function getSessionSnapshot(): AdminSession | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem("tchadelan_admin_session");
  if (raw !== cachedSessionRaw) {
    cachedSessionRaw = raw;
    cachedSessionObj = loadStoredSession();
  }
  return cachedSessionObj;
}

function getServerSessionSnapshot(): AdminSession | null {
  return null;
}

function notifySessionChange() {
  cachedSessionRaw = undefined;
  sessionListeners.forEach((fn) => fn());
}

export function AdminShell() {
  const session = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getServerSessionSnapshot,
  );

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const handleUnauthorized = useCallback(() => {
    clearStoredSession();
    notifySessionChange();
    setLoginError("Votre session a expiré. Veuillez vous reconnecter.");
  }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password || submitting) return;
    setSubmitting(true);
    setLoginError(null);
    try {
      const nextSession = await adminLogin(identifier, password);
      notifySessionChange();
      setPassword("");
      setActiveTab(
        nextSession.user.role === "content_editor" ? "editorial" : "overview",
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setLoginError(err.message);
      } else {
        setLoginError("Connexion impossible. Vérifiez vos identifiants.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    if (!session) return;
    await adminLogout(session);
    notifySessionChange();
  }

  if (!session) {
    return (
      <section className="mx-auto max-w-md px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Back-office TchadElan
        </p>
        <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[var(--ink)]">
          Connexion administration
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Accès réservé aux administrateurs et éditeurs de contenu habilités.
        </p>

        <form onSubmit={(e) => void handleLogin(e)} className="mt-8 space-y-5">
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
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin@tchadelan.td"
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[var(--ink)]"
            >
              Mot de passe
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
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
            {submitting ? "Connexion en cours…" : "Se connecter"}
          </button>
        </form>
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
            Back-office TchadElan · {session.user.role}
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
          Déconnexion
        </button>
      </header>

      {/* Navigation par onglets éditoriaux soulignés */}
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
