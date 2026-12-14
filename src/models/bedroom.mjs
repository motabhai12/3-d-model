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
        pos: [4.85, 1.48, -0.45],
        target: [2.75, 1.12, -3.75],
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
