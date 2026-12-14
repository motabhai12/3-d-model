import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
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

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
container.appendChild(renderer.domElement);

const stereoEffect = new StereoEffect(renderer);
stereoEffect.setEyeSeparation(0.064);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f141e);

const pmrem = new THREE.PMREMGenerator(renderer);
const fallbackEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
let interiorHdriEnv = null;
scene.environment = fallbackEnv;
scene.environmentIntensity = 0.42;

// Load real CC0 Poly Haven Interior HDRI for natural room reflections
new HDRLoader().load(
  "/hdri/en_suite_1k.hdr",
  (hdrTex) => {
    interiorHdriEnv = pmrem.fromEquirectangular(hdrTex).texture;
    hdrTex.dispose();
    if (activeModel?.viewerConfig?.supportsMood) {
      scene.environment = interiorHdriEnv;
    }
  },
  undefined,
  () => {
    // Keep fallbackEnv if HDR fails
  }
);

const camera = new THREE.PerspectiveCamera(46, 1, 0.01, 120);
const xrRig = new THREE.Group();
xrRig.add(camera);
scene.add(xrRig);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

if ("xr" in navigator) {
  const vrBtn = VRButton.createButton(renderer);
  webxrSlot.appendChild(vrBtn);
}

const gridHelper = new THREE.GridHelper(10, 20, 0x3b4863, 0x1e2636);
gridHelper.visible = false;
scene.add(gridHelper);

// Balanced Architectural Lighting
const hemiLight = new THREE.HemisphereLight(0xf5f7fc, 0x453d34, 0.42);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.15);
keyLight.position.set(8.6, 5.0, 2.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.00035;
keyLight.shadow.normalBias = 0.012;
scene.add(keyLight);
scene.add(keyLight.target);

const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.22);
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

// Exterior Sunlit Skyline & Foliage Backdrop (visible outside East balcony)
const exteriorGroup = new THREE.Group();
exteriorGroup.visible = false;
{
  const skyGeo = new THREE.SphereGeometry(48, 24, 16);
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext("2d");
  const grad = sctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, "#a9c7e2");
  grad.addColorStop(0.42, "#dfeaf5");
  grad.addColorStop(0.54, "#f4f2ec");
  grad.addColorStop(1.0, "#c8c5be");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 16, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  exteriorGroup.add(
    new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide }))
  );

  // Bright distant apartment facades & soft greenery visible from balcony
  const towerMat = new THREE.MeshStandardMaterial({
    color: 0xe6e4de,
    roughness: 0.9,
    emissive: 0xffffff,
    emissiveIntensity: 0.14,
  });
  const towers = [
    [16, 6, -11, 5, 22, 5],
    [19, 7, -4.5, 6, 28, 6],
    [17, 5, 2.5, 5, 20, 6],
    [22, 8, -1, 7, 32, 7],
    [20, 6, 8.5, 5, 24, 5],
  ];
  for (const [x, y, z, w, h, d] of towers) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
    m.position.set(x, y - 4, z);
    exteriorGroup.add(m);
  }

  const treeMat = new THREE.MeshStandardMaterial({ color: 0x627c4d, roughness: 0.92 });
  for (let i = 0; i < 6; i++) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(1.1 + (i % 2) * 0.4, 12, 10), treeMat);
    bush.position.set(10.5 + (i % 2) * 1.4, -0.5, -5 + i * 1.9);
    exteriorGroup.add(bush);
  }
}
scene.add(exteriorGroup);

// --- Poly Haven 1K PBR Texture Library ---
const texLoader = new THREE.TextureLoader();
const pbrSetCache = new Map();

function loadPolyHavenSet(id, repeatX, repeatY) {
  const key = `${id}_${repeatX}_${repeatY}`;
  if (pbrSetCache.has(key)) return pbrSetCache.get(key);

  const loadMap = (file, isColor) => {
    const t = texLoader.load(`/textures/${id}/${file}`);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const set = {
    map: loadMap("diff.jpg", true),
    normalMap: loadMap("nor.jpg", false),
    roughnessMap: loadMap("rough.jpg", false),
  };
  pbrSetCache.set(key, set);
  return set;
}

// --- Architectural Contact AO & Warm Wall-Wash Decals ---
let roomAtmosphereGroup = null;

function makeSoftRectGlowTexture(r, g, b, innerAlpha, exponent = 1.8) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    const ny = Math.abs((y / 255) * 2 - 1);
    for (let x = 0; x < 256; x++) {
      const nx = Math.abs((x / 255) * 2 - 1);
      const edge = Math.max(nx, ny);
      const falloff = Math.pow(Math.max(0, 1 - edge), exponent);
      const idx = (y * 256 + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = Math.round(255 * innerAlpha * falloff);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRadialGlowTexture(r, g, b, innerAlpha, exponent = 2.0) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
  grad.addColorStop(0, `rgba(${r},${g},${b},${innerAlpha})`);
  grad.addColorStop(0.45, `rgba(${r},${g},${b},${innerAlpha * Math.pow(0.55, exponent)})`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRoomAtmosphere() {
  const group = new THREE.Group();

  // 1. Warm backlit LED wall-wash halo behind the North fluted panel (glTF Z = -4.198)
  const warmWashTex = makeSoftRectGlowTexture(255, 206, 138, 0.72, 1.7);
  const warmWash = new THREE.Mesh(
    new THREE.PlaneGeometry(3.05, 1.92),
    new THREE.MeshBasicMaterial({
      map: warmWashTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  warmWash.position.set(4.01, 1.74, -4.196);
  group.add(warmWash);

  // 2. Warm brass wall-sconce glow pool on wall next to entry door
  const sconceGlowTex = makeRadialGlowTexture(255, 214, 152, 0.78, 1.6);
  const sconceWash = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.15),
    new THREE.MeshBasicMaterial({
      map: sconceGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sconceWash.position.set(2.63, 2.04, -4.194);
  group.add(sconceWash);

  // 3. Soft floor contact shadows (under bed, chair, nightstand, ottoman, wardrobe)
  const floorShadowTex = makeSoftRectGlowTexture(12, 10, 8, 0.56, 1.4);
  const addFloorShadow = (x, z, w, d) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: floorShadowTex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.002, z);
    group.add(m);
  };
  addFloorShadow(3.94, -3.09, 2.05, 2.38); // Bed
  addFloorShadow(2.78, -3.96, 0.62, 0.58); // Nightstand
  addFloorShadow(5.12, -3.6, 0.6, 0.6); // Ottoman
  addFloorShadow(1.05, -3.69, 0.98, 0.96); // Navy chair
  addFloorShadow(0.32, -3.24, 0.76, 2.02); // Wardrobe

  // 4. Soft wall contact shadows behind floating vanity, TV console, TV, and headboard
  const wallShadowTex = makeSoftRectGlowTexture(15, 15, 18, 0.36, 1.5);
  const addWallShadow = (x, y, z, w, h, rotY = 0) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: wallShadowTex, transparent: true, depthWrite: false })
    );
    m.rotation.y = rotY;
    m.position.set(x, y, z);
    group.add(m);
  };
  addWallShadow(4.03, 0.45, -0.004, 2.05, 0.44, Math.PI); // Floating TV console
  addWallShadow(4.15, 1.05, -0.004, 1.24, 0.76, Math.PI); // TV shadow
  addWallShadow(5.394, 0.7, -3.84, 0.82, 0.44, -Math.PI / 2); // Floating vanity on East wall

  return group;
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

function applyPbrSet(mat, set, tintHex, normalScale = 0.6, roughness = 0.85) {
  mat.map = set.map;
  mat.normalMap = set.normalMap;
  mat.normalScale = new THREE.Vector2(normalScale, normalScale);
  mat.roughnessMap = set.roughnessMap;
  mat.roughness = roughness;
  mat.color.setHex(tintHex);
  mat.needsUpdate = true;
}

function enhancePbrMaterials(root) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    ensureBoxProjectedUVs(obj);
    const mat = obj.material;
    if (!mat) return;

    const name = (mat.name || "").toLowerCase();

    if (name === "oak_floor" || name === "skirting_wood") {
      applyPbrSet(mat, loadPolyHavenSet("wood_planks_grey", 0.45, 0.45), 0xb8b0a6, 0.75, 0.68);
    } else if (name === "balcony_tile" || name === "balcony_stucco") {
      applyPbrSet(mat, loadPolyHavenSet("brushed_concrete", 0.55, 0.55), 0xdad5cd, 0.45, 0.86);
    } else if (name === "walnut_wood") {
      applyPbrSet(mat, loadPolyHavenSet("american_walnut_veneer", 0.8, 0.8), 0x805b40, 0.65, 0.58);
    } else if (name === "teak_wood") {
      applyPbrSet(mat, loadPolyHavenSet("american_walnut_veneer", 0.8, 0.8), 0xba8455, 0.65, 0.6);
    } else if (name === "stone_flute") {
      applyPbrSet(mat, loadPolyHavenSet("brushed_concrete", 0.75, 0.75), 0xd0cec8, 0.85, 0.85);
    } else if (name === "plaster_wall" || name === "ceiling_white" || name === "soffit_white") {
      applyPbrSet(mat, loadPolyHavenSet("painted_plaster_wall", 0.5, 0.5), 0xe8e5dd, 0.35, 0.92);
    } else if (name === "duvet_slate" || name === "pillow_dark") {
      applyPbrSet(mat, loadPolyHavenSet("ribbed_corduroy", 2.2, 2.2), 0x384558, 0.9, 0.94);
    } else if (name === "throw_grey") {
      applyPbrSet(mat, loadPolyHavenSet("waffle_pique_cotton", 2.8, 2.8), 0x8d96a4, 0.95, 0.95);
    } else if (name === "sheet_light") {
      applyPbrSet(mat, loadPolyHavenSet("waffle_pique_cotton", 3.2, 3.2), 0xe2e4e8, 0.28, 0.88);
    } else if (name === "navy_velvet") {
      const velvet = loadPolyHavenSet("velour_velvet", 1.6, 1.6);
      const phys = new THREE.MeshPhysicalMaterial({
        map: velvet.map,
        normalMap: velvet.normalMap,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: velvet.roughnessMap,
        color: 0x162968,
        roughness: 0.9,
        metalness: 0.0,
        sheen: 0.38,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(0x3a5db5),
      });
      phys.name = mat.name;
      obj.material = phys;
    } else if (name === "charcoal_fabric" || name === "ottoman_fabric") {
      const velvet = loadPolyHavenSet("velour_velvet", 1.4, 1.4);
      const tint = name === "charcoal_fabric" ? 0x454a54 : 0x5c6473;
      const phys = new THREE.MeshPhysicalMaterial({
        map: velvet.map,
        normalMap: velvet.normalMap,
        normalScale: new THREE.Vector2(0.7, 0.7),
        roughnessMap: velvet.roughnessMap,
        color: tint,
        roughness: 0.9,
        metalness: 0.0,
        sheen: 0.22,
        sheenRoughness: 0.75,
        sheenColor: new THREE.Color(0x8890a0),
      });
      phys.name = mat.name;
      obj.material = phys;
    } else if (name === "brushed_steel") {
      applyPbrSet(mat, loadPolyHavenSet("brushed_concrete", 12, 12), 0xa8bbd4, 0.25, 0.3);
      mat.metalness = 0.85;
      mat.needsUpdate = true;
    } else if (name === "warm_led") {
      mat.emissiveIntensity = 1.2;
      mat.needsUpdate = true;
    } else if (name === "sconce_glow" || name === "downlight_glow" || name === "mirror_halo") {
      mat.emissiveIntensity = 1.35;
      mat.needsUpdate = true;
    } else if (name === "mirror_surface") {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: 0xe6edf2,
        metalness: 0.98,
        roughness: 0.025,
        clearcoat: 1.0,
        envMapIntensity: 1.6,
      });
    } else if (name === "tv_gloss") {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: 0x0b0c10,
        metalness: 0.15,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.4,
      });
    } else if (name === "clear_glass") {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: 0xeaf4f8,
        roughness: 0.03,
        metalness: 0.0,
        transmission: 0.86,
        ior: 1.5,
        thickness: 0.01,
        transparent: true,
        opacity: 0.24,
        envMapIntensity: 1.4,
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
let tourProgress = 0;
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
  scene.environment = supportsMood && interiorHdriEnv ? interiorHdriEnv : fallbackEnv;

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
    renderer.toneMappingExposure = 0.96;
    keyLight.intensity = 0.15;
    hemiLight.intensity = 0.16;
    fillLight.intensity = 0.12;
    scene.environmentIntensity = 0.22;
    balconyAreaLight.intensity = 0.15;
    headboardAreaLight.intensity = 0.85;
    warmLights[0].intensity = 1.4;
    warmLights[1].intensity = 1.6;
    warmLights[2].intensity = 1.1;
  } else {
    scene.background = new THREE.Color(0xdbe6f2);
    renderer.toneMappingExposure = 0.96;
    keyLight.intensity = 1.15;
    hemiLight.intensity = 0.42;
    fillLight.intensity = 0.22;
    scene.environmentIntensity = 0.44;
    balconyAreaLight.intensity = 0.95;
    headboardAreaLight.intensity = 0.48;
    warmLights[0].intensity = 0.45;
    warmLights[1].intensity = 0.65;
    warmLights[2].intensity = 0.52;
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

// --- Cinematic Video Tour Builders ---
function sampleKeyframes(kf, t) {
  for (let i = 0; i < kf.length - 1; i++) {
    const [t0, v0] = kf[i];
    const [t1, v1] = kf[i + 1];
    if (t >= t0 && t <= t1) {
      const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
      const s = u * u * (3 - 2 * u);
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
  if (tourPlaying) pauseTour();
  else startTour(!tourActive);
});

btnTourStop.addEventListener("click", () => stopTour());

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

  const mimeCandidates = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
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
  controls.rotateSpeed = -0.45;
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
  if (roomAtmosphereGroup) {
    scene.remove(roomAtmosphereGroup);
    roomAtmosphereGroup = null;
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

      const cfg = model.viewerConfig;
      if (cfg?.supportsMood) {
        roomAtmosphereGroup = buildRoomAtmosphere();
        scene.add(roomAtmosphereGroup);
      }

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
          tourProgress = 0;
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
