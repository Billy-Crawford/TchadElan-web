# TchadElan Web

Portail web officiel de la plateforme d'orientation scolaire et universitaire **TchadElan** (vitrine publique SSR, annuaire neutre, consentement parental `EF-16`, pages légales et back-office d'administration éditoriale).

## Stack technique
- **Next.js 16** (App Router, SSR/ISR)
- **React 19** & **TypeScript strict**
- **Tailwind CSS v4** — Design System **Direction C — Atelier** (ivoire clair `#FAF8F4` par défaut + mode sombre ardoise `#11161C`)
- **API Backend** : Django REST Framework (`https://tchadelan-api.onrender.com`)

## Démarrage local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Application accessible sur `http://localhost:3000`.

## Vérification qualité

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Routes V1
- `/` — Vitrine publique éditoriale (SSR + aperçu catalogue vérifié)
- `/annuaire` — Annuaire neutre interactif (Filières, Métiers, Écoles + recherche & filtres zone)
- `/neutralite` — Charte de neutralité éditoriale (`EF-02`)
- `/parent-consent?token=...` — Validation parentale sécurisée (`EF-16`)
- `/cgu`, `/confidentialite`, `/mentions-legales` — Pages légales et protection des mineurs (`V1-OPS-04`)
- `/admin` — Back-office d'administration éditoriale (Jalon W2)
