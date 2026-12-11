import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadSculta } from "sculta-3d";
import { buildBedroomScript } from "./room-script.mjs";

const OUTPUT_DIR = resolve("output");

/**
 * Build the full 3D bedroom model (with ceiling & ceiling fan) for the interactive
 * GLB viewer, plus a cutaway 4-view studio PNG render for quick inspection.
 */
async function main() {
  const engine = await loadSculta();
  await mkdir(OUTPUT_DIR, { recursive: true });

  // 1. Full room scene -> bedroom.glb
  const fullSession = engine.createSession();
  try {
    fullSession.setUnit("mm");
    const fullObs = fullSession.eval(buildBedroomScript({ cutaway: false }), {
      strict: true,
      unit: "mm",
    });
    if (!fullObs.ok) {
      throw new Error(`Full bedroom build failed:\n${fullObs.text}`);
    }

    const partNames = Object.keys(fullObs.parts);
    const nonWatertight = partNames.filter((name) => !fullObs.parts[name].watertight);
    console.log(
      `Built full 3D bedroom in ${fullObs.elapsed_ms.toFixed(1)} ms (${partNames.length} parts, non-watertight: ${nonWatertight.length})`
    );
    if (nonWatertight.length > 0) {
      console.warn("Non-watertight parts:", nonWatertight);
    }

    const glb = fullSession.exportSceneBytes("glb");
    await writeFile(resolve(OUTPUT_DIR, "bedroom.glb"), glb);
    console.log(`Saved ${resolve(OUTPUT_DIR, "bedroom.glb")} (${glb.byteLength} bytes)`);
  } finally {
    fullSession.free();
  }

  // 2. Cutaway studio preview -> bedroom_cutaway.png
  const cutawaySession = engine.createSession();
  try {
    cutawaySession.setUnit("mm");
    const cutObs = cutawaySession.eval(buildBedroomScript({ cutaway: true }), {
      strict: true,
      unit: "mm",
    });
    if (!cutObs.ok) {
      throw new Error(`Cutaway bedroom build failed:\n${cutObs.text}`);
    }
    const png = cutawaySession.exportScenePngBytes(1024, "quad");
    await writeFile(resolve(OUTPUT_DIR, "bedroom_cutaway.png"), png);
    console.log(`Saved ${resolve(OUTPUT_DIR, "bedroom_cutaway.png")} (${png.byteLength} bytes)`);
  } finally {
    cutawaySession.free();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
