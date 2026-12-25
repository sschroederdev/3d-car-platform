"""Builds the rear of the roof, the rear window, its seal, molding and post panel in Blender.

Run by build.ts (npm run gen:rear), which hands over the outline from ../body.ts as rows of points in inches
(x forward, y up, z to the right). Each shape is written to its own GLB in meters.
"""
import json
import math
import sys

import bmesh
import bpy
from mathutils import Vector

data, out, keep = (sys.argv[sys.argv.index("--") + 1:] + [""])[:3]
guides = json.load(open(data, encoding="utf8"))
INCH = 0.0254

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def place(p):
    """The car's inches to Blender's meters, where z is up."""
    return Vector((p[0] * INCH, -p[2] * INCH, p[1] * INCH))


def material(name, color):
    srgb = [((color >> s) & 255) / 255 for s in (16, 8, 0)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*linear, 1)
    return m


def skin(bm, rows, closed):
    """Faces through rows of points. Closed rows make a tube along them, with its two ends filled."""
    v = [[bm.verts.new(place(p)) for p in r] for r in rows]
    n = len(rows[0])
    for a, b in zip(v, v[1:]):
        for j in range(n if closed else n - 1):
            k = (j + 1) % n
            bm.faces.new((a[j], b[j], b[k], a[k]))
    if closed:
        bm.faces.new(v[0])
        bm.faces.new(reversed(v[-1]))


def finish(bm, name, mat, outward):
    """Weld, face one way and turn into an object."""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002 * INCH)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=0.001 * INCH)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if outward:  # an open sheet: its outer face points away from the middle of the cabin
        middle = place((-25, 40, 0))
        if sum((f.calc_center_median() - middle).dot(f.normal) * f.calc_area() for f in bm.faces) < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    return o


def fair(o, behind, keep):
    """Make the sheet behind x = `behind` (inches) as smooth as a bent plate can be (least change of slope, a thin plate solve), so a reflection
    runs over it in even bands. Its edges, `keep` rows of points in from them and everything ahead of `behind` stay where they are, so it still
    meets the glass, the windows and the front of the roof on the same line and at the same slope."""
    import numpy as np
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    n = len(bm.verts)
    fixed = np.array([v.is_boundary or v.co.x >= behind * INCH for v in bm.verts])
    edge = np.array([v.is_boundary for v in bm.verts])
    pairs = np.array([(e.verts[0].index, e.verts[1].index) for e in bm.edges])
    near = edge.copy()
    for _ in range(keep):
        grow = near.copy()
        grow[pairs[near[pairs[:, 0]], 1]] = True
        grow[pairs[near[pairs[:, 1]], 0]] = True
        near = grow
    fixed |= near
    p = np.array([v.co[:] for v in bm.verts])
    # Each edge pulls by the inverse of its length, so the rows that crowd toward the glass do not drag the points along the sheet.
    w = 1 / np.linalg.norm(p[pairs[:, 0]] - p[pairs[:, 1]], axis=1)
    w /= w.mean()
    deg = np.bincount(np.r_[pairs[:, 0], pairs[:, 1]], weights=np.r_[w, w], minlength=n)

    def lap(x):
        out = -deg[:, None] * x
        np.add.at(out, pairs[:, 0], w[:, None] * x[pairs[:, 1]])
        np.add.at(out, pairs[:, 1], w[:, None] * x[pairs[:, 0]])
        return out

    free = ~fixed
    # Solve L(L(p)) = 0 on the free points, the rest held: conjugate gradients on A = L L, which is symmetric.
    def A(x):
        y = np.zeros_like(p)
        y[free] = x
        return lap(lap(y))[free]
    held = p.copy()
    held[free] = 0
    b = -lap(lap(held))[free]
    x = p[free].copy()
    r = b - A(x)
    d = r.copy()
    rr = (r * r).sum(0)
    for _ in range(4000):
        q = A(d)
        a = rr / (d * q).sum(0)
        x += a * d
        r -= a * q
        new = (r * r).sum(0)
        if np.sqrt(new.max()) < 1e-10:
            break
        d = r + new / rr * d
        rr = new
    moved = np.abs(x - p[free]).max() / INCH
    print(f"{o.name}: faired {free.sum()} points, moved at most {moved:.3f} in")
    for v, c in zip(np.array(bm.verts)[free], x):
        v.co = Vector(c)
    bm.to_mesh(o.data)
    bm.free()


def apply(o):
    """Bake the modifiers, smooth the faces and keep real edges crisp."""
    bpy.context.view_layer.objects.active = o
    for other in bpy.context.selected_objects:
        other.select_set(False)
    o.select_set(True)
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))


def check(o):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    loose = sum(1 for e in bm.edges if not e.is_manifold)
    flat = sum(1 for f in bm.faces if f.calc_area() < 1e-12)
    volume = bm.calc_volume(signed=True) / INCH ** 3
    print(f"{o.name}: {len(bm.verts)} points, {len(bm.faces)} faces, {loose} open edges, {flat} flat faces, {volume:.1f} cu in")
    bm.free()
    if loose or volume <= 0:
        raise SystemExit(f"{o.name} is not a closed solid")


def export(name, objects):
    for o in scene.objects:
        o.select_set(o in objects)
    bpy.ops.export_scene.gltf(filepath=f"{out}/{name}.glb", export_format="GLB", use_selection=True, export_apply=True, export_texcoords=False, export_tangents=False, export_animations=False)


for shape in guides["shapes"]:
    mat, made = material(shape["file"], shape["color"]), []
    for i, part in enumerate(shape["parts"]):
        bm = bmesh.new()
        for rows in part:
            skin(bm, rows, shape.get("closed", False))
        o = finish(bm, f"{shape['file']}{i or ''}", mat, not shape.get("closed"))
        if shape.get("fair") and i == 0:
            fair(o, *shape["fair"])
        if shape.get("sheet"):
            m = o.modifiers.new("Thickness", "SOLIDIFY")
            m.thickness, m.offset, m.use_even_offset, m.use_rim = shape["sheet"] * INCH, -1, False, True
        apply(o)
        check(o)
        made.append(o)
    export(shape["file"], made)

seal = guides["seal"]
curve = bpy.data.curves.new(seal["file"], "CURVE")
curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.twist_mode = "3D", seal["radius"] * INCH, 4, "MINIMUM"
line = curve.splines.new("POLY")
line.points.add(len(seal["line"]) - 1)
for q, p in zip(line.points, seal["line"]):
    q.co = (*place(p), 1)
line.use_cyclic_u = True
tube = bpy.data.objects.new(seal["file"], curve)
scene.collection.objects.link(tube)
tube.select_set(True)
bpy.context.view_layer.objects.active = tube
for other in bpy.context.selected_objects:
    other.select_set(other == tube)
bpy.ops.object.convert(target="MESH")
tube = bpy.context.object
tube.data.materials.clear()
tube.data.materials.append(material(seal["file"], seal["color"]))
bm = bmesh.new()
bm.from_mesh(tube.data)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(tube.data)
bm.free()
apply(tube)
check(tube)
export(seal["file"], [tube])

if keep:
    bpy.ops.wm.save_as_mainfile(filepath=keep)
