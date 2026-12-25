"""Seats the cylinder head bolts where they belong, in Blender: ../solidcraft/head.glb in, engineHead.glb out.

The SolidCraft head has both rows of bolts on top, under the rocker cover. On the engine only the upper row is there. The lower row sits on
ledges along the outside, right below the exhaust ports (Fix Your Ford, Fig. A-3). This fills nothing in and only cuts: five ledges, five
seats, and the old bosses off the top. Sizes are in inches in bank coordinates: x forward, y up the bore, z away from the valley.

Run: python scripts/car/blender/head.py   (needs `pip install bpy`), or blender --background --python scripts/car/blender/head.py
"""
from math import radians
from pathlib import Path

import bpy  # first: it brings bmesh and mathutils with it
import bmesh
from mathutils import Matrix, Vector

HERE, INCH, DECK, SPACING = Path(__file__).resolve().parent, 0.0254, 9.75, 4.38
TOP = DECK + 3.7
# Same numbers as HEAD_BOLT in ../engine.ts.
UPPER_Z, UPPER_SEAT, LOWER_Z, LOWER_SEAT = -2.2, DECK + 3.38, 2.45, DECK + 1.42
PORT_FLOOR = DECK + 1.65  # underside of the exhaust port bosses

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(HERE.parent / "solidcraft" / "head.glb"))
head = next(o for o in bpy.data.objects if o.type == "MESH" and o.name == "Head")
bpy.context.view_layer.update()
head.data.transform(head.matrix_world)
head.parent, head.matrix_world = None, Matrix()
for o in list(bpy.data.objects):
    if o is not head:
        bpy.data.objects.remove(o)


def place(x, y, z):
    """The car's inches to Blender's meters, where z is up."""
    return Vector((x, -z, y)) * INCH


def cut(build):
    """Take one closed shape out of the head."""
    bm = bmesh.new()
    build(bm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("tool")
    bm.to_mesh(me)
    bm.free()
    tool = bpy.data.objects.new("tool", me)
    bpy.context.scene.collection.objects.link(tool)
    m = head.modifiers.new("cut", "BOOLEAN")
    m.operation, m.object, m.solver = "DIFFERENCE", tool, "EXACT"
    bpy.context.view_layer.objects.active = head
    bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(tool)


def box(x, y0, y1, z0, z1, w):
    def build(bm):
        size = Matrix.Diagonal((w * INCH, (z1 - z0) * INCH, (y1 - y0) * INCH, 1))
        bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(place(x, (y0 + y1) / 2, (z0 + z1) / 2)) @ size)
    cut(build)


def cylinder(x, y0, y1, z, r):
    def build(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=r * INCH, radius2=r * INCH, depth=(y1 - y0) * INCH, matrix=Matrix.Translation(place(x, (y0 + y1) / 2, z)))
    cut(build)


def volume():
    bm = bmesh.new()
    bm.from_mesh(head.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    loose, v = sum(not e.is_manifold for e in bm.edges), bm.calc_volume() / INCH ** 3
    bm.free()
    return v, loose


before = volume()
for k in (-2, -1, 0, 1, 2):
    for z in (-1.95, 1.6):  # the old bosses, down to the height of the new seats
        cylinder(k * SPACING * 0.965, UPPER_SEAT, TOP + 0.3, z, 0.53)
    cylinder(k * SPACING, UPPER_SEAT, TOP + 0.3, UPPER_Z, 0.45)
    # Between the ports the ledge is open to above. Under a port it stops at the port's floor.
    x, under = k * SPACING, k != 1 and k != -1
    box(x, LOWER_SEAT, PORT_FLOOR + (0.18 if under else 1.2), 2.0, 3.35, 0.96)
after = volume()
print(f"head: {before[0]:.1f} to {after[0]:.1f} cu in, open edges {before[1]} to {after[1]}")

bpy.ops.object.select_all(action="DESELECT")
head.select_set(True)
if head.data.has_custom_normals:
    bpy.ops.mesh.customdata_custom_splitnormals_clear()
bm = bmesh.new()
bm.from_mesh(head.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6)
bm.to_mesh(head.data)
bm.free()
bpy.ops.object.shade_smooth_by_angle(angle=radians(35))
bpy.ops.export_scene.gltf(filepath=str(HERE / "engineHead.glb"), export_format="GLB", use_selection=True, export_apply=True, export_texcoords=False, export_animations=False)
