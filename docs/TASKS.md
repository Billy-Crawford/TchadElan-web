# Tâches — TchadElan Web (`web/`)

**Avancement V1 Web** : `3 / 6` jalons terminés (Jalon W1 complet, Jalon W2 à démarrer).

## Jalon W1 — Fondation, Vitrine SSR, Consentement parental & Légal
- [x] `V1-WEB-01` — Fondation Next.js 16 (App Router) + TypeScript strict + Tailwind v4 + Design System Atelier (clair par défaut + sombre) + client API DRF typé + documentation vivante `web/docs/`.
- [x] `V1-WEB-02` — Vitrine publique SSR (`/`), annuaire neutre interactif (`/annuaire` : Filières, Métiers, Écoles + recherche/filtres/détail sourcé) et charte de neutralité (`/neutralite`).
- [x] `V1-OPS-04` & `EF-16` — Page de consentement parental (`/parent-consent?token=...` → `POST /api/v1/contacts/consent/confirm/`) et pages légales (`/cgu`, `/confidentialite`, `/mentions-legales`).

## Jalon W2 — Back-office d'administration (`/admin`)
- [ ] `V1-WEB-03` — Authentification Admin (`/admin/login`) + Tableau de bord KPI & suivi des coûts IA (`EF-24`).
- [ ] `V1-WEB-04` — CRUD éditorial & workflow `draft → verified → published` pour Filières, Métiers, Écoles, Articles (`EF-20` à `EF-22`) + file des questions sans réponse (`EF-23`).
- [ ] `V1-WEB-05` — Journal des demandes de mise en relation, suivi consentement parental & transmission (`EF-25`) + gestion des comptes admin RBAC (`EF-26`).
