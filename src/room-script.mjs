/**
 * Returns the Sculta-Pipe script (in millimeters) representing the 3D bedroom
 * reconstructed from the user's 5 interior photographs.
 *
 * Coordinate convention:
 * - X: West (0) -> East balcony wall (5400)
 * - Y: South TV wall (0) -> North bed wall (4200)
 * - Z: Floor (0) -> Ceiling (2850)
 *
 * @param {{ cutaway?: boolean }} [opts]
 */
export function buildBedroomScript(opts = {}) {
  const { cutaway = false } = opts;

  const ceilingSection = cutaway
    ? ""
    : `
# --- Ceiling & Dropped Soffit ---
ceiling_slab = box(5700, 4500, 100, at=(2700, 2100, 2900))
  | mat("ceiling_white", color=(0.95, 0.95, 0.93), roughness=0.92)

ceiling_soffit = box(2500, 2200, 110, at=(3650, 3100, 2795))
  | mat("soffit_white", color=(0.94, 0.94, 0.92), roughness=0.90)

downlights = cyl(52, 20, segs=24, at=(2900, 2500, 2734))
  | add(cyl(52, 20, segs=24), at=[(4400, 2500, 2734), (2900, 3600, 2734), (4400, 3600, 2734)])
  | mat("downlight_glow", color=(1.0, 0.97, 0.90), emissive=(1.0, 0.95, 0.85), emissive_strength=3.2, roughness=0.2)

# --- Ceiling Fan ---
_fan_rod = cyl(16, 260, segs=16, at=(1800, 2500, 2720))
_fan_canopy = cone(55, 24, 65, segs=24, at=(1800, 2500, 2818))
_fan_hub = cyl(115, 75, segs=28, at=(1800, 2500, 2575))
_fan_blades = box(520, 115, 10, at=(320, 0, 0))
  | rot(10, 0, 0)
  | radial(3, r=0, axis=z)
  | move(1800, 2500, 2578)
ceiling_fan = _fan_rod
  | add(_fan_canopy)
  | add(_fan_hub)
  | add(_fan_blades)
  | mat("fan_white", color=(0.93, 0.93, 0.92), roughness=0.35)
`;

  const southWallZ = cutaway ? 680 : 2850;
  const southWallCenterZ = southWallZ / 2;
  const southSlatTop = cutaway ? 680 : 2850;
  const southSlatHeight = Math.max(80, southSlatTop - 600);
  const southSlatCenterZ = 600 + southSlatHeight / 2;

  return `
units("mm")

# --- Floor & Baseboard Skirting ---
floor_wood = box(5700, 4500, 100, at=(2700, 2100, -50))
  | mat("oak_floor", color=(0.45, 0.41, 0.37), roughness=0.58)

floor_alcove = box(1050, 750, 100, at=(2150, 4525, -50))
  | mat("oak_floor", color=(0.45, 0.41, 0.37), roughness=0.58)

balcony_floor = box(1200, 3200, 100, at=(6000, 1800, -55))
  | mat("balcony_tile", color=(0.76, 0.74, 0.71), roughness=0.72)

skirting = box(1700, 18, 75, at=(850, 9, 37.5))
  | add(box(2850, 18, 75, at=(3975, 4191, 37.5)))
  | add(box(1700, 18, 75, at=(850, 4191, 37.5)))
  | add(box(18, 1250, 75, at=(9, 625, 37.5)))
  | add(box(18, 550, 75, at=(5391, 275, 37.5)))
  | add(box(18, 1150, 75, at=(5391, 3625, 37.5)))
  | add(box(5400, 18, 75, at=(2700, 9, 37.5)))
  | mat("skirting_wood", color=(0.38, 0.34, 0.30), roughness=0.6)

# --- Interior Walls ---
wall_north = box(1750, 150, 2850, at=(875, 4275, 1425))
  | add(box(150, 650, 2850, at=(1675, 4525, 1425)))
  | add(box(150, 650, 2850, at=(2625, 4525, 1425)))
  | add(box(1100, 150, 2850, at=(2150, 4875, 1425)))
  | add(box(2850, 150, 2850, at=(3975, 4275, 1425)))
  | mat("plaster_wall", color=(0.94, 0.93, 0.90), roughness=0.88)

wall_west = box(150, 1250, 2850, at=(-75, 625, 1425))
  | add(box(150, 2150, 2850, at=(-75, 3175, 1425)))
  | add(box(150, 850, 750, at=(-75, 1675, 2475)))
  | mat("plaster_wall", color=(0.94, 0.93, 0.90), roughness=0.88)

wall_south = box(5700, 150, ${southWallZ}, at=(2700, -75, ${southWallCenterZ}))
  | mat("plaster_wall", color=(0.94, 0.93, 0.90), roughness=0.88)

wall_east = box(150, 700, 2850, at=(5475, 200, 1425))
  | add(box(150, 1300, 2850, at=(5475, 3700, 1425)))
  | add(box(150, 2500, 470, at=(5475, 1800, 2615)))
  | mat("plaster_wall", color=(0.94, 0.93, 0.90), roughness=0.88)

# --- Balcony Sliding Door & Railing ---
_door_outer = box(90, 2500, 55, at=(5465, 1800, 2352.5))
  | add(box(90, 2500, 45, at=(5465, 1800, 22.5)))
  | add(box(90, 55, 2380, at=(5465, 577.5, 1190)))
  | add(box(90, 55, 2380, at=(5465, 3022.5, 1190)))
_sash_left = box(40, 1220, 50, at=(5445, 1190, 2305))
  | add(box(40, 1220, 50, at=(5445, 1190, 65)))
  | add(box(40, 50, 2290, at=(5445, 605, 1185)))
  | add(box(40, 50, 2290, at=(5445, 1775, 1185)))
_sash_right = box(40, 1220, 50, at=(5485, 2410, 2305))
  | add(box(40, 1220, 50, at=(5485, 2410, 65)))
  | add(box(40, 50, 2290, at=(5485, 1825, 1185)))
  | add(box(40, 50, 2290, at=(5485, 2995, 1185)))
_door_handle = box(25, 22, 160, at=(5415, 645, 1080))
balcony_door_frame = _door_outer
  | add(_sash_left)
  | add(_sash_right)
  | add(_door_handle)
  | mat("white_aluminum", color=(0.91, 0.92, 0.93), metallic=0.25, roughness=0.32)

balcony_glass = box(10, 1130, 2190, at=(5445, 1190, 1185))
  | add(box(10, 1130, 2190, at=(5485, 2410, 1185)))
  | mat("clear_glass", color=(0.90, 0.95, 0.98, 0.22), alpha=0.22, transmission=0.85, ior=1.5, roughness=0.04)

balcony_parapet = box(160, 3200, 180, at=(6520, 1800, 90))
  | add(box(160, 750, 1050, at=(6520, 575, 525)))
  | mat("balcony_stucco", color=(0.86, 0.83, 0.79), roughness=0.85)

_rail_top = box(50, 2350, 45, at=(6520, 2125, 1050))
_rail_bot = box(40, 2350, 35, at=(6520, 2125, 240))
_rail_pickets = box(24, 24, 810, at=(6520, 1020, 645)) | array(18, step=(0, 130, 0))
balcony_railing = _rail_top
  | add(_rail_bot)
  | add(_rail_pickets)
  | mat("railing_metal", color=(0.72, 0.73, 0.74), metallic=0.65, roughness=0.35)

# --- Bed Wall: Warm LED Backlight + Fluted Slats ---
headboard_led_halo = box(2588, 12, 1488, at=(4010, 4194, 1740))
  | mat("warm_led", color=(1.0, 0.90, 0.74), emissive=(1.0, 0.82, 0.56), emissive_strength=2.8, roughness=0.3)

_flute_back = box(2540, 14, 1440, at=(4010, 4183, 1740))
_flutes = box(38, 18, 1440, at=(2772, 4167, 1740)) | array(42, step=(60, 0, 0))
bed_wall_flutes = _flute_back
  | add(_flutes)
  | mat("stone_flute", color=(0.74, 0.74, 0.72), roughness=0.78)

# --- Upholstered 7-Panel Headboard & Platform Bed ---
headboard = box(238, 105, 1020, at=(3210, 4105, 860))
  | bevel(all, 16, segs=3)
  | array(7, step=(242, 0, 0))
  | mat("charcoal_fabric", color=(0.22, 0.24, 0.28), roughness=0.92)

bed_frame = box(1780, 2140, 260, at=(3936, 3090, 130))
  | add(box(1780, 35, 320, at=(3936, 2037.5, 160)))
  | mat("bed_white", color=(0.94, 0.94, 0.95), roughness=0.42)

mattress = box(1710, 2040, 210, at=(3936, 3110, 345))
  | bevel(top_rim, 24, segs=3)
  | mat("sheet_light", color=(0.85, 0.86, 0.88), roughness=0.86)

duvet = box(1720, 1280, 48, at=(3936, 2720, 464))
  | bevel(top_rim, 18, segs=3)
  | mat("duvet_slate", color=(0.17, 0.21, 0.28), roughness=0.90)

throw_blanket = box(920, 620, 28, at=(3720, 2500, 496))
  | bevel(all, 12, segs=3)
  | mat("throw_grey", color=(0.44, 0.48, 0.54), roughness=0.92)

_pillow = box(660, 410, 118, at=(0, 0, 0)) | bevel(all, 40, segs=3) | rot(10, 0, 0)
pillows = _pillow | move(3530, 3810, 504)
  | add(_pillow | move(4340, 3810, 504))
  | mat("pillow_dark", color=(0.24, 0.27, 0.31), roughness=0.90)

# --- Nightstand, Wall Sconce & Switches ---
nightstand_body = box(460, 420, 460, at=(2780, 3960, 230))
  | mat("ns_white", color=(0.94, 0.94, 0.95), roughness=0.45)

nightstand_drawer = box(436, 24, 410, at=(2780, 3742, 235))
  | mat("matte_grey", color=(0.54, 0.57, 0.61), roughness=0.55)

nightstand_knob = cyl(14, 22, segs=20, axis=y, at=(2780, 3722, 340))
  | mat("knob_white", color=(0.96, 0.96, 0.97), roughness=0.35)

sconce_brass = cyl(45, 22, segs=24, axis=y, at=(2630, 4189, 1950))
  | add(box(20, 85, 20, at=(2630, 4145, 1950)))
  | mat("brass", color=(0.78, 0.62, 0.26), metallic=0.88, roughness=0.22)

sconce_shade = cyl(44, 105, segs=24, at=(2630, 4105, 2010))
  | mat("sconce_glow", color=(1.0, 0.94, 0.80), emissive=(1.0, 0.88, 0.62), emissive_strength=3.2, roughness=0.22)

switches = box(190, 14, 85, at=(2780, 4193, 640))
  | add(box(90, 14, 90, at=(1520, 4193, 1250)))
  | mat("switch_white", color=(0.95, 0.95, 0.96), roughness=0.4)

# --- Floating Vanity, Ottoman Stool & Circular Mirror ---
vanity_cabinet = box(540, 680, 280, at=(5130, 3840, 700))
  | add(box(560, 700, 24, at=(5120, 3840, 852)))
  | mat("matte_grey", color=(0.62, 0.66, 0.70), roughness=0.50)

vanity_knob = cyl(15, 22, segs=20, axis=x, at=(4848, 3840, 740))
  | mat("knob_white", color=(0.96, 0.96, 0.97), roughness=0.35)

ottoman_stool = box(440, 440, 420, at=(5120, 3600, 210))
  | bevel(top_rim, 32, segs=3)
  | mat("ottoman_fabric", color=(0.34, 0.38, 0.44), roughness=0.90)

mirror_led = cyl(398, 16, segs=48, axis=x, at=(5390, 3840, 1520))
  | mat("mirror_halo", color=(1.0, 0.96, 0.88), emissive=(1.0, 0.92, 0.82), emissive_strength=2.6, roughness=0.3)

mirror_glass = cyl(375, 14, segs=48, axis=x, at=(5374, 3840, 1520))
  | mat("mirror_surface", color=(0.90, 0.93, 0.96), metallic=0.98, roughness=0.03)

# --- Navy Lounge Armchair (North-West Corner) ---
_chair_seat = box(620, 620, 190, at=(1050, 3670, 145)) | bevel(all, 42, segs=3)
_chair_back = box(780, 180, 560, at=(1050, 3960, 290)) | bevel(all, 46, segs=3)
_chair_arm_l = box(165, 720, 520, at=(690, 3690, 270)) | bevel(all, 44, segs=3)
_chair_arm_r = box(165, 720, 520, at=(1410, 3690, 270)) | bevel(all, 44, segs=3)
navy_chair = _chair_seat
  | add(_chair_back)
  | add(_chair_arm_l)
  | add(_chair_arm_r)
  | mat("navy_velvet", color=(0.05, 0.09, 0.24), roughness=0.88)

# --- Tall 3-Door Grey Wardrobe with Loft (West Wall) ---
wardrobe_carcass = box(580, 1860, 2790, at=(290, 3240, 1395))
  | mat("wardrobe_white", color=(0.94, 0.94, 0.95), roughness=0.48)

_ward_plinth = box(560, 1840, 60, at=(280, 3240, 30))
_ward_top_trim = box(600, 1860, 60, at=(300, 3240, 2820))
_lower_doors = box(24, 610, 1940, at=(592, 2620, 1030)) | array(3, step=(0, 620, 0))
_loft_doors = box(24, 610, 760, at=(592, 2620, 2400)) | array(3, step=(0, 620, 0))
wardrobe_doors = _ward_plinth
  | add(_ward_top_trim)
  | add(_lower_doors)
  | add(_loft_doors)
  | mat("wardrobe_grey", color=(0.56, 0.57, 0.56), roughness=0.48)

# Signature paired handles + curved top finger-pull jog + 3 loft knobs
_h1 = box(18, 16, 1140, at=(614, 2890, 770))
  | add(box(24, 16, 150, at=(624, 2890, 1410)))
_h2 = box(18, 16, 1140, at=(614, 2970, 770))
  | add(box(24, 16, 150, at=(624, 2970, 1410)))
_h3 = box(18, 16, 1140, at=(614, 3590, 770))
  | add(box(24, 16, 150, at=(624, 3590, 1410)))
wardrobe_handles = _h1
  | add(_h2)
  | add(_h3)
  | add(cyl(16, 20, segs=18, axis=x), at=[(612, 2880, 2080), (612, 2980, 2080), (612, 3600, 2080)])
  | mat("knob_white", color=(0.96, 0.96, 0.97), roughness=0.30)

# --- Doors & Split AC ---
_entry_frame = box(45, 70, 2250, at=(2530, 4650, 1125))
  | add(box(45, 70, 2250, at=(1770, 4650, 1125)))
  | add(box(805, 70, 45, at=(2150, 4650, 2227.5)))
_entry_leaf = box(42, 760, 2180, at=(0, -380, 1090)) | rot(0, 0, -20) | move(2520, 4630, 0)
entry_door = _entry_frame
  | add(_entry_leaf)
  | mat("walnut_wood", color=(0.24, 0.15, 0.10), roughness=0.52)

entry_handle = box(84, 110, 22, at=(0, -680, 1040))
  | rot(0, 0, -20)
  | move(2520, 4630, 0)
  | mat("chrome", color=(0.82, 0.84, 0.86), metallic=0.92, roughness=0.18)

_bath_frame = box(170, 45, 2120, at=(0, 1272.5, 1060))
  | add(box(170, 45, 2120, at=(0, 2077.5, 1060)))
  | add(box(170, 850, 45, at=(0, 1675, 2097.5)))
_bath_leaf = box(40, 760, 2050, at=(15, 1675, 1025))
washroom_door = _bath_frame
  | add(_bath_leaf)
  | mat("teak_wood", color=(0.48, 0.31, 0.19), roughness=0.55)

washroom_handle = box(36, 110, 24, at=(48, 1360, 1020))
  | mat("chrome", color=(0.82, 0.84, 0.86), metallic=0.92, roughness=0.18)

split_ac = box(220, 920, 290, at=(110, 1675, 2440))
  | bevel(all, 24, segs=3)
  | mat("ac_white", color=(0.95, 0.95, 0.96), roughness=0.32)

ac_louver = box(24, 820, 32, at=(215, 1675, 2325))
  | mat("ac_vent", color=(0.20, 0.22, 0.24), roughness=0.6)

# --- South Wall: TV, Vertical Flutes & Floating Console ---
tv_wall_flutes = box(32, 16, ${southSlatHeight}, at=(3420, 12, ${southSlatCenterZ}))
  | array(10, step=(48, 0, 0))
  | mat("stone_flute", color=(0.74, 0.74, 0.72), roughness=0.76)

tv_console = box(1860, 380, 22, at=(4030, 190, 591))
  | add(box(918, 360, 238, at=(3565, 180, 460)))
  | add(box(918, 360, 238, at=(4495, 180, 460)))
  | mat("matte_grey", color=(0.56, 0.59, 0.63), roughness=0.50)

tv_knobs = cyl(16, 22, segs=20, axis=y, at=(3565, 370, 510))
  | add(cyl(16, 22, segs=20, axis=y, at=(4495, 370, 510)))
  | mat("knob_white", color=(0.96, 0.96, 0.97), roughness=0.32)

${
  cutaway
    ? ""
    : `
tv_bezel = box(1120, 28, 650, at=(4150, 36, 1055))
  | mat("tv_bezel", color=(0.70, 0.72, 0.75), metallic=0.68, roughness=0.30)

tv_screen = box(1090, 12, 620, at=(4150, 48, 1055))
  | mat("tv_gloss", color=(0.03, 0.03, 0.04), roughness=0.06)
`
}

${ceilingSection}
`;
}
