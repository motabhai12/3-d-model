# 3D Studio Portfolio (Sculta + Three.js + Vercel)

A static 3D portfolio site that compiles your parametric `Sculta-Pipe` models and drop-in `.sculta` / `.glb` files into an interactive Three.js PBR gallery ready to deploy on Vercel.

## Adding a New Model

Every model added to either location automatically appears in the portfolio on the next build:

1. **Drop-in script or mesh (`custom-models/`)**:
   - Place a `.sculta` file (e.g. `custom-models/bracket.sculta`) or a `.glb` file (`custom-models/chair.glb`) in `custom-models/`.
2. **Full parametric module (`src/models/*.mjs`)**:
   - Export `meta` (`id`, `title`, `category`, `description`, `unit`, optional `hasBlueprint`, `hasCutaway`, `viewerConfig`) and `buildScript(opts)`.
   - See `src/models/bedroom.mjs` and `src/models/mounting-flange.mjs` for examples.

## Local Build & Preview

```bash
npm run build
npm run view
```

Open `http://127.0.0.1:3000`.

## Deploy to Vercel

- **GitHub + Vercel**: Push this repository to GitHub and import it in Vercel. `vercel.json` automatically runs `npm run build` and serves `dist/`.
- **Vercel CLI**:
  ```bash
  npx vercel --prod
  ```
