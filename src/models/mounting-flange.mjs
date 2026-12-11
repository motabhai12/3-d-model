export const meta = {
  id: "mounting-flange",
  title: "Brushed-Steel Mounting Flange",
  category: "Mechanical CAD",
  description:
    "Parametric 80 × 40 × 8 mm watertight brushed-steel mounting flange with beveled vertical corners, Ø20 mm central bore, and four Ø6.4 mm bolt holes.",
  unit: "mm",
  hasCutaway: false,
  hasBlueprint: true,
};

export function buildScript() {
  return `
units("mm")

width = 80
depth = 40
thickness = 8
center_bore_r = 10
bolt_r = 3.2
hole_dx = 28
hole_dy = 12

flange = box(width, depth, thickness, z0=0)
  | bevel(vertical, 4, segs=3)
  | cut(cyl(center_bore_r, thickness + 4, segs=64, z0=-2))
  | cut(
      cyl(bolt_r, thickness + 4, segs=48, z0=-2),
      at=[(-hole_dx, -hole_dy, 0), (-hole_dx, hole_dy, 0), (hole_dx, -hole_dy, 0), (hole_dx, hole_dy, 0)]
    )
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
`;
}
