"""Render the facility guide from the viewer's gate and schematic annex with Blender."""

import json
import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
alignment_view = "--ar" in sys.argv[sys.argv.index("--") + 2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root / "public/models/suimon-kousin.glb"))
annex = [] if alignment_view else json.loads((root / "src/lib/model/heigawaGuideAnnex.json").read_text())
for part in annex:
    x, y, z = part["center"]
    width, height, depth = part["size"]
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -z, y))
    mesh = bpy.context.object
    mesh.name = part["name"]
    mesh.dimensions = (width, depth, height)
    material = bpy.data.materials.new(part["name"])
    # Three.js interprets hex colours as sRGB. Blender material values are linear.
    rgb = [int(part["color"][i:i+2], 16) / 255 for i in (1, 3, 5)]
    material.use_nodes = True
    material.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = [
        ((c + .055) / 1.055) ** 2.4 if c > .04045 else c / 12.92 for c in rgb
    ] + [1]
    mesh.data.materials.append(material)

bpy.context.view_layer.update()
scene = bpy.context.scene
corners = [obj.matrix_world @ Vector(p) for obj in scene.objects if obj.type == "MESH" for p in obj.bound_box]
center = Vector([(min(p[i] for p in corners) + max(p[i] for p in corners)) / 2 for i in range(3)])
bpy.ops.object.camera_add()
camera = bpy.context.object
direction = Vector((1, -.40, .16) if alignment_view else (1, -.42, .5)).normalized()
camera.location = center + direction * 240
camera.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
camera.data.type = 'ORTHO'
camera.data.clip_end = 600
scene.camera = camera
bpy.context.view_layer.update()
local = [camera.matrix_world.inverted() @ p for p in corners]
extent = [max(p[i] for p in local) - min(p[i] for p in local) for i in (0, 1)]
width, height = 1440, 540
camera.data.ortho_scale = max(extent[0], extent[1] * width / height) * 1.06

scene.world = bpy.data.worlds.new("Daylight")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (.83, .91, 1, 1)
bpy.ops.object.light_add(type='SUN')
bpy.context.object.rotation_euler = tuple(math.radians(v) for v in (28, -38, -20))
bpy.context.object.data.energy = 3.3
bpy.context.object.data.angle = math.radians(12)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 10
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = width, height
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.filepath = str(output)
bpy.ops.render.render(write_still=True)

if not alignment_view:
    for name, pin in json.loads((root / "src/lib/content/heigawaGuidePins.json").read_text()).items():
        x, y, z = pin["model"]
        p = world_to_camera_view(scene, camera, Vector((x, -z, y)))
        print(f"{name}: x={100*p.x:.2f}%, y={100*(1-p.y):.2f}%")
