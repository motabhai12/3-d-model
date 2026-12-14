"""
Headless Blender video renderer implementing the camera animations from kevinbadi/blender-skills
(turntable, dolly-rotate, crane-shot, slow-zoom, dynamic-full-loop, perfect-loop).

Usage (requires Blender 4.x/5.x and ffmpeg on PATH):
  blender --background --python scripts/blender_render_video.py -- ^
    --glb dist/models/mounting-flange.glb --style dolly-rotate --out output/flange_dolly.mp4
"""

import argparse
import math
import os
import subprocess
import sys


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Render cinematic 3D model video in Blender")
    parser.add_argument("--glb", required=True, help="Path to input .glb file")
    parser.add_argument(
        "--style",
        default="dolly-rotate",
        choices=["turntable", "dolly-rotate", "crane-shot", "slow-zoom", "dynamic-full-loop", "perfect-loop"],
        help="Camera animation style from blender-skills",
    )
    parser.add_argument("--out", required=True, help="Output video path (.mp4 or .mov)")
    parser.add_argument("--duration", type=float, default=6.0, help="Duration in seconds")
    parser.add_argument("--fps", type=int, default=24, help="Frames per second")
    parser.add_argument("--width", type=int, default=1920, help="Render width")
    parser.add_argument("--height", type=int, default=1080, help="Render height")
    parser.add_argument("--samples", type=int, default=32, help="Cycles/EEVEE samples")
    return parser.parse_args(argv)


def main():
    import bpy
    from mathutils import Vector

    args = parse_args()
    glb_path = os.path.abspath(args.glb)
    out_path = os.path.abspath(args.out)
    frames_dir = os.path.splitext(out_path)[0] + "_frames"
    os.makedirs(frames_dir, exist_ok=True)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        raise RuntimeError(f"No meshes imported from {glb_path}")

    min_v = Vector((float("inf"), float("inf"), float("inf")))
    max_v = Vector((float("-inf"), float("-inf"), float("-inf")))
    for obj in meshes:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x, min_v.y, min_v.z = min(min_v.x, wc.x), min(min_v.y, wc.y), min(min_v.z, wc.z)
            max_v.x, max_v.y, max_v.z = max(max_v.x, wc.x), max(max_v.y, wc.y), max(max_v.z, wc.z)

    center = (min_v + max_v) * 0.5
    size = max_v - min_v
    radius = max(size.x, size.y, size.z, 0.1)

    # Studio 3-point lighting
    world = bpy.data.worlds.new("StudioWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.04, 0.05, 0.07, 1.0)
        bg.inputs[1].default_value = 0.7

    for name, loc, energy in [
        ("KeyLight", center + Vector((radius * 1.8, -radius * 1.6, radius * 1.6)), 350 * radius * radius),
        ("FillLight", center + Vector((-radius * 1.8, -radius * 1.2, radius * 1.0)), 140 * radius * radius),
        ("RimLight", center + Vector((0, radius * 2.0, radius * 1.4)), 220 * radius * radius),
    ]:
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = radius * 1.2
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = loc
        direction = center - loc
        lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # Camera + Track-To Pivot Rig
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=center)
    tgt = bpy.context.active_object
    tgt.name = "CameraTarget"

    dist = radius * 2.4
    bpy.ops.object.camera_add(location=center + Vector((0, -dist, radius * 0.7)))
    cam = bpy.context.active_object
    cam.name = "StudioCam"
    cam.data.lens = 42

    trk = cam.constraints.new(type="TRACK_TO")
    trk.target = tgt
    trk.track_axis = "TRACK_NEGATIVE_Z"
    trk.up_axis = "UP_Y"

    cam.parent = tgt
    cam.matrix_parent_inverse = tgt.matrix_world.inverted()
    bpy.context.scene.camera = cam

    total_frames = max(2, int(round(args.duration * args.fps)))
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = total_frames
    scene.render.fps = args.fps
    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.height
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = os.path.join(frames_dir, "frame_")
    scene.cycles.samples = args.samples if hasattr(scene, "cycles") else 32

    if args.style in ("turntable", "perfect-loop"):
        tgt.rotation_euler = (0, 0, 0)
        tgt.keyframe_insert(data_path="rotation_euler", frame=1)
        tgt.rotation_euler = (0, 0, math.radians(360))
        tgt.keyframe_insert(data_path="rotation_euler", frame=total_frames)
    elif args.style == "dolly-rotate":
        tgt.rotation_euler = (0, 0, 0)
        tgt.keyframe_insert(data_path="rotation_euler", frame=1)
        cam.location = center + Vector((radius * 0.5, -dist * 1.2, radius * 0.9))
        cam.keyframe_insert(data_path="location", frame=1)
        cam.data.lens = 38
        cam.data.keyframe_insert(data_path="lens", frame=1)

        tgt.rotation_euler = (0, 0, math.radians(90))
        tgt.keyframe_insert(data_path="rotation_euler", frame=total_frames)
        cam.location = center + Vector((radius * 0.25, -dist * 0.72, radius * 0.5))
        cam.keyframe_insert(data_path="location", frame=total_frames)
        cam.data.lens = 52
        cam.data.keyframe_insert(data_path="lens", frame=total_frames)
    elif args.style == "crane-shot":
        cam.location = center + Vector((radius * 0.35, -dist * 0.95, -radius * 0.15))
        cam.keyframe_insert(data_path="location", frame=1)
        cam.data.lens = 45
        cam.data.keyframe_insert(data_path="lens", frame=1)

        cam.location = center + Vector((radius * 0.55, -dist * 1.25, radius * 1.45))
        cam.keyframe_insert(data_path="location", frame=total_frames)
        cam.data.lens = 35
        cam.data.keyframe_insert(data_path="lens", frame=total_frames)
    elif args.style == "slow-zoom":
        cam.location = center + Vector((radius * 0.45, -dist * 1.25, radius * 0.85))
        cam.keyframe_insert(data_path="location", frame=1)
        cam.data.lens = 35
        cam.data.keyframe_insert(data_path="lens", frame=1)

        cam.location = center + Vector((radius * 0.12, -dist * 0.6, radius * 0.32))
        cam.keyframe_insert(data_path="location", frame=total_frames)
        cam.data.lens = 65
        cam.data.keyframe_insert(data_path="lens", frame=total_frames)
    elif args.style == "dynamic-full-loop":
        kf_z = [(0.0, 0), (0.14, 12), (0.20, 90), (0.34, 102), (0.40, 180), (0.54, 192), (0.60, 270), (0.74, 282), (0.82, 338), (1.0, 360)]
        kf_x = [(0.0, 0), (0.14, 0), (0.34, 15), (0.54, 0), (0.60, -18), (0.74, -35), (0.82, -15), (1.0, 0)]
        for t, deg in kf_z:
            f = max(1, min(total_frames, int(round(1 + t * (total_frames - 1)))))
            tgt.rotation_euler[2] = math.radians(deg)
            tgt.keyframe_insert(data_path="rotation_euler", index=2, frame=f)
        for t, deg in kf_x:
            f = max(1, min(total_frames, int(round(1 + t * (total_frames - 1)))))
            tgt.rotation_euler[0] = math.radians(deg)
            tgt.keyframe_insert(data_path="rotation_euler", index=0, frame=f)

    bpy.ops.render.render(animation=True)

    cmd = [
        "ffmpeg",
        "-y",
        "-framerate",
        str(args.fps),
        "-i",
        os.path.join(frames_dir, "frame_%04d.png"),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        out_path,
    ]
    subprocess.run(cmd, check=True)
    print(f"Rendered video -> {out_path}")


if __name__ == "__main__":
    main()
