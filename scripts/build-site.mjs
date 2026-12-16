import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { basename, extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadSculta } from "sculta-3d";
import { buildModelPdf } from "../public/pdf-export.js";

const ROOT = resolve(".");
const DIST_DIR = resolve(ROOT, "dist");
const MODELS_OUT_DIR = resolve(DIST_DIR, "models");
const SRC_MODELS_DIR = resolve(ROOT, "src/models");
const CUSTOM_MODELS_DIR = resolve(ROOT, "custom-models");
const PUBLIC_DIR = resolve(ROOT, "public");
const THREE_DIR = resolve(ROOT, "node_modules/three");

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function titleFromSlug(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

function summarizeParts(parts) {
  const entries = Object.values(parts);
  let tris = 0;
  let allWatertight = true;
  let minX = Infinity,
    minY = Infinity,
    minZ = Infinity;
  let maxX = -Infinity,
    maxY = -Infinity,
    maxZ = -Infinity;
  let totalVol = 0;

  for (const p of entries) {
    tris += p.tris || 0;
    if (!p.watertight) allWatertight = false;
    totalVol += p.volume || 0;
    if (p.bbox_min && p.bbox_max) {
      minX = Math.min(minX, p.bbox_min[0]);
      minY = Math.min(minY, p.bbox_min[1]);
      minZ = Math.min(minZ, p.bbox_min[2]);
      maxX = Math.max(maxX, p.bbox_max[0]);
      maxY = Math.max(maxY, p.bbox_max[1]);
      maxZ = Math.max(maxZ, p.bbox_max[2]);
    }
  }

  const size =
    Number.isFinite(minX) && Number.isFinite(maxX)
      ? [maxX - minX, maxY - minY, maxZ - minZ]
      : [0, 0, 0];

  return {
    partCount: entries.length,
    tris,
    watertight: allWatertight,
    size,
    volume: totalVol,
  };
}

async function copyThreeVendor() {
  const files = [
    ["build/three.module.js", "vendor/three/build/three.module.js"],
    ["build/three.core.js", "vendor/three/build/three.core.js"],
    ["examples/jsm/controls/OrbitControls.js", "vendor/three/examples/jsm/controls/OrbitControls.js"],
    ["examples/jsm/loaders/GLTFLoader.js", "vendor/three/examples/jsm/loaders/GLTFLoader.js"],
    ["examples/jsm/loaders/HDRLoader.js", "vendor/three/examples/jsm/loaders/HDRLoader.js"],
    ["examples/jsm/environments/RoomEnvironment.js", "vendor/three/examples/jsm/environments/RoomEnvironment.js"],
    ["examples/jsm/lights/RectAreaLightUniformsLib.js", "vendor/three/examples/jsm/lights/RectAreaLightUniformsLib.js"],
    ["examples/jsm/lights/RectAreaLightTexturesLib.js", "vendor/three/examples/jsm/lights/RectAreaLightTexturesLib.js"],
    ["examples/jsm/postprocessing/EffectComposer.js", "vendor/three/examples/jsm/postprocessing/EffectComposer.js"],
    ["examples/jsm/postprocessing/RenderPass.js", "vendor/three/examples/jsm/postprocessing/RenderPass.js"],
    ["examples/jsm/postprocessing/GTAOPass.js", "vendor/three/examples/jsm/postprocessing/GTAOPass.js"],
    ["examples/jsm/postprocessing/OutputPass.js", "vendor/three/examples/jsm/postprocessing/OutputPass.js"],
    ["examples/jsm/postprocessing/Pass.js", "vendor/three/examples/jsm/postprocessing/Pass.js"],
    ["examples/jsm/postprocessing/ShaderPass.js", "vendor/three/examples/jsm/postprocessing/ShaderPass.js"],
    ["examples/jsm/postprocessing/MaskPass.js", "vendor/three/examples/jsm/postprocessing/MaskPass.js"],
    ["examples/jsm/shaders/CopyShader.js", "vendor/three/examples/jsm/shaders/CopyShader.js"],
    ["examples/jsm/shaders/OutputShader.js", "vendor/three/examples/jsm/shaders/OutputShader.js"],
    ["examples/jsm/shaders/GTAOShader.js", "vendor/three/examples/jsm/shaders/GTAOShader.js"],
    ["examples/jsm/shaders/PoissonDenoiseShader.js", "vendor/three/examples/jsm/shaders/PoissonDenoiseShader.js"],
    ["examples/jsm/math/SimplexNoise.js", "vendor/three/examples/jsm/math/SimplexNoise.js"],
    ["examples/jsm/objects/Reflector.js", "vendor/three/examples/jsm/objects/Reflector.js"],
    ["examples/jsm/effects/StereoEffect.js", "vendor/three/examples/jsm/effects/StereoEffect.js"],
    ["examples/jsm/webxr/VRButton.js", "vendor/three/examples/jsm/webxr/VRButton.js"],
    ["examples/jsm/utils/BufferGeometryUtils.js", "vendor/three/examples/jsm/utils/BufferGeometryUtils.js"],
    ["examples/jsm/utils/SkeletonUtils.js", "vendor/three/examples/jsm/utils/SkeletonUtils.js"],
    ["examples/jsm/libs/fflate.module.js", "vendor/three/examples/jsm/libs/fflate.module.js"],
    ["examples/jsm/exporters/USDZExporter.js", "vendor/three/examples/jsm/exporters/USDZExporter.js"],
    ["examples/jsm/exporters/GLTFExporter.js", "vendor/three/examples/jsm/exporters/GLTFExporter.js"],
    ["examples/jsm/exporters/OBJExporter.js", "vendor/three/examples/jsm/exporters/OBJExporter.js"],
    ["examples/jsm/exporters/STLExporter.js", "vendor/three/examples/jsm/exporters/STLExporter.js"],
  ];

  for (const [srcRel, dstRel] of files) {
    const src = resolve(THREE_DIR, srcRel);
    const dst = resolve(DIST_DIR, dstRel);
    await mkdir(resolve(dst, ".."), { recursive: true });
    await cp(src, dst);
  }
}

async function resolvePosterJpegBytes(videos) {
  for (const v of videos || []) {
    if (!v.poster) continue;
    const lower = v.poster.toLowerCase();
    if (!lower.endsWith(".jpg") && !lower.endsWith(".jpeg")) continue;
    const full = resolve(PUBLIC_DIR, v.poster);
    const bytes = await readFile(full).catch(() => null);
    if (bytes && bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
      return new Uint8Array(bytes);
    }
  }
  return null;
}

async function compileScultaModel(engine, { id, title, category, description, unit, hasCutaway, hasBlueprint, videos, viewerConfig, buildScript }) {
  const session = engine.createSession();
  let summary;
  let glbBytes;
  let objBytes = null;
  let stlBytes = null;
  let threemfBytes = null;
  let stepBytes = null;
  let svgText = null;
  let pngBytes = null;

  try {
    session.setUnit(unit || "mm");
    const script = buildScript({ cutaway: false });
    const obs = session.eval(script, { strict: true, unit: unit || "mm" });
    if (!obs.ok) {
      throw new Error(`Model "${id}" failed strict evaluation:\n${obs.text}`);
    }
    summary = summarizeParts(obs.parts);
    glbBytes = session.exportSceneBytes("glb");
    try { objBytes = session.exportSceneBytes("obj"); } catch {}
    try { stlBytes = session.exportSceneBytes("stl"); } catch {}
    try { threemfBytes = session.exportSceneBytes("3mf"); } catch {}
    try { stepBytes = session.exportSceneBytes("step"); } catch {}
    if (hasBlueprint) {
      svgText = session.exportSceneSvg();
    }
    if (!hasCutaway) {
      pngBytes = session.exportScenePngBytes(1024, "quad");
    }
  } finally {
    session.free();
  }

  if (hasCutaway) {
    const cutSession = engine.createSession();
    try {
      cutSession.setUnit(unit || "mm");
      const cutObs = cutSession.eval(buildScript({ cutaway: true }), {
        strict: true,
        unit: unit || "mm",
      });
      if (!cutObs.ok) {
        throw new Error(`Model "${id}" cutaway failed:\n${cutObs.text}`);
      }
      pngBytes = cutSession.exportScenePngBytes(1024, "quad");
    } finally {
      cutSession.free();
    }
  }

  const glbPath = `models/${id}.glb`;
  const previewPath = `models/${id}_preview.png`;
  const blueprintPath = svgText ? `models/${id}_blueprint.svg` : null;
  const objPath = objBytes ? `models/${id}.obj` : null;
  const stlPath = stlBytes ? `models/${id}.stl` : null;
  const threemfPath = threemfBytes ? `models/${id}.3mf` : null;
  const stepPath = stepBytes ? `models/${id}.step` : null;
  const pdfPath = `models/${id}.pdf`;

  await writeFile(resolve(DIST_DIR, glbPath), glbBytes);
  await writeFile(resolve(DIST_DIR, previewPath), pngBytes);
  if (svgText && blueprintPath) {
    await writeFile(resolve(DIST_DIR, blueprintPath), svgText, "utf8");
  }
  if (objBytes && objPath) await writeFile(resolve(DIST_DIR, objPath), objBytes);
  if (stlBytes && stlPath) await writeFile(resolve(DIST_DIR, stlPath), stlBytes);
  if (threemfBytes && threemfPath) await writeFile(resolve(DIST_DIR, threemfPath), threemfBytes);
  if (stepBytes && stepPath) await writeFile(resolve(DIST_DIR, stepPath), stepBytes);

  const posterJpeg = await resolvePosterJpegBytes(videos);
  const pdfBytes = buildModelPdf({
    id,
    title,
    category: category || "3D Model",
    description: description || "",
    unit: unit || "mm",
    stats: summary,
    jpegBytes: posterJpeg,
  });
  await writeFile(resolve(DIST_DIR, pdfPath), pdfBytes);

  console.log(
    `[model] ${id}: ${summary.partCount} parts, ${summary.tris} tris, watertight=${summary.watertight}, glb=${glbBytes.byteLength}B, pdf=${pdfBytes.byteLength}B`
  );

  return {
    id,
    title,
    category: category || "3D Model",
    description: description || "",
    unit: unit || "mm",
    source: "sculta",
    glb: glbPath,
    preview: previewPath,
    blueprint: blueprintPath,
    exports: {
      pdf: pdfPath,
      glb: glbPath,
      obj: objPath,
      stl: stlPath,
      threemf: threemfPath,
      step: stepPath,
      svg: blueprintPath,
      png: previewPath,
    },
    videos: Array.isArray(videos) ? videos : [],
    stats: summary,
    viewerConfig: viewerConfig || null,
  };
}

async function main() {
  const engine = await loadSculta();

  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(MODELS_OUT_DIR, { recursive: true });

  // Copy static frontend files from public/ -> dist/
  await cp(PUBLIC_DIR, DIST_DIR, { recursive: true });

  // Bundle Three.js ESM modules directly into dist/vendor/three/
  await copyThreeVendor();

  const manifestModels = [];

  // 1. Built-in / parametric modules from src/models/*.mjs
  const srcFiles = (await readdir(SRC_MODELS_DIR))
    .filter((f) => f.endsWith(".mjs"))
    .sort();

  for (const file of srcFiles) {
    const mod = await import(pathToFileURL(resolve(SRC_MODELS_DIR, file)).href);
    if (!mod.meta || typeof mod.buildScript !== "function") {
      continue;
    }
    const entry = await compileScultaModel(engine, {
      ...mod.meta,
      buildScript: mod.buildScript,
    });
    manifestModels.push(entry);
  }

  // 2. Drop-in models from custom-models/*.sculta and custom-models/*.glb
  const customExists = await stat(CUSTOM_MODELS_DIR)
    .then((s) => s.isDirectory())
    .catch(() => false);

  if (customExists) {
    const customFiles = (await readdir(CUSTOM_MODELS_DIR)).sort();
    for (const file of customFiles) {
      const ext = extname(file).toLowerCase();
      const base = basename(file, ext);
      const id = slugify(base);
      if (!id) continue;

      if (ext === ".sculta") {
        const scriptText = await readFile(resolve(CUSTOM_MODELS_DIR, file), "utf8");
        const entry = await compileScultaModel(engine, {
          id,
          title: titleFromSlug(id),
          category: "Custom Sculta",
          description: `Generated from custom-models/${file}`,
          unit: "mm",
          hasCutaway: false,
          hasBlueprint: true,
          buildScript: () => scriptText,
        });
        manifestModels.push(entry);
      } else if (ext === ".glb") {
        const bytes = await readFile(resolve(CUSTOM_MODELS_DIR, file));
        const glbPath = `models/${id}.glb`;
        const pdfPath = `models/${id}.pdf`;
        await writeFile(resolve(DIST_DIR, glbPath), bytes);
        const pdfBytes = buildModelPdf({
          id,
          title: titleFromSlug(id),
          category: "Custom GLB",
          description: `Imported 3D asset from custom-models/${file}`,
          unit: "m",
          stats: null,
        });
        await writeFile(resolve(DIST_DIR, pdfPath), pdfBytes);
        console.log(`[custom glb] ${id}: ${bytes.byteLength}B`);
        manifestModels.push({
          id,
          title: titleFromSlug(id),
          category: "Custom GLB",
          description: `Imported 3D asset from custom-models/${file}`,
          unit: "m",
          source: "glb",
          glb: glbPath,
          preview: null,
          blueprint: null,
          exports: {
            pdf: pdfPath,
            glb: glbPath,
          },
          stats: null,
          viewerConfig: null,
        });
      }
    }
  }

  const walkthroughVideos = [];
  for (const m of manifestModels) {
    for (const v of m.videos || []) {
      const videoOnDisk = resolve(PUBLIC_DIR, v.file);
      const videoExists = await stat(videoOnDisk)
        .then((s) => s.isFile() && s.size > 0)
        .catch(() => false);
      if (videoExists) {
        let posterPath = m.preview || null;
        if (v.poster) {
          const customPoster = resolve(PUBLIC_DIR, v.poster);
          const customExists = await stat(customPoster)
            .then((s) => s.isFile() && s.size > 0)
            .catch(() => false);
          if (customExists) posterPath = v.poster;
        }
        walkthroughVideos.push({
          ...v,
          poster: posterPath,
          modelTitle: m.title,
        });
      }
    }
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    models: manifestModels,
    walkthroughVideos,
  };
  await writeFile(resolve(DIST_DIR, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
  console.log(`Portfolio build complete -> dist/ (${manifestModels.length} models, ${walkthroughVideos.length} videos)`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
