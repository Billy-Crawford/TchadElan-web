# Journal des modifications — TchadElan Web (`web/`)

## 2026-12-30 — Jalon W1 : Fondation, Vitrine SSR, Annuaire, Consentement parental & Pages légales
- Initialisation de `web/` sous Next.js `16.5.3`, React `19.3.1`, TypeScript strict et Tailwind CSS `4.3.3`.
- Application du Design System **Direction C — Atelier** (fond ivoire `#FAF8F4` par défaut + mode sombre ardoise `#11161C` via `ThemeToggle`, typographie éditoriale serif, filets fins `1px`, zéro tic géométrique IA).
- Implémentation du client API typé (`src/lib/api.ts`) branché sur `https://tchadelan-api.onrender.com` avec timeout 45s (compatible réveil Render) et gestion d'erreurs propre.
- Création des pages publiques : `/` (vitrine SSR), `/annuaire` (Filières, Métiers, Écoles avec filtres, recherche, détail sourcé et 4 états UI), `/neutralite` (`EF-02`), `/parent-consent` (`EF-16`), `/cgu`, `/confidentialite`, `/mentions-legales`, et entrée `/admin`.
- Intégration des logos officiels TchadElan dans `public/images/` et création de `web/AGENTS.md`, `web/README.md` et `web/docs/`.

## 2026-12-30 — Jalon W2 : Back-office d'administration (`/admin`)
- Création du client API admin typé (`src/lib/admin-api.ts`) avec session `sessionStorage`, contrôle RBAC (`content_editor`, `admin`, `super_admin`) et déconnexion avec révocation refresh token.
- Implémentation des 5 modules du back-office dans `src/components/admin/` (Design Direction C Atelier) :
  - `OverviewSection.tsx` (`EF-24`) : KPIs élèves, complétion test d'orientation, catalogue publié, fiches à actualiser, questions IA, coût LLM cumulé USD et réindexation RAG en un clic.
  - `EditorialSection.tsx` (`EF-20`–`EF-22`) : gestion Filières/Métiers/Écoles, filtre par statut, création de brouillons et transitions `Vérifier` / `Publier`.
  - `UnansweredSection.tsx` (`EF-23`) : file des questions IA sans réponse avec filtre statut et note de résolution éditoriale.
  - `ContactsSection.tsx` (`EF-25`) : journal des mises en relation, statut du consentement élève et parental, transmission à l'école et suivi des statuts (dont double confirmation d'inscription).
  - `UsersAuditSection.tsx` (`EF-26`) : comptes utilisateurs, changement de rôle RBAC (Super-Admin uniquement) et journal d'audit récent.
- Validation complète : `npm run lint` (`0` erreur), `npx tsc --noEmit` (`0` erreur) et `npm run build` (`11/11` pages).

## 2026-12-30 — Durcissement sécurité Web (retrait des liens Admin publics, robots.txt & headers HTTP)
- Suppression de tout lien `/admin` visible dans l'interface publique (`SiteHeader.tsx` et `SiteFooter.tsx`) : l'accès au back-office se fait uniquement par URL directe connue de l'équipe.
- Ajout de `src/app/robots.ts` (`Disallow: /admin`, `/parent-consent`) et des en-têtes HTTP de sécurité dans `next.config.ts` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex, nofollow`).
- Durcissement OWASP complet (`WEB-ADR-003`) : suppression totale de `sessionStorage`/`localStorage` pour le JWT admin (session 100 % RAM volatile, authentification exigée à chaque ouverture/rechargement, verrouillage auto après 15 min d'inactivité, révocation serveur à la sortie de `/admin` et sur tentative non-admin), ajout CSP/HSTS/COOP/CORP/`Cache-Control: no-store`/`poweredByHeader: false`, `Referrer-Policy: no-referrer` et nettoyage d'URL `history.replaceState` sur `/parent-consent`.
- Séparation stricte Public / Admin (`WEB-ADR-004`) : Route Groups isolés `(public)/` et `(admin)/`, `src/proxy.ts` (`APP_MODE=public|admin|both`, défaut fail-closed `public` en prod → 404 sur `/admin*`), et authentification 2FA 2 étapes obligatoire dans `AdminShell.tsx`.
- Enrichissement visuel **Atelier Vivant** (`globals.css`, `SiteHeader`, `SiteFooter`, `/`, `/annuaire`, `/neutralite`) : hero asymétrique + carnet chiffré à filet Cobalt, bandeau pleine largeur Encre profonde (`#131C2B`) avec accents Ocre doré, grilles de cartes éditoriales nettes et badges Sauge/Cobalt/Ocre, zéro tic IA.
