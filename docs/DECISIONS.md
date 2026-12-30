# Décisions d'architecture — TchadElan Web (`web/`)

## WEB-ADR-001 — Stack Next.js 16 App Router + Direction C (Atelier) + Client API DRF
- **Date** : 2026-12-30
- **Statut** : Adoptée
- **Contexte** : Le portail Web doit servir à la fois la vitrine SEO/SSR publique (légère pour les connexions mobiles au Tchad), la page critique de validation parentale `EF-16` (`/parent-consent?token=...`), les pages légales et le futur back-office Admin (`/admin`).
- **Décision** :
  - Utiliser **Next.js 16 (App Router) + TypeScript strict + Tailwind CSS v4** sans librairie UI lourde (zéro MUI/Chakra/Shadcn bloat).
  - Adopter le Design System **Direction C — Atelier** aligné sur l'app mobile : clair `#FAF8F4` par défaut, sombre `#11161C` activable, typographie serif éditoriale, zéro forme géométrique IA.
  - Consommer directement l'API REST DRF existante (`NEXT_PUBLIC_API_BASE_URL`, défaut `https://tchadelan-api.onrender.com`) avec tolérance au cold-start Render (timeout 45s) et fallback SSR sûr si l'API est temporairement indisponible au build.
- **Conséquences** : Bundle très léger, SEO natif, zéro duplication de logique métier, et compatibilité immédiate avec Vercel ou Render Static/Node.

## WEB-ADR-002 — Surface d'administration non exposée publiquement & En-têtes de sécurité HTTP
- **Date** : 2026-12-30
- **Statut** : Adoptée
- **Contexte** : Afficher un bouton « Admin » dans le header ou le footer d'un portail destiné aux lycéens et parents crée de la confusion et expose inutilement la page de connexion admin aux bots et tentatives de brute-force.
- **Décision** :
  - Ne jamais lier `/admin` depuis la navigation publique (`SiteHeader`, `SiteFooter`) ; l'équipe y accède par URL directe (ou sous-domaine dédié en production).
  - Bloquer l'indexation de `/admin` et `/parent-consent` via `robots.ts` et l'en-tête HTTP `X-Robots-Tag: noindex, nofollow`.
  - Ajouter les en-têtes de sécurité HTTP dans `next.config.ts` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`), en complément du RBAC serveur et du rate-limiting Django DRF.

## WEB-ADR-003 — Session Admin RAM volatile, Idle Timeout 15 min, CSP/HSTS & Purge token parental
- **Date** : 2026-12-30
- **Statut** : Adoptée
- **Contexte** : Le stockage d'un JWT admin en `sessionStorage` maintenait la connexion après rechargement et exposait le jeton en cas de XSS. Par ailleurs, le jeton `?token=` de `/parent-consent` restait visible dans l'historique navigateur.
- **Décision** :
  - **Zéro persistance navigateur** pour le back-office : jeton conservé uniquement en mémoire volatile React (`useState`), purge proactive de toute ancienne clé `sessionStorage`/`localStorage`, révocation serveur (`POST /api/v1/auth/logout/`) dès sortie de `/admin` ou après **15 minutes d'inactivité**.
  - **Anti-énumération & révocation immédiate** : tout compte non-admin qui tente de se connecter sur `/admin` voit son jeton immédiatement révoqué côté serveur avec un message générique.
  - **Durcissement HTTP (`next.config.ts`)** : `poweredByHeader: false`, `Content-Security-Policy` stricte, `Strict-Transport-Security` (HSTS), `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Cache-Control: no-store` sur `/admin` et `/parent-consent`, `Referrer-Policy: no-referrer` sur `/parent-consent`.
  - **Nettoyage d'URL** : `window.history.replaceState` retire `?token=...` de l'URL dès chargement de `/parent-consent`.

## WEB-ADR-004 — Cloisonnement strict Portail Public / Console Admin (`APP_MODE`) & 2FA obligatoire
- **Date** : 2026-12-30
- **Statut** : Adoptée
- **Contexte** : Le portail public destiné aux lycéens et la console d'administration ne doivent partager ni navigation ni surface exposée en production.
- **Décision** :
  - Séparer les layouts via Next.js Route Groups `(public)/` et `(admin)/`.
  - Ajouter `src/proxy.ts` piloté par `APP_MODE` (`public` par défaut en production → `/admin*` renvoie `404` ; `admin` pour le déploiement dédié `admin.tchadelan.td` → redirige toute route publique vers `/admin`).
  - Imposer la double authentification 2FA par code e-mail 6 chiffres (`/api/v1/auth/admin/login/` + `/api/v1/auth/admin/verify-2fa/`) sur la console admin.
