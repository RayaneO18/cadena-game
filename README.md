# Cadenas

Énigme du cadenas en Next.js (App Router, TypeScript), sans dépendance superflue.

## Installation et lancement

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build statique

```bash
npm run build    # génère le dossier out/
```

## Déploiement

**Vercel** : importer le dépôt GitHub, aucun réglage nécessaire.

**GitHub Pages** : définir le basePath sur le nom du dépôt, puis publier `out/`.

```bash
NEXT_PUBLIC_BASE_PATH=/nom-du-depot npm run build
npx gh-pages -d out --dotfiles
```

Sur GitHub, activer Pages sur la branche `gh-pages`.
