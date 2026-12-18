"""Run with blender --background --factory-startup --python-exit-code 1 --python scripts/blender.py"""
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1)
target = Path(__file__).resolve().parents[1] / "build" / "orb.glb"
bpy.ops.export_scene.gltf(filepath=str(target), export_format="GLB")
assert target.is_file()
