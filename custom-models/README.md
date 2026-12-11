# Drop-In Models Folder

Any `.sculta` script or `.glb` file placed in this folder is automatically discovered by `npm run build` and added to the portfolio site (`dist/manifest.json`).

- **`.sculta` file**: Compiled with `sculta-3d` (watertight check, `.glb` export, and 4-view `.png` studio preview).
- **`.glb` file**: Copied directly into the portfolio and displayed in the interactive Three.js 3D viewer.

For full metadata, custom camera presets, or CAD blueprints, add a `.mjs` module in `src/models/` instead.
