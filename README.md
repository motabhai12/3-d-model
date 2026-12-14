# 3D Studio Portfolio (Sculta + Three.js + Blender Skills + Vercel)

A static 3D portfolio site that compiles your parametric `Sculta-Pipe` models and drop-in `.sculta` / `.glb` files into an interactive Three.js PBR gallery with built-in **Cinematic Video Tours**, **WebM Video Recording**, and **VR Walkthroughs**, ready to deploy on Vercel.

## Adding a New Model

Every model added to either location automatically appears in the portfolio on the next build:

1. **Drop-in script or mesh (`custom-models/`)**:
   - Place a `.sculta` file (e.g. `custom-models/bracket.sculta`) or a `.glb` file (`custom-models/chair.glb`) in `custom-models/`.
2. **Full parametric module (`src/models/*.mjs`)**:
   - Export `meta` (`id`, `title`, `category`, `description`, `unit`, optional `hasBlueprint`, `hasCutaway`, `viewerConfig`) and `buildScript(opts)`.
   - See `src/models/bedroom.mjs` and `src/models/mounting-flange.mjs` for examples.

## Video Animations & Blender Skills

- **In Browser (no install required)**: Choose from `Auto Tour`, `Turntable 360°`, `Dolly + Rotate`, `Crane Reveal`, `Slow Zoom`, or `Dynamic Speed-Ramp` in the 3D viewport and click **▶ Video Tour** or **⏺ Record Video** to download a `.webm` clip.
- **Offline Blender Renders (`kevinbadi/blender-skills`)**: Skills are installed in `.agents/skills/`, and [scripts/blender_render_video.py](scripts/blender_render_video.py) renders any exported `.glb` in Blender + `ffmpeg` (requires Blender 4.x/5.x and `ffmpeg` on `PATH`):
  ```bash
  blender --background --python scripts/blender_render_video.py -- --glb dist/models/bedroom.glb --style dolly-rotate --out output/bedroom_dolly.mp4
  ```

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
