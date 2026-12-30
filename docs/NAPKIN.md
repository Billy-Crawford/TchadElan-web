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
- **Jalon W1** : terminé (`/` vitrine SSR, `/annuaire` 3 onglets + détail sourcé, `/neutralite`, `/parent-consent`, `/cgu`, `/confidentialite`, `/mentions-legales`, `/admin` entrée).
- **Prochaine étape (Jalon W2)** : back-office `/admin` complet (`V1-WEB-03` à `V1-WEB-05`).
- **Rappel déploiement** : une fois le site déployé (ex. Vercel), mettre à jour `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS` et `CSRF_TRUSTED_ORIGINS` sur Render pour que les liens e-mail de consentement parental pointent vers le vrai domaine web.
