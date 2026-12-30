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
