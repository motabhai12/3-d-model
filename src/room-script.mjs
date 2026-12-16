/**
 * Returns the Sculta-Pipe script (in millimeters) representing the 3D bedroom
 * reconstructed from the user's 5 interior photographs, enriched with realistic
 * architectural trim, pleated curtains, woven rug, sculpted bedding, and decor.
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
  | add(box(1100, 750, 100, at=(2150, 4525, 2900)))
  | mat("ceiling_white", color=(0.95, 0.95, 0.93), roughness=0.92)

ceiling_soffit = box(2500, 2200, 110, at=(3650, 3100, 2795))
  | mat("soffit_white", color=(0.94, 0.94, 0.92), roughness=0.90)

_downlight_rim = pipe(62, 46, 10, segs=24)
downlight_trims = _downlight_rim | move(2900, 2500, 2738)
  | add(_downlight_rim, at=[(4400, 2500, 2738), (2900, 3600, 2738), (4400, 3600, 2738)])
  | mat("white_aluminum", color=(0.91, 0.92, 0.93), metallic=0.35, roughness=0.32)

downlights = cyl(46, 14, segs=24, at=(2900, 2500, 2736))
  | add(cyl(46, 14, segs=24), at=[(4400, 2500, 2736), (2900, 3600, 2736), (4400, 3600, 2736)])
  | mat("downlight_glow", color=(1.0, 0.97, 0.90), emissive=(1.0, 0.94, 0.84), emissive_strength=2.6, roughness=0.2)

# --- Ceiling Fan ---
_fan_rod = cyl(15, 260, segs=16, at=(1800, 2500, 2720))
_fan_canopy = cone(56, 24, 65, segs=24, at=(1800, 2500, 2818))
_fan_hub = cyl(115, 72, segs=28, at=(1800, 2500, 2575)) | bevel(top_rim, 10, segs=2)
_fan_blades = box(520, 118, 10, at=(320, 0, 0))
  | bevel(all, 3, segs=2)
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

# --- Floor, Baseboard Skirting & Woven Rug ---
floor_wood = box(5700, 4500, 100, at=(2700, 2100, -50))
  | mat("oak_floor", color=(0.56, 0.49, 0.41), roughness=0.48)

floor_alcove = box(1050, 750, 100, at=(2150, 4525, -50))
  | mat("oak_floor", color=(0.56, 0.49, 0.41), roughness=0.48)

balcony_floor = box(1200, 3200, 100, at=(6000, 1800, -55))
  | mat("balcony_tile", color=(0.82, 0.79, 0.74), roughness=0.72)

skirting = box(1700, 18, 75, at=(850, 9, 37.5))
  | add(box(2850, 18, 75, at=(3975, 4191, 37.5)))
  | add(box(1700, 18, 75, at=(850, 4191, 37.5)))
  | add(box(18, 1250, 75, at=(9, 625, 37.5)))
  | add(box(18, 550, 75, at=(5391, 275, 37.5)))
  | add(box(18, 1150, 75, at=(5391, 3625, 37.5)))
  | add(box(5400, 18, 75, at=(2700, 9, 37.5)))
  | mat("skirting_wood", color=(0.36, 0.31, 0.27), roughness=0.58)

area_rug = box(2950, 2450, 14, at=(3936, 2880, 7))
  | bevel(top_rim, 5, segs=2)
  | mat("rug_woven", color=(0.80, 0.78, 0.74), roughness=0.95)

# --- Interior Walls ---
wall_north = box(1750, 150, 2850, at=(875, 4275, 1425))
  | add(box(150, 650, 2850, at=(1675, 4525, 1425)))
  | add(box(150, 650, 2850, at=(2625, 4525, 1425)))
  | add(box(1100, 150, 2850, at=(2150, 4875, 1425)))
  | add(box(2850, 150, 2850, at=(3975, 4275, 1425)))
  | mat("plaster_wall", color=(0.84, 0.80, 0.75), roughness=0.88)

wall_west = box(150, 1250, 2850, at=(-75, 625, 1425))
  | add(box(150, 2150, 2850, at=(-75, 3175, 1425)))
  | add(box(150, 850, 750, at=(-75, 1675, 2475)))
  | mat("plaster_wall", color=(0.84, 0.80, 0.75), roughness=0.88)

wall_south = box(5700, 150, ${southWallZ}, at=(2700, -75, ${southWallCenterZ}))
  | mat("plaster_wall", color=(0.84, 0.80, 0.75), roughness=0.88)

wall_east = box(150, 700, 2850, at=(5475, 200, 1425))
  | add(box(150, 1300, 2850, at=(5475, 3700, 1425)))
  | add(box(150, 2500, 470, at=(5475, 1800, 2615)))
  | mat("plaster_wall", color=(0.84, 0.80, 0.75), roughness=0.88)

# --- Balcony Sliding Door (Architectural Dark Bronze-Charcoal Muntin Grid), Railing & Ripple Drapery ---
_door_outer = box(95, 2500, 58, at=(5465, 1800, 2352.5))
  | add(box(95, 2500, 48, at=(5465, 1800, 24)))
  | add(box(95, 58, 2380, at=(5465, 577.5, 1190)))
  | add(box(95, 58, 2380, at=(5465, 3022.5, 1190)))
_sash_left = box(44, 1220, 50, at=(5445, 1190, 2305))
  | add(box(44, 1220, 50, at=(5445, 1190, 65)))
  | add(box(44, 50, 2290, at=(5445, 605, 1185)))
  | add(box(44, 50, 2290, at=(5445, 1775, 1185)))
  | add(box(30, 1140, 26, at=(5445, 1190, 900)))
  | add(box(30, 1140, 26, at=(5445, 1190, 1650)))
_sash_right = box(44, 1220, 50, at=(5485, 2410, 2305))
  | add(box(44, 1220, 50, at=(5485, 2410, 65)))
  | add(box(44, 50, 2290, at=(5485, 1825, 1185)))
  | add(box(44, 50, 2290, at=(5485, 2995, 1185)))
  | add(box(30, 1140, 26, at=(5485, 2410, 900)))
  | add(box(30, 1140, 26, at=(5485, 2410, 1650)))
_door_handle = box(28, 26, 175, at=(5415, 645, 1080))
balcony_door_frame = _door_outer
  | add(_sash_left)
  | add(_sash_right)
  | add(_door_handle)
  | mat("bronze_frame", color=(0.11, 0.12, 0.14), metallic=0.45, roughness=0.38)

balcony_glass = box(10, 1130, 2190, at=(5445, 1190, 1185))
  | add(box(10, 1130, 2190, at=(5485, 2410, 1185)))
  | mat("clear_glass", color=(0.92, 0.96, 0.99, 0.16), alpha=0.16, transmission=0.88, ior=1.5, roughness=0.03)

# Ripple-Fold Drapery Curtains + Ceiling Track flanking the balcony glass
curtain_track = box(55, 2920, 28, at=(5315, 1800, 2836))
  | mat("rail_dark", color=(0.16, 0.17, 0.19), metallic=0.6, roughness=0.35)

_pleat = cyl(30, 2790, segs=18) | scale(1.45, 0.78, 1.0) | smooth(angle=55)
_curt_left = _pleat | move(5315, 420, 1410) | array(7, step=(0, 48, 0))
_curt_right = _pleat | move(5315, 2890, 1410) | array(7, step=(0, 48, 0))
curtains_linen = _curt_left
  | add(_curt_right)
  | mat("curtain_linen", color=(0.56, 0.56, 0.54), roughness=0.92)

_sheer_pleat = cyl(22, 2780, segs=14) | scale(1.1, 0.72, 1.0) | smooth(angle=55)
curtains_sheer = _sheer_pleat | move(5360, 740, 1405) | array(6, step=(0, 40, 0))
  | add(_sheer_pleat | move(5360, 2610, 1405) | array(6, step=(0, 40, 0)))
  | mat("curtain_sheer", color=(0.94, 0.93, 0.90, 0.58), alpha=0.58, roughness=0.85)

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
  | mat("warm_led", color=(1.0, 0.90, 0.74), emissive=(1.0, 0.82, 0.56), emissive_strength=2.4, roughness=0.3)

_flute_back = box(2540, 14, 1440, at=(4010, 4183, 1740))
_flutes = box(38, 18, 1440, at=(2772, 4167, 1740)) | bevel(all, 4, segs=1) | array(42, step=(60, 0, 0))
bed_wall_flutes = _flute_back
  | add(_flutes)
  | mat("stone_flute", color=(0.74, 0.74, 0.72), roughness=0.78)

# --- Upholstered 7-Panel Headboard & Organic Sculpted Platform Bed (Subsurf Cloth) ---
headboard = box(236, 108, 1020, at=(3210, 4105, 860))
  | bevel(all, 22, segs=2)
  | subsurf(levels=1)
  | smooth(angle=50)
  | array(7, step=(242, 0, 0))
  | mat("charcoal_fabric", color=(0.22, 0.24, 0.28), roughness=0.92)

bed_frame = (box(1780, 2140, 260, at=(3936, 3090, 130)) | bevel(vertical, 8, segs=2))
  | add(box(1780, 35, 320, at=(3936, 2037.5, 160)) | bevel(vertical, 6, segs=2))
  | mat("bed_white", color=(0.92, 0.91, 0.89), roughness=0.44)

mattress = box(1710, 2040, 210, at=(3936, 3110, 345))
  | bevel(all, 28, segs=1)
  | subsurf(levels=1)
  | smooth(angle=55)
  | mat("sheet_light", color=(0.86, 0.85, 0.83), roughness=0.86)

# Organic draped comforter arching over mattress top and draping down left/right/foot edges
_duvet_main = box(1810, 1380, 88, at=(3936, 2690, 456))
  | bevel(all, 34, segs=1)
  | subsurf(levels=2)
  | smooth(angle=55)
_duvet_fold = box(1790, 260, 56, at=(3936, 3320, 480))
  | bevel(all, 22, segs=1)
  | subsurf(levels=2)
  | smooth(angle=55)
_duvet_skirt_l = box(68, 1320, 230, at=(3045, 2680, 330))
  | bevel(all, 24, segs=1)
  | subsurf(levels=1)
  | smooth(angle=55)
_duvet_skirt_r = box(68, 1320, 230, at=(4827, 2680, 330))
  | bevel(all, 24, segs=1)
  | subsurf(levels=1)
  | smooth(angle=55)
duvet = _duvet_main
  | add(_duvet_fold)
  | add(_duvet_skirt_l)
  | add(_duvet_skirt_r)
  | mat("duvet_slate", color=(0.24, 0.27, 0.30), roughness=0.90)

_throw_top = box(960, 650, 34, at=(3720, 2500, 502))
  | bevel(all, 14, segs=1)
  | subsurf(levels=2)
  | smooth(angle=55)
_throw_drape = box(42, 580, 200, at=(3055, 2500, 400))
  | bevel(all, 14, segs=1)
  | subsurf(levels=1)
  | smooth(angle=55)
throw_blanket = _throw_top
  | add(_throw_drape)
  | mat("throw_grey", color=(0.48, 0.50, 0.54), roughness=0.92)

_pillow_back = box(680, 420, 145, at=(0, 0, 0))
  | bevel(all, 36, segs=1)
  | subsurf(levels=2)
  | smooth(angle=55)
  | rot(18, 0, 0)
_pillow_front = box(540, 320, 110, at=(0, 0, 0))
  | bevel(all, 28, segs=1)
  | subsurf(levels=2)
  | smooth(angle=55)
  | rot(24, 0, 0)
pillows = _pillow_back | rot(0, 0, -4) | move(3520, 3860, 520)
  | add(_pillow_back | rot(0, 0, 5) | move(4350, 3860, 520))
  | add(_pillow_front | rot(0, 0, 2) | move(3540, 3640, 505))
  | add(_pillow_front | rot(0, 0, -3) | move(4330, 3640, 505))
  | mat("pillow_dark", color=(0.24, 0.27, 0.31), roughness=0.90)

# --- Nightstand, Wall Sconce, Bedside Decor & Switches ---
nightstand_body = box(460, 420, 460, at=(2780, 3960, 230))
  | bevel(vertical, 4, segs=2)
  | mat("ns_white", color=(0.94, 0.94, 0.95), roughness=0.45)

nightstand_drawer = box(436, 24, 410, at=(2780, 3742, 235))
  | bevel(all, 3, segs=1)
  | mat("matte_grey", color=(0.54, 0.57, 0.61), roughness=0.55)

nightstand_knob = cyl(14, 22, segs=20, axis=y, at=(2780, 3722, 340))
  | mat("knob_white", color=(0.96, 0.96, 0.97), roughness=0.35)

# Stacked books + ceramic mug on nightstand
bedside_books = box(165, 220, 26, at=(2695, 3845, 473)) | rot(0, 0, 8)
  | add(box(148, 200, 22, at=(2700, 3850, 497)) | rot(0, 0, -6))
  | mat("book_cover", color=(0.28, 0.32, 0.38), roughness=0.75)

bedside_mug = cyl(34, 82, segs=24, at=(2895, 3825, 501)) | shell(6, open_top=true)
  | mat("ceramic_warm", color=(0.88, 0.85, 0.80), roughness=0.32)

# Warm Turned-Wood & Linen Drum Bedside Lamp on Nightstand
lamp_base = revolve([(0, 0), (58, 0), (54, 18), (34, 48), (46, 130), (30, 210), (14, 240), (14, 300), (0, 300)], segs=28)
  | smooth(angle=55)
  | move(2780, 4015, 460)
  | mat("walnut_wood", color=(0.28, 0.18, 0.12), roughness=0.45)

lamp_shade = (cone(135, 112, 210, segs=32, at=(2780, 4015, 815))
  | cut(cone(126, 103, 216, segs=32, at=(2780, 4015, 815))))
  | smooth(angle=55)
  | mat("lamp_linen_glow", color=(1.0, 0.90, 0.72), emissive=(1.0, 0.78, 0.46), emissive_strength=1.8, roughness=0.72)

sconce_brass = cyl(45, 22, segs=24, axis=y, at=(2630, 4189, 1950))
  | add(box(20, 85, 20, at=(2630, 4145, 1950)))
  | mat("brass", color=(0.78, 0.62, 0.26), metallic=0.88, roughness=0.22)

sconce_shade = cyl(44, 105, segs=24, at=(2630, 4105, 2010))
  | mat("sconce_glow", color=(1.0, 0.94, 0.80), emissive=(1.0, 0.88, 0.62), emissive_strength=2.8, roughness=0.22)

switches = box(190, 14, 85, at=(2780, 4193, 640))
  | add(box(90, 14, 90, at=(1520, 4193, 1250)))
  | add(box(90, 14, 90, at=(4850, 7, 1320)))
  | mat("switch_white", color=(0.95, 0.95, 0.96), roughness=0.4)

# --- Floating Vanity, Ottoman Stool, Decor & Circular Mirror ---
vanity_cabinet = (box(540, 680, 280, at=(5130, 3840, 700)) | bevel(vertical, 4, segs=2))
  | add(box(560, 700, 24, at=(5120, 3840, 850)) | bevel(vertical, 4, segs=2))
  | mat("matte_grey", color=(0.62, 0.66, 0.70), roughness=0.50)

vanity_knob = cyl(15, 22, segs=20, axis=x, at=(4848, 3840, 740))
  | mat("knob_white", color=(0.96, 0.96, 0.97), roughness=0.35)

vanity_decor = cyl(95, 14, segs=28, at=(5120, 3980, 871))
  | mat("ceramic_warm", color=(0.88, 0.85, 0.80), roughness=0.35)

vanity_bottle = cyl(26, 92, segs=20, at=(5120, 3980, 924)) | bevel(top_rim, 8, segs=2)
  | mat("amber_glass", color=(0.65, 0.38, 0.14, 0.72), alpha=0.72, roughness=0.12)

ottoman_stool = box(440, 440, 420, at=(5120, 3600, 210))
  | bevel(all, 32, segs=3)
  | mat("ottoman_fabric", color=(0.34, 0.38, 0.44), roughness=0.90)

mirror_led = cyl(398, 16, segs=48, axis=x, at=(5390, 3840, 1520))
  | mat("mirror_halo", color=(1.0, 0.96, 0.88), emissive=(1.0, 0.92, 0.82), emissive_strength=2.2, roughness=0.3)

mirror_glass = cyl(375, 14, segs=48, axis=x, at=(5374, 3840, 1520))
  | mat("mirror_surface", color=(0.90, 0.93, 0.96), metallic=0.98, roughness=0.03)

# --- Navy Lounge Armchair (Organic Subsurf Upholstery) & Framed Wall Art ---
_chair_base = box(720, 680, 45, at=(1050, 3680, 22.5))
_chair_seat = box(580, 600, 190, at=(1050, 3665, 145)) | bevel(all, 40, segs=1) | subsurf(levels=2) | smooth(angle=55)
_chair_back = box(780, 185, 560, at=(1050, 3960, 305)) | bevel(all, 42, segs=1) | subsurf(levels=2) | smooth(angle=55)
_chair_arm_l = box(165, 720, 520, at=(690, 3690, 285)) | bevel(all, 38, segs=1) | subsurf(levels=2) | smooth(angle=55)
_chair_arm_r = box(165, 720, 520, at=(1410, 3690, 285)) | bevel(all, 38, segs=1) | subsurf(levels=2) | smooth(angle=55)
navy_chair = _chair_base
  | add(_chair_seat)
  | add(_chair_back)
  | add(_chair_arm_l)
  | add(_chair_arm_r)
  | mat("navy_velvet", color=(0.05, 0.09, 0.24), roughness=0.88)

# Framed Minimalist Wall Art above Navy Lounge Chair
art_frame = box(680, 24, 860, at=(1050, 4188, 1680))
  | cut(box(620, 40, 800, at=(1050, 4180, 1680)))
  | mat("walnut_wood", color=(0.24, 0.15, 0.10), roughness=0.52)

art_matboard = box(620, 12, 800, at=(1050, 4192, 1680))
  | mat("art_canvas", color=(0.91, 0.89, 0.85), roughness=0.88)

# --- Tall 3-Door Grey Wardrobe with Loft (West Wall) ---
wardrobe_carcass = box(580, 1860, 2790, at=(290, 3240, 1395))
  | mat("wardrobe_white", color=(0.94, 0.94, 0.95), roughness=0.48)

_ward_plinth = box(560, 1840, 60, at=(280, 3240, 30))
_ward_top_trim = box(600, 1860, 60, at=(300, 3240, 2820))
_lower_doors = box(24, 606, 1936, at=(592, 2620, 1030)) | bevel(all, 2, segs=1) | array(3, step=(0, 620, 0))
_loft_doors = box(24, 606, 756, at=(592, 2620, 2400)) | bevel(all, 2, segs=1) | array(3, step=(0, 620, 0))
wardrobe_doors = _ward_plinth
  | add(_ward_top_trim)
  | add(_lower_doors)
  | add(_loft_doors)
  | mat("wardrobe_grey", color=(0.56, 0.57, 0.56), roughness=0.42)

# Smooth curved tubular handles + 3 loft knobs
_h1 = tube([(606, 2890, 190), (606, 2890, 1310), (630, 2890, 1370), (630, 2890, 1480)], r=8)
_h2 = tube([(606, 2970, 190), (606, 2970, 1310), (630, 2970, 1370), (630, 2970, 1480)], r=8)
_h3 = tube([(606, 3590, 190), (606, 3590, 1310), (630, 3590, 1370), (630, 3590, 1480)], r=8)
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

# --- Indoor Potted Plant (South-East Balcony Corner) ---
plant_pot = cone(115, 145, 280, segs=28, at=(5120, 420, 140)) | shell(12, open_top=true)
  | mat("ceramic_warm", color=(0.85, 0.82, 0.77), roughness=0.45)

plant_soil = cyl(128, 22, segs=24, at=(5120, 420, 240))
  | mat("soil_dark", color=(0.14, 0.10, 0.08), roughness=0.95)

_stem = tube([(0, 0, 0), (35, 25, 260), (75, 50, 480)], r=10)
_leaf = box(175, 95, 6, at=(85, 0, 0)) | bevel(all, 3, segs=2) | rot(18, -22, 0)
plant_leaves = _stem | move(5120, 420, 235)
  | add(_stem | rot(0, 0, 110) | move(5120, 420, 235))
  | add(_stem | rot(0, 0, 235) | move(5120, 420, 235))
  | add(_leaf | move(5185, 455, 690))
  | add(_leaf | rot(0, 0, 110) | move(5090, 485, 710))
  | add(_leaf | rot(0, 0, 235) | move(5080, 360, 680))
  | add(_leaf | rot(0, 0, 45) | move(5150, 445, 540))
  | add(_leaf | rot(0, 0, 170) | move(5065, 430, 560))
  | add(_leaf | rot(0, 0, 300) | move(5145, 370, 520))
  | mat("plant_leaf", color=(0.16, 0.34, 0.18), roughness=0.48)

# --- South Wall: TV, Vertical Flutes & Floating Console ---
tv_wall_flutes = box(32, 16, ${southSlatHeight}, at=(3420, 12, ${southSlatCenterZ}))
  | bevel(all, 4, segs=1)
  | array(10, step=(48, 0, 0))
  | mat("stone_flute", color=(0.74, 0.74, 0.72), roughness=0.76)

tv_console = box(1860, 380, 22, at=(4030, 190, 591))
  | add(box(914, 360, 236, at=(3565, 180, 460)) | bevel(all, 2, segs=1))
  | add(box(914, 360, 236, at=(4495, 180, 460)) | bevel(all, 2, segs=1))
  | mat("matte_grey", color=(0.56, 0.59, 0.63), roughness=0.46)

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
