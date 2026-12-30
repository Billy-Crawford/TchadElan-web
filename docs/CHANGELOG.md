# Journal des modifications — TchadElan Web (`web/`)

## 2026-12-30 — Jalon W1 : Fondation, Vitrine SSR, Annuaire, Consentement parental & Pages légales
- Initialisation de `web/` sous Next.js `16.5.3`, React `19.3.1`, TypeScript strict et Tailwind CSS `4.3.3`.
- Application du Design System **Direction C — Atelier** (fond ivoire `#FAF8F4` par défaut + mode sombre ardoise `#11161C` via `ThemeToggle`, typographie éditoriale serif, filets fins `1px`, zéro tic géométrique IA).
- Implémentation du client API typé (`src/lib/api.ts`) branché sur `https://tchadelan-api.onrender.com` avec timeout 45s (compatible réveil Render) et gestion d'erreurs propre.
- Création des pages publiques : `/` (vitrine SSR), `/annuaire` (Filières, Métiers, Écoles avec filtres, recherche, détail sourcé et 4 états UI), `/neutralite` (`EF-02`), `/parent-consent` (`EF-16`), `/cgu`, `/confidentialite`, `/mentions-legales`, et entrée `/admin`.
- Intégration des logos officiels TchadElan dans `public/images/` et création de `web/AGENTS.md`, `web/README.md` et `web/docs/`.
