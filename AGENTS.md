# Charte d'ingénierie — TchadElan Web (`web/`)

## 1. Discipline & Économie de contexte
- Lire [`docs/NAPKIN.md`](docs/NAPKIN.md) et [`docs/TASKS.md`](docs/TASKS.md) en début de session.
- **YAGNI strict** : aucune dépendance ni abstraction spéculative ; priorité au poids léger pour les connexions mobiles au Tchad.

## 2. Design System — Direction C (Atelier)
- Respecter les skills `.agents/skills/atelier-web-craft` et `.agents/skills/nextjs-web-architecture`.
- **Thème clair `#FAF8F4` par défaut**, thème sombre `#11161C` activable via `ThemeToggle`.
- **Zéro tic IA** : aucun point coloré décoratif, aucun cercle/triangle/boîte d'icône, aucun dégradé, aucun emoji décoratif, aucun formulaire enfermé dans une grosse carte.
- Responsivité `360px` → desktop, contraste WCAG AA, et couverture des 4 états (chargement squelette, contenu, vide, erreur/timeout Render).

## 3. Sécurité & Protection des mineurs
- Zéro secret dans `NEXT_PUBLIC_*` et zéro PII dans les logs.
- Validation parentale `EF-16` sur `/parent-consent?token=...` (`POST /api/v1/contacts/consent/confirm/`).
- En Jalon W2 (back-office `/admin`), stocker la session JWT uniquement en cookie `HttpOnly` ou mémoire contrôlée, jamais exposer de données PII dans des URLs.

## 4. Traçabilité & Vérification (obligatoire)
1. Toute évolution → mettre à jour `web/docs/TASKS.md` et `web/docs/CHANGELOG.md` (ainsi que la racine `docs/`).
2. Tout bug → consigner dans `web/docs/ERRORS.md` (`WEB-ERR-XXX`) et résumer dans `web/docs/NAPKIN.md` (`< 150` lignes).
3. Toute décision d'architecture → consigner dans `web/docs/DECISIONS.md` (`WEB-ADR-XXX`).
4. Exécuter `npm run lint`, `npx tsc --noEmit` et `npm run build` après la dernière édition ; ne jamais exécuter `git commit` ni `git push` automatiquement.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
