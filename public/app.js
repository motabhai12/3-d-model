import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const container = document.getElementById("three-container");
const loadingEl = document.getElementById("viewport-loading");
const mediaPreview = document.getElementById("media-preview");
const mediaPreviewImg = document.getElementById("media-preview-img");
const viewerControls = document.getElementById("viewer-controls");
const presetBar = document.getElementById("preset-bar");
const toggleBar = document.getElementById("toggle-bar");
const tabPreview = document.getElementById("tab-preview");
const tabBlueprint = document.getElementById("tab-blueprint");

const specCategory = document.getElementById("spec-category");
const specTitle = document.getElementById("spec-title");
const specDesc = document.getElementById("spec-desc");
const statsGrid = document.getElementById("stats-grid");
const btnDownloadGlb = document.getElementById("btn-download-glb");
const btnDownloadSvg = document.getElementById("btn-download-svg");

const modelCountBadge = document.getElementById("model-count-badge");
const filterPillsEl = document.getElementById("filter-pills");
const galleryGridEl = document.getElementById("gallery-grid");

// Three.js Setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f141e);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.6;

const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 120);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

const gridHelper = new THREE.GridHelper(10, 20, 0x3b4863, 0x1e2636);
gridHelper.visible = false;
scene.add(gridHelper);

// Lighting
const hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0x38322c, 0.65);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff7ec, 2.3);
keyLight.position.set(8, 6, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);
scene.add(keyLight.target);

const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.7);
fillLight.position.set(-5, 5, -4);
scene.add(fillLight);

// Optional warm architectural interior accent lights (active when viewerConfig.supportsMood)
const warmLights = [
  new THREE.PointLight(0xffcf94, 0, 6, 1.8),
  new THREE.PointLight(0xffcb85, 0, 4.5, 1.8),
  new THREE.PointLight(0xfff5e6, 0, 9, 1.6),
];
warmLights[0].position.set(4.0, 1.9, -3.95);
warmLights[1].position.set(2.63, 2.02, -4.02);
warmLights[2].position.set(2.8, 2.55, -2.3);
warmLights.forEach((l) => scene.add(l));

const loader = new GLTFLoader();

let manifest = { models: [] };
let activeCategory = "All";
let activeModel = null;
let currentRoot = null;
let currentParts = new Map();
let currentMode = "3d";
let animTarget = null;
let autoRotate = false;
let wireframe = false;
let showGrid = false;
let showCeiling = false;
let cutSouth = true;
let nightMood = false;
let currentBounds = null;

function resizeRenderer() {
  const w = container.clientWidth || 640;
  const h = container.clientHeight || 480;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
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

function setViewMode(mode) {
  currentMode = mode;
  document.querySelectorAll("#mode-tabs button").forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === mode);
  });

  if (mode === "3d") {
    mediaPreview.classList.remove("visible");
    viewerControls.style.display = "flex";
  } else if (mode === "preview" && activeModel?.preview) {
    mediaPreviewImg.src = `/${activeModel.preview}`;
    mediaPreview.classList.add("visible");
    viewerControls.style.display = "none";
  } else if (mode === "blueprint" && activeModel?.blueprint) {
    mediaPreviewImg.src = `/${activeModel.blueprint}`;
    mediaPreview.classList.add("visible");
    viewerControls.style.display = "none";
  }
}

document.querySelectorAll("#mode-tabs button").forEach((btn) => {
  btn.addEventListener("click", () => setViewMode(btn.dataset.mode));
});

function applyMood(supportsMood) {
  if (!supportsMood) {
    scene.background = new THREE.Color(0x0f141e);
    keyLight.intensity = 2.2;
    hemiLight.intensity = 0.7;
    fillLight.intensity = 0.75;
    scene.environmentIntensity = 0.75;
    warmLights.forEach((l) => (l.intensity = 0));
    return;
  }

  if (nightMood) {
    scene.background = new THREE.Color(0x080a10);
    keyLight.intensity = 0.28;
    hemiLight.intensity = 0.22;
    fillLight.intensity = 0.2;
    scene.environmentIntensity = 0.24;
    warmLights[0].intensity = 7.5;
    warmLights[1].intensity = 5.5;
    warmLights[2].intensity = 4.0;
  } else {
    scene.background = new THREE.Color(0x111622);
    keyLight.intensity = 2.4;
    hemiLight.intensity = 0.65;
    fillLight.intensity = 0.65;
    scene.environmentIntensity = 0.55;
    warmLights[0].intensity = 3.2;
    warmLights[1].intensity = 2.4;
    warmLights[2].intensity = 2.5;
  }
}

function applyArchitectureVisibility() {
  const cfg = activeModel?.viewerConfig;
  if (!cfg) return;
  for (const name of cfg.ceilingParts || []) {
    const obj = currentParts.get(name);
    if (obj) obj.visible = showCeiling;
  }
  if (cfg.cutawayWallPart) {
    const w = currentParts.get(cfg.cutawayWallPart);
    if (w) w.visible = !cutSouth;
  }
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

  const cfg = model.viewerConfig;
  if (cfg?.presets?.length) {
    cfg.presets.forEach((preset, idx) => {
      const btn = document.createElement("button");
      btn.className = `ui-btn${idx === 0 ? " active" : ""}`;
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        showCeiling = Boolean(preset.ceiling);
        cutSouth = Boolean(preset.southCut);
        applyArchitectureVisibility();
        updateArchToggleLabels();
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

  function updateArchToggleLabels() {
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
  }

  if (cfg) {
    if (cfg.ceilingParts?.length) {
      ceilingBtn = document.createElement("button");
      ceilingBtn.className = "ui-btn";
      ceilingBtn.addEventListener("click", () => {
        showCeiling = !showCeiling;
        applyArchitectureVisibility();
        updateArchToggleLabels();
      });
      toggleBar.appendChild(ceilingBtn);
    }
    if (cfg.cutawayWallPart) {
      southBtn = document.createElement("button");
      southBtn.className = "ui-btn";
      southBtn.addEventListener("click", () => {
        cutSouth = !cutSouth;
        applyArchitectureVisibility();
        updateArchToggleLabels();
      });
      toggleBar.appendChild(southBtn);
    }
    if (cfg.supportsMood) {
      moodBtn = document.createElement("button");
      moodBtn.className = "ui-btn";
      moodBtn.addEventListener("click", () => {
        nightMood = !nightMood;
        applyMood(true);
        updateArchToggleLabels();
      });
      toggleBar.appendChild(moodBtn);
    }
    updateArchToggleLabels();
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
  currentParts = new Map();
  autoRotate = false;
  controls.autoRotate = false;
  wireframe = false;

  loader.load(
    `/${model.glb}`,
    (gltf) => {
      currentRoot = gltf.scene;
      currentRoot.traverse((obj) => {
        if (obj.name) currentParts.set(obj.name, obj);
        if (obj.isMesh) {
          obj.castShadow = obj.name !== "balcony_glass";
          obj.receiveShadow = true;
        }
      });
      scene.add(currentRoot);

      currentBounds = new THREE.Box3().setFromObject(currentRoot);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      currentBounds.getCenter(center);
      currentBounds.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.05);

      // Update key light shadow frustum & camera near/far for any model scale
      camera.near = Math.max(0.002, maxDim * 0.005);
      camera.far = Math.max(40, maxDim * 25);
      camera.updateProjectionMatrix();
      controls.minDistance = Math.max(0.02, maxDim * 0.08);
      controls.maxDistance = Math.max(12, maxDim * 8);

      keyLight.target.position.copy(center);
      keyLight.position.set(center.x + maxDim * 1.4, center.y + maxDim * 1.1, center.z + maxDim * 1.0);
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

      const cfg = model.viewerConfig;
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

// WASD / Arrow movement
const keys = new Set();
window.addEventListener("keydown", (e) => keys.add(e.code));
window.addEventListener("keyup", (e) => keys.delete(e.code));
controls.addEventListener("start", () => {
  animTarget = null;
});

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (animTarget) {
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
    const maxDim = currentBounds
      ? Math.max(...currentBounds.getSize(new THREE.Vector3()).toArray(), 0.2)
      : 2;
    const speed = maxDim * 0.65 * dt;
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
  renderer.render(scene, camera);
}
animate();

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
