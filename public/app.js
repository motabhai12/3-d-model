import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { StereoEffect } from "three/addons/effects/StereoEffect.js";
import { VRButton } from "three/addons/webxr/VRButton.js";

const container = document.getElementById("three-container");
const loadingEl = document.getElementById("viewport-loading");
const mediaPreview = document.getElementById("media-preview");
const mediaPreviewImg = document.getElementById("media-preview-img");
const viewerControls = document.getElementById("viewer-controls");
const presetBar = document.getElementById("preset-bar");
const toggleBar = document.getElementById("toggle-bar");
const tabPreview = document.getElementById("tab-preview");
const tabBlueprint = document.getElementById("tab-blueprint");

const btnTour = document.getElementById("btn-tour");
const tourStyleSelect = document.getElementById("tour-style");
const btnRecord = document.getElementById("btn-record");
const btnVrWalk = document.getElementById("btn-vr-walk");
const btnStereo = document.getElementById("btn-stereo");
const webxrSlot = document.getElementById("webxr-slot");
const tourTimeline = document.getElementById("tour-timeline");
const tourScrubber = document.getElementById("tour-scrubber");
const tourTimeEl = document.getElementById("tour-time");
const btnTourStop = document.getElementById("btn-tour-stop");
const controlsNote = document.getElementById("controls-note");

const specCategory = document.getElementById("spec-category");
const specTitle = document.getElementById("spec-title");
const specDesc = document.getElementById("spec-desc");
const statsGrid = document.getElementById("stats-grid");
const btnDownloadGlb = document.getElementById("btn-download-glb");
const btnDownloadSvg = document.getElementById("btn-download-svg");

const modelCountBadge = document.getElementById("model-count-badge");
const filterPillsEl = document.getElementById("filter-pills");
const galleryGridEl = document.getElementById("gallery-grid");

RectAreaLightUniformsLib.init();

// WebGLRenderer with WebXR + PreserveDrawingBuffer-friendly settings & ACES tone mapping
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
container.appendChild(renderer.domElement);

const stereoEffect = new StereoEffect(renderer);
stereoEffect.setEyeSeparation(0.064);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f141e);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const camera = new THREE.PerspectiveCamera(46, 1, 0.01, 120);
const xrRig = new THREE.Group();
xrRig.add(camera);
scene.add(xrRig);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

// Mount WebXR button if browser supports XR
if ("xr" in navigator) {
  const vrBtn = VRButton.createButton(renderer);
  webxrSlot.appendChild(vrBtn);
}

const gridHelper = new THREE.GridHelper(10, 20, 0x3b4863, 0x1e2636);
gridHelper.visible = false;
scene.add(gridHelper);

// Balanced, Physically-Calibrated Architectural Lighting
const hemiLight = new THREE.HemisphereLight(0xf3f6fc, 0x3d362f, 0.38);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.05);
keyLight.position.set(8.5, 5.2, 2.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.015;
scene.add(keyLight);
scene.add(keyLight.target);

const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.25);
fillLight.position.set(-5, 4, -4);
scene.add(fillLight);

const balconyAreaLight = new THREE.RectAreaLight(0xf6f9ff, 0, 2.4, 2.2);
balconyAreaLight.position.set(5.36, 1.2, -1.8);
balconyAreaLight.lookAt(2.5, 1.0, -2.2);
scene.add(balconyAreaLight);

const headboardAreaLight = new THREE.RectAreaLight(0xffc680, 0, 2.55, 1.45);
headboardAreaLight.position.set(4.01, 1.74, -4.16);
headboardAreaLight.lookAt(4.01, 1.5, -2.5);
scene.add(headboardAreaLight);

const warmLights = [
  new THREE.PointLight(0xffcb8c, 0, 5.0, 2.0),
  new THREE.PointLight(0xffc77e, 0, 3.8, 2.0),
  new THREE.PointLight(0xfff4e2, 0, 8.0, 1.8),
];
warmLights[0].position.set(4.0, 1.9, -3.95);
warmLights[1].position.set(2.63, 2.02, -4.02);
warmLights[2].position.set(2.8, 2.52, -2.3);
warmLights.forEach((l) => scene.add(l));

// Exterior Sunlit Skyline Backdrop
const exteriorGroup = new THREE.Group();
exteriorGroup.visible = false;
{
  const skyGeo = new THREE.SphereGeometry(48, 24, 16);
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext("2d");
  const grad = sctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, "#9ec0df");
  grad.addColorStop(0.45, "#d8e6f3");
  grad.addColorStop(0.55, "#ebe8e1");
  grad.addColorStop(1.0, "#c8c4bc");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 16, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
  exteriorGroup.add(new THREE.Mesh(skyGeo, skyMat));

  const towerMat = new THREE.MeshStandardMaterial({
    color: 0xd6d3cc,
    roughness: 0.92,
  });
  const towers = [
    [18, 6, -12, 5, 22, 5],
    [21, 7, -4, 6, 28, 6],
    [19, 5, 3, 5, 20, 6],
    [24, 8, -1, 7, 32, 7],
    [22, 6, 9, 5, 24, 5],
  ];
  for (const [x, y, z, w, h, d] of towers) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
    m.position.set(x, y - 4, z);
    exteriorGroup.add(m);
  }
}
scene.add(exteriorGroup);

// --- Procedural High-Res PBR Texture Library ---
const textureCache = new Map();

function makeCanvas(w, h, drawFn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  return c;
}

function makeRepeatTex(canvas, repeatX, repeatY, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getWoodPlankTextures() {
  if (textureCache.has("oak")) return textureCache.get("oak");
  const colorCanvas = makeCanvas(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#5f584f";
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rowH = h / rows;
    const tones = ["#635b52", "#595249", "#6b6258", "#534c44", "#665e54"];
    for (let r = 0; r < rows; r++) {
      const offset = (r % 3) * 340;
      for (let k = -1; k < 3; k++) {
        const px = k * 512 + offset;
        const py = r * rowH;
        const pw = 512;
        ctx.fillStyle = tones[(r * 3 + k + 5) % tones.length];
        ctx.fillRect(px, py, pw, rowH);
        for (let g = 0; g < 26; g++) {
          ctx.fillStyle = g % 2 === 0 ? "rgba(25,20,16,0.14)" : "rgba(230,220,208,0.06)";
          ctx.fillRect(px, py + ((g * 4.7) % rowH), pw, 1.5);
        }
        ctx.fillStyle = "rgba(20,17,14,0.65)";
        ctx.fillRect(px, py, 2, rowH);
      }
      ctx.fillStyle = "rgba(18,15,12,0.7)";
      ctx.fillRect(0, r * rowH, w, 2);
    }
  });

  const bumpCanvas = makeCanvas(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rowH = h / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 3) * 340;
      for (let g = 0; g < 28; g++) {
        ctx.fillStyle = g % 2 === 0 ? "#787878" : "#969696";
        ctx.fillRect(0, r * rowH + ((g * 4.5) % rowH), w, 1.5);
      }
      for (let k = -1; k < 3; k++) {
        ctx.fillStyle = "#2b2b2b";
        ctx.fillRect(k * 512 + offset, r * rowH, 2.5, rowH);
      }
      ctx.fillStyle = "#222222";
      ctx.fillRect(0, r * rowH, w, 2.5);
    }
  });

  const bundle = {
    map: makeRepeatTex(colorCanvas, 0.55, 0.55, true),
    bumpMap: makeRepeatTex(bumpCanvas, 0.55, 0.55, false),
  };
  textureCache.set("oak", bundle);
  return bundle;
}

function getFabricBump(kind) {
  const key = `fabric_${kind}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const canvas = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    if (kind === "ribbed") {
      for (let y = 0; y < h; y += 8) {
        ctx.fillStyle = "#acacac";
        ctx.fillRect(0, y, w, 4);
        ctx.fillStyle = "#545454";
        ctx.fillRect(0, y + 4, w, 4);
      }
    } else if (kind === "waffle") {
      for (let y = 0; y < h; y += 10) {
        for (let x = 0; x < w; x += 10) {
          ctx.fillStyle = "#b0b0b0";
          ctx.fillRect(x + 1, y + 1, 7, 7);
          ctx.fillStyle = "#505050";
          ctx.fillRect(x, y, 10, 2);
          ctx.fillRect(x, y, 2, 10);
        }
      }
    } else {
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          const n = ((x * 17 + y * 31) % 30) - 15;
          const v = 128 + n;
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 3, 3);
        }
      }
    }
  });
  const tex = makeRepeatTex(canvas, kind === "weave" ? 8 : 5, kind === "weave" ? 8 : 5, false);
  textureCache.set(key, tex);
  return tex;
}

function getPlasterBump() {
  if (textureCache.has("plaster")) return textureCache.get("plaster");
  const canvas = makeCanvas(256, 256, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = 120 + ((i * 73) % 18);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  const tex = makeRepeatTex(canvas, 2, 2, false);
  textureCache.set("plaster", tex);
  return tex;
}

function getDoorWoodTextures(tintHex, grooved = false) {
  const key = `door_${tintHex}_${grooved}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const colorCanvas = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = tintHex;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? "rgba(0,0,0,0.10)" : "rgba(255,220,190,0.04)";
      ctx.fillRect(x, 0, 2, h);
    }
    if (grooved) {
      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.fillRect(w * 0.25, 0, 4, h);
      ctx.fillRect(w * 0.65, 0, 4, h);
    }
  });
  const bumpCanvas = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? "#707070" : "#8e8e8e";
      ctx.fillRect(x, 0, 2, h);
    }
    if (grooved) {
      ctx.fillStyle = "#1c1c1c";
      ctx.fillRect(w * 0.25, 0, 5, h);
      ctx.fillRect(w * 0.65, 0, 5, h);
    }
  });
  const bundle = {
    map: makeRepeatTex(colorCanvas, 1.2, 1.2, true),
    bumpMap: makeRepeatTex(bumpCanvas, 1.2, 1.2, false),
  };
  textureCache.set(key, bundle);
  return bundle;
}

function ensureBoxProjectedUVs(mesh) {
  let geom = mesh.geometry;
  if (!geom || geom.attributes.uv) return;
  if (geom.index) {
    geom = geom.toNonIndexed();
    mesh.geometry = geom;
  }
  geom.computeVertexNormals();
  const pos = geom.attributes.position;
  const norm = geom.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = z;
    } else if (nx >= nz) {
      uvs[i * 2] = z;
      uvs[i * 2 + 1] = y;
    } else {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = y;
    }
  }
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function enhancePbrMaterials(root) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    ensureBoxProjectedUVs(obj);
    const mat = obj.material;
    if (!mat) return;

    const name = (mat.name || "").toLowerCase();
    const plasterBump = getPlasterBump();

    if (name === "oak_floor" || name === "skirting_wood") {
      const oak = getWoodPlankTextures();
      mat.map = oak.map;
      mat.bumpMap = oak.bumpMap;
      mat.bumpScale = 0.004;
      mat.roughness = 0.56;
      mat.color.setRGB(1, 1, 1);
      mat.needsUpdate = true;
    } else if (name === "walnut_wood") {
      const wood = getDoorWoodTextures("#362114", false);
      mat.map = wood.map;
      mat.bumpMap = wood.bumpMap;
      mat.bumpScale = 0.003;
      mat.color.setRGB(1, 1, 1);
      mat.needsUpdate = true;
    } else if (name === "teak_wood") {
      const wood = getDoorWoodTextures("#70492d", true);
      mat.map = wood.map;
      mat.bumpMap = wood.bumpMap;
      mat.bumpScale = 0.005;
      mat.color.setRGB(1, 1, 1);
      mat.needsUpdate = true;
    } else if (name === "stone_flute") {
      mat.color.setHex(0xb8b7b2);
      mat.bumpMap = plasterBump;
      mat.bumpScale = 0.004;
      mat.roughness = 0.85;
      mat.needsUpdate = true;
    } else if (name === "plaster_wall" || name === "ceiling_white" || name === "soffit_white") {
      mat.color.setHex(0xdedcd5);
      mat.bumpMap = plasterBump;
      mat.bumpScale = 0.0014;
      mat.roughness = 0.92;
      mat.needsUpdate = true;
    } else if (name === "duvet_slate" || name === "pillow_dark") {
      mat.bumpMap = getFabricBump("ribbed");
      mat.bumpScale = 0.006;
      mat.roughness = 0.92;
      mat.needsUpdate = true;
    } else if (name === "throw_grey") {
      mat.bumpMap = getFabricBump("waffle");
      mat.bumpScale = 0.007;
      mat.roughness = 0.92;
      mat.needsUpdate = true;
    } else if (name === "navy_velvet") {
      const phys = new THREE.MeshPhysicalMaterial({
        color: 0x0a1436,
        roughness: 0.9,
        metalness: 0.0,
        sheen: 0.25,
        sheenRoughness: 0.75,
        sheenColor: new THREE.Color(0x223b78),
        bumpMap: getFabricBump("weave"),
        bumpScale: 0.004,
      });
      phys.name = mat.name;
      obj.material = phys;
    } else if (
      name === "charcoal_fabric" ||
      name === "ottoman_fabric" ||
      name === "sheet_light"
    ) {
      const baseCol = name === "charcoal_fabric" ? new THREE.Color(0x282b31) : mat.color.clone();
      const phys = new THREE.MeshPhysicalMaterial({
        color: baseCol,
        roughness: 0.9,
        metalness: 0.0,
        sheen: 0.18,
        sheenRoughness: 0.75,
        sheenColor: baseCol.clone().lerp(new THREE.Color(0xffffff), 0.15),
        bumpMap: getFabricBump("weave"),
        bumpScale: 0.003,
      });
      phys.name = mat.name;
      obj.material = phys;
    } else if (name === "warm_led") {
      mat.emissiveIntensity = 1.1;
      mat.needsUpdate = true;
    } else if (name === "sconce_glow" || name === "downlight_glow" || name === "mirror_halo") {
      mat.emissiveIntensity = 1.3;
      mat.needsUpdate = true;
    } else if (name === "mirror_surface") {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: 0xe6edf2,
        metalness: 0.98,
        roughness: 0.03,
        clearcoat: 1.0,
        envMapIntensity: 1.4,
      });
    } else if (name === "clear_glass") {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: 0xeaf4f8,
        roughness: 0.04,
        metalness: 0.0,
        transmission: 0.85,
        ior: 1.5,
        thickness: 0.01,
        transparent: true,
        opacity: 0.26,
        envMapIntensity: 1.2,
      });
    }
  });
}

const loader = new GLTFLoader();

let manifest = { models: [] };
let activeCategory = "All";
let activeModel = null;
let currentRoot = null;
let currentParts = new Map();
let fanPivotGroup = null;
let currentMode = "3d";
let animTarget = null;
let autoRotate = false;
let wireframe = false;
let showGrid = false;
let showCeiling = false;
let cutSouth = true;
let nightMood = false;
let currentBounds = null;
let archToggleUpdater = null;

// Video Tour, Recording, and VR State
let tourPlaying = false;
let tourActive = false;
let tourProgress = 0; // 0..1
let tourDuration = 16;
let tourEvaluator = null;
let tourHasDollhouseFinale = false;

let vrWalkMode = false;
let stereoMode = false;

let mediaRecorder = null;
let recordedChunks = [];
let isRecording = false;

function resizeRenderer() {
  const w = container.clientWidth || 640;
  const h = container.clientHeight || 480;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setViewport(0, 0, w, h);
  stereoEffect.setSize(w, h);
}
new ResizeObserver(resizeRenderer).observe(container);
resizeRenderer();

function formatNumber(n) {
  return Number.isFinite(n) ? n.toLocaleString("en-US") : "—";
}

function formatDims(stats, unit) {
  if (!stats?.size) return "—";
  return `${stats.size.map((v) => Number(v.toFixed(1))).join(" × ")} ${unit}`;
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function setViewMode(mode) {
  currentMode = mode;
  document.querySelectorAll("#mode-tabs button").forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === mode);
  });

  if (mode === "3d") {
    mediaPreview.classList.remove("visible");
    viewerControls.style.display = "flex";
  } else if (mode === "preview" && activeModel?.preview) {
    stopTour();
    mediaPreviewImg.src = `/${activeModel.preview}`;
    mediaPreview.classList.add("visible");
    viewerControls.style.display = "none";
  } else if (mode === "blueprint" && activeModel?.blueprint) {
    stopTour();
    mediaPreviewImg.src = `/${activeModel.blueprint}`;
    mediaPreview.classList.add("visible");
    viewerControls.style.display = "none";
  }
}

document.querySelectorAll("#mode-tabs button").forEach((btn) => {
  btn.addEventListener("click", () => setViewMode(btn.dataset.mode));
});

function applyMood(supportsMood) {
  exteriorGroup.visible = Boolean(supportsMood && !nightMood);
  if (!supportsMood) {
    scene.background = new THREE.Color(0x0f141e);
    renderer.toneMappingExposure = 1.0;
    keyLight.intensity = 1.8;
    hemiLight.intensity = 0.55;
    fillLight.intensity = 0.55;
    scene.environmentIntensity = 0.65;
    balconyAreaLight.intensity = 0;
    headboardAreaLight.intensity = 0;
    warmLights.forEach((l) => (l.intensity = 0));
    return;
  }

  if (nightMood) {
    scene.background = new THREE.Color(0x080b12);
    renderer.toneMappingExposure = 0.95;
    keyLight.intensity = 0.15;
    hemiLight.intensity = 0.16;
    fillLight.intensity = 0.12;
    scene.environmentIntensity = 0.18;
    balconyAreaLight.intensity = 0.15;
    headboardAreaLight.intensity = 0.85;
    warmLights[0].intensity = 1.4;
    warmLights[1].intensity = 1.6;
    warmLights[2].intensity = 1.1;
  } else {
    scene.background = new THREE.Color(0xdbe6f2);
    renderer.toneMappingExposure = 0.92;
    keyLight.intensity = 1.05;
    hemiLight.intensity = 0.38;
    fillLight.intensity = 0.25;
    scene.environmentIntensity = 0.35;
    balconyAreaLight.intensity = 0.9;
    headboardAreaLight.intensity = 0.45;
    warmLights[0].intensity = 0.45;
    warmLights[1].intensity = 0.65;
    warmLights[2].intensity = 0.55;
  }
}

function applyArchitectureVisibility() {
  const cfg = activeModel?.viewerConfig;
  if (!cfg) return;
  for (const name of cfg.ceilingParts || []) {
    const obj = currentParts.get(name);
    if (obj) obj.visible = showCeiling;
  }
  if (fanPivotGroup) {
    fanPivotGroup.visible = showCeiling;
  }
  if (cfg.cutawayWallPart) {
    const w = currentParts.get(cfg.cutawayWallPart);
    if (w) w.visible = !cutSouth;
  }
  if (archToggleUpdater) archToggleUpdater();
}

function applyMaterialFlags() {
  if (!currentRoot) return;
  currentRoot.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        m.wireframe = wireframe;
      });
    }
  });
}

// --- Cinematic Video Tour Builders (Room Walkthrough + kevinbadi/blender-skills styles) ---
function sampleKeyframes(kf, t) {
  for (let i = 0; i < kf.length - 1; i++) {
    const [t0, v0] = kf[i];
    const [t1, v1] = kf[i + 1];
    if (t >= t0 && t <= t1) {
      const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
      const s = u * u * (3 - 2 * u); // Smoothstep BEZIER easing
      return v0 + (v1 - v0) * s;
    }
  }
  return kf[kf.length - 1][1];
}

function buildTourCurves(model) {
  const cfg = model.viewerConfig;
  const requestedStyle = tourStyleSelect ? tourStyleSelect.value : "auto";
  const style =
    requestedStyle === "auto"
      ? cfg?.tourWaypoints?.length >= 2
        ? "room"
        : "dolly-rotate"
      : requestedStyle;

  if (style === "room" && cfg?.tourWaypoints?.length >= 2) {
    const pts = cfg.tourWaypoints.map((w) => new THREE.Vector3(...w.pos));
    const tgts = cfg.tourWaypoints.map((w) => new THREE.Vector3(...w.target));
    const posCurve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
    const tgtCurve = new THREE.CatmullRomCurve3(tgts, false, "centripetal", 0.5);
    tourDuration = cfg.tourDurationSec || 18;
    tourHasDollhouseFinale = Boolean(cfg.tourWaypoints[cfg.tourWaypoints.length - 1]?.southCut);
    tourEvaluator = (t) => {
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      return {
        pos: posCurve.getPointAt(eased),
        target: tgtCurve.getPointAt(eased),
        fov: 46,
      };
    };
    return;
  }

  // Exterior showcase camera rigs from blender-skills (use cutaway on architectural scenes)
  if (cfg) {
    showCeiling = false;
    cutSouth = true;
    applyArchitectureVisibility();
  }
  tourHasDollhouseFinale = false;

  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  if (currentBounds) {
    currentBounds.getCenter(center);
    currentBounds.getSize(size);
  }
  const maxDim = Math.max(size.x, size.y, size.z, 0.1);

  if (style === "dolly-rotate") {
    tourDuration = 6;
    tourEvaluator = (t) => {
      const s = t * t * (3 - 2 * t);
      const angle = THREE.MathUtils.lerp(Math.PI * 0.18, Math.PI * 0.68, s);
      const dist = THREE.MathUtils.lerp(maxDim * 1.85, maxDim * 1.12, s);
      const height = THREE.MathUtils.lerp(maxDim * 0.78, maxDim * 0.42, s);
      return {
        pos: new THREE.Vector3(
          center.x + Math.cos(angle) * dist,
          center.y + height,
          center.z + Math.sin(angle) * dist
        ),
        target: center.clone(),
        fov: THREE.MathUtils.lerp(52, 36, s),
      };
    };
  } else if (style === "crane-shot") {
    tourDuration = 6;
    tourEvaluator = (t) => {
      const s = t * t * (3 - 2 * t);
      const angle = THREE.MathUtils.lerp(Math.PI * 0.25, Math.PI * 0.42, s);
      const dist = THREE.MathUtils.lerp(maxDim * 1.35, maxDim * 1.85, s);
      const height = THREE.MathUtils.lerp(-maxDim * 0.08, maxDim * 1.08, s);
      return {
        pos: new THREE.Vector3(
          center.x + Math.cos(angle) * dist,
          center.y + height,
          center.z + Math.sin(angle) * dist
        ),
        target: center.clone(),
        fov: THREE.MathUtils.lerp(42, 52, s),
      };
    };
  } else if (style === "slow-zoom") {
    tourDuration = 6;
    tourEvaluator = (t) => {
      const s = t * t * (3 - 2 * t);
      const startPos = new THREE.Vector3(
        center.x + maxDim * 1.45,
        center.y + maxDim * 0.85,
        center.z + maxDim * 1.35
      );
      const endPos = new THREE.Vector3(
        center.x + maxDim * 0.58,
        center.y + maxDim * 0.34,
        center.z + maxDim * 0.72
      );
      return {
        pos: startPos.lerp(endPos, s),
        target: center.clone(),
        fov: THREE.MathUtils.lerp(54, 30, s),
      };
    };
  } else if (style === "dynamic-full-loop") {
    tourDuration = 10;
    const kfYaw = [
      [0.0, 25],
      [0.14, 38],
      [0.21, 115],
      [0.35, 128],
      [0.42, 205],
      [0.56, 218],
      [0.63, 295],
      [0.77, 308],
      [0.85, 362],
      [1.0, 385],
    ];
    const kfPitch = [
      [0.0, 20],
      [0.14, 20],
      [0.35, 34],
      [0.56, 18],
      [0.63, 45],
      [0.77, 14],
      [0.85, 28],
      [1.0, 20],
    ];
    tourEvaluator = (t) => {
      const yaw = THREE.MathUtils.degToRad(sampleKeyframes(kfYaw, t));
      const pitch = THREE.MathUtils.degToRad(sampleKeyframes(kfPitch, t));
      const dist = maxDim * 1.65;
      const horiz = Math.cos(pitch) * dist;
      return {
        pos: new THREE.Vector3(
          center.x + Math.cos(yaw) * horiz,
          center.y + Math.sin(pitch) * dist,
          center.z + Math.sin(yaw) * horiz
        ),
        target: center.clone(),
        fov: 46,
      };
    };
  } else {
    // turntable / perfect-loop
    tourDuration = 8;
    tourEvaluator = (t) => {
      const angle = t * Math.PI * 2 + Math.PI * 0.25;
      const dist = maxDim * 1.65;
      return {
        pos: new THREE.Vector3(
          center.x + Math.cos(angle) * dist,
          center.y + maxDim * 0.62,
          center.z + Math.sin(angle) * dist
        ),
        target: center.clone(),
        fov: 46,
      };
    };
  }
}

function applyTourAt(progress) {
  if (!tourEvaluator) return;
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const frame = tourEvaluator(t);

  if (tourHasDollhouseFinale) {
    const shouldCut = t > 0.84;
    if (showCeiling !== !shouldCut || cutSouth !== shouldCut) {
      showCeiling = !shouldCut;
      cutSouth = shouldCut;
      applyArchitectureVisibility();
    }
  }

  camera.position.copy(frame.pos);
  controls.target.copy(frame.target);
  if (Math.abs(camera.fov - frame.fov) > 0.05) {
    camera.fov = frame.fov;
    camera.updateProjectionMatrix();
  }
  controls.update();

  tourScrubber.value = String(Math.round(t * 1000));
  tourTimeEl.textContent = `${formatClock(t * tourDuration)} / ${formatClock(tourDuration)}`;
}

function startTour(fromStart = false) {
  if (!currentRoot) return;
  if (currentMode !== "3d") setViewMode("3d");
  if (vrWalkMode) exitVrWalk();
  animTarget = null;
  buildTourCurves(activeModel);
  if (fromStart || tourProgress >= 0.995) {
    tourProgress = 0;
  }
  tourActive = true;
  tourPlaying = true;
  tourTimeline.hidden = false;
  btnTour.textContent = "⏸ Pause Tour";
  btnTour.classList.add("active");
  applyTourAt(tourProgress);
}

function pauseTour() {
  tourPlaying = false;
  btnTour.textContent = "▶ Resume Tour";
  btnTour.classList.remove("active");
}

function stopTour() {
  tourPlaying = false;
  tourActive = false;
  tourProgress = 0;
  tourTimeline.hidden = true;
  btnTour.textContent = "▶ Video Tour";
  btnTour.classList.remove("active");
  if (!vrWalkMode && Math.abs(camera.fov - 46) > 0.1) {
    camera.fov = 46;
    camera.updateProjectionMatrix();
  }
}

if (tourStyleSelect) {
  tourStyleSelect.addEventListener("change", () => {
    if (tourActive || tourPlaying) {
      startTour(true);
    }
  });
}

btnTour.addEventListener("click", () => {
  if (tourPlaying) {
    pauseTour();
  } else {
    startTour(!tourActive);
  }
});

btnTourStop.addEventListener("click", () => {
  stopTour();
});

tourScrubber.addEventListener("input", () => {
  if (!tourActive) buildTourCurves(activeModel);
  tourActive = true;
  pauseTour();
  tourProgress = Number(tourScrubber.value) / 1000;
  applyTourAt(tourProgress);
});

// --- WebM Video Recording ---
function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  isRecording = false;
  btnRecord.textContent = "⏺ Record Video";
  btnRecord.classList.remove("recording");
}

function startRecording() {
  const canvas = renderer.domElement;
  if (typeof canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
    alert("Video recording (MediaRecorder + captureStream) is not supported in this browser.");
    return;
  }

  const mimeCandidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";

  recordedChunks = [];
  const stream = canvas.captureStream(30);
  mediaRecorder = mimeType
    ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 })
    : new MediaRecorder(stream);

  mediaRecorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) recordedChunks.push(e.data);
  };

  mediaRecorder.onstop = () => {
    if (recordedChunks.length === 0) return;
    const blob = new Blob(recordedChunks, { type: mimeType || "video/webm" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeModel?.id || "3d-model"}_tour.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  isRecording = true;
  btnRecord.textContent = "⏹ Stop Recording";
  btnRecord.classList.add("recording");
  startTour(true);
  mediaRecorder.start(250);
}

btnRecord.addEventListener("click", () => {
  if (isRecording) {
    stopRecording();
    pauseTour();
  } else {
    startRecording();
  }
});

// --- First-Person 360° VR Walk + Stereo Split-Screen ---
function enterVrWalk() {
  if (!currentRoot) return;
  if (currentMode !== "3d") setViewMode("3d");
  stopTour();
  vrWalkMode = true;
  btnVrWalk.classList.add("active");
  btnVrWalk.textContent = "Exit VR Walk";

  const cfg = activeModel?.viewerConfig;
  if (cfg?.vrStart) {
    showCeiling = true;
    cutSouth = false;
    applyArchitectureVisibility();
    camera.fov = 62;
    camera.updateProjectionMatrix();
    camera.position.set(...cfg.vrStart.pos);
    const dir = new THREE.Vector3(...cfg.vrStart.target).sub(camera.position).normalize();
    controls.target.copy(camera.position).addScaledVector(dir, 0.08);
  } else if (currentBounds) {
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    currentBounds.getCenter(center);
    currentBounds.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.1);
    camera.fov = 58;
    camera.updateProjectionMatrix();
    camera.position.set(center.x, center.y + maxDim * 0.25, center.z + maxDim * 0.6);
    const dir = center.clone().sub(camera.position).normalize();
    controls.target.copy(camera.position).addScaledVector(dir, 0.08);
  }
  controls.enableZoom = false;
  controls.rotateSpeed = -0.45; // Natural 360° head-look drag direction
  controls.update();
  controlsNote.textContent = "VR Walk: Drag to look 360° · WASD / Arrows to walk · Esc or Exit VR Walk";
}

function exitVrWalk() {
  vrWalkMode = false;
  btnVrWalk.classList.remove("active");
  btnVrWalk.textContent = "🥽 VR 360° Walk";
  camera.fov = 46;
  camera.updateProjectionMatrix();
  controls.enableZoom = true;
  controls.rotateSpeed = 1.0;

  // Restore clean orbit target in front of camera
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  controls.target.copy(camera.position).addScaledVector(dir, 1.5);
  controls.update();
  controlsNote.textContent = "Drag to orbit · Right-drag to pan · Scroll to zoom · WASD to walk";
}

btnVrWalk.addEventListener("click", () => {
  if (vrWalkMode) exitVrWalk();
  else enterVrWalk();
});

btnStereo.addEventListener("click", () => {
  stereoMode = !stereoMode;
  btnStereo.classList.toggle("active", stereoMode);
  btnStereo.textContent = stereoMode ? "Stereo: On" : "Stereo Split";
  if (stereoMode && !vrWalkMode) {
    enterVrWalk();
  }
  resizeRenderer();
});

// WebXR Headset Session Positioning
renderer.xr.addEventListener("sessionstart", () => {
  stopTour();
  const cfg = activeModel?.viewerConfig;
  if (cfg?.vrStart) {
    showCeiling = true;
    cutSouth = false;
    applyArchitectureVisibility();
    xrRig.position.set(cfg.vrStart.pos[0], 0, cfg.vrStart.pos[2]);
  } else if (currentBounds) {
    const center = new THREE.Vector3();
    currentBounds.getCenter(center);
    xrRig.position.set(center.x, 0, center.z + 1.5);
  }
});

renderer.xr.addEventListener("sessionend", () => {
  xrRig.position.set(0, 0, 0);
});

function frameGenericView(kind) {
  if (!currentBounds) return;
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  currentBounds.getCenter(center);
  currentBounds.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 0.05);
  const dist = maxDim * 1.9;

  const offsets = {
    iso: [dist * 0.8, dist * 0.65, dist * 0.8],
    front: [0, dist * 0.15, dist * 1.2],
    side: [dist * 1.2, dist * 0.15, 0],
    top: [0, dist * 1.4, 0.001],
  };
  const off = offsets[kind] || offsets.iso;
  animTarget = {
    pos: new THREE.Vector3(center.x + off[0], center.y + off[1], center.z + off[2]),
    target: center.clone(),
  };
}

function renderViewerControls(model) {
  presetBar.innerHTML = "";
  toggleBar.innerHTML = "";
  archToggleUpdater = null;

  const cfg = model.viewerConfig;
  if (cfg?.presets?.length) {
    cfg.presets.forEach((preset, idx) => {
      const btn = document.createElement("button");
      btn.className = `ui-btn${idx === 0 ? " active" : ""}`;
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        stopTour();
        if (vrWalkMode) exitVrWalk();
        showCeiling = Boolean(preset.ceiling);
        cutSouth = Boolean(preset.southCut);
        applyArchitectureVisibility();
        animTarget = {
          pos: new THREE.Vector3(...preset.pos),
          target: new THREE.Vector3(...preset.target),
        };
        presetBar.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
      presetBar.appendChild(btn);
    });
  } else {
    const generic = [
      { id: "iso", label: "Isometric" },
      { id: "front", label: "Front" },
      { id: "side", label: "Side" },
      { id: "top", label: "Top" },
    ];
    generic.forEach((g, idx) => {
      const btn = document.createElement("button");
      btn.className = `ui-btn${idx === 0 ? " active" : ""}`;
      btn.textContent = g.label;
      btn.addEventListener("click", () => {
        stopTour();
        if (vrWalkMode) exitVrWalk();
        frameGenericView(g.id);
        presetBar.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
      presetBar.appendChild(btn);
    });
  }

  let ceilingBtn = null;
  let southBtn = null;
  let moodBtn = null;

  archToggleUpdater = () => {
    if (ceilingBtn) {
      ceilingBtn.textContent = `Ceiling: ${showCeiling ? "On" : "Off"}`;
      ceilingBtn.classList.toggle("active", showCeiling);
    }
    if (southBtn) {
      southBtn.textContent = `South Wall: ${cutSouth ? "Cut" : "Full"}`;
      southBtn.classList.toggle("active", !cutSouth);
    }
    if (moodBtn) {
      moodBtn.textContent = `Mood: ${nightMood ? "Evening" : "Daylight"}`;
      moodBtn.classList.toggle("active", nightMood);
    }
  };

  if (cfg) {
    if (cfg.ceilingParts?.length) {
      ceilingBtn = document.createElement("button");
      ceilingBtn.className = "ui-btn";
      ceilingBtn.addEventListener("click", () => {
        showCeiling = !showCeiling;
        applyArchitectureVisibility();
      });
      toggleBar.appendChild(ceilingBtn);
    }
    if (cfg.cutawayWallPart) {
      southBtn = document.createElement("button");
      southBtn.className = "ui-btn";
      southBtn.addEventListener("click", () => {
        cutSouth = !cutSouth;
        applyArchitectureVisibility();
      });
      toggleBar.appendChild(southBtn);
    }
    if (cfg.supportsMood) {
      moodBtn = document.createElement("button");
      moodBtn.className = "ui-btn";
      moodBtn.addEventListener("click", () => {
        nightMood = !nightMood;
        applyMood(true);
        archToggleUpdater();
      });
      toggleBar.appendChild(moodBtn);
    }
    archToggleUpdater();
  } else {
    const rotateBtn = document.createElement("button");
    rotateBtn.className = `ui-btn${autoRotate ? " active" : ""}`;
    rotateBtn.textContent = "Auto-Rotate";
    rotateBtn.addEventListener("click", () => {
      autoRotate = !autoRotate;
      controls.autoRotate = autoRotate;
      rotateBtn.classList.toggle("active", autoRotate);
    });
    toggleBar.appendChild(rotateBtn);

    const gridBtn = document.createElement("button");
    gridBtn.className = `ui-btn${showGrid ? " active" : ""}`;
    gridBtn.textContent = "Grid";
    gridBtn.addEventListener("click", () => {
      showGrid = !showGrid;
      gridHelper.visible = showGrid;
      gridBtn.classList.toggle("active", showGrid);
    });
    toggleBar.appendChild(gridBtn);
  }

  const wireBtn = document.createElement("button");
  wireBtn.className = `ui-btn${wireframe ? " active" : ""}`;
  wireBtn.textContent = "Wireframe";
  wireBtn.addEventListener("click", () => {
    wireframe = !wireframe;
    applyMaterialFlags();
    wireBtn.classList.toggle("active", wireframe);
  });
  toggleBar.appendChild(wireBtn);
}

function renderInspector(model) {
  specCategory.textContent = model.category;
  specTitle.textContent = model.title;
  specDesc.textContent = model.description || "3D asset ready for interactive WebGL inspection.";

  btnDownloadGlb.href = `/${model.glb}`;
  btnDownloadGlb.download = `${model.id}.glb`;

  if (model.blueprint) {
    btnDownloadSvg.hidden = false;
    btnDownloadSvg.href = `/${model.blueprint}`;
    btnDownloadSvg.download = `${model.id}_blueprint.svg`;
    tabBlueprint.hidden = false;
  } else {
    btnDownloadSvg.hidden = true;
    tabBlueprint.hidden = true;
  }

  tabPreview.hidden = !model.preview;

  const s = model.stats;
  statsGrid.innerHTML = s
    ? `
      <div class="stat-box">
        <div class="stat-label">Parts</div>
        <div class="stat-value">${formatNumber(s.partCount)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Triangles</div>
        <div class="stat-value">${formatNumber(s.tris)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Watertight</div>
        <div class="stat-value" style="color: ${s.watertight ? "var(--ok)" : "#f7768e"}">${
          s.watertight ? "Verified" : "Check"
        }</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Unit</div>
        <div class="stat-value">${model.unit}</div>
      </div>
      <div class="stat-box wide">
        <div class="stat-label">Dimensions (W × D × H)</div>
        <div class="stat-value">${formatDims(s, model.unit)}</div>
      </div>
    `
    : `
      <div class="stat-box wide">
        <div class="stat-label">Format</div>
        <div class="stat-value">glTF 2.0 Binary (.glb)</div>
      </div>
    `;
}

async function selectModel(model, updateHash = true) {
  stopTour();
  if (isRecording) stopRecording();
  if (vrWalkMode) exitVrWalk();

  activeModel = model;
  if (updateHash) {
    history.replaceState(null, "", `#model=${encodeURIComponent(model.id)}`);
  }

  setViewMode("3d");
  renderInspector(model);

  document.querySelectorAll(".model-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.id === model.id);
  });

  loadingEl.classList.remove("hidden");
  loadingEl.textContent = `Loading ${model.title}…`;

  if (currentRoot) {
    scene.remove(currentRoot);
    currentRoot = null;
  }
  if (fanPivotGroup) {
    scene.remove(fanPivotGroup);
    fanPivotGroup = null;
  }
  currentParts = new Map();
  autoRotate = false;
  controls.autoRotate = false;
  wireframe = false;

  loader.load(
    `/${model.glb}`,
    (gltf) => {
      currentRoot = gltf.scene;
      enhancePbrMaterials(currentRoot);

      currentRoot.traverse((obj) => {
        if (obj.name) currentParts.set(obj.name, obj);
        if (obj.isMesh) {
          obj.castShadow = obj.name !== "balcony_glass" && obj.name !== "ceiling_slab";
          obj.receiveShadow = true;
        }
      });
      scene.add(currentRoot);

      // Re-parent ceiling fan around its exact pivot so blades spin smoothly in real time
      const cfg = model.viewerConfig;
      if (cfg?.fanPart && cfg?.fanPivot && currentParts.has(cfg.fanPart)) {
        const fanObj = currentParts.get(cfg.fanPart);
        const [px, py, pz] = cfg.fanPivot;
        fanPivotGroup = new THREE.Group();
        fanPivotGroup.position.set(px, py, pz);
        fanObj.position.sub(fanPivotGroup.position);
        fanPivotGroup.add(fanObj);
        scene.add(fanPivotGroup);
      }

      currentBounds = new THREE.Box3().setFromObject(currentRoot);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      currentBounds.getCenter(center);
      currentBounds.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.05);

      camera.near = Math.max(0.002, maxDim * 0.005);
      camera.far = Math.max(80, maxDim * 25);
      camera.updateProjectionMatrix();
      controls.minDistance = Math.max(0.02, maxDim * 0.06);
      controls.maxDistance = Math.max(12, maxDim * 8);

      keyLight.target.position.copy(center);
      keyLight.position.set(center.x + maxDim * 1.4, center.y + maxDim * 1.1, center.z + maxDim * 0.6);
      const camSpan = Math.max(1, maxDim * 1.2);
      keyLight.shadow.camera.left = -camSpan;
      keyLight.shadow.camera.right = camSpan;
      keyLight.shadow.camera.top = camSpan;
      keyLight.shadow.camera.bottom = -camSpan;
      keyLight.shadow.camera.near = 0.01;
      keyLight.shadow.camera.far = maxDim * 6;
      keyLight.shadow.camera.updateProjectionMatrix();

      gridHelper.position.y = currentBounds.min.y - 0.001;
      gridHelper.scale.setScalar(Math.max(0.1, maxDim / 3));

      if (cfg?.presets?.length) {
        const first = cfg.presets[0];
        showCeiling = Boolean(first.ceiling);
        cutSouth = Boolean(first.southCut);
        gridHelper.visible = false;
        showGrid = false;
        applyArchitectureVisibility();
        applyMood(Boolean(cfg.supportsMood));
        camera.position.set(...first.pos);
        controls.target.set(...first.target);
        animTarget = null;
      } else {
        applyMood(false);
        frameGenericView("iso");
        if (animTarget) {
          camera.position.copy(animTarget.pos);
          controls.target.copy(animTarget.target);
          animTarget = null;
        }
      }

      controls.update();
      renderViewerControls(model);
      loadingEl.classList.add("hidden");
    },
    undefined,
    (err) => {
      loadingEl.textContent = `Error loading ${model.glb}: ${err?.message || err}`;
    }
  );
}

function renderGallery() {
  const filtered =
    activeCategory === "All"
      ? manifest.models
      : manifest.models.filter((m) => m.category === activeCategory);

  galleryGridEl.innerHTML = "";
  for (const model of filtered) {
    const card = document.createElement("article");
    card.className = `model-card${activeModel?.id === model.id ? " active" : ""}`;
    card.dataset.id = model.id;

    const thumbHtml = model.preview
      ? `<img src="/${model.preview}" alt="${model.title} preview" loading="lazy" />`
      : `<div class="card-thumb-fallback">Interactive GLB Model</div>`;

    const dimsText = model.stats ? formatDims(model.stats, model.unit) : "glTF 2.0";
    const partsText = model.stats ? `${model.stats.partCount} parts` : "3D Asset";
    const wtBadge =
      model.stats?.watertight !== false
        ? `<span class="card-wt">${model.stats ? "Watertight" : "GLB"}</span>`
        : "";

    card.innerHTML = `
      <div class="card-thumb">${thumbHtml}</div>
      <div class="card-body">
        <div class="card-top">
          <span class="card-cat">${model.category}</span>
          ${wtBadge}
        </div>
        <h3 class="card-title">${model.title}</h3>
        <p class="card-desc">${model.description}</p>
        <div class="card-footer">
          <span>${partsText}</span>
          <span>${dimsText}</span>
        </div>
      </div>
    `;

    card.addEventListener("click", () => {
      selectModel(model);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    galleryGridEl.appendChild(card);
  }
}

function renderFilters() {
  const categories = ["All", ...new Set(manifest.models.map((m) => m.category))];
  filterPillsEl.innerHTML = "";
  for (const cat of categories) {
    const btn = document.createElement("button");
    btn.className = `filter-pill${cat === activeCategory ? " active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      renderFilters();
      renderGallery();
    });
    filterPillsEl.appendChild(btn);
  }
}

// WASD / Arrow movement + Esc exits VR Walk
const keys = new Set();
window.addEventListener("keydown", (e) => {
  keys.add(e.code);
  if (e.code === "Escape" && vrWalkMode) exitVrWalk();
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
controls.addEventListener("start", () => {
  animTarget = null;
  if (tourPlaying) pauseTour();
});

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);

  // Subtle ambient ceiling fan rotation when visible
  if (fanPivotGroup && fanPivotGroup.visible) {
    fanPivotGroup.rotation.y += dt * 1.9;
  }

  if (!renderer.xr.isPresenting) {
    if (tourPlaying) {
      tourProgress += dt / tourDuration;
      if (tourProgress >= 1) {
        if (isRecording) {
          applyTourAt(1);
          stopRecording();
          pauseTour();
        } else {
          tourProgress = 0; // Seamless loop
        }
      }
      if (tourPlaying) {
        applyTourAt(tourProgress);
      }
    } else if (animTarget) {
      camera.position.lerp(animTarget.pos, 0.12);
      controls.target.lerp(animTarget.target, 0.12);
      if (
        camera.position.distanceTo(animTarget.pos) < 0.005 &&
        controls.target.distanceTo(animTarget.target) < 0.005
      ) {
        animTarget = null;
      }
    }

    if (keys.size > 0 && currentMode === "3d") {
      if (tourPlaying) pauseTour();
      const maxDim = currentBounds
        ? Math.max(...currentBounds.getSize(new THREE.Vector3()).toArray(), 0.2)
        : 2;
      const speed = (vrWalkMode ? 1.8 : maxDim * 0.65) * dt;
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, camera.up).normalize();
      const delta = new THREE.Vector3();
      if (keys.has("KeyW") || keys.has("ArrowUp")) delta.addScaledVector(forward, speed);
      if (keys.has("KeyS") || keys.has("ArrowDown")) delta.addScaledVector(forward, -speed);
      if (keys.has("KeyD") || keys.has("ArrowRight")) delta.addScaledVector(right, speed);
      if (keys.has("KeyA") || keys.has("ArrowLeft")) delta.addScaledVector(right, -speed);
      if (delta.lengthSq() > 0) {
        animTarget = null;
        camera.position.add(delta);
        controls.target.add(delta);
      }
    }

    controls.update();
  }

  if (stereoMode && !renderer.xr.isPresenting) {
    stereoEffect.render(scene, camera);
  } else {
    renderer.render(scene, camera);
  }
});

async function init() {
  const res = await fetch("/manifest.json");
  if (!res.ok) {
    throw new Error(`Could not load manifest.json (${res.status})`);
  }
  manifest = await res.json();
  modelCountBadge.textContent = `${manifest.models.length} Model${manifest.models.length === 1 ? "" : "s"}`;

  renderFilters();
  renderGallery();

  const hashMatch = location.hash.match(/model=([^&]+)/);
  const requestedId = hashMatch ? decodeURIComponent(hashMatch[1]) : null;
  const initial =
    manifest.models.find((m) => m.id === requestedId) || manifest.models[0];

  if (initial) {
    selectModel(initial, false);
  } else {
    loadingEl.textContent = "No models found. Add a model to src/models/ or custom-models/ and rebuild.";
  }
}

init().catch((err) => {
  loadingEl.textContent = `Portfolio error: ${err?.message || err}`;
});
