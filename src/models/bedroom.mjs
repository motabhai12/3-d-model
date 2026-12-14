import { buildBedroomScript } from "../room-script.mjs";

export const meta = {
  id: "bedroom",
  title: "Modern Master Bedroom",
  category: "Architecture",
  description:
    "Full-scale interior 3D visualization reconstructed from 5 reference photos — featuring a backlit fluted headboard wall, 7-panel upholstered bed, navy lounge chair, 3-door loft wardrobe, split AC, balcony sliding glass door, and floating TV console.",
  unit: "mm",
  hasCutaway: true,
  hasBlueprint: false,
  videos: [
    {
      id: "bedroom-walkthrough",
      modelId: "bedroom",
      title: "Walking In Through the Bedroom Door",
      file: "videos/bedroom-walkthrough.webm",
      poster: "videos/bedroom-walkthrough-poster.jpg",
      style: "walk-in-door",
      duration: "0:12",
      resolution: "1280×720 · 24fps",
      summary:
        "First-person gimbal walkthrough stepping through the walnut entry doorway past the brass sconce, backlit fluted headboard, sunlit balcony curtains, TV wall, navy armchair, and 3-door loft wardrobe.",
    },
  ],
  viewerConfig: {
    supportsMood: true,
    ceilingParts: ["ceiling_slab", "ceiling_soffit", "downlights", "ceiling_fan"],
    cutawayWallPart: "wall_south",
    fanPart: "ceiling_fan",
    fanPivot: [1.8, 0, -2.5],
    vrStart: {
      pos: [3.1, 1.55, -1.65],
      target: [3.1, 1.35, -3.85],
    },
    walkBounds: {
      minX: 0.72,
      maxX: 5.18,
      minZ: -4.05,
      maxZ: -0.48,
      obstacles: [
        { minX: 2.95, maxX: 4.92, minZ: -4.18, maxZ: -1.92 }, // Bed
        { minX: 4.78, maxX: 5.38, minZ: -4.18, maxZ: -3.28 }, // Vanity + Ottoman
        { minX: 0.60, maxX: 1.48, minZ: -4.18, maxZ: -3.25 }, // Navy Chair
      ],
    },
    virtualTourStops: [
      { id: "entry", label: "Entry Doorway", pos: [2.10, 1.50, -3.65], target: [3.15, 1.22, -2.20] },
      { id: "bedside", label: "Bed & Fluted Wall", pos: [2.25, 1.48, -2.95], target: [3.95, 1.20, -3.55] },
      { id: "vanity", label: "Vanity & Mirror", pos: [3.75, 1.48, -1.80], target: [5.15, 1.28, -3.75] },
      { id: "balcony", label: "Balcony & Curtains", pos: [2.75, 1.48, -1.95], target: [5.40, 1.22, -1.95] },
      { id: "tv", label: "TV & Console", pos: [3.45, 1.46, -1.55], target: [4.05, 1.02, -0.15] },
      { id: "wardrobe", label: "Wardrobe & Lounge", pos: [2.45, 1.48, -2.35], target: [0.55, 1.32, -2.95] },
    ],
    walkInDoorDurationSec: 12,
    walkInDoorWaypoints: [
      { pos: [1.94, 1.50, -4.55], target: [2.15, 1.24, -1.65] },
      { pos: [1.98, 1.50, -3.72], target: [3.20, 1.22, -2.35] },
      { pos: [2.15, 1.48, -2.95], target: [4.35, 1.22, -3.15] },
      { pos: [2.45, 1.46, -2.25], target: [5.38, 1.22, -1.95] },
      { pos: [3.05, 1.44, -2.05], target: [4.05, 1.02, -0.25] },
      { pos: [3.10, 1.46, -2.15], target: [0.65, 1.30, -2.25] },
      { pos: [3.45, 1.46, -1.45], target: [1.75, 1.20, -3.45] },
      { pos: [4.58, 1.46, -0.52], target: [3.20, 1.12, -3.70] },
    ],
    tourDurationSec: 18,
    tourWaypoints: [
      { pos: [4.85, 1.48, -0.55], target: [2.75, 1.15, -3.75], ceiling: true, southCut: false },
      { pos: [3.55, 1.45, -1.35], target: [1.15, 1.0, -3.75], ceiling: true, southCut: false },
      { pos: [2.85, 1.48, -2.15], target: [0.35, 1.38, -2.85], ceiling: true, southCut: false },
      { pos: [1.45, 1.45, -2.25], target: [5.35, 1.2, -2.0], ceiling: true, southCut: false },
      { pos: [3.75, 1.38, -2.95], target: [4.05, 0.95, -0.15], ceiling: true, southCut: false },
      { pos: [7.5, 5.0, 3.4], target: [2.7, 1.0, -2.2], ceiling: false, southCut: true },
    ],
    presets: [
      {
        id: "bed",
        label: "Bed & Lounge (Photo 1)",
        pos: [4.68, 1.46, -0.42],
        target: [3.2, 1.12, -3.72],
        ceiling: true,
        southCut: false,
      },
      {
        id: "balcony",
        label: "Balcony Glass (Photo 2)",
        pos: [1.15, 1.45, -2.3],
        target: [5.4, 1.18, -2.0],
        ceiling: true,
        southCut: false,
      },
      {
        id: "wardrobe",
        label: "Wardrobe & AC (Photo 3/4)",
        pos: [3.9, 1.45, -2.35],
        target: [0.3, 1.35, -3.1],
        ceiling: true,
        southCut: false,
      },
      {
        id: "tv",
        label: "TV Wall (Photo 5)",
        pos: [3.95, 1.35, -3.2],
        target: [4.05, 0.95, -0.05],
        ceiling: true,
        southCut: false,
      },
      {
        id: "dollhouse",
        label: "Dollhouse 3D",
        pos: [7.6, 5.2, 3.6],
        target: [2.7, 1.0, -2.2],
        ceiling: false,
        southCut: true,
      },
      {
        id: "top",
        label: "Top Floor Plan",
        pos: [2.9, 9.2, -2.2],
        target: [2.9, 0.0, -2.2],
        ceiling: false,
        southCut: false,
      },
    ],
  },
};

export function buildScript(opts = {}) {
  return buildBedroomScript(opts);
}
