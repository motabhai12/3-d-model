import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { StereoEffect } from "three/addons/effects/StereoEffect.js";
import { VRButton } from "three/addons/webxr/VRButton.js";
import { USDZExporter } from "three/addons/exporters/USDZExporter.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJExporter } from "three/addons/exporters/OBJExporter.js";
import { STLExporter } from "three/addons/exporters/STLExporter.js";
import { buildModelPdf, dataUrlToUint8Array } from "/pdf-export.js";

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
const btnVirtualTour = document.getElementById("btn-virtual-tour");
const btnSidebarVtour = document.getElementById("btn-sidebar-vtour");
const btnFullscreen = document.getElementById("btn-fullscreen");
const viewportCard = document.getElementById("viewport-card");
const vtourMinimap = document.getElementById("vtour-minimap");
const vtourRadar = document.getElementById("vtour-radar");
const vtourTooltip = document.getElementById("vtour-tooltip");
const vtourBar = document.getElementById("vtour-bar");
const vtourStopsEl = document.getElementById("vtour-stops");
const vtourPrev = document.getElementById("vtour-prev");
const vtourNext = document.getElementById("vtour-next");
const vtourAutoBtn = document.getElementById("vtour-auto");
const vtourExitBtn = document.getElementById("vtour-exit");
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
const btnDownloadPdf = document.getElementById("btn-download-pdf");
const btnDownloadUsdz = document.getElementById("btn-download-usdz");
const exportFormatSelect = document.getElementById("export-format-select");
const btnDownloadSelected = document.getElementById("btn-download-selected");

const stageGridEl = document.querySelector(".stage-grid");
const spCoverBg = document.getElementById("sp-cover-bg");
const spLoadingText = document.getElementById("sp-loading-text");
const spInfoBar = document.getElementById("sp-info-bar");
const spInfoTitle = document.getElementById("sp-info-title");
const spInfoSub = document.getElementById("sp-info-sub");
const spHotspotsLayer = document.getElementById("sp-hotspots-layer");
const spHotspotPopup = document.getElementById("sp-hotspot-popup");
const spPopupClose = document.getElementById("sp-popup-close");
const spPopupTitle = document.getElementById("sp-popup-title");
const spPopupSub = document.getElementById("sp-popup-sub");
const spPopupSpecs = document.getElementById("sp-popup-specs");
const spPopupAction = document.getElementById("sp-popup-action");
const spViewsDrawer = document.getElementById("sp-views-drawer");
const spViewsToggle = document.getElementById("sp-views-toggle");
const spViewsList = document.getElementById("sp-views-list");
const spConfigSection = document.getElementById("sp-config-section");
const spProjToggle = document.getElementById("sp-proj-toggle");
const spXrayToggle = document.getElementById("sp-xray-toggle");
const spMinimapToggle = document.getElementById("sp-minimap-toggle");
const spHelpModal = document.getElementById("sp-help-modal");
const spHelpClose = document.getElementById("sp-help-close");
const spHelpOk = document.getElementById("sp-help-ok");
const btnSpPins = document.getElementById("btn-sp-pins");
const btnSpTheater = document.getElementById("btn-sp-theater");
const btnSpHelp = document.getElementById("btn-sp-help");
const spCornerDock = document.getElementById("sp-corner-dock");
const spDockHud = document.getElementById("sp-dock-hud");
const spDockHelp = document.getElementById("sp-dock-help");
const spDockTour = document.getElementById("sp-dock-tour");
const spDockFs = document.getElementById("sp-dock-fs");
const spMoodDay = document.getElementById("sp-mood-day");
const spMoodNight = document.getElementById("sp-mood-night");

spDockHud?.addEventListener("click", () => {
  const minimal = viewportCard?.classList.toggle("sp-minimal");
  if (spDockHud) {
    spDockHud.textContent = minimal ? "‹" : "›";
    spDockHud.title = minimal ? "Show All Studio Tools" : "Minimal Shapespark UI";
  }
});
spDockHelp?.addEventListener("click", () => btnSpHelp?.click());
spDockTour?.addEventListener("click", () => btnVirtualTour?.click());
spDockFs?.addEventListener("click", () => btnFullscreen?.click());
spMoodDay?.addEventListener("click", () => {
  nightMood = false;
  applyMood(true);
  if (archToggleUpdater) archToggleUpdater();
});
spMoodNight?.addEventListener("click", () => {
  nightMood = true;
  applyMood(true);
  if (archToggleUpdater) archToggleUpdater();
});

const modelCountBadge = document.getElementById("model-count-badge");
const filterPillsEl = document.getElementById("filter-pills");
const galleryGridEl = document.getElementById("gallery-grid");
const videosSectionEl = document.getElementById("videos-section");
const videosGridEl = document.getElementById("videos-grid");

RectAreaLightUniformsLib.init();

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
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
scene.environmentIntensity = 0.45;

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
  () => {}
);

const camera = new THREE.PerspectiveCamera(46, 1, 0.01, 120);
const orthoCamera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.05, 80);
let useOrtho = false;
let activeCam = camera;
const xrRig = new THREE.Group();
xrRig.add(camera);
scene.add(xrRig);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

// EffectComposer with 4x MSAA + Ground-Truth Ambient Occlusion (GTAO) + ACES OutputPass
const msaaTarget = new THREE.WebGLRenderTarget(640, 480, {
  samples: 4,
  type: THREE.HalfFloatType,
});
const composer = new EffectComposer(renderer, msaaTarget);
const renderPass = new RenderPass(scene, camera);
const gtaoPass = new GTAOPass(scene, camera, 640, 480);
gtaoPass.output = GTAOPass.OUTPUT.Default;
gtaoPass.blendIntensity = 0.62;
gtaoPass.updateGtaoMaterial({
  radius: 0.34,
  distanceExponent: 1.75,
  thickness: 1.1,
  scale: 1.0,
  samples: 16,
  distanceFallOff: 1.0,
});
gtaoPass.updatePdMaterial({
  lumaPhi: 10,
  depthPhi: 2,
  normalPhi: 3,
  radius: 4,
  rings: 2,
});
const outputPass = new OutputPass();
composer.addPass(renderPass);
composer.addPass(gtaoPass);
composer.addPass(outputPass);

if ("xr" in navigator) {
  navigator.xr
    .isSessionSupported("immersive-vr")
    .then((supported) => {
      if (supported) {
        webxrSlot.appendChild(VRButton.createButton(renderer));
      }
    })
    .catch(() => {});
}

const gridHelper = new THREE.GridHelper(10, 20, 0x3b4863, 0x1e2636);
gridHelper.visible = false;
scene.add(gridHelper);

// Physically-Calibrated Architectural Daylight + Soft GI Fill
const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0x877b6c, 0.46);
scene.add(hemiLight);

// Natural Daylight Sun angled directly through the East balcony glazing & muntins
const keyLight = new THREE.DirectionalLight(0xfff1dc, 3.25);
keyLight.position.set(10.5, 3.05, -0.75);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0002;
keyLight.shadow.normalBias = 0.008;
keyLight.shadow.radius = 1.6;
scene.add(keyLight);
scene.add(keyLight.target);

// Cool sky fill bounce from opposite side
const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.28);
fillLight.position.set(-5, 3.2, -2.5);
scene.add(fillLight);

// Soft warm bounce light from the oak floor upward onto walls & ceiling
const floorBounceLight = new THREE.DirectionalLight(0xd9ccb8, 0.24);
floorBounceLight.position.set(3.2, -2.0, -2.2);
floorBounceLight.target.position.set(3.2, 2.8, -2.2);
scene.add(floorBounceLight);
scene.add(floorBounceLight.target);

// Window Daylight RectAreaLight pouring through the balcony sliding glass door
const balconyAreaLight = new THREE.RectAreaLight(0xf2f7ff, 0, 2.4, 2.25);
balconyAreaLight.position.set(5.36, 1.2, -1.8);
balconyAreaLight.lookAt(2.2, 1.0, -2.2);
scene.add(balconyAreaLight);

// Subtle warm LED indirect bounce behind/around the fluted headboard panel
const headboardAreaLight = new THREE.RectAreaLight(0xffe0b2, 0, 2.58, 1.48);
headboardAreaLight.position.set(4.01, 1.74, -4.16);
headboardAreaLight.lookAt(4.01, 1.4, -2.5);
scene.add(headboardAreaLight);

// Warm LED wall-graze lights + brass sconce + bedside table lamp pool + soft room fill
const warmLights = [
  new THREE.PointLight(0xffdfb0, 0, 2.6, 2.0), // 0: Top fluted LED graze
  new THREE.PointLight(0xffdfb0, 0, 2.2, 2.0), // 1: Bottom fluted LED graze
  new THREE.PointLight(0xffcb82, 0, 3.0, 2.0), // 2: Brass wall sconce
  new THREE.PointLight(0xf8f9fc, 0, 9.0, 1.4), // 3: Soft overhead room daylight bounce
  new THREE.PointLight(0xffbd6b, 0, 2.8, 1.8), // 4: Nightstand table lamp warm pool
];
warmLights[0].position.set(4.01, 2.53, -4.11);
warmLights[1].position.set(4.01, 0.94, -4.11);
warmLights[2].position.set(2.63, 2.02, -4.02);
warmLights[3].position.set(2.8, 2.52, -2.3);
warmLights[4].position.set(2.78, 0.78, -4.02);
warmLights.forEach((l) => scene.add(l));

// Vertical lamp shade cones (casting soft peach light up & down wall behind nightstand)
const lampSpotUp = new THREE.SpotLight(0xffba6b, 0, 3.0, Math.PI / 2.8, 0.85, 1.6);
lampSpotUp.position.set(2.78, 0.82, -4.02);
lampSpotUp.target.position.set(2.78, 2.4, -4.18);
const lampSpotDown = new THREE.SpotLight(0xffc880, 0, 2.2, Math.PI / 2.6, 0.85, 1.6);
lampSpotDown.position.set(2.78, 0.78, -4.02);
lampSpotDown.target.position.set(2.85, 0.0, -3.85);
scene.add(lampSpotUp, lampSpotUp.target, lampSpotDown, lampSpotDown.target);

// Shared uniforms for lightweight procedural Architectural Baked GI + Contact AO
const giUniforms = {
  uGiEnabled: { value: 0.0 },
  uGiNight: { value: 0.0 },
};

function attachArchitecturalGI(mat) {
  if (!mat || mat.userData?.giAttached) return;
  if (!(mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial)) return;
  mat.userData = { ...mat.userData, giAttached: true };
  mat.customProgramCacheKey = () => "arch_gi_v1";
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGiEnabled = giUniforms.uGiEnabled;
    shader.uniforms.uGiNight = giUniforms.uGiNight;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vGiWorldPos;
        varying vec3 vGiWorldNormal;`
      )
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vec4 giWp = modelMatrix * vec4(transformed, 1.0);
        vGiWorldPos = giWp.xyz;
        vGiWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uGiEnabled;
        uniform float uGiNight;
        varying vec3 vGiWorldPos;
        varying vec3 vGiWorldNormal;
        float giRectMask(vec2 p, vec2 bmin, vec2 bmax, float feather) {
          vec2 d = max(bmin - p, p - bmax);
          return 1.0 - smoothstep(0.0, feather, length(max(d, 0.0)));
        }`
      )
      .replace(
        "#include <dithering_fragment>",
        `if (uGiEnabled > 0.5 && vGiWorldPos.x > -0.25 && vGiWorldPos.x < 5.65 && vGiWorldPos.z > -5.1 && vGiWorldPos.z < 0.25) {
          float dxEdge = min(abs(vGiWorldPos.x - 0.0), abs(5.40 - vGiWorldPos.x));
          float dzEdge = min(abs(vGiWorldPos.z + 4.20), abs(0.0 - vGiWorldPos.z));
          float dyFloor = clamp(vGiWorldPos.y, 0.0, 2.85);
          float dyCeil = max(2.85 - vGiWorldPos.y, 0.0);

          // Baked architectural corner & cove crease occlusion
          float cornerCrevice = mix(0.84, 1.0, smoothstep(0.0, 0.36, max(dxEdge, dzEdge)));
          float wallFloorCrease = mix(0.87, 1.0, smoothstep(0.0, 0.24, min(dyFloor, min(dxEdge, dzEdge) + 0.08)));
          float wallCeilCrease = mix(0.86, 1.0, smoothstep(0.0, 0.34, min(dyCeil, min(dxEdge, dzEdge) + 0.08)));

          // Contact shadows under bed, chair, wardrobe, vanity, and floating TV console
          float floorBand = 1.0 - smoothstep(0.0, 0.14, dyFloor);
          float underBed = giRectMask(vGiWorldPos.xz, vec2(3.04, -4.16), vec2(4.84, -2.02), 0.22);
          float underChair = giRectMask(vGiWorldPos.xz, vec2(0.68, -4.08), vec2(1.44, -3.30), 0.18);
          float underWardrobe = giRectMask(vGiWorldPos.xz, vec2(0.0, -4.18), vec2(0.64, -2.04), 0.14);
          float underConsole = giRectMask(vGiWorldPos.xz, vec2(3.10, -0.34), vec2(4.96, 0.0), 0.22) * (1.0 - smoothstep(0.0, 0.42, dyFloor));
          float contactAo = 1.0 - floorBand * 0.24 * max(max(underBed, underChair), underWardrobe) - underConsole * 0.15;

          float totalAo = clamp(cornerCrevice * wallFloorCrease * wallCeilCrease * contactAo, 0.62, 1.0);
          gl_FragColor.rgb *= mix(1.0, totalAo, 0.92);

          // Soft east-window sky bounce & warm headboard glow
          float winDist = length(vGiWorldPos - vec3(5.38, 1.35, -1.85));
          float skyBounce = (1.0 - uGiNight) * exp(-winDist * 0.36) * (0.045 + 0.03 * max(-vGiWorldNormal.x, 0.0));
          float warmDist = length(vGiWorldPos - vec3(4.01, 1.65, -4.12));
          float warmBounce = mix(0.018, 0.065, uGiNight) * exp(-warmDist * 0.55);
          gl_FragColor.rgb += vec3(0.86, 0.92, 1.0) * skyBounce + vec3(1.0, 0.78, 0.52) * warmBounce;
        }
        #include <dithering_fragment>`
      );
  };
}

// Exterior Sunlit Mountain Ridge, Pines, Meadow & Sky Panorama (visible through balcony glass)
const exteriorGroup = new THREE.Group();
exteriorGroup.visible = false;
{
  const panoCanvas = document.createElement("canvas");
  panoCanvas.width = 2048;
  panoCanvas.height = 1024;
  const pctx = panoCanvas.getContext("2d");

  // Crisp daytime sky gradient
  const skyGrad = pctx.createLinearGradient(0, 0, 0, 620);
  skyGrad.addColorStop(0.0, "#5e97d1");
  skyGrad.addColorStop(0.45, "#8fc0ea");
  skyGrad.addColorStop(0.85, "#cfe4f4");
  skyGrad.addColorStop(1.0, "#e5eef4");
  pctx.fillStyle = skyGrad;
  pctx.fillRect(0, 0, 2048, 620);

  // Soft sunlit cumulus wisps
  for (let i = 0; i < 28; i++) {
    const cx = (i * 173) % 2048;
    const cy = 120 + ((i * 67) % 240);
    const rw = 160 + (i % 4) * 76;
    const rh = 36 + (i % 3) * 16;
    const cg = pctx.createRadialGradient(cx, cy, 8, cx, cy, rw);
    cg.addColorStop(0, "rgba(255, 255, 255, 0.56)");
    cg.addColorStop(1, "rgba(255, 255, 255, 0)");
    pctx.fillStyle = cg;
    pctx.beginPath();
    pctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    pctx.fill();
  }

  // Sunlit misty hillside ridge
  pctx.fillStyle = "#8a9f77";
  pctx.beginPath();
  pctx.moveTo(0, 600);
  for (let x = 0; x <= 2048; x += 24) {
    const y = 455 + Math.sin(x * 0.004) * 62 + Math.cos(x * 0.011) * 26;
    pctx.lineTo(x, y);
  }
  pctx.lineTo(2048, 760);
  pctx.lineTo(0, 760);
  pctx.closePath();
  pctx.fill();

  // Closer warm sunlit meadow & soft layered conifer clusters
  const meadowGrad = pctx.createLinearGradient(0, 585, 0, 1024);
  meadowGrad.addColorStop(0.0, "#859f4a");
  meadowGrad.addColorStop(0.35, "#a3a75d");
  meadowGrad.addColorStop(1.0, "#8e8858");
  pctx.fillStyle = meadowGrad;
  pctx.fillRect(0, 585, 2048, 439);

  pctx.save();
  pctx.filter = "blur(2.5px)";
  for (let i = 0; i < 85; i++) {
    const tx = (i * 31 + (i % 7) * 19) % 2048;
    const baseY = 558 + (i % 9) * 14;
    const h = 68 + (i % 5) * 26;
    pctx.fillStyle = i % 2 === 0 ? "#435c36" : "#354a2c";
    for (let t = 0; t < 3; t++) {
      const ty = baseY - t * (h * 0.28);
      const tw = h * (0.28 - t * 0.06);
      const th = h * 0.45;
      pctx.beginPath();
      pctx.moveTo(tx, ty - th);
      pctx.lineTo(tx - tw, ty);
      pctx.lineTo(tx + tw, ty);
      pctx.closePath();
      pctx.fill();
    }
  }
  pctx.restore();

  const panoTex = new THREE.CanvasTexture(panoCanvas);
  panoTex.colorSpace = THREE.SRGBColorSpace;
  panoTex.anisotropy = 4;
  const backdrop = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 28, 22, 48, 1, true),
    new THREE.MeshBasicMaterial({ map: panoTex, side: THREE.BackSide })
  );
  backdrop.position.set(3.0, 2.2, -2.0);
  backdrop.rotation.y = Math.PI * 0.35;
  exteriorGroup.add(backdrop);
}
scene.add(exteriorGroup);

// --- Poly Haven 1K PBR Texture Library + Artwork Canvas ---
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

function getMinimalistArtTexture() {
  if (pbrSetCache.has("art_canvas")) return pbrSetCache.get("art_canvas");
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext("2d");

  // Warm linen matboard + modern geometric gallery print
  ctx.fillStyle = "#ebe7df";
  ctx.fillRect(0, 0, 512, 640);

  ctx.fillStyle = "#dfd8cc";
  ctx.fillRect(58, 66, 396, 508);

  // Soft abstract arches & stone forms matching the bedroom palette
  ctx.fillStyle = "#2b323f";
  ctx.beginPath();
  ctx.arc(215, 360, 125, Math.PI, 0);
  ctx.lineTo(340, 515);
  ctx.lineTo(90, 515);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#9c7a5c";
  ctx.beginPath();
  ctx.arc(325, 250, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#1c2028";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(260, 320, 145, -0.4, 2.2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  pbrSetCache.set("art_canvas", tex);
  return tex;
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

function applyPbrSet(mat, set, tintHex, normalScale = 0.6, roughness = 0.85, envInt = 0.35) {
  mat.map = set.map;
  mat.normalMap = set.normalMap;
  mat.normalScale = new THREE.Vector2(normalScale, normalScale);
  mat.roughnessMap = set.roughnessMap;
  mat.roughness = roughness;
  mat.envMapIntensity = envInt;
  mat.color.setHex(tintHex);
  mat.needsUpdate = true;
}

function applyPbrMapsOnly(mat, set, colorHex, normalScale = 0.4, roughness = 0.85, envInt = 0.3) {
  mat.map = null;
  mat.normalMap = set.normalMap;
  mat.normalScale = new THREE.Vector2(normalScale, normalScale);
  mat.roughnessMap = set.roughnessMap;
  mat.roughness = roughness;
  mat.envMapIntensity = envInt;
  mat.color.setHex(colorHex);
  mat.needsUpdate = true;
}

function getWeaveTexture(key, baseHex, slubHex, repeat = 6) {
  const k = `weave_${key}`;
  if (pbrSetCache.has(k)) return pbrSetCache.get(k);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = slubHex;
  for (let y = 0; y < 256; y += 4) {
    ctx.globalAlpha = ((y * 13) % 7) * 0.025 + 0.04;
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    ctx.globalAlpha = ((x * 17) % 7) * 0.022 + 0.035;
    ctx.fillRect(x, 0, 2, 256);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  pbrSetCache.set(k, tex);
  return tex;
}

function getPlasterDiffuseTexture() {
  const k = "plaster_diff";
  if (pbrSetCache.has(k)) return pbrSetCache.get(k);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ddd4c9";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    const x = (i * 53) % 256;
    const y = (i * 89) % 256;
    const rad = 24 + (i % 5) * 14;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, i % 2 === 0 ? "rgba(255,250,244,0.08)" : "rgba(165,152,138,0.08)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.2, 1.2);
  pbrSetCache.set(k, tex);
  return tex;
}

function getVintageRugTexture() {
  const k = "vintage_rug_diff";
  if (pbrSetCache.has(k)) return pbrSetCache.get(k);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#cbc3b7";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = (i * 41) % 256;
    const y = (i * 67) % 256;
    ctx.fillStyle = i % 3 === 0 ? "rgba(145,134,120,0.16)" : "rgba(242,238,230,0.18)";
    ctx.fillRect(x, y, 18 + (i % 5) * 6, 4);
  }
  ctx.strokeStyle = "rgba(120, 110, 98, 0.22)";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 232);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  pbrSetCache.set(k, tex);
  return tex;
}

function applyOrganicClothWrinkles(mesh, ampMeters = 0.0055, freq = 13.0) {
  const geom = mesh?.geometry;
  if (!geom?.attributes?.position || geom.userData?.wrinkled) return;
  geom.userData = { ...geom.userData, wrinkled: true };
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Purely position-dependent vertical ripple so shared edges stay 100% sealed (zero cracks)
    const w1 = Math.sin(x * freq + z * (freq * 0.72)) * Math.cos(z * (freq * 0.85) - x * 4.5);
    const w2 = Math.sin(x * (freq * 2.1) - z * 6.0) * 0.35;
    pos.setY(i, y + (w1 + w2) * ampMeters);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
}

function enhancePbrMaterials(root) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    ensureBoxProjectedUVs(obj);
    const mat = obj.material;
    if (!mat) return;

    const name = (mat.name || "").toLowerCase();

    if (name === "oak_floor" || name === "skirting_wood") {
      applyPbrSet(mat, loadPolyHavenSet("wood_planks_grey", 0.45, 0.45), 0xe3d3be, 0.65, 0.44, 0.78);
    } else if (name === "balcony_tile" || name === "balcony_stucco") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("brushed_concrete", 0.55, 0.55), 0xdad2c6, 0.35, 0.86, 0.25);
    } else if (name === "walnut_wood") {
      applyPbrSet(mat, loadPolyHavenSet("american_walnut_veneer", 0.8, 0.8), 0x8f6343, 0.55, 0.48, 0.52);
    } else if (name === "teak_wood") {
      applyPbrSet(mat, loadPolyHavenSet("american_walnut_veneer", 0.8, 0.8), 0xc48b58, 0.55, 0.52, 0.48);
    } else if (name === "stone_flute") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("brushed_concrete", 0.85, 0.85), 0xcfcfc9, 0.48, 0.82, 0.28);
    } else if (name === "plaster_wall") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("painted_plaster_wall", 0.55, 0.55), 0xffffff, 0.16, 0.90, 0.20);
      mat.map = getPlasterDiffuseTexture();
      mat.needsUpdate = true;
    } else if (name === "ceiling_white" || name === "soffit_white") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("painted_plaster_wall", 0.55, 0.55), 0xece6de, 0.12, 0.92, 0.18);
    } else if (name === "bronze_frame") {
      mat.color.setHex(0x1b1e23);
      mat.metalness = 0.55;
      mat.roughness = 0.34;
      mat.envMapIntensity = 0.7;
      mat.needsUpdate = true;
    } else if (name === "wardrobe_grey" || name === "matte_grey") {
      const col = name === "wardrobe_grey" ? 0x8d8e8a : 0x8f949a;
      applyPbrMapsOnly(mat, loadPolyHavenSet("painted_plaster_wall", 0.9, 0.9), col, 0.06, 0.44, 0.55);
    } else if (name === "ns_white" || name === "bed_white" || name === "wardrobe_white" || name === "ac_white") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("painted_plaster_wall", 0.9, 0.9), 0xedeae4, 0.05, 0.42, 0.42);
    } else if (name === "duvet_slate" || name === "pillow_dark") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("ribbed_corduroy", 2.4, 2.4), 0x606669, 0.78, 0.94, 0.15);
      mat.map = getWeaveTexture("duvet", "#d8d8d6", "#a8aca9", 5.5);
      mat.needsUpdate = true;
      applyOrganicClothWrinkles(obj, name === "duvet_slate" ? 0.0085 : 0.006, 11.5);
    } else if (name === "throw_grey") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("waffle_pique_cotton", 3.0, 3.0), 0x9aa0a8, 0.85, 0.94, 0.14);
      mat.map = getWeaveTexture("throw", "#e4e6e8", "#b2b7be", 7.0);
      mat.needsUpdate = true;
      applyOrganicClothWrinkles(obj, 0.006, 13.0);
    } else if (name === "rug_woven") {
      applyPbrMapsOnly(mat, loadPolyHavenSet("waffle_pique_cotton", 3.0, 3.0), 0xffffff, 0.85, 0.96, 0.14);
      mat.map = getVintageRugTexture();
      mat.needsUpdate = true;
    } else if (name === "sheet_light" || name === "curtain_linen") {
      const tint = name === "curtain_linen" ? 0x9a9c9a : 0xe8e4dc;
      applyPbrMapsOnly(mat, loadPolyHavenSet("waffle_pique_cotton", 3.2, 3.2), tint, 0.25, 0.90, 0.18);
      mat.map = getWeaveTexture(name, "#f2f0ec", "#cfccc5", 6.0);
      mat.needsUpdate = true;
      if (name === "curtain_linen") applyOrganicClothWrinkles(obj, 0.009, 7.5);
    } else if (name === "lamp_linen_glow") {
      mat.map = getWeaveTexture("shade", "#ffe6c0", "#e6b87c", 5.0);
      mat.emissive.setHex(0xffb45c);
      mat.emissiveIntensity = 1.05;
      mat.roughness = 0.76;
      mat.needsUpdate = true;
    } else if (name === "curtain_sheer") {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: 0xf6f5f2,
        roughness: 0.85,
        metalness: 0.0,
        transmission: 0.45,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
      });
    } else if (name === "navy_velvet") {
      const velvet = loadPolyHavenSet("velour_velvet", 1.8, 1.8);
      const phys = new THREE.MeshPhysicalMaterial({
        normalMap: velvet.normalMap,
        normalScale: new THREE.Vector2(0.45, 0.45),
        color: 0x0c1b4a,
        roughness: 0.94,
        metalness: 0.0,
        sheen: 0.32,
        sheenRoughness: 0.78,
        sheenColor: new THREE.Color(0x28499e),
        envMapIntensity: 0.25,
      });
      phys.name = mat.name;
      obj.material = phys;
    } else if (name === "charcoal_fabric" || name === "ottoman_fabric") {
      const velvet = loadPolyHavenSet("velour_velvet", 1.5, 1.5);
      const tint = name === "charcoal_fabric" ? 0x383d45 : 0x555e6d;
      const matStd = new THREE.MeshStandardMaterial({
        normalMap: velvet.normalMap,
        normalScale: new THREE.Vector2(0.32, 0.32),
        color: tint,
        roughness: 0.96,
        metalness: 0.0,
        envMapIntensity: 0.14,
      });
      matStd.name = mat.name;
      obj.material = matStd;
    } else if (name === "art_canvas") {
      // Planar fit UV on art matboard
      const geom = obj.geometry;
      if (geom?.attributes?.position) {
        const p = geom.attributes.position;
        const uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) {
          uv[i * 2] = (p.getX(i) - 0.74) / 0.62;
          uv[i * 2 + 1] = (p.getY(i) - 1.28) / 0.8;
        }
        geom.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      }
      mat.map = getMinimalistArtTexture();
      mat.color.setHex(0xffffff);
      mat.roughness = 0.88;
      mat.needsUpdate = true;
    } else if (name === "plant_leaf") {
      mat.roughness = 0.42;
      mat.envMapIntensity = 0.5;
      mat.needsUpdate = true;
    } else if (name === "brushed_steel") {
      applyPbrSet(mat, loadPolyHavenSet("brushed_concrete", 12, 12), 0xa8bbd4, 0.25, 0.3, 1.0);
      mat.metalness = 0.85;
      mat.needsUpdate = true;
    } else if (name === "warm_led") {
      mat.emissiveIntensity = 1.15;
      mat.needsUpdate = true;
    } else if (name === "sconce_glow" || name === "downlight_glow" || name === "mirror_halo") {
      mat.emissiveIntensity = 1.3;
      mat.needsUpdate = true;
    } else if (name === "mirror_surface") {
      obj.material = new THREE.MeshPhysicalMaterial({
        color: 0xe6edf2,
        metalness: 0.98,
        roughness: 0.025,
        clearcoat: 1.0,
        envMapIntensity: 1.4,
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

    if (
      name !== "warm_led" &&
      name !== "sconce_glow" &&
      name !== "downlight_glow" &&
      name !== "mirror_halo" &&
      name !== "lamp_linen_glow" &&
      name !== "clear_glass" &&
      name !== "mirror_surface" &&
      name !== "curtain_sheer"
    ) {
      attachArchitecturalGI(obj.material);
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
let mirrorReflector = null;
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

let virtualTourMode = false;
let virtualStopIdx = 0;
let virtualAutoExplore = false;
let virtualAutoTimer = 0;
let vtourHotspotsGroup = null;
let vtourPuckMeshes = [];
let hoveredPuckIdx = -1;
let vtourGlide = null; // { startPos, endPos, startDir, endDir, t }

let mediaRecorder = null;
let recordedChunks = [];
let isRecording = false;
let autoShootRunning = false;

function resizeRenderer() {
  const w = container.clientWidth || 640;
  const h = container.clientHeight || 480;
  const aspect = w / h;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  const halfH = 3.8;
  orthoCamera.left = -halfH * aspect;
  orthoCamera.right = halfH * aspect;
  orthoCamera.top = halfH;
  orthoCamera.bottom = -halfH;
  orthoCamera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setViewport(0, 0, w, h);
  composer.setSize(w, h);
  gtaoPass.setSize(w, h);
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
  giUniforms.uGiEnabled.value = supportsMood ? 1.0 : 0.0;
  giUniforms.uGiNight.value = supportsMood && nightMood ? 1.0 : 0.0;
  spMoodDay?.classList.toggle("active", !nightMood);
  spMoodNight?.classList.toggle("active", nightMood);
  exteriorGroup.visible = Boolean(supportsMood && !nightMood);
  scene.environment = supportsMood && interiorHdriEnv ? interiorHdriEnv : fallbackEnv;

  if (!supportsMood) {
    scene.background = new THREE.Color(0x0f141e);
    renderer.toneMappingExposure = 1.0;
    keyLight.intensity = 1.8;
    hemiLight.intensity = 0.55;
    fillLight.intensity = 0.55;
    floorBounceLight.intensity = 0;
    scene.environmentIntensity = 0.65;
    balconyAreaLight.intensity = 0;
    headboardAreaLight.intensity = 0;
    warmLights.forEach((l) => (l.intensity = 0));
    lampSpotUp.intensity = 0;
    lampSpotDown.intensity = 0;
    gtaoPass.blendIntensity = 0.45;
    return;
  }

  gtaoPass.blendIntensity = 0.68;
  if (nightMood) {
    scene.background = new THREE.Color(0x080b12);
    renderer.toneMappingExposure = 0.96;
    keyLight.intensity = 0.14;
    hemiLight.intensity = 0.16;
    fillLight.intensity = 0.12;
    floorBounceLight.intensity = 0.1;
    scene.environmentIntensity = 0.22;
    balconyAreaLight.intensity = 0.15;
    headboardAreaLight.intensity = 0.95;
    warmLights[0].intensity = 1.1;
    warmLights[1].intensity = 0.95;
    warmLights[2].intensity = 1.5;
    warmLights[3].intensity = 1.05;
    warmLights[4].intensity = 1.6;
    lampSpotUp.intensity = 2.6;
    lampSpotDown.intensity = 2.1;
  } else {
    scene.background = new THREE.Color(0xaecce6);
    renderer.toneMappingExposure = 1.02;
    keyLight.intensity = 3.25;
    hemiLight.intensity = 0.46;
    fillLight.intensity = 0.28;
    floorBounceLight.intensity = 0.24;
    scene.environmentIntensity = 0.46;
    balconyAreaLight.intensity = 1.85;
    headboardAreaLight.intensity = 0.22;
    warmLights[0].intensity = 0.35;
    warmLights[1].intensity = 0.28;
    warmLights[2].intensity = 0.65;
    warmLights[3].intensity = 0.16;
    warmLights[4].intensity = 0.72;
    lampSpotUp.intensity = 1.35;
    lampSpotDown.intensity = 1.05;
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
      ? cfg?.walkInDoorWaypoints?.length >= 2
        ? "walk-in-door"
        : cfg?.tourWaypoints?.length >= 2
          ? "room"
          : "dolly-rotate"
      : requestedStyle;

  if (style === "walk-in-door" && cfg?.walkInDoorWaypoints?.length >= 2) {
    showCeiling = true;
    cutSouth = false;
    applyArchitectureVisibility();

    const pts = cfg.walkInDoorWaypoints.map((w) => new THREE.Vector3(...w.pos));
    const tgts = cfg.walkInDoorWaypoints.map((w) => new THREE.Vector3(...w.target));
    const posCurve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
    const tgtCurve = new THREE.CatmullRomCurve3(tgts, false, "centripetal", 0.5);
    tourDuration = cfg.walkInDoorDurationSec || 16;
    tourHasDollhouseFinale = false;
    tourEvaluator = (t) => {
      // Smooth acceleration from doorway + gentle decelerate at hero framing
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pos = posCurve.getPointAt(eased);
      const target = tgtCurve.getPointAt(eased);
      // Subtle human walking stride bob (peaks softly mid-walk, zero at start/end)
      const stride = Math.sin(t * Math.PI * 14) * 0.008 * Math.sin(t * Math.PI);
      pos.y += stride;
      return {
        pos,
        target,
        fov: 48,
      };
    };
    return;
  }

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

  const mimeCandidates = [
    "video/mp4;codecs=avc1",
    "video/mp4",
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
    const isMp4 = (mimeType || "").includes("mp4");
    const ext = isMp4 ? "mp4" : "webm";
    const blob = new Blob(recordedChunks, { type: mimeType || "video/webm" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeModel?.id || "3d-model"}_tour.${ext}`;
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

// --- Matterport-Style 3D Virtual Room Tour (Floor Pucks + Minimap + Collision Walk) ---
function disposeFloorHotspots() {
  if (vtourHotspotsGroup) {
    scene.remove(vtourHotspotsGroup);
    vtourHotspotsGroup.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    vtourHotspotsGroup = null;
  }
  vtourPuckMeshes = [];
  hoveredPuckIdx = -1;
  if (vtourTooltip) vtourTooltip.hidden = true;
}

function buildFloorHotspots(stops) {
  disposeFloorHotspots();
  if (!stops?.length) return;

  vtourHotspotsGroup = new THREE.Group();
  vtourHotspotsGroup.visible = virtualTourMode;

  stops.forEach((stop, idx) => {
    const group = new THREE.Group();
    group.position.set(stop.pos[0], 0.016, stop.pos[2]);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.21, 36),
      new THREE.MeshBasicMaterial({
        color: idx === virtualStopIdx ? 0x4fd1a5 : 0xe2e8f0,
        transparent: true,
        opacity: idx === virtualStopIdx ? 0.95 : 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.12, 32),
      new THREE.MeshBasicMaterial({
        color: idx === virtualStopIdx ? 0x4fd1a5 : 0x7aa2f7,
        transparent: true,
        opacity: idx === virtualStopIdx ? 0.42 : 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.001;

    const hitDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.28, 24),
      new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    hitDisc.rotation.x = -Math.PI / 2;
    hitDisc.position.y = 0.002;
    hitDisc.userData = { stopIdx: idx };

    group.add(ring, disc, hitDisc);
    vtourHotspotsGroup.add(group);
    vtourPuckMeshes.push({ group, ring, disc, hitDisc, stop, idx });
  });

  scene.add(vtourHotspotsGroup);
}

function updatePuckStyles() {
  for (const item of vtourPuckMeshes) {
    const isActive = item.idx === virtualStopIdx;
    const isHover = item.idx === hoveredPuckIdx;
    item.ring.material.color.setHex(isActive ? 0x4fd1a5 : isHover ? 0x93c5fd : 0xe2e8f0);
    item.ring.material.opacity = isActive || isHover ? 0.96 : 0.68;
    item.disc.material.color.setHex(isActive ? 0x4fd1a5 : 0x7aa2f7);
    item.disc.material.opacity = isActive ? 0.44 : isHover ? 0.36 : 0.18;
    item.group.scale.setScalar(isHover ? 1.18 : isActive ? 1.08 : 1.0);
  }
}

function renderVirtualTourStopsUI() {
  const stops = activeModel?.viewerConfig?.virtualTourStops || [];
  if (!vtourStopsEl) return;
  vtourStopsEl.innerHTML = "";
  stops.forEach((s, idx) => {
    const b = document.createElement("button");
    b.className = `ui-btn${idx === virtualStopIdx ? " active" : ""}`;
    b.textContent = `${idx + 1}. ${s.label}`;
    b.addEventListener("click", () => {
      virtualAutoExplore = false;
      updateAutoExploreBtn();
      goToVirtualStop(idx);
    });
    vtourStopsEl.appendChild(b);
  });
}

function updateAutoExploreBtn() {
  if (!vtourAutoBtn) return;
  vtourAutoBtn.textContent = virtualAutoExplore ? "⏸ Pause Walk" : "Auto-Explore";
  vtourAutoBtn.classList.toggle("active", virtualAutoExplore);
}

function goToVirtualStop(idx, immediate = false) {
  const stops = activeModel?.viewerConfig?.virtualTourStops;
  if (!stops?.length) return;
  virtualStopIdx = ((idx % stops.length) + stops.length) % stops.length;
  const stop = stops[virtualStopIdx];

  const endPos = new THREE.Vector3(...stop.pos);
  const endDir = new THREE.Vector3(...stop.target).sub(endPos).normalize();

  if (immediate) {
    vtourGlide = null;
    camera.position.copy(endPos);
    controls.target.copy(endPos).addScaledVector(endDir, 0.08);
    controls.update();
  } else {
    const startDir = new THREE.Vector3();
    camera.getWorldDirection(startDir);
    vtourGlide = {
      startPos: camera.position.clone(),
      endPos,
      startDir,
      endDir,
      t: 0,
    };
  }

  updatePuckStyles();
  renderVirtualTourStopsUI();
}

function clampToWalkBounds(pos) {
  const wb = activeModel?.viewerConfig?.walkBounds;
  if (!wb) return;
  pos.x = THREE.MathUtils.clamp(pos.x, wb.minX, wb.maxX);
  pos.z = THREE.MathUtils.clamp(pos.z, wb.minZ, wb.maxZ);
  for (const box of wb.obstacles || []) {
    if (pos.x > box.minX && pos.x < box.maxX && pos.z > box.minZ && pos.z < box.maxZ) {
      const dxMin = Math.abs(pos.x - box.minX);
      const dxMax = Math.abs(box.maxX - pos.x);
      const dzMin = Math.abs(pos.z - box.minZ);
      const dzMax = Math.abs(box.maxZ - pos.z);
      const m = Math.min(dxMin, dxMax, dzMin, dzMax);
      if (m === dxMin) pos.x = box.minX;
      else if (m === dxMax) pos.x = box.maxX;
      else if (m === dzMin) pos.z = box.minZ;
      else pos.z = box.maxZ;
    }
  }
}

function drawMinimap() {
  if ((!virtualTourMode && vtourMinimap?.hidden) || !vtourRadar) return;
  const ctx = vtourRadar.getContext("2d");
  const w = vtourRadar.width;
  const h = vtourRadar.height;
  ctx.clearRect(0, 0, w, h);

  // Map room X [0..5.5], Z [-4.3..0] onto minimap canvas
  const pad = 12;
  const sx = (w - pad * 2) / 5.5;
  const sz = (h - pad * 2) / 4.3;
  const scale = Math.min(sx, sz);
  const ox = (w - 5.5 * scale) / 2;
  const oy = (h - 4.3 * scale) / 2;
  const toMap = (x, z) => [ox + x * scale, oy + (z + 4.3) * scale];

  // Room outline
  ctx.fillStyle = "rgba(30, 38, 54, 0.85)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.lineWidth = 1.5;
  const [rx, ry] = toMap(0, -4.2);
  ctx.fillRect(rx, ry, 5.4 * scale, 4.2 * scale);
  ctx.strokeRect(rx, ry, 5.4 * scale, 4.2 * scale);

  // Wardrobe (West)
  ctx.fillStyle = "rgba(148, 163, 184, 0.4)";
  const [wx, wy] = toMap(0, -4.18);
  ctx.fillRect(wx, wy, 0.6 * scale, 1.88 * scale);

  // Bed (North-East)
  ctx.fillStyle = "rgba(122, 162, 247, 0.35)";
  const [bx, by] = toMap(3.04, -4.16);
  ctx.fillRect(bx, by, 1.78 * scale, 2.14 * scale);

  // Balcony line (East)
  ctx.strokeStyle = "#4fd1a5";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const [b1x, b1y] = toMap(5.4, -3.05);
  const [b2x, b2y] = toMap(5.4, -0.55);
  ctx.moveTo(b1x, b1y);
  ctx.lineTo(b2x, b2y);
  ctx.stroke();

  // Tour Stops
  const stops = activeModel?.viewerConfig?.virtualTourStops || [];
  stops.forEach((stop, idx) => {
    const [px, py] = toMap(stop.pos[0], stop.pos[2]);
    ctx.beginPath();
    ctx.arc(px, py, idx === virtualStopIdx ? 4.5 : 3.2, 0, Math.PI * 2);
    ctx.fillStyle = idx === virtualStopIdx ? "#4fd1a5" : "#94a3b8";
    ctx.fill();
  });

  // Live Camera Position & FOV Wedge
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const ang = Math.atan2(dir.z, dir.x);
  const [cx, cy] = toMap(camera.position.x, camera.position.z);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.fillStyle = "rgba(79, 209, 165, 0.28)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 22, -0.45, 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
}

function enterVirtualTour(startIdx = 0) {
  const stops = activeModel?.viewerConfig?.virtualTourStops;
  if (!currentRoot || !stops?.length) return;
  if (currentMode !== "3d") setViewMode("3d");
  stopTour();
  if (vrWalkMode) exitVrWalk();

  virtualTourMode = true;
  virtualAutoExplore = false;
  updateAutoExploreBtn();

  showCeiling = true;
  cutSouth = false;
  applyArchitectureVisibility();

  camera.fov = 56;
  camera.updateProjectionMatrix();
  controls.enableZoom = false;
  controls.rotateSpeed = -0.48;

  if (vtourHotspotsGroup) vtourHotspotsGroup.visible = true;
  if (vtourMinimap) vtourMinimap.hidden = false;
  if (vtourBar) vtourBar.hidden = false;
  if (spCornerDock) spCornerDock.hidden = true;
  viewerControls.style.display = "none";
  if (btnVirtualTour) {
    btnVirtualTour.classList.add("active");
    btnVirtualTour.textContent = "Exit Virtual Tour";
  }

  goToVirtualStop(startIdx, true);
  controlsNote.textContent =
    "Virtual Tour: Drag to look 360° · Click glowing floor rings or minimap to walk · WASD to move";
}

function exitVirtualTour() {
  if (!virtualTourMode) return;
  virtualTourMode = false;
  virtualAutoExplore = false;
  vtourGlide = null;

  camera.fov = 46;
  camera.updateProjectionMatrix();
  controls.enableZoom = true;
  controls.rotateSpeed = 1.0;

  if (vtourHotspotsGroup) vtourHotspotsGroup.visible = false;
  if (vtourMinimap) vtourMinimap.hidden = true;
  if (vtourBar) vtourBar.hidden = true;
  if (vtourTooltip) vtourTooltip.hidden = true;
  if (spCornerDock) spCornerDock.hidden = false;
  if (currentMode === "3d") viewerControls.style.display = "flex";
  if (btnVirtualTour) {
    btnVirtualTour.classList.remove("active");
    btnVirtualTour.textContent = "✨ Virtual Tour";
  }

  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  controls.target.copy(camera.position).addScaledVector(dir, 1.5);
  controls.update();
  controlsNote.textContent = "Drag to orbit · Right-drag to pan · Scroll to zoom · WASD to walk";
}

btnVirtualTour?.addEventListener("click", () => {
  if (virtualTourMode) exitVirtualTour();
  else enterVirtualTour(0);
});

btnSidebarVtour?.addEventListener("click", () => {
  if (!virtualTourMode) enterVirtualTour(0);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

vtourExitBtn?.addEventListener("click", () => exitVirtualTour());

vtourPrev?.addEventListener("click", () => {
  virtualAutoExplore = false;
  updateAutoExploreBtn();
  goToVirtualStop(virtualStopIdx - 1);
});

vtourNext?.addEventListener("click", () => {
  virtualAutoExplore = false;
  updateAutoExploreBtn();
  goToVirtualStop(virtualStopIdx + 1);
});

vtourAutoBtn?.addEventListener("click", () => {
  virtualAutoExplore = !virtualAutoExplore;
  virtualAutoTimer = 0;
  updateAutoExploreBtn();
  if (virtualAutoExplore) {
    goToVirtualStop(virtualStopIdx + 1);
  }
});

btnFullscreen?.addEventListener("click", () => {
  if (!document.fullscreenElement) {
    viewportCard?.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

// Shapespark-style Floor Walk Reticle + 3D Object Hotspots + Room Finish Configurator
let spPinsVisible = false;
let spHotspotItems = [];
let spActiveHotspotId = null;
let spBedThemeIdx = 0;
let spChairThemeIdx = 0;

const BED_THEMES = [
  { id: "slate", duvet: 0x2f3846, pillow: 0x2f3846, throw: 0x7c8593, sheet: 0xe9ebef },
  { id: "sand", duvet: 0xb9aa96, pillow: 0x8f7f6d, throw: 0xded6ca, sheet: 0xf4f1eb },
  { id: "sage", duvet: 0x566a61, pillow: 0x40514a, throw: 0xa5b3ab, sheet: 0xeef1ee },
];

const CHAIR_THEMES = [
  { id: "navy", color: 0x0c1b4a, sheen: 0x28499e },
  { id: "cognac", color: 0x7d4224, sheen: 0xb8764c },
  { id: "graphite", color: 0x383c44, sheen: 0x646b77 },
];

const spFloorCursor = new THREE.Group();
{
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.21, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  const centerDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.055, 24),
    new THREE.MeshBasicMaterial({
      color: 0x7aa2f7,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  centerDot.rotation.x = -Math.PI / 2;
  centerDot.position.y = 0.001;
  spFloorCursor.add(outerRing, centerDot);
  spFloorCursor.visible = false;
  scene.add(spFloorCursor);
}

const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const floorHitPoint = new THREE.Vector3();

function isPointInsideWalkBounds(x, z) {
  const wb = activeModel?.viewerConfig?.walkBounds;
  if (!wb) return false;
  if (x < wb.minX || x > wb.maxX || z < wb.minZ || z > wb.maxZ) return false;
  for (const box of wb.obstacles || []) {
    if (x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ) return false;
  }
  return true;
}

function setProjectionMode(ortho) {
  useOrtho = Boolean(ortho);
  if (useOrtho) {
    orthoCamera.position.copy(camera.position);
    orthoCamera.quaternion.copy(camera.quaternion);
    orthoCamera.zoom = 1.0;
    orthoCamera.updateProjectionMatrix();
    activeCam = orthoCamera;
  } else {
    camera.position.copy(orthoCamera.position);
    activeCam = camera;
  }
  controls.object = activeCam;
  controls.update();
  renderPass.camera = activeCam;
  gtaoPass.camera = activeCam;
  if (spProjToggle) {
    spProjToggle.textContent = useOrtho ? "Ortho" : "Persp";
    spProjToggle.classList.toggle("active", useOrtho);
  }
}

function setElevationView(elev) {
  if (!currentBounds) return;
  stopTour();
  if (vrWalkMode) exitVrWalk();
  const c = new THREE.Vector3();
  const s = new THREE.Vector3();
  currentBounds.getCenter(c);
  currentBounds.getSize(s);
  const d = Math.max(s.x, s.y, s.z, 2) * 1.45;
  const cfg = activeModel?.viewerConfig;
  if (cfg) {
    showCeiling = elev !== "top";
    cutSouth = elev === "front";
    applyArchitectureVisibility();
  }
  if (elev === "top") {
    animTarget = { pos: new THREE.Vector3(c.x, c.y + d * 1.25, c.z + 0.01), target: c.clone() };
  } else if (elev === "front") {
    animTarget = { pos: new THREE.Vector3(c.x, c.y + 0.1, c.z + d * 1.15), target: c.clone() };
  } else if (elev === "left") {
    animTarget = { pos: new THREE.Vector3(c.x - d * 1.15, c.y + 0.2, c.z), target: c.clone() };
  }
}

function applyBedTheme(themeId) {
  const idx = BED_THEMES.findIndex((t) => t.id === themeId);
  spBedThemeIdx = idx >= 0 ? idx : 0;
  const t = BED_THEMES[spBedThemeIdx];
  if (!currentRoot) return;
  currentRoot.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const n = (obj.material.name || "").toLowerCase();
    if (n === "duvet_slate") obj.material.color.setHex(t.duvet);
    else if (n === "pillow_dark") obj.material.color.setHex(t.pillow);
    else if (n === "throw_grey") obj.material.color.setHex(t.throw);
    else if (n === "sheet_light") obj.material.color.setHex(t.sheet);
  });
  document.querySelectorAll("#sp-bed-swatches .sp-swatch").forEach((b) => {
    b.classList.toggle("active", b.dataset.bedTheme === t.id);
  });
}

function applyChairTheme(themeId) {
  const idx = CHAIR_THEMES.findIndex((t) => t.id === themeId);
  spChairThemeIdx = idx >= 0 ? idx : 0;
  const t = CHAIR_THEMES[spChairThemeIdx];
  if (!currentRoot) return;
  currentRoot.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const n = (obj.material.name || "").toLowerCase();
    if (n === "navy_velvet") {
      obj.material.color.setHex(t.color);
      if (obj.material.sheenColor) obj.material.sheenColor.setHex(t.sheen);
    }
  });
  document.querySelectorAll("#sp-chair-swatches .sp-swatch").forEach((b) => {
    b.classList.toggle("active", b.dataset.chairTheme === t.id);
  });
}

function closeSpHotspotPopup() {
  spActiveHotspotId = null;
  if (spHotspotPopup) spHotspotPopup.hidden = true;
  for (const item of spHotspotItems) {
    item.btn.classList.remove("active");
  }
}

function openSpHotspotPopup(hs) {
  spActiveHotspotId = hs.id;
  for (const item of spHotspotItems) {
    item.btn.classList.toggle("active", item.hs.id === hs.id);
  }
  if (!spHotspotPopup) return;
  spPopupTitle.textContent = hs.title;
  spPopupSub.textContent = hs.subtitle || "";
  spPopupSpecs.innerHTML = "";
  for (const spec of hs.specs || []) {
    const li = document.createElement("li");
    li.textContent = spec;
    spPopupSpecs.appendChild(li);
  }
  if (hs.action && spPopupAction) {
    spPopupAction.hidden = false;
    if (hs.action === "toggle-lighting") {
      spPopupAction.textContent = nightMood ? "☀ Switch to Daylight GI" : "🌙 Switch to Warm Evening LEDs";
      spPopupAction.onclick = () => {
        nightMood = !nightMood;
        applyMood(true);
        if (archToggleUpdater) archToggleUpdater();
        spPopupAction.textContent = nightMood ? "☀ Switch to Daylight GI" : "🌙 Switch to Warm Evening LEDs";
      };
    } else if (hs.action === "cycle-chair") {
      spPopupAction.textContent = "🎨 Cycle Chair Velvet Finish";
      spPopupAction.onclick = () => {
        const next = CHAIR_THEMES[(spChairThemeIdx + 1) % CHAIR_THEMES.length];
        applyChairTheme(next.id);
      };
    } else if (hs.action === "cycle-bedding") {
      spPopupAction.textContent = "🛏 Cycle Bedding Palette";
      spPopupAction.onclick = () => {
        const next = BED_THEMES[(spBedThemeIdx + 1) % BED_THEMES.length];
        applyBedTheme(next.id);
      };
    }
  } else if (spPopupAction) {
    spPopupAction.hidden = true;
  }
  spHotspotPopup.hidden = false;
}

function buildSpHotspots(hotspots) {
  if (!spHotspotsLayer) return;
  spHotspotsLayer.innerHTML = "";
  spHotspotItems = [];
  closeSpHotspotPopup();
  if (!hotspots?.length) return;
  hotspots.forEach((hs, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sp-pin";
    btn.textContent = String(idx + 1);
    btn.title = hs.title;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      stopTour();
      if (useOrtho) setProjectionMode(false);
      const cfg = activeModel?.viewerConfig;
      if (cfg) {
        showCeiling = true;
        cutSouth = false;
        applyArchitectureVisibility();
      }
      animTarget = {
        pos: new THREE.Vector3(...hs.camPos),
        target: new THREE.Vector3(...hs.camTarget),
      };
      openSpHotspotPopup(hs);
    });
    spHotspotsLayer.appendChild(btn);
    spHotspotItems.push({ hs, btn, vec: new THREE.Vector3(...hs.pos) });
  });
}

function updateSpHotspotPositions() {
  if (!spHotspotsLayer || spHotspotItems.length === 0) return;
  const visible = spPinsVisible && currentMode === "3d" && !tourPlaying && !autoShootRunning && !useOrtho;
  spHotspotsLayer.style.display = visible ? "block" : "none";
  if (!visible) return;
  const w = container.clientWidth || 1;
  const h = container.clientHeight || 1;
  activeCam.updateMatrixWorld();
  for (const item of spHotspotItems) {
    const p = item.vec.clone().project(activeCam);
    if (p.z < -1 || p.z > 1) {
      item.btn.style.display = "none";
      continue;
    }
    const sx = (p.x * 0.5 + 0.5) * w;
    const sy = (-p.y * 0.5 + 0.5) * h;
    if (sx < 16 || sx > w - 16 || sy < 48 || sy > h - 64) {
      item.btn.style.display = "none";
      continue;
    }
    item.btn.style.display = "grid";
    item.btn.style.left = `${sx}px`;
    item.btn.style.top = `${sy}px`;
  }
}

function renderShapesparkDrawer(model) {
  if (!spViewsList || !spViewsDrawer) return;
  spViewsList.innerHTML = "";
  const cfg = model.viewerConfig;
  spViewsDrawer.hidden = !cfg;
  if (spInfoBar) spInfoBar.hidden = !cfg;
  if (spInfoTitle) spInfoTitle.textContent = model.title;
  if (spConfigSection) spConfigSection.hidden = !cfg?.supportsMood;

  if (!cfg?.presets?.length) return;
  cfg.presets.forEach((preset, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `sp-view-item${idx === 0 ? " active" : ""}`;
    b.textContent = `${idx + 1}. ${preset.label}`;
    b.addEventListener("click", () => {
      stopTour();
      if (vrWalkMode) exitVrWalk();
      if (useOrtho) setProjectionMode(false);
      showCeiling = Boolean(preset.ceiling);
      cutSouth = Boolean(preset.southCut);
      applyArchitectureVisibility();
      animTarget = {
        pos: new THREE.Vector3(...preset.pos),
        target: new THREE.Vector3(...preset.target),
      };
      spViewsList.querySelectorAll(".sp-view-item").forEach((el) => el.classList.remove("active"));
      b.classList.add("active");
    });
    spViewsList.appendChild(b);
  });
}

spViewsToggle?.addEventListener("click", () => {
  spViewsDrawer?.classList.toggle("collapsed");
});

spPopupClose?.addEventListener("click", closeSpHotspotPopup);

btnSpPins?.addEventListener("click", () => {
  spPinsVisible = !spPinsVisible;
  btnSpPins.classList.toggle("active", spPinsVisible);
  if (!spPinsVisible) closeSpHotspotPopup();
});

btnSpTheater?.addEventListener("click", () => {
  const on = stageGridEl?.classList.toggle("theater-mode");
  btnSpTheater.classList.toggle("active", Boolean(on));
  resizeRenderer();
});

btnSpHelp?.addEventListener("click", () => {
  if (spHelpModal) spHelpModal.hidden = !spHelpModal.hidden;
});
spHelpClose?.addEventListener("click", () => {
  if (spHelpModal) spHelpModal.hidden = true;
});
spHelpOk?.addEventListener("click", () => {
  if (spHelpModal) spHelpModal.hidden = true;
});

spProjToggle?.addEventListener("click", () => setProjectionMode(!useOrtho));

spXrayToggle?.addEventListener("click", () => {
  wireframe = !wireframe;
  applyMaterialFlags();
  spXrayToggle.classList.toggle("active", wireframe);
});

spMinimapToggle?.addEventListener("click", () => {
  if (!vtourMinimap) return;
  vtourMinimap.hidden = !vtourMinimap.hidden;
  spMinimapToggle.classList.toggle("active", !vtourMinimap.hidden);
  if (!vtourMinimap.hidden) drawMinimap();
});

document.querySelectorAll("[data-sp-elev]").forEach((btn) => {
  btn.addEventListener("click", () => setElevationView(btn.dataset.spElev));
});

document.querySelectorAll("#sp-bed-swatches .sp-swatch").forEach((btn) => {
  btn.addEventListener("click", () => applyBedTheme(btn.dataset.bedTheme));
});

document.querySelectorAll("#sp-chair-swatches .sp-swatch").forEach((btn) => {
  btn.addEventListener("click", () => applyChairTheme(btn.dataset.chairTheme));
});

// Raycast floor hotspots for hover tooltip & click-to-walk
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
let downXY = null;

renderer.domElement.addEventListener("pointerdown", (e) => {
  downXY = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointermove", (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, activeCam);

  if (virtualTourMode && vtourPuckMeshes.length > 0) {
    const hits = raycaster.intersectObjects(
      vtourPuckMeshes.map((p) => p.hitDisc),
      false
    );
    if (hits.length > 0) {
      const idx = hits[0].object.userData.stopIdx;
      hoveredPuckIdx = idx;
      renderer.domElement.style.cursor = "pointer";
      spFloorCursor.visible = false;
      const puck = vtourPuckMeshes[idx];
      const proj = puck.group.position.clone().project(activeCam);
      if (vtourTooltip && proj.z < 1) {
        vtourTooltip.textContent = `Walk to: ${puck.stop.label}`;
        vtourTooltip.style.left = `${((proj.x + 1) * 0.5) * rect.width}px`;
        vtourTooltip.style.top = `${((-proj.y + 1) * 0.5) * rect.height}px`;
        vtourTooltip.hidden = false;
      }
      updatePuckStyles();
      return;
    }
    hoveredPuckIdx = -1;
    if (vtourTooltip) vtourTooltip.hidden = true;
    updatePuckStyles();
  }

  // Shapespark-style walkable floor cursor outside tour playback
  if (!tourPlaying && !useOrtho && currentMode === "3d" && raycaster.ray.intersectPlane(floorPlane, floorHitPoint)) {
    if (isPointInsideWalkBounds(floorHitPoint.x, floorHitPoint.z)) {
      spFloorCursor.position.set(floorHitPoint.x, 0.016, floorHitPoint.z);
      spFloorCursor.visible = true;
      renderer.domElement.style.cursor = "pointer";
      return;
    }
  }
  spFloorCursor.visible = false;
  renderer.domElement.style.cursor = "";
});

renderer.domElement.addEventListener("pointerleave", () => {
  spFloorCursor.visible = false;
});

renderer.domElement.addEventListener("pointerup", (e) => {
  if (!downXY) return;
  const moved = Math.hypot(e.clientX - downXY.x, e.clientY - downXY.y);
  downXY = null;
  if (moved > 5) return; // Ignore drag gestures

  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, activeCam);

  if (virtualTourMode && vtourPuckMeshes.length > 0) {
    const hits = raycaster.intersectObjects(
      vtourPuckMeshes.map((p) => p.hitDisc),
      false
    );
    if (hits.length > 0) {
      virtualAutoExplore = false;
      updateAutoExploreBtn();
      goToVirtualStop(hits[0].object.userData.stopIdx);
      return;
    }
  }

  // Click-to-walk smoothly across room floor (Shapespark style)
  if (!tourPlaying && !useOrtho && currentMode === "3d" && raycaster.ray.intersectPlane(floorPlane, floorHitPoint)) {
    if (isPointInsideWalkBounds(floorHitPoint.x, floorHitPoint.z)) {
      const lookDir = new THREE.Vector3();
      camera.getWorldDirection(lookDir);
      lookDir.y = THREE.MathUtils.clamp(lookDir.y, -0.35, 0.3);
      lookDir.normalize();
      const eyePos = new THREE.Vector3(floorHitPoint.x, 1.48, floorHitPoint.z);
      const tgt = eyePos.clone().addScaledVector(lookDir, 0.85);
      showCeiling = true;
      cutSouth = false;
      applyArchitectureVisibility();
      animTarget = { pos: eyePos, target: tgt };
    }
  }
});

// Clickable Minimap Dots
vtourRadar?.addEventListener("click", (e) => {
  if (!virtualTourMode) return;
  const rect = vtourRadar.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const w = vtourRadar.width;
  const h = vtourRadar.height;
  const pad = 12;
  const scale = Math.min((w - pad * 2) / 5.5, (h - pad * 2) / 4.3);
  const ox = (w - 5.5 * scale) / 2;
  const oy = (h - 4.3 * scale) / 2;

  const stops = activeModel?.viewerConfig?.virtualTourStops || [];
  let bestIdx = -1;
  let bestDist = 18;
  stops.forEach((stop, idx) => {
    const px = ox + stop.pos[0] * scale;
    const py = oy + (stop.pos[2] + 4.3) * scale;
    const d = Math.hypot(mx - px, my - py);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = idx;
    }
  });
  if (bestIdx !== -1) {
    virtualAutoExplore = false;
    updateAutoExploreBtn();
    goToVirtualStop(bestIdx);
  }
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
    const viewParam = new URLSearchParams(location.search).get("view");
    const activeId =
      cfg.presets.find((p) => p.id === viewParam)?.id || cfg.presets[0].id;
    cfg.presets.forEach((preset) => {
      const btn = document.createElement("button");
      btn.className = `ui-btn${preset.id === activeId ? " active" : ""}`;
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

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function triggerFileDownload(path, filename) {
  const a = document.createElement("a");
  a.href = path.startsWith("/") ? path : `/${path}`;
  a.download = filename;
  a.click();
}

async function exportLivePdf(model) {
  if (!model) return;
  let jpegBytes = null;
  try {
    if (currentRoot && !renderer.xr.isPresenting) {
      composer.render();
      const dataUrl = renderer.domElement.toDataURL("image/jpeg", 0.92);
      jpegBytes = dataUrlToUint8Array(dataUrl);
    }
  } catch (err) {
    console.warn("Live WebGL JPEG snapshot failed, falling back:", err);
  }

  if (!jpegBytes && model.exports?.pdf) {
    triggerFileDownload(model.exports.pdf, `${model.id}.pdf`);
    return;
  }

  const pdfBytes = buildModelPdf({
    id: model.id,
    title: model.title,
    category: model.category,
    description: model.description,
    unit: model.unit,
    stats: model.stats,
    jpegBytes,
    sourceUrl: window.location.href,
  });
  triggerBlobDownload(new Blob([pdfBytes], { type: "application/pdf" }), `${model.id}.pdf`);
}

const usdzCache = new Map();
let usdzExportInFlight = false;

async function exportLiveUsdz(model, buttonEl = null) {
  if (!model || !currentRoot || usdzExportInFlight) return;
  const cached = usdzCache.get(model.id);
  if (cached) {
    triggerBlobDownload(cached, `${model.id}.usdz`);
    return;
  }

  const origText = buttonEl ? buttonEl.textContent : "";
  if (buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = "⏳ Exporting .USDZ…";
  }
  usdzExportInFlight = true;
  try {
    // Pause loop tick and let UI repaint before heavy texture encoding
    await new Promise((r) => setTimeout(r, 20));

    // Encourage fast, compact JPEG encoding inside USDZExporter for opaque PBR maps
    const texSlots = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "bumpMap", "emissiveMap"];
    currentRoot.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const slot of texSlots) {
          const tex = mat[slot];
          if (tex && tex.image && !tex.userData?.mimeType) {
            tex.userData = { ...tex.userData, mimeType: "image/jpeg" };
          }
        }
      }
    });

    const exporter = new USDZExporter();
    const buffer = await exporter.parseAsync(currentRoot, {
      onlyVisible: false,
      maxTextureSize: 512,
    });
    const blob = new Blob([buffer], { type: "model/vnd.usdz+zip" });
    usdzCache.set(model.id, blob);
    triggerBlobDownload(blob, `${model.id}.usdz`);
    if (buttonEl) {
      buttonEl.textContent = origText;
    }
  } catch (err) {
    console.error("USDZ export failed:", err);
    if (buttonEl) {
      buttonEl.textContent = "Export failed";
      setTimeout(() => {
        buttonEl.textContent = origText;
      }, 2500);
    }
  } finally {
    usdzExportInFlight = false;
    if (buttonEl) {
      buttonEl.disabled = false;
    }
  }
}

async function exportByFormat(formatKey, model = activeModel, buttonEl = null) {
  if (!model) return;
  const exp = model.exports || {};
  switch (formatKey) {
    case "pdf":
      return exportLivePdf(model);
    case "usdz":
      return exportLiveUsdz(model, buttonEl);
    case "glb":
      if (exp.glb || model.glb) {
        triggerFileDownload(exp.glb || model.glb, `${model.id}.glb`);
        return;
      }
      if (currentRoot) {
        const buf = await new GLTFExporter().parseAsync(currentRoot, { binary: true });
        triggerBlobDownload(new Blob([buf], { type: "model/gltf-binary" }), `${model.id}.glb`);
      }
      return;
    case "obj":
      if (exp.obj) {
        triggerFileDownload(exp.obj, `${model.id}.obj`);
        return;
      }
      if (currentRoot) {
        const objText = new OBJExporter().parse(currentRoot);
        triggerBlobDownload(new Blob([objText], { type: "text/plain" }), `${model.id}.obj`);
      }
      return;
    case "stl":
      if (exp.stl) {
        triggerFileDownload(exp.stl, `${model.id}.stl`);
        return;
      }
      if (currentRoot) {
        const stlBuf = new STLExporter().parse(currentRoot, { binary: true });
        triggerBlobDownload(new Blob([stlBuf], { type: "model/stl" }), `${model.id}.stl`);
      }
      return;
    case "threemf":
      if (exp.threemf) triggerFileDownload(exp.threemf, `${model.id}.3mf`);
      return;
    case "step":
      if (exp.step) triggerFileDownload(exp.step, `${model.id}.step`);
      return;
    case "svg":
      if (model.blueprint) triggerFileDownload(model.blueprint, `${model.id}_blueprint.svg`);
      return;
    case "live-png":
    case "live-jpg": {
      if (!currentRoot || renderer.xr.isPresenting) return;
      const isJpg = formatKey === "live-jpg";
      const mime = isJpg ? "image/jpeg" : "image/png";
      composer.render();
      const dataUrl = renderer.domElement.toDataURL(mime, isJpg ? 0.94 : undefined);
      const bytes = dataUrlToUint8Array(dataUrl);
      triggerBlobDownload(new Blob([bytes], { type: mime }), `${model.id}_render.${isJpg ? "jpg" : "png"}`);
      return;
    }
    case "png":
      if (model.preview) triggerFileDownload(model.preview, `${model.id}_preview.png`);
      return;
  }
}

btnDownloadPdf?.addEventListener("click", () => {
  if (activeModel) exportLivePdf(activeModel);
});

btnDownloadUsdz?.addEventListener("click", () => {
  if (activeModel) exportLiveUsdz(activeModel, btnDownloadUsdz);
});

btnDownloadSelected?.addEventListener("click", () => {
  if (!activeModel || !exportFormatSelect) return;
  exportByFormat(exportFormatSelect.value, activeModel, btnDownloadSelected);
});

function populateExportFormats(model) {
  if (!exportFormatSelect) return;
  const exp = model.exports || {};
  const options = [
    ["usdz", "Omniverse / Apple AR (.usdz)"],
    ["pdf", "PDF Technical Dossier (.pdf)"],
    ["live-png", "Live HD Render — AI/Omni (.png)"],
    ["live-jpg", "Live HD Render — AI/Omni (.jpg)"],
    ["glb", "glTF 2.0 Binary — Blender/Web (.glb)"],
    ["obj", "Wavefront — Omniverse/Maya (.obj)"],
    ["stl", "3D Print Stereolithography (.stl)"],
  ];
  if (exp.threemf) options.push(["threemf", "3D Manufacturing Format (.3mf)"]);
  if (exp.step) options.push(["step", "CAD Exchange STEP (.step)"]);
  if (model.blueprint) options.push(["svg", "4-View Blueprint (.svg)"]);
  if (model.preview) options.push(["png", "Isometric Preview (.png)"]);

  exportFormatSelect.innerHTML = "";
  for (const [val, label] of options) {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = label;
    exportFormatSelect.appendChild(opt);
  }
}

function renderInspector(model) {
  specCategory.textContent = model.category;
  specTitle.textContent = model.title;
  specDesc.textContent = model.description || "3D asset ready for interactive WebGL inspection.";

  if (btnDownloadGlb) {
    btnDownloadGlb.href = `/${model.glb}`;
    btnDownloadGlb.download = `${model.id}.glb`;
  }

  if (model.blueprint) {
    if (btnDownloadSvg) {
      btnDownloadSvg.hidden = false;
      btnDownloadSvg.href = `/${model.blueprint}`;
      btnDownloadSvg.download = `${model.id}_blueprint.svg`;
    }
    if (tabBlueprint) tabBlueprint.hidden = false;
  } else {
    if (btnDownloadSvg) btnDownloadSvg.hidden = true;
    if (tabBlueprint) tabBlueprint.hidden = true;
  }

  if (tabPreview) tabPreview.hidden = !model.preview;
  populateExportFormats(model);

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
  if (virtualTourMode) exitVirtualTour();
  disposeFloorHotspots();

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
  if (spLoadingText) spLoadingText.textContent = `Loading ${model.title}…`;
  if (spCoverBg) {
    const coverSrc = model.videos?.[0]?.poster || model.preview;
    if (coverSrc) {
      spCoverBg.src = `/${coverSrc}`;
      spCoverBg.hidden = false;
    } else {
      spCoverBg.hidden = true;
    }
  }
  setProjectionMode(false);
  buildSpHotspots(null);

  if (currentRoot) {
    scene.remove(currentRoot);
    currentRoot = null;
  }
  if (fanPivotGroup) {
    scene.remove(fanPivotGroup);
    fanPivotGroup = null;
  }
  if (mirrorReflector) {
    scene.remove(mirrorReflector);
    mirrorReflector.dispose?.();
    mirrorReflector = null;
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
          obj.castShadow =
            obj.name !== "balcony_glass" &&
            obj.name !== "ceiling_slab" &&
            obj.name !== "ceiling_fan" &&
            obj.name !== "curtains_sheer" &&
            obj.name !== "area_rug";
          obj.receiveShadow = true;
        }
      });
      scene.add(currentRoot);

      const cfg = model.viewerConfig;
      const hasVtour = Boolean(cfg?.virtualTourStops?.length);
      if (btnVirtualTour) btnVirtualTour.hidden = !hasVtour;
      if (btnSidebarVtour) btnSidebarVtour.hidden = !hasVtour;
      if (hasVtour) {
        buildFloorHotspots(cfg.virtualTourStops);
      }

      // Add real-time planar mirror Reflector on the circular vanity mirror
      if (cfg?.supportsMood && currentParts.has("mirror_glass")) {
        const glassMesh = currentParts.get("mirror_glass");
        glassMesh.visible = false;
        mirrorReflector = new Reflector(new THREE.CircleGeometry(0.374, 48), {
          clipBias: 0.003,
          textureWidth: 512,
          textureHeight: 512,
          color: 0xd9e0e8,
          multisample: 2,
        });
        mirrorReflector.position.set(5.366, 1.52, -3.84);
        mirrorReflector.rotation.y = -Math.PI / 2;
        scene.add(mirrorReflector);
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

      camera.near = Math.max(0.02, maxDim * 0.005);
      camera.far = Math.max(80, maxDim * 25);
      camera.updateProjectionMatrix();
      controls.minDistance = Math.max(0.02, maxDim * 0.06);
      controls.maxDistance = Math.max(12, maxDim * 8);

      if (cfg?.supportsMood) {
        keyLight.target.position.set(3.4, 0.35, -2.8);
        keyLight.position.set(10.5, 3.05, -0.75);
        const camSpan = 4.6;
        keyLight.shadow.camera.left = -camSpan;
        keyLight.shadow.camera.right = camSpan;
        keyLight.shadow.camera.top = camSpan;
        keyLight.shadow.camera.bottom = -camSpan;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 22;
      } else {
        keyLight.target.position.copy(center);
        keyLight.position.set(center.x + maxDim * 1.4, center.y + maxDim * 1.0, center.z + maxDim * 0.5);
        const camSpan = Math.max(1, maxDim * 1.2);
        keyLight.shadow.camera.left = -camSpan;
        keyLight.shadow.camera.right = camSpan;
        keyLight.shadow.camera.top = camSpan;
        keyLight.shadow.camera.bottom = -camSpan;
        keyLight.shadow.camera.near = 0.01;
        keyLight.shadow.camera.far = maxDim * 6;
      }
      keyLight.shadow.camera.updateProjectionMatrix();

      gridHelper.position.y = currentBounds.min.y - 0.001;
      gridHelper.scale.setScalar(Math.max(0.1, maxDim / 3));

      if (cfg?.presets?.length) {
        const viewParam = new URLSearchParams(location.search).get("view");
        const chosen = cfg.presets.find((p) => p.id === viewParam) || cfg.presets[0];
        showCeiling = Boolean(chosen.ceiling);
        cutSouth = Boolean(chosen.southCut);
        gridHelper.visible = false;
        showGrid = false;
        applyArchitectureVisibility();
        applyMood(Boolean(cfg.supportsMood));
        camera.position.set(...chosen.pos);
        controls.target.set(...chosen.target);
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
      renderShapesparkDrawer(model);
      buildSpHotspots(cfg?.interactiveHotspots || []);
      if (cfg?.supportsMood) {
        applyBedTheme(BED_THEMES[spBedThemeIdx].id);
        applyChairTheme(CHAIR_THEMES[spChairThemeIdx].id);
      }
      loadingEl.classList.add("hidden");
    },
    undefined,
    (err) => {
      if (spLoadingText) {
        spLoadingText.textContent = `Error loading ${model.glb}: ${err?.message || err}`;
      } else {
        loadingEl.textContent = `Error loading ${model.glb}: ${err?.message || err}`;
      }
    }
  );
}

function renderWalkthroughVideos() {
  const videos = manifest.walkthroughVideos || [];
  if (!videosSectionEl || !videosGridEl) return;
  if (videos.length === 0) {
    videosSectionEl.hidden = true;
    return;
  }

  videosSectionEl.hidden = false;
  videosGridEl.innerHTML = "";
  for (const vid of videos) {
    const card = document.createElement("article");
    card.className = "video-card";
    const targetModel = manifest.models.find((m) => m.id === vid.modelId) || manifest.models[0];
    const posterAttr = vid.poster ? ` poster="/${vid.poster}"` : "";
    const glbHref = targetModel?.glb ? `/${targetModel.glb}` : "#";
    const pdfHref = targetModel?.exports?.pdf ? `/${targetModel.exports.pdf}` : "#";
    card.innerHTML = `
      <div class="video-player-wrap">
        <video src="/${vid.file}" controls playsinline preload="metadata"${posterAttr}></video>
      </div>
      <div class="video-card-body">
        <div class="video-meta-row">
          <span>${vid.modelTitle || "3D Room"}</span>
          <span>${vid.duration || "0:16"} · ${vid.resolution || "720p"}</span>
        </div>
        <h3>${vid.title}</h3>
        <p>${vid.summary || ""}</p>
        <div class="video-card-actions">
          <button class="cta-btn primary" type="button" data-play-live="1">▶ Play Live in 3D</button>
          <a class="cta-btn" href="/${vid.file}" download="${vid.id}.webm">Download .WEBM</a>
          <a class="cta-btn" href="${pdfHref}" download="${targetModel?.id || "model"}.pdf">📄 .PDF</a>
          <button class="cta-btn" type="button" data-video-usdz="1">🧊 .USDZ (Omni)</button>
          <a class="cta-btn" href="${glbHref}" download="${targetModel?.id || "model"}.glb">.GLB</a>
        </div>
      </div>
    `;

    card.querySelector("[data-video-usdz]")?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      if (!targetModel) return;
      if (activeModel?.id === targetModel.id && currentRoot) {
        await exportLiveUsdz(targetModel, btn);
      } else {
        await selectModel(targetModel);
        const wait = setInterval(async () => {
          if (currentRoot) {
            clearInterval(wait);
            await exportLiveUsdz(targetModel, btn);
          }
        }, 80);
      }
    });

    card.querySelector("[data-play-live]")?.addEventListener("click", () => {
      if (!targetModel) return;
      const runLive = () => {
        if (tourStyleSelect) tourStyleSelect.value = vid.style || "walk-in-door";
        startTour(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      if (activeModel?.id === targetModel.id && currentRoot) {
        runLive();
      } else {
        selectModel(targetModel).then(() => {
          const wait = setInterval(() => {
            if (currentRoot) {
              clearInterval(wait);
              runLive();
            }
          }, 80);
        });
      }
    });

    videosGridEl.appendChild(card);
  }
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
  const tag = e.target?.tagName;
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
  keys.add(e.code);
  if (e.code === "Escape") {
    if (spHelpModal && !spHelpModal.hidden) spHelpModal.hidden = true;
    else if (spHotspotPopup && !spHotspotPopup.hidden) closeSpHotspotPopup();
    else if (vrWalkMode) exitVrWalk();
    else if (virtualTourMode && !document.fullscreenElement) exitVirtualTour();
  }
  if (e.code === "KeyH") {
    btnSpTheater?.click();
  }
  if (e.key === "?") {
    btnSpHelp?.click();
  }
  if (/^Digit[1-6]$/.test(e.code)) {
    const idx = Number(e.code.slice(5)) - 1;
    const presetBtn = spViewsList?.querySelectorAll(".sp-view-item")?.[idx];
    presetBtn?.click();
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
controls.addEventListener("start", () => {
  animTarget = null;
  vtourGlide = null;
  if (virtualAutoExplore) {
    virtualAutoExplore = false;
    updateAutoExploreBtn();
  }
  if (tourPlaying) pauseTour();
});

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  if (autoShootRunning || usdzExportInFlight) return;
  const dt = Math.min(clock.getDelta(), 0.05);

  if (fanPivotGroup && fanPivotGroup.visible) {
    fanPivotGroup.rotation.y += dt * 1.9;
  }

  if (!renderer.xr.isPresenting) {
    if (virtualTourMode) {
      if (vtourGlide) {
        vtourGlide.t = Math.min(1, vtourGlide.t + dt * 1.15);
        const s = vtourGlide.t * vtourGlide.t * (3 - 2 * vtourGlide.t);
        camera.position.lerpVectors(vtourGlide.startPos, vtourGlide.endPos, s);
        const curDir = vtourGlide.startDir.clone().lerp(vtourGlide.endDir, s).normalize();
        controls.target.copy(camera.position).addScaledVector(curDir, 0.08);
        if (vtourGlide.t >= 1) {
          vtourGlide = null;
        }
      } else if (virtualAutoExplore) {
        virtualAutoTimer += dt;
        if (virtualAutoTimer >= 3.2) {
          virtualAutoTimer = 0;
          goToVirtualStop(virtualStopIdx + 1);
        }
      }
      drawMinimap();
    }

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
      activeCam.position.lerp(animTarget.pos, 0.12);
      controls.target.lerp(animTarget.target, 0.12);
      if (
        activeCam.position.distanceTo(animTarget.pos) < 0.005 &&
        controls.target.distanceTo(animTarget.target) < 0.005
      ) {
        animTarget = null;
      }
    }

    if (!virtualTourMode && vtourMinimap && !vtourMinimap.hidden) {
      drawMinimap();
    }
    updateSpHotspotPositions();

    if (keys.size > 0 && currentMode === "3d") {
      if (tourPlaying) pauseTour();
      const maxDim = currentBounds
        ? Math.max(...currentBounds.getSize(new THREE.Vector3()).toArray(), 0.2)
        : 2;
      const speed = (vrWalkMode || virtualTourMode ? 1.8 : maxDim * 0.65) * dt;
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
        vtourGlide = null;
        const nextPos = camera.position.clone().add(delta);
        if (virtualTourMode) {
          clampToWalkBounds(nextPos);
        }
        const applied = nextPos.clone().sub(camera.position);
        camera.position.add(applied);
        controls.target.add(applied);
      }
    }

    controls.update();
  }

  if (mirrorReflector) {
    mirrorReflector.visible = !renderer.xr.isPresenting;
  }

  if (renderer.xr.isPresenting) {
    renderer.render(scene, camera);
  } else if (stereoMode) {
    stereoEffect.render(scene, camera);
  } else {
    composer.render();
  }
});

async function runAutoShoot(styleName) {
  const sendLog = (msg) =>
    fetch("/__log", { method: "POST", body: String(msg) }).catch(() => {});

  autoShootRunning = true;
  document.body.classList.add("clean-capture");
  resizeRenderer();
  await sendLog("Waiting for model + HDRI...");

  // Wait until model + Poly Haven textures + HDRI have loaded
  await new Promise((resolve) => {
    const check = () => {
      if (currentRoot && interiorHdriEnv) {
        setTimeout(resolve, 600);
      } else {
        setTimeout(check, 150);
      }
    };
    check();
  });

  if (tourStyleSelect) tourStyleSelect.value = styleName;
  buildTourCurves(activeModel);
  applyMood(Boolean(activeModel?.viewerConfig?.supportsMood));
  applyArchitectureVisibility();

  const width = 1280;
  const height = 720;
  renderer.setPixelRatio(1);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  renderer.setViewport(0, 0, width, height);
  composer.setSize(width, height);
  gtaoPass.setSize(width, height);
  gtaoPass.updateGtaoMaterial({ samples: 6 });

  // Render static shadow map once for the first frame instead of 336x on CPU SwiftShader
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.autoUpdate = true;

  const { Muxer, ArrayBufferTarget } = await import("/vendor/webm-muxer/webm-muxer.mjs");
  const fps = 24;
  const totalFrames = Math.round(tourDuration * fps);
  await sendLog(`Encoding ${totalFrames} frames (${width}x${height} @ ${fps}fps)...`);

  const codecStr = "vp8";
  const muxCodec = "V_VP8";

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: muxCodec, width, height, frameRate: fps },
    fastStart: "in-memory",
  });

  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      sendLog(`Encoder error: ${err.message}`);
      document.title = `AUTOSHOOT_ERR:${err.message}`;
    },
  });
  encoder.configure({
    codec: codecStr,
    width,
    height,
    bitrate: 5_000_000,
    framerate: fps,
  });

  const canvas = renderer.domElement;
  for (let i = 0; i < totalFrames; i++) {
    const t = i / Math.max(1, totalFrames - 1);
    if (fanPivotGroup && fanPivotGroup.visible) {
      fanPivotGroup.rotation.y += (1 / fps) * 1.9;
    }
    applyTourAt(t);
    composer.render();
    if (i === 0) {
      renderer.shadowMap.autoUpdate = false;
    }
    if (i === Math.round(totalFrames * 0.78)) {
      const posterBlob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92)
      );
      if (posterBlob) {
        await fetch("/__upload-poster", {
          method: "POST",
          headers: { "Content-Type": "image/jpeg" },
          body: posterBlob,
        }).catch(() => {});
      }
    }

    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(i * (1_000_000 / fps)),
    });
    encoder.encode(frame, { keyFrame: i % 48 === 0 });
    frame.close();

    // Yield every frame and backpressure encoder queue so SwiftShader + VideoEncoder never stall
    while (encoder.encodeQueueSize > 4) {
      await new Promise((r) => setTimeout(r, 10));
    }
    await new Promise((r) => setTimeout(r, 0));

    if (i % 20 === 0 || i === totalFrames - 1) {
      await sendLog(`Frame ${i + 1}/${totalFrames}`);
    }
  }

  await sendLog("Flushing encoder...");
  await encoder.flush();
  muxer.finalize();

  const res = await fetch("/__upload-video", {
    method: "POST",
    headers: { "Content-Type": "video/webm" },
    body: target.buffer,
  });
  if (!res.ok) {
    throw new Error(`Upload failed (${res.status})`);
  }
  await sendLog("Upload complete!");
  document.title = "AUTOSHOOT_DONE";
}

async function init() {
  const res = await fetch("/manifest.json");
  if (!res.ok) {
    throw new Error(`Could not load manifest.json (${res.status})`);
  }
  manifest = await res.json();
  modelCountBadge.textContent = `${manifest.models.length} Model${manifest.models.length === 1 ? "" : "s"}`;

  renderFilters();
  renderWalkthroughVideos();
  renderGallery();

  const params = new URLSearchParams(location.search);
  const autoshoot = params.get("autoshoot");

  const hashMatch = location.hash.match(/model=([^&]+)/);
  const requestedId = hashMatch ? decodeURIComponent(hashMatch[1]) : null;
  const initial =
    manifest.models.find((m) => m.id === requestedId) || manifest.models[0];

  if (initial) {
    selectModel(initial, false);
    if (autoshoot) {
      runAutoShoot(autoshoot).catch((err) => {
        document.title = `AUTOSHOOT_ERR:${err?.message || err}`;
      });
    } else if (params.get("vtour") === "1") {
      const waitVtour = setInterval(() => {
        if (currentRoot) {
          clearInterval(waitVtour);
          enterVirtualTour(Number(params.get("stop") || 0));
        }
      }, 80);
    }
  } else {
    loadingEl.textContent = "No models found. Add a model to src/models/ or custom-models/ and rebuild.";
  }
}

init().catch((err) => {
  loadingEl.textContent = `Portfolio error: ${err?.message || err}`;
});
