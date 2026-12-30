# Mémoire projet — TchadElan Web (`web/`)

## Identité & Repo
- **Dépôt Git autonome** : `git@github.com:Billy-Crawford/TchadElan-web.git` (`main`).
- **Stack** : Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS v4.
- **Backend API** : `https://tchadelan-api.onrender.com` (surchargeable via `NEXT_PUBLIC_API_BASE_URL`).

## Design & Règles non négociables
- **Direction C — Atelier** : ivoire clair `#FAF8F4` par défaut, ardoise sombre `#11161C` activable (`ThemeToggle`, `localStorage`).
- **Zéro tic IA** : pas de points colorés, pas de cercles/triangles/boîtes d'icônes, pas de dégradés, pas d'emojis décoratifs.
- **Consentement parental (`EF-16`)** : route exacte `/parent-consent?token=...` (alignée sur `backend/apps/contacts/services.py`), appelle `POST /api/v1/contacts/consent/confirm/`.
- **Neutralité & Mineurs** : aucun classement sponsorisé ; zéro PII dans les logs.

## État courant (2026-12-30)
- **Jalon W1 & Jalon W2 terminés (100 % Web V1)** : vitrine `/`, annuaire `/annuaire`, charte `/neutralite`, consentement parental `/parent-consent`, légal (`/cgu`, `/confidentialite`, `/mentions-legales`) et back-office complet `/admin` (`EF-20` à `EF-26`).
- **Prochaine étape** : Déploiement sur **Vercel** (`TchadElan-web`) puis mise à jour sur Render de `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS` et `CSRF_TRUSTED_ORIGINS` avec l'URL finale Vercel.
