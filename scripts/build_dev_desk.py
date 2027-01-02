"""Membuat public/models/dev_desk.glb (ruang, meja, avatar, dan perangkat interaktif).

Jalankan dari root proyek:
  blender --background --factory-startup --python scripts/build_dev_desk.py

Semua koordinat ditulis dalam ruang Three.js (Y ke atas, +Z ke arah kamera), sehingga
angkanya bisa dicocokkan langsung dengan src/data/waypoints.ts.
"""
import math
import os
import random

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "models", "dev_desk.glb")
TO_BLENDER = Matrix.Rotation(math.pi / 2, 4, "X")  # (x, y, z) -> (x, -z, y)
DESK_TOP = 0.75

bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------- material
def linear(hex_color):
    channels = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels] + [1]


def material(name, color, metal=0.2, rough=0.5, glow=None, strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = linear(color)
    bsdf.inputs["Alpha"].default_value = alpha
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if glow:
        bsdf.inputs["Emission Color"].default_value = linear(glow)
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


# Emission > 1 berpendar (ambang Bloom di Experience.tsx = 1); di bawahnya tetap tajam.
M = {
    "wall": material("wall", "#4a4e55", 0.0, 0.88),
    "panel": material("panel", "#5b6068", 0.0, 0.78),
    "floor": material("floor", "#54514d", 0.0, 0.5),
    "desk": material("desk", "#6a4a35", 0.0, 0.48),
    "frame": material("frame", "#3a3e46", 0.85, 0.42),
    "dark": material("dark", "#25272c", 0.0, 0.5),
    "black": material("black", "#101114", 0.0, 0.38),
    "glass": material("glass", "#05070a", 0.0, 0.08),
    "keycap": material("keycap", "#40444d", 0.0, 0.62),
    "mat": material("mat", "#22242a", 0.0, 0.95),
    "silver": material("silver", "#c3c6ca", 0.95, 0.32),
    "white": material("white", "#dcdad5", 0.0, 0.45),
    "fabric": material("fabric", "#4b566b", 0.0, 0.9),
    "pcb": material("pcb", "#0b6475", 0.0, 0.42),
    "gold": material("gold", "#d3a548", 0.95, 0.32),
    "wood": material("wood", "#a5713f", 0.0, 0.55),
    "paper": material("paper", "#d8d3c8", 0.0, 0.88),
    "note": material("note", "#e8c547", 0.0, 0.85),
    "coffee": material("coffee", "#3b2010", 0.0, 0.35),
    "ink": material("ink", "#1e3a5f", 0.0, 0.8),
    "seal": material("seal", "#b45309", 0.1, 0.6),
    "skin": material("skin", "#d9976c", 0.0, 0.55),
    "hair": material("hair", "#1d1a20", 0.0, 0.5),
    "shirt": material("shirt", "#434754", 0.0, 0.8),
    "sleeve": material("sleeve", "#353844", 0.0, 0.85),
    "iris": material("iris", "#1f56b8", 0.0, 0.2),
    "mouth": material("mouth", "#7a3f33", 0.0, 0.6),
    "orange": material("orange", "#f2541b", 0.0, 0.4, "#f2541b", 0.5),
    "pants": material("pants", "#262c3b", 0.0, 0.9),
    "strap": material("strap", "#c3c9d4", 0.0, 0.85),
    "cushion": material("cushion", "#3d404a", 0.0, 0.9),
    "gray": material("gray", "#5f5c64", 0.1, 0.5),
    "visor": material("visor", "#1b4a63", 0.2, 0.12, "#0e5a7a", 0.3, alpha=0.45),
    "holo_glass": material("holo_glass", "#04080f", 0.0, 0.55, alpha=0.55),
    "fur": material("fur", "#dca06a", 0.0, 0.85),
    "fur_light": material("fur_light", "#f3e2c9", 0.0, 0.85),
    "fur_dark": material("fur_dark", "#45291f", 0.0, 0.85),
    "ear_inner": material("ear_inner", "#b97f62", 0.0, 0.85),
    "amber": material("amber", "#c07a1c", 0.0, 0.2),
    "nose": material("nose", "#a85f50", 0.0, 0.5),
    "wire_red": material("wire_red", "#dc2626", 0.0, 0.5),
    "wire_yellow": material("wire_yellow", "#eab308", 0.0, 0.5),
    "wire_blue": material("wire_blue", "#2563eb", 0.0, 0.5),
    "wire_green": material("wire_green", "#16a34a", 0.0, 0.5),
    "screen": material("screen", "#020617", 0.0, 0.3, "#0a2540", 0.7),
    "screen_violet": material("screen_violet", "#020617", 0.0, 0.3, "#3b1d6e", 0.8),
    "table_screen": material("table_screen", "#020617", 0.0, 0.6, "#0b3a5c", 0.5),
    "ui_cyan": material("ui_cyan", "#000000", 0.0, 0.5, "#22d3ee", 0.9),
    "ui_violet": material("ui_violet", "#000000", 0.0, 0.5, "#a855f7", 0.9),
    "ui_dim": material("ui_dim", "#000000", 0.0, 0.5, "#1e4a6e", 0.8),
    "led_cyan": material("led_cyan", "#000000", 0.0, 0.5, "#22d3ee", 2.5),
    "led_violet": material("led_violet", "#000000", 0.0, 0.5, "#a855f7", 2.5),
    "led_green": material("led_green", "#000000", 0.0, 0.5, "#4ade80", 2.5),
    "led_red": material("led_red", "#000000", 0.0, 0.5, "#f87171", 2.5),
}


# ---------------------------------------------------------------- geometri
class Model:
    """Mengumpulkan banyak bagian menjadi satu objek dengan beberapa material."""

    def __init__(self, name, position=(0, 0, 0), parent=None):
        self.name, self.position, self.parent = name, Vector(position), parent
        self.bm, self.slots = bmesh.new(), []

    def add(self, part, mat, position=(0, 0, 0), rotation=(0, 0, 0)):
        if mat not in self.slots:
            self.slots.append(mat)
        for face in part.faces:
            face.material_index = self.slots.index(mat)
        part.transform(Matrix.Translation(position) @ Euler(rotation).to_matrix().to_4x4())
        temp = bpy.data.meshes.new("temp")
        part.to_mesh(temp)
        part.free()
        self.bm.from_mesh(temp)
        bpy.data.meshes.remove(temp)

    def box(self, size, mat, position=(0, 0, 0), rotation=(0, 0, 0), bevel=0.0, segments=3):
        part = bmesh.new()
        bmesh.ops.create_cube(part, size=1, matrix=Matrix.Diagonal((*size, 1)))
        if bevel:
            bmesh.ops.bevel(part, geom=part.edges[:], offset=min(bevel, min(size) * 0.49),
                            segments=segments, profile=0.5, affect="EDGES", clamp_overlap=True)
        self.add(part, mat, position, rotation)

    def slab(self, size, radius, mat, position=(0, 0, 0), rotation=(0, 0, 0), bevel=0.0, side=0):
        """Kotak dengan sudut membulat pada bidang XY, tebal pada Z. side = 1/-1: hanya sudut di sisi +X/-X."""
        part = bmesh.new()
        bmesh.ops.create_cube(part, size=1, matrix=Matrix.Diagonal((*size, 1)))
        corners = [e for e in part.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1e-6
                   and e.verts[0].co.x * side >= 0]
        bmesh.ops.bevel(part, geom=corners, offset=radius, segments=8, profile=0.5, affect="EDGES")
        if bevel:
            rims = [e for e in part.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
            bmesh.ops.bevel(part, geom=rims, offset=bevel, segments=3, profile=0.5, affect="EDGES")
        self.add(part, mat, position, rotation)

    def cylinder(self, radius, height, mat, position=(0, 0, 0), axis="Y", top=None, bevel=0.0, sides=32):
        part = bmesh.new()
        bmesh.ops.create_cone(part, cap_ends=True, segments=sides, radius1=radius,
                              radius2=radius if top is None else top, depth=height)
        if bevel:
            rims = [e for e in part.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
            bmesh.ops.bevel(part, geom=rims, offset=bevel, segments=3, profile=0.5, affect="EDGES")
        rotation = {"Y": (-math.pi / 2, 0, 0), "Z": (0, 0, 0), "X": (0, math.pi / 2, 0)}[axis]
        self.add(part, mat, position, rotation)

    def ball(self, radii, mat, position=(0, 0, 0), rotation=(0, 0, 0)):
        part = bmesh.new()
        bmesh.ops.create_uvsphere(part, u_segments=24, v_segments=16, radius=1, matrix=Matrix.Diagonal((*radii, 1)))
        self.add(part, mat, position, rotation)

    def tube(self, points, radius, mat, closed=False, sides=10, flat=1.0):
        """Tabung mengikuti kurva Catmull-Rom; flat > 1 membuatnya pipih seperti strap."""
        points = [Vector(p) for p in points]
        count, path = len(points), []
        for i in range(count if closed else count - 1):
            pick = (lambda k: points[k % count]) if closed else (lambda k: points[max(0, min(count - 1, k))])
            a, b, c, d = (pick(i + k) for k in (-1, 0, 1, 2))
            for step in range(8):
                t = step / 8
                path.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t
                                   + (3 * b - a - 3 * c + d) * t ** 3))
        if not closed:
            path.append(points[-1])
        part, rings, normal = bmesh.new(), [], None
        for i, center in enumerate(path):
            after = path[(i + 1) % len(path)] if closed or i + 1 < len(path) else center
            before = path[i - 1] if closed or i else center
            tangent = (after - before).normalized()
            if normal is None:
                normal = Vector((0, 1, 0)) if abs(tangent.y) < 0.9 else Vector((1, 0, 0))
            normal = (normal - tangent * normal.dot(tangent)).normalized()
            side = tangent.cross(normal)
            rings.append([
                part.verts.new(center + normal * math.cos(k * math.tau / sides) * radius * flat
                               + side * math.sin(k * math.tau / sides) * radius)
                for k in range(sides)
            ])
        for i in range(len(rings) if closed else len(rings) - 1):
            r1, r2 = rings[i], rings[(i + 1) % len(rings)]
            for k in range(sides):
                part.faces.new((r1[k], r1[(k + 1) % sides], r2[(k + 1) % sides], r2[k]))
        if not closed:
            part.faces.new(rings[0])
            part.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(part, faces=part.faces[:])
        self.add(part, mat)

    def curved(self, width, height, depth, bend, mat, x=0.0, y=0.0, z=0.0, segments=None):
        """Panel layar melengkung: tepi maju ke arah pengguna dengan jari-jari bend."""
        segments = segments or max(2, math.ceil(width / 0.05))
        part, columns = bmesh.new(), []
        for i in range(segments + 1):
            angle = (x - width / 2 + width * i / segments) / bend
            columns.append([
                part.verts.new(((bend - dz) * math.sin(angle), y + dy, bend - (bend - dz) * math.cos(angle)))
                for dy, dz in ((-height / 2, z - depth / 2), (height / 2, z - depth / 2),
                               (height / 2, z + depth / 2), (-height / 2, z + depth / 2))
            ])
        for a, b in zip(columns, columns[1:]):
            for k in range(4):
                part.faces.new((a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]))
        part.faces.new(columns[0])
        part.faces.new(columns[-1])
        bmesh.ops.recalc_face_normals(part, faces=part.faces[:])
        self.add(part, mat)

    def shell(self, rx, rz, height, thickness, start, end, mat, position=(0, 0, 0), rotation=(0, 0, 0), segments=28, lift=None):
        """Lengkungan tegak mengikuti elips; sudut 0 menghadap +Z (depan). lift(u) menaikkan tepi bawah, u = -1..1."""
        part, columns = bmesh.new(), []
        for i in range(segments + 1):
            angle = start + (end - start) * i / segments
            bottom = -height / 2 + (lift(2 * i / segments - 1) if lift else 0)
            columns.append([
                part.verts.new(((rx + d) * math.sin(angle), y, (rz + d) * math.cos(angle)))
                for y, d in ((bottom, 0), (height / 2, 0), (height / 2, thickness), (bottom, thickness))
            ])
        for a, b in zip(columns, columns[1:]):
            for k in range(4):
                part.faces.new((a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]))
        part.faces.new(columns[0])
        part.faces.new(columns[-1])
        bmesh.ops.recalc_face_normals(part, faces=part.faces[:])
        self.add(part, mat, position, rotation)

    def loft(self, sections, mat, wrap=0.0, power=2.9, sides=72):
        """Kulit di antara penampang superelips (setengah lebar, setengah tinggi, y, z); wrap menarik sisi ke belakang."""
        part, rings = bmesh.new(), []
        for hx, hy, cy, cz in sections:
            ring = []
            for k in range(sides):
                c, s = math.cos(k * math.tau / sides), math.sin(k * math.tau / sides)
                x = hx * math.copysign(abs(c) ** (2 / power), c)
                y = hy * math.copysign(abs(s) ** (2 / power), s)
                ring.append(part.verts.new((x, cy + y, cz - wrap * x * x)))
            rings.append(ring)
        for r1, r2 in zip(rings, rings[1:]):
            for k in range(sides):
                part.faces.new((r1[k], r1[(k + 1) % sides], r2[(k + 1) % sides], r2[k]))
        part.faces.new(rings[0])
        part.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(part, faces=part.faces[:])
        self.add(part, mat)

    def organic(self, blobs, mat, voxel=0.014, smooth=6, ratio=0.3):
        """Melebur bola ("ball", pusat, jari-jari xyz) dan ruas ("limb", a, b, ra, rb) menjadi bentuk halus."""
        part = bmesh.new()

        def ball(center, radii):
            bmesh.ops.create_uvsphere(part, u_segments=20, v_segments=14, radius=1,
                                      matrix=Matrix.Translation(center) @ Matrix.Diagonal((*radii, 1)))

        for kind, *args in blobs:
            if kind == "ball":
                ball(*args)
                continue
            a, b, ra, rb = Vector(args[0]), Vector(args[1]), args[2], args[3]
            matrix = Matrix.Translation((a + b) / 2) @ (b - a).to_track_quat("Z", "Y").to_matrix().to_4x4()
            bmesh.ops.create_cone(part, cap_ends=True, segments=20, radius1=ra, radius2=rb,
                                  depth=(b - a).length, matrix=matrix)
            ball(a, (ra,) * 3)
            ball(b, (rb,) * 3)
        mesh = bpy.data.meshes.new("organic")
        part.to_mesh(mesh)
        part.free()
        obj = bpy.data.objects.new("organic", mesh)
        bpy.context.scene.collection.objects.link(obj)
        remesh = obj.modifiers.new("remesh", "REMESH")
        remesh.mode, remesh.voxel_size = "VOXEL", voxel
        relax = obj.modifiers.new("smooth", "SMOOTH")
        relax.factor, relax.iterations = 0.5, smooth
        obj.modifiers.new("decimate", "DECIMATE").ratio = ratio
        evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
        result = bmesh.new()
        result.from_mesh(evaluated.to_mesh())
        evaluated.to_mesh_clear()
        bpy.data.objects.remove(obj)
        self.add(result, mat)

    def spots(self, tree, marks, mat, lift=0.0016, scales=(0.5, 1), sides=12):
        """Bercak datar yang mengikuti permukaan. Tiap mark: (titik di luar, titik tujuan, setengah panjang, setengah lebar, putaran)."""
        for start, goal, length, width, turn in marks:
            start, goal = Vector(start), Vector(goal)
            hit, normal, _, _ = tree.ray_cast(start, (goal - start).normalized())
            if hit is None:
                continue
            forward = Vector((0, 0, 1)) if abs(normal.z) < 0.9 else Vector((0, 1, 0))
            forward = (forward - normal * forward.dot(normal)).normalized()
            side = normal.cross(forward)
            part, rings = bmesh.new(), []

            def on_surface(u, v):
                point = hit + forward * (u * math.cos(turn) - v * math.sin(turn)) + side * (u * math.sin(turn) + v * math.cos(turn))
                spot, spot_normal, _, _ = tree.find_nearest(point)
                return part.verts.new(spot + spot_normal * lift)

            center = on_surface(0, 0)
            for scale in scales:
                rings.append([on_surface(length * scale * math.cos(k * math.tau / sides), width * scale * math.sin(k * math.tau / sides))
                              for k in range(sides)])
            for k in range(sides):
                j = (k + 1) % sides
                part.faces.new((center, rings[0][k], rings[0][j]))
                for inner, outer in zip(rings, rings[1:]):
                    part.faces.new((inner[k], outer[k], outer[j], inner[j]))
            part.normal_update()
            if sum((face.normal for face in part.faces), Vector()).dot(normal) < 0:
                bmesh.ops.reverse_faces(part, faces=part.faces[:])
            self.add(part, mat)

    def finish(self, weighted=True, sharp_angle=35):
        mesh = bpy.data.meshes.new(self.name)
        self.bm.transform(TO_BLENDER)
        self.bm.to_mesh(mesh)
        self.bm.free()
        for slot in self.slots:
            mesh.materials.append(M[slot])
        mesh.shade_smooth()
        mesh.set_sharp_from_angle(angle=math.radians(sharp_angle))
        obj = bpy.data.objects.new(self.name, mesh)
        obj.location = TO_BLENDER @ self.position
        obj.parent = self.parent
        bpy.context.scene.collection.objects.link(obj)
        if weighted:
            modifier = obj.modifiers.new("normals", "WEIGHTED_NORMAL")
            modifier.keep_sharp = True
        return obj


# ---------------------------------------------------------------- ruangan & meja
room = Model("static_room")
room.box((48, 0.1, 40), "floor", (-4, -0.05, 0))
room.box((48, 16, 0.1), "wall", (-4, 8, -1.24))  # setinggi ini agar tepinya tidak terlihat di HP
for column in range(-15, 6):  # sampai amplop kontak di kiri
    for row in range(4):
        room.box((1.56, 1.26, 0.04), "panel", (0.8 + column * 1.6, 0.68 + row * 1.3, -1.17), bevel=0.012, segments=2)
room.finish()

lights = Model("static_lights")
lights.box((7, 0.02, 0.02), "led_violet", (0, 2.62, -1.14))
for x in (-3.2, 3.2):
    lights.box((0.02, 2.4, 0.02), "led_cyan", (x, 1.3, -1.14))
lights.finish()

desk = Model("static_desk")
desk.box((4.45, 0.05, 1.45), "desk", (0.325, DESK_TOP - 0.025, -0.175), bevel=0.012)
desk.box((0.7, 0.05, 0.9), "desk", (-1.55, DESK_TOP - 0.025, 1.0), bevel=0.012)
for x, z, depth in ((2.45, -0.175, 1.3), (-1.8, -0.175, 1.3)):
    desk.box((0.06, 0.7, depth), "frame", (x, 0.35, z), bevel=0.01)
desk.box((0.6, 0.7, 0.06), "frame", (-1.55, 0.35, 1.38), bevel=0.01)
desk.box((4.1, 0.32, 0.03), "frame", (0.325, 0.53, -0.8), bevel=0.008)
desk.box((3.68, 0.012, 0.012), "led_cyan", (0.66, DESK_TOP - 0.06, 0.53))
desk.box((0.012, 0.012, 0.88), "led_cyan", (-1.22, DESK_TOP - 0.06, 0.99))
# Alas meja, keyboard, mouse
desk.slab((1.15, 0.36, 0.004), 0.02, "mat", (0.24, DESK_TOP + 0.002, 0.27), (-math.pi / 2, 0, 0))
desk.box((0.56, 0.018, 0.19), "dark", (0.08, DESK_TOP + 0.014, 0.27), bevel=0.006)
for row in range(5):
    for key in range(15):
        if row == 4 and 4 <= key <= 9:
            continue
        lit = (row, key) in ((0, 0), (2, 13))
        desk.box((0.03, 0.012, 0.028), "ui_cyan" if lit else "keycap",
                 (0.08 + (key - 7) * 0.0355, DESK_TOP + 0.028, 0.196 + row * 0.0355), bevel=0.004, segments=1)
desk.box((0.208, 0.012, 0.028), "keycap", (0.08 - 0.018, DESK_TOP + 0.028, 0.338), bevel=0.004, segments=1)
desk.box((0.062, 0.034, 0.105), "dark", (0.56, DESK_TOP + 0.021, 0.27), bevel=0.016, segments=5)
desk.box((0.005, 0.006, 0.02), "led_cyan", (0.56, DESK_TOP + 0.037, 0.24))
# Mug
desk.cylinder(0.04, 0.095, "white", (0.62, DESK_TOP + 0.0475, -0.5), bevel=0.004)
desk.cylinder(0.034, 0.002, "coffee", (0.62, DESK_TOP + 0.096, -0.5))
desk.tube([(0.655, 0.825, -0.5), (0.69, 0.82, -0.5), (0.69, 0.78, -0.5), (0.655, 0.775, -0.5)], 0.006, "white")
# PC di bawah meja
desk.box((0.24, 0.5, 0.5), "dark", (2.15, 0.26, -0.3), bevel=0.012)
desk.box((0.2, 0.44, 0.006), "glass", (2.15, 0.27, -0.048), bevel=0.002)
for y in (0.17, 0.37):
    desk.tube([(2.15 + 0.075 * math.cos(a), y + 0.075 * math.sin(a), -0.043)
               for a in (k * math.tau / 12 for k in range(12))], 0.004, "led_violet", closed=True, sides=8)
desk.finish()

# ---------------------------------------------------------------- barang berserakan
def sheet(model, size, mat, position, turn=0.0, curl=0.0):
    """Lembar kertas; curl mengangkat sudutnya."""
    part = bmesh.new()
    bmesh.ops.create_grid(part, x_segments=8, y_segments=8, size=0.5)
    for vert in part.verts:
        u, v = vert.co.x + 0.5, vert.co.y + 0.5
        vert.co = Vector((vert.co.x * size[0], vert.co.y * size[1], curl * (max(0, u + v - 1.35) ** 2 + 0.4 * max(0, 0.5 - u - v) ** 2)))
    # Sisi bawah: kertas terlihat dari dua arah dan ikut membuat bayangan
    bmesh.ops.solidify(part, geom=part.faces[:], thickness=0.0006)
    model.add(part, mat, position, (-math.pi / 2, 0, turn))


mess = Model("static_mess")
TOP = DESK_TOP + 0.001
# Sayap kiri: kertas, buku catatan, pensil
sheet(mess, (0.21, 0.297), "paper", (-1.55, TOP + 0.0015, 0.86), -0.18, 0.05)
for x, y, width in ((-0.02, 0.09, 0.12), (0, 0.06, 0.15), (-0.01, 0.045, 0.13), (0, -0.01, 0.15), (-0.03, -0.025, 0.09)):
    turn = Euler((0, -0.18, 0)).to_matrix()
    mess.box((width, 0.0004, 0.004), "ink", Vector((-1.55, TOP + 0.0026, 0.86)) + turn @ Vector((x, 0, -y)), (0, -0.18, 0))
mess.box((0.15, 0.014, 0.21), "ink", (-1.42, TOP + 0.007, 1.2), (0, 0.35, 0), bevel=0.003)
mess.box((0.142, 0.01, 0.204), "paper", (-1.419, TOP + 0.0072, 1.2), (0, 0.35, 0), bevel=0.001)
aim, middle = Vector((math.cos(1.1), 0, math.sin(1.1))), Vector((-1.44, TOP + 0.018, 1.17))
mess.tube([middle - aim * 0.08, middle, middle + aim * 0.075], 0.0038, "note", sides=6)
mess.tube([middle + aim * 0.075, middle + aim * 0.084], 0.0026, "wood", sides=6)
mess.tube([middle + aim * 0.084, middle + aim * 0.088], 0.0011, "black", sides=6)
# Obeng di dekat Arduino
mess.tube([(-0.885, TOP + 0.011, 0.328), (-0.88, TOP + 0.011, 0.33), (-0.84, TOP + 0.011, 0.35), (-0.81, TOP + 0.01, 0.365)], 0.0105, "wire_red", sides=20)
mess.ball((0.0105,) * 3, "wire_red", (-0.885, TOP + 0.011, 0.328))
mess.ball((0.0105, 0.0095, 0.0105), "black", (-0.81, TOP + 0.0095, 0.365))
mess.tube([(-0.8, TOP + 0.009, 0.37), (-0.7, TOP + 0.003, 0.42)], 0.0025, "silver", sides=8)
# Noda cincin kopi di samping mug
mess.tube([(0.75 + 0.041 * math.cos(0.4 + 0.26 * k), DESK_TOP + 0.0004, -0.4 + 0.041 * math.sin(0.4 + 0.26 * k))
           for k in range(21)], 0.0014, "coffee", sides=6, flat=0.6)
# Buku bertumpuk di ujung kanan meja
for index, (mat, width, turn) in enumerate((("ink", 0.2, 0.1), ("seal", 0.18, -0.12), ("fabric", 0.17, 0.3))):
    y = TOP + 0.014 + index * 0.028
    mess.box((width, 0.026, 0.25), mat, (1.75, y, -0.62), (0, turn, 0), bevel=0.003)
    mess.box((width - 0.008, 0.02, 0.252), "paper", (1.752, y, -0.62), (0, turn, 0), bevel=0.001)
mess.finish()


# ---------------------------------------------------------------- perangkat
kinect = Model("mesh_kinect", (0, 1.635, -0.6))
kinect.box((0.42, 0.062, 0.09), "dark", bevel=0.014)
kinect.box((0.4, 0.046, 0.01), "glass", (0, 0, 0.043), bevel=0.004)
for x, radius in ((-0.13, 0.019), (0.0, 0.016), (0.07, 0.019)):
    kinect.cylinder(radius, 0.008, "silver", (x, 0, 0.05), "Z", bevel=0.002)
    kinect.cylinder(radius * 0.72, 0.006, "glass", (x, 0, 0.053), "Z", bevel=0.002)
kinect.box((0.012, 0.012, 0.004), "led_green", (0.165, 0, 0.049), bevel=0.0015)
kinect.cylinder(0.022, 0.03, "dark", (0, -0.043, 0), bevel=0.002)
kinect.box((0.13, 0.02, 0.085), "dark", (0, -0.062, 0), bevel=0.008)
kinect.finish()

leap = Model("mesh_leap_motion", (-0.5, 0.763, 0.2))
leap.slab((0.2, 0.075, 0.02), 0.022, "silver", rotation=(-math.pi / 2, 0, 0), bevel=0.004)
leap.slab((0.19, 0.065, 0.004), 0.018, "glass", (0, 0.011, 0), (-math.pi / 2, 0, 0))
for x in (-0.055, 0, 0.055):
    leap.cylinder(0.006, 0.002, "led_red" if x == 0 else "black", (x, 0.0135, 0), sides=20)
leap.box((0.026, 0.005, 0.003), "led_green", (0, 0, 0.038))
# Kabel berjalan di atas meja lalu turun di tepi belakang (z dunia -0.9)
leap.box((0.022, 0.012, 0.016), "black", (-0.105, 0, 0), bevel=0.003)
leap.tube([(-0.11, 0, 0), (-0.135, -0.006, -0.04), (-0.14, -0.009, -0.3), (-0.12, -0.009, -0.7),
           (-0.11, -0.009, -1.08), (-0.11, -0.03, -1.112), (-0.11, -0.35, -1.112)], 0.0035, "black")
leap.finish()

arduino = Model("mesh_arduino", (-1.15, 0.757, 0))
arduino.slab((0.3, 0.21, 0.008), 0.012, "pcb", rotation=(-math.pi / 2, 0, 0))
arduino.box((0.075, 0.042, 0.055), "silver", (-0.135, 0.025, -0.055), bevel=0.004)
# Colokan USB di sisi kiri papan, kabelnya turun di tepi belakang meja
arduino.box((0.05, 0.024, 0.03), "black", (-0.19, 0.025, -0.055), bevel=0.004)
arduino.tube([(-0.21, 0.025, -0.055), (-0.245, 0.02, -0.06), (-0.285, -0.002, -0.12), (-0.29, -0.003, -0.35),
              (-0.27, -0.003, -0.65), (-0.27, -0.003, -0.88), (-0.27, -0.025, -0.912), (-0.27, -0.35, -0.912)], 0.0045, "wire_blue")
arduino.box((0.07, 0.04, 0.045), "black", (-0.125, 0.024, 0.06), bevel=0.004)
arduino.box((0.13, 0.014, 0.034), "black", (0.055, 0.013, 0.035), bevel=0.002)
for i in range(12):
    for z in (0.0155, 0.0545):
        arduino.box((0.004, 0.008, 0.006), "silver", (-0.004 + i * 0.0107, 0.008, z), bevel=0.0008, segments=1)
for z, start, pins in ((-0.092, -0.055, 17), (0.092, -0.015, 13)):
    arduino.box((pins * 0.0118, 0.028, 0.013), "black", (start + pins * 0.0059, 0.018, z), bevel=0.001, segments=1)
    for i in range(pins):
        arduino.box((0.005, 0.001, 0.005), "gold", (start + 0.0059 + i * 0.0118, 0.0325, z))
arduino.cylinder(0.011, 0.012, "silver", (-0.04, 0.01, 0.0), bevel=0.002)
arduino.cylinder(0.009, 0.02, "silver", (-0.065, 0.014, 0.045), bevel=0.002)
arduino.cylinder(0.009, 0.02, "silver", (-0.065, 0.014, 0.02), bevel=0.002)
arduino.box((0.01, 0.006, 0.007), "led_green", (0.03, 0.007, -0.05), bevel=0.0015)
arduino.box((0.01, 0.006, 0.007), "led_red", (0.055, 0.007, -0.05), bevel=0.0015)
arduino.box((0.24, 0.022, 0.14), "white", (0.32, 0.004, 0.02), bevel=0.004)
for column in range(20):
    for row in range(10):
        arduino.box((0.0045, 0.001, 0.0045), "dark",
                    (0.32 + (column - 9.5) * 0.0112, 0.0152, 0.02 + (row - 4.5) * 0.0115 + (0.004 if row > 4 else -0.004)))
for wire, (start, end, lift) in {
    "wire_red": ((0.0217, 0.024, -0.092), (0.2584, 0.006, -0.0318), 0.09),
    "wire_yellow": ((0.0807, 0.024, -0.092), (0.3256, 0.006, -0.0088), 0.075),
    "wire_green": ((0.0972, 0.024, 0.092), (0.3032, 0.006, 0.0603), 0.06),
}.items():
    a, b = Vector(start), Vector(end)
    arduino.tube([a, a.lerp(b, 0.15) + Vector((0, lift * 0.75, 0)), a.lerp(b, 0.5) + Vector((0, lift, 0)),
                  a.lerp(b, 0.88) + Vector((0, lift * 0.6, 0)), b], 0.0032, wire)
for x, led in ((0.37, "led_red"), (0.4, "led_green")):
    arduino.cylinder(0.007, 0.018, led, (x, 0.03, 0.02), top=0.005, bevel=0.002, sides=20)
arduino.finish()

table = Model("mesh_interactive_table", (1.75, 0.782, 1.7))
table.slab((1.3, 0.8, 0.07), 0.05, "frame", (0, -0.036, 0), (-math.pi / 2, 0, 0), bevel=0.01)
table.slab((1.2, 0.7, 0.004), 0.025, "table_screen", (0, 0, 0), (-math.pi / 2, 0, 0))
table.slab((1.24, 0.74, 0.008), 0.045, "led_cyan", (0, -0.076, 0), (-math.pi / 2, 0, 0))
table.box((0.44, 0.64, 0.3), "frame", (0, -0.4, 0), bevel=0.03)
table.slab((0.8, 0.52, 0.04), 0.06, "frame", (0, -0.762, 0), (-math.pi / 2, 0, 0), bevel=0.01)
for x in (-0.4, 0, 0.4):
    for z in (-0.25, 0.25):
        table.box((0.05, 0.0006, 0.002), "ui_dim", (x, 0.0024, z))
        table.box((0.002, 0.0006, 0.05), "ui_dim", (x, 0.0024, z))
# Posisi puck harus sama dengan PUCKS di DeskScene.tsx (cincin animasinya digambar di sana).
for (x, z), accent in (((-0.36, 0.08), "ui_cyan"), ((0.08, -0.18), "ui_violet"), ((0.38, 0.16), "ui_cyan")):
    table.cylinder(0.055, 0.05, "silver", (x, 0.028, z), bevel=0.008, sides=48)
    table.cylinder(0.04, 0.004, "dark", (x, 0.054, z), sides=40)
    table.cylinder(0.014, 0.004, accent, (x, 0.0565, z), sides=24)
table.finish()

monitor = Model("mesh_monitor", (0, 1.25, -0.6))
monitor.curved(1.3, 0.6, 0.03, 2.2, "dark")
monitor.curved(1.265, 0.56, 0.004, 2.2, "screen", z=0.0165)
# Isi ketiga layar (dua monitor dan ponsel) digambar di AnimatedScreens.tsx; samakan ukuran dan posisinya.
monitor.box((0.07, 0.3, 0.035), "frame", (0, -0.33, -0.05), bevel=0.01)
monitor.box((0.2, 0.14, 0.04), "frame", (0, -0.05, -0.035), bevel=0.01)
monitor.slab((0.4, 0.24, 0.014), 0.04, "frame", (0, -0.493, 0), (-math.pi / 2, 0, 0), bevel=0.004)
# Monitor kedua di kiri, menghadap ke tengah
second = {"rotation": (0, 0.42, 0)}
turn = Euler(second["rotation"]).to_matrix()
origin = Vector((-1.08, -0.03, 0.1))
for size, mat, offset in (
    ((0.72, 0.42, 0.028), "dark", (0, 0, 0)),
    ((0.695, 0.395, 0.003), "screen_violet", (0, 0, 0.0145)),
    ((0.05, 0.3, 0.03), "frame", (0, -0.28, -0.04)),
    ((0.28, 0.014, 0.18), "frame", (0, -0.463, -0.01)),
):
    monitor.box(size, mat, origin + turn @ Vector(offset), bevel=0.006 if size[2] > 0.01 else 0, **second)
monitor.finish()

phone = Model("mesh_mobile", (0.95, 0.95, -0.1))  # hanya dudukan; ponselnya dua bagian di bawah
tilt = (-0.25, 0, 0)
phone.box((0.08, 0.01, 0.075), "silver", (0, -0.147, 0.03), bevel=0.003)
phone.box((0.08, 0.014, 0.006), "silver", (0, -0.14, 0.066), bevel=0.002)
phone.box((0.045, 0.2, 0.008), "silver", (0, -0.1, -0.012), tilt, bevel=0.003)
phone.slab((0.13, 0.13, 0.012), 0.03, "silver", (0, -0.193, 0), (-math.pi / 2, 0, 0), bevel=0.003)
phone.finish()

# Ponsel lipat tanpa merek, proporsi 161 x 124 mm saat terbuka. Titik asal kedua bagian di engsel, layar dalam
# menghadap +Z. FoldPhone.tsx memutar fold_cover pada sumbu Y; ukurannya harus sama dengan di sana.
FOLD_W, FOLD_H, FOLD_T = 0.153, 0.235, 0.0095
for name, side in (("fold_base", 1), ("fold_cover", -1)):
    half = Model(name)
    half.slab((FOLD_W, FOLD_H, FOLD_T), 0.02, "silver", (side * FOLD_W / 2, 0, -FOLD_T / 2), bevel=0.002, side=side)
    half.slab((FOLD_W - 0.002, FOLD_H - 0.004, 0.001), 0.018, "black", (side * (FOLD_W / 2 - 0.001), 0, 0), side=side)
    half.slab((FOLD_W - 0.004, FOLD_H - 0.004, 0.001), 0.018, "dark" if side > 0 else "black",
              (side * FOLD_W / 2, 0, -FOLD_T), side=side)
    half.cylinder(0.0046, FOLD_H - 0.001, "silver", (0, 0, -0.0049), sides=20)
    if side > 0:  # tombol dan kamera belakang
        half.box((0.003, 0.034, 0.004), "silver", (FOLD_W, 0.045, -FOLD_T / 2), bevel=0.001)
        half.slab((0.036, 0.078, 0.005), 0.016, "dark", (0.123, 0.066, -FOLD_T - 0.002), bevel=0.0015)
        for y in (0.084, 0.048):
            half.cylinder(0.0125, 0.004, "silver", (0.123, y, -FOLD_T - 0.0055), axis="Z", sides=28)
            half.cylinder(0.0105, 0.004, "glass", (0.123, y, -FOLD_T - 0.006), axis="Z", sides=28)
    half.finish()

# ---------------------------------------------------------------- Meta Quest 3
vr = Model("mesh_vr", (1.45, 0.95, 0))
WRAP = 2.2  # lengkung faceplate ke samping
FACE_Z = 0.062
vr.loft([(0.128, 0.062, 0, -0.012), (0.143, 0.075, 0, 0.008), (0.147, 0.079, 0, 0.032), (0.146, 0.0785, 0, 0.046),
         (0.1425, 0.0755, 0, 0.055), (0.1385, 0.0715, 0, 0.0575)], "white", WRAP)
vr.loft([(0.139, 0.072, 0, 0.05), (0.139, 0.072, 0, 0.0578)], "gray", WRAP)
vr.loft([(0.1372, 0.0702, 0, 0.05), (0.1372, 0.0702, 0, 0.0588), (0.1355, 0.0685, 0, 0.0605), (0.131, 0.064, 0, 0.0615)]
        + [(0.131 * k, 0.064 * k, 0, FACE_Z) for k in (0.85, 0.65, 0.45, 0.25, 0.08)], "white", WRAP)


def on_face(size, radius, mat, x, y, lift, **options):
    """Menempelkan lempeng pada faceplate, mengikuti arah lengkungnya."""
    angle = math.atan(2 * WRAP * x)
    normal = Vector((math.sin(angle), 0, math.cos(angle)))
    vr.slab(size, radius, mat, Vector((x, y, FACE_Z - WRAP * x * x)) + normal * lift, (0, angle, 0), **options)


for x in (-0.056, 0, 0.056):  # dua kamera RGB + pelacak, sensor kedalaman di tengah
    on_face((0.029, 0.054, 0.007), 0.0144, "white", x, -0.03, 0.001, bevel=0.0018)
    on_face((0.023, 0.048, 0.007), 0.0114, "glass", x, -0.03, 0.0016)
    if x:
        for y in (-0.0185, -0.0415):
            on_face((0.0155, 0.0155, 0.001), 0.0077, "dark", x, y, 0.0053)
            on_face((0.0085, 0.0085, 0.001), 0.0042, "gray", x, y, 0.0059)
            on_face((0.0055, 0.0055, 0.001), 0.0027, "black", x, y, 0.0064)
    else:
        on_face((0.021, 0.02, 0.001), 0.007, "dark", 0, -0.018, 0.0053)
vr.tube([(0.0095 * math.sin(t), 0.047 + 0.0052 * math.sin(2 * t), FACE_Z + 0.0002)
         for t in (k * math.tau / 16 for k in range(16))], 0.0009, "silver", closed=True, sides=6)
# Kamera pelacak di sudut bawah kiri-kanan
for side in (-1, 1):
    spot, normal = Vector((side * 0.1275, -0.0535, -0.004)), Vector((side * 0.65, -0.757, 0))
    vr.tube([spot - normal * 0.006, spot + normal * 0.0012], 0.0085, "gray", sides=20)
    vr.tube([spot - normal * 0.006, spot + normal * 0.002], 0.0062, "glass", sides=20)
# Bantalan wajah: dua cuping bawah dengan celah hidung di tengah
vr.organic([("ball", (0, 0.012, -0.045), (0.128, 0.056, 0.042))]
           + [("ball", (side * 0.077, -0.045, -0.042), (0.057, 0.056, 0.046)) for side in (-1, 1)],
           "cushion", voxel=0.007, smooth=5)
# Lengan strap kaku, engsel, lalu strap kain: belakang, lengkung samping, dan tengah
for side in (-1, 1):
    vr.slab((0.14, 0.05, 0.012), 0.022, "white", (side * 0.146, 0.012, -0.062), (0, math.pi / 2, 0), bevel=0.004)
    vr.cylinder(0.007, 0.004, "silver", (side * 0.153, 0.014, -0.022), "X", bevel=0.001, sides=20)
    vr.box((0.015, 0.05, 0.012), "white", (side * 0.147, 0.008, -0.13), bevel=0.004)
vr.tube([(0.147, 0.008, -0.125), (0.14, 0.002, -0.17), (0.09, -0.012, -0.235), (0, -0.018, -0.262),
         (-0.09, -0.012, -0.235), (-0.14, 0.002, -0.17), (-0.147, 0.008, -0.125)], 0.003, "strap", flat=7)
vr.tube([(-0.148, 0.02, -0.105), (-0.143, 0.075, -0.108), (-0.095, 0.125, -0.112), (0, 0.143, -0.115),
         (0.095, 0.125, -0.112), (0.143, 0.075, -0.108), (0.148, 0.02, -0.105)], 0.017, "strap", sides=12, flat=0.16)
vr.tube([(0, 0.066, 0.014), (0, 0.1, 0.011), (0, 0.138, -0.03), (0, 0.148, -0.11), (0, 0.115, -0.205),
         (0, 0.045, -0.255), (0, -0.018, -0.264)], 0.003, "strap", flat=7.5)
vr.box((0.034, 0.05, 0.012), "white", (0, -0.016, -0.265), bevel=0.004)
# Stand
vr.box((0.045, 0.14, 0.03), "frame", (0, -0.125, -0.03), bevel=0.008)
vr.slab((0.24, 0.18, 0.014), 0.04, "frame", (0, -0.193, -0.02), (-math.pi / 2, 0, 0), bevel=0.004)
vr.box((0.1, 0.004, 0.004), "led_cyan", (0, -0.19, 0.072))

LETTERS = {  # goresan pada bidang tombol, y ke arah atas huruf
    "A": [((-0.6, -1), (0, 1)), ((0, 1), (0.6, -1)), ((-0.35, -0.25), (0.35, -0.25))],
    "B": [((-0.5, -1), (-0.5, 1)), ((-0.5, 1), (0.4, 0.75), (0.35, 0.15), (-0.5, 0)), ((-0.5, 0), (0.55, -0.2), (0.5, -0.85), (-0.5, -1))],
    "X": [((-0.6, -1), (0.6, 1)), ((-0.6, 1), (0.6, -1))],
    "Y": [((-0.6, 1), (0, 0)), ((0.6, 1), (0, 0)), ((0, 0), (0, -1))],
}


def touch_plus(side, matrix):
    """Controller Touch Plus; dibuat dengan pelat menghadap +Y dan gagang ke +Z, lalu dipindahkan."""
    first, r = len(vr.bm.verts), 0.047
    vr.cylinder(r, 0.009, "gray", bevel=0.0035, sides=48)
    vr.organic([("ball", (0, -0.013, 0), (0.0455, 0.013, 0.0455)), ("ball", (0, -0.022, 0.004), (0.036, 0.018, 0.036)),
                ("limb", (side * 0.004, -0.028, 0.02), (side * 0.004, -0.05, 0.115), 0.0245, 0.0185)],
               "white", voxel=0.004, smooth=4, ratio=0.35)
    vr.organic([("ball", (0, -0.034, -0.024), (0.017, 0.017, 0.02))], "white", voxel=0.004, smooth=2)
    vr.organic([("limb", (-side * 0.021, -0.032, 0.05), (-side * 0.021, -0.036, 0.07), 0.0085, 0.0085)], "white", voxel=0.003, smooth=2)
    for letter, x, z in zip("BA" if side > 0 else "YX", (-0.25, 0.0), (-0.21, 0.2)):
        x, z = side * x * r, z * r
        vr.cylinder(0.0072, 0.005, "black", (x, 0.005, z), bevel=0.001, sides=24)
        for stroke in LETTERS[letter]:
            vr.tube([(x + px * 0.0035, 0.0077, z - py * 0.0035) for px, py in stroke], 0.0004, "paper", sides=4)
    x, z = side * 0.42 * r, -0.25 * r
    vr.cylinder(0.0115, 0.004, "black", (x, 0.005, z), bevel=0.001)
    vr.cylinder(0.0045, 0.01, "black", (x, 0.01, z), sides=16)
    vr.cylinder(0.0095, 0.0045, "dark", (x, 0.0165, z), bevel=0.0015)
    vr.cylinder(0.0062, 0.003, "gray", (side * 0.48 * r, 0.0045, 0.32 * r), bevel=0.0008, sides=24)
    vr.bm.verts.ensure_lookup_table()
    bmesh.ops.transform(vr.bm, matrix=matrix, verts=vr.bm.verts[first:])


for side in (-1, 1):  # bersandar pada dudukan kecil di depan headset
    vr.box((0.05, 0.075, 0.03), "frame", (side * 0.105, -0.163, 0.125), (-0.35, 0, 0), bevel=0.006)
    touch_plus(side, Matrix.Translation((side * 0.105, -0.077, 0.15)) @ Euler((0.6, side * -0.15, 0)).to_matrix().to_4x4())
vr.finish()

hololens = Model("mesh_hololens", (2.05, 0.95, 0))
BROW, POD = math.radians(66), math.radians(50)
# Lingkar kepala tipis, bantalan dalam, dan pod baterai di belakang
hololens.shell(0.092, 0.109, 0.022, 0.009, -math.pi, math.pi, "cushion", (0, 0.03, 0), segments=64)
hololens.shell(0.084, 0.101, 0.03, 0.008, -math.pi, math.pi, "fabric", (0, 0.03, 0), segments=64)
for grow, height in ((0.0, 0.062), (0.008, 0.054), (0.014, 0.04)):
    hololens.shell(0.099 + grow, 0.116 + grow, height, 0.012, math.pi - POD + grow * 6, math.pi + POD - grow * 6, "cushion", (0, 0.026, 0))
hololens.cylinder(0.017, 0.014, "dark", (0, 0.026, -0.144), "Z", bevel=0.003)
# Rumah sensor di dahi: menebal di tengah, dengan strip kaca hitam dan kamera
hololens.shell(0.1, 0.118, 0.044, 0.018, -BROW, BROW, "cushion", (0, 0.034, 0), segments=40, lift=lambda u: 0.02 * abs(u) ** 3)
hololens.shell(0.1175, 0.1355, 0.02, 0.0025, -BROW * 0.82, BROW * 0.82, "glass", (0, 0.037, 0), segments=36)
for angle in (-0.85, -0.6, 0.0, 0.6, 0.85):
    point = Vector((0.1185 * math.sin(angle), 0.037, 0.1365 * math.cos(angle)))
    normal = Vector((math.sin(angle), 0, math.cos(angle)))
    size = 0.0085 if angle == 0 else 0.0068
    hololens.tube([point, point + normal * 0.004], size, "gray", sides=20)
    hololens.tube([point, point + normal * 0.005], size * 0.68, "black", sides=20)
# Visor tembus pandang: sudut bawah membulat dan celah hidung
hololens.shell(0.109, 0.127, 0.088, 0.0025, -BROW, BROW, "visor", (0, -0.026, 0), segments=56,
               lift=lambda u: 0.055 * abs(u) ** 5 + 0.026 * math.exp(-((u / 0.13) ** 2)))
for side in (-1, 1):  # lensa pandu gelombang di balik visor
    hololens.slab((0.05, 0.036, 0.003), 0.008, "screen", (side * 0.034, -0.02, 0.104), (0, side * 0.2, 0))
    hololens.box((0.034, 0.002, 0.001), "ui_cyan", (side * 0.034, -0.014, 0.1062), (0, side * 0.2, 0))
    hololens.box((0.022, 0.002, 0.001), "ui_cyan", (side * 0.034, -0.022, 0.1062), (0, side * 0.2, 0))
# Strap atas dari dahi ke belakang
hololens.tube([(0, 0.05, 0.112), (0, 0.082, 0.104), (0, 0.122, 0.045), (0, 0.128, -0.03), (0, 0.095, -0.1), (0, 0.045, -0.122)], 0.003, "fabric", flat=5)
hololens.cylinder(0.018, 0.15, "frame", (0, -0.115, -0.02), bevel=0.003)
hololens.cylinder(0.06, 0.03, "frame", (0, -0.035, -0.02), top=0.045, bevel=0.006)
hololens.slab((0.2, 0.17, 0.014), 0.04, "frame", (0, -0.193, 0), (-math.pi / 2, 0, 0), bevel=0.004)
hololens.box((0.09, 0.004, 0.004), "led_violet", (0, -0.19, 0.087))
hololens.finish()

# Kubus hologram di atas alas, di samping HoloLens. Gedung hologramnya digambar di HoloCube.tsx.
cube = Model("mesh_holo_cube", (2.95, 0.99, -0.15))
cube.box((0.4, 0.72, 0.36), "frame", (0, -0.63, 0), bevel=0.01)
cube.box((0.36, 0.006, 0.006), "led_cyan", (0, -0.3, 0.182))
cube.box((0.36, 0.05, 0.32), "black", (0, -0.25, 0), bevel=0.004)
cube.box((0.48, 0.1, 0.42), "dark", (0, -0.18, 0), bevel=0.006)
cube.box((0.48, 0.045, 0.42), "dark", (0, 0.2175, 0), bevel=0.006)
for side in (-1, 1):
    cube.box((0.022, 0.34, 0.42), "dark", (side * 0.229, 0.035, 0), bevel=0.004)
cube.box((0.43, 0.002, 0.38), "black", (0, -0.129, 0))
cube.box((0.43, 0.003, 0.45), "holo_glass", (0, 0.035, 0), (math.radians(41), 0, 0))  # kaca pemantul miring
cube.finish()

# Layar dinding: isinya digambar shader di LidarWall.tsx, yang memakai ukuran 2.56 x 1.4 ini
wall = Model("mesh_interactive_wall", (4.7, 1.5, -1.12))
wall.box((2.6, 1.44, 0.05), "black", bevel=0.004)
for side in (-1, 1):
    wall.box((2.8, 0.12, 0.09), "dark", (0, side * 0.76, 0.01), bevel=0.008)
    wall.box((0.12, 1.4, 0.09), "dark", (side * 1.34, 0, 0.01), bevel=0.008)
wall.box((2.7, 0.012, 0.03), "led_cyan", (0, -0.828, 0))
# Sensor LiDAR kotak di tengah bingkai atas, memindai bidang tepat di depan layar
wall.box((0.15, 0.085, 0.1), "frame", (0, 0.765, 0.085), bevel=0.01)
wall.box((0.06, 0.022, 0.004), "black", (0, 0.775, 0.136), bevel=0.0015)
wall.box((0.07, 0.006, 0.05), "led_cyan", (0, 0.721, 0.09))
wall.finish()

# ---------------------------------------------------------------- kursi & avatar
SEAT = (0.1, 0, 0.95)  # menghadap meja (-Z)
chair = Model("static_chair", SEAT)
chair.box((0.5, 0.075, 0.48), "dark", (0, 0.42, 0.06), bevel=0.03, segments=5)
chair.box((0.46, 0.52, 0.065), "dark", (0, 0.79, 0.33), (0.12, 0, 0), bevel=0.03, segments=5)
chair.box((0.3, 0.36, 0.01), "fabric", (0, 0.79, 0.366), (0.12, 0, 0), bevel=0.004)
for side in (-1, 1):
    chair.box((0.008, 0.4, 0.008), "led_violet", (side * 0.18, 0.79, 0.3695), (0.12, 0, 0))
    chair.box((0.03, 0.24, 0.05), "frame", (side * 0.28, 0.53, 0.08), bevel=0.008)
    chair.box((0.065, 0.03, 0.26), "dark", (side * 0.28, 0.655, 0.04), bevel=0.012)
chair.box((0.07, 0.3, 0.03), "frame", (0, 0.52, 0.34), (0.12, 0, 0), bevel=0.008)
chair.box((0.07, 0.03, 0.3), "frame", (0, 0.385, 0.2), bevel=0.008)
chair.cylinder(0.03, 0.3, "silver", (0, 0.25, 0.06))
chair.cylinder(0.05, 0.05, "frame", (0, 0.1, 0.06), bevel=0.008)
for i in range(5):
    angle = i * math.tau / 5 + 0.3
    dx, dz = math.sin(angle), math.cos(angle)
    chair.box((0.045, 0.03, 0.27), "frame", (dx * 0.15, 0.085, 0.06 + dz * 0.15), (0, angle, 0), bevel=0.008)
    chair.cylinder(0.03, 0.04, "black", (dx * 0.28, 0.03, 0.06 + dz * 0.28), "X", bevel=0.006, sides=20)
chair.finish()

# Bergaya kartun: kepala besar, rambut jabrik, headphone. Lengan bawah, tangan, jari, mata, dan
# kepala adalah objek terpisah dengan origin di sendinya; Avatar.tsx yang menggerakkannya.
NECK = Vector((0, 1.05, 0.0))
avatar = Model("avatar_body", SEAT)
shirt = [("ball", (0, 0.9, 0.02), (0.15, 0.15, 0.108)), ("ball", (0, 0.68, 0.045), (0.145, 0.19, 0.118)),
         ("limb", (-0.125, 0.985, 0.012), (0.125, 0.985, 0.012), 0.062, 0.062)]
pants = [("ball", (0, 0.53, 0.06), (0.165, 0.085, 0.14))]
sleeves = []
JOINTS = {side: (Vector((side * 0.165, 0.985, 0.01)), Vector((side * 0.24, 0.805, -0.17)), Vector((side * 0.115, 0.832, -0.53)))
          for side in (-1, 1)}
for side, (shoulder, elbow, wrist) in JOINTS.items():
    shirt.append(("limb", shoulder, shoulder.lerp(elbow, 0.55), 0.066, 0.07))  # lengan pendek
    sleeves.append(("limb", shoulder.lerp(elbow, 0.4), elbow, 0.055, 0.05))
    pants += [("limb", (side * 0.09, 0.53, 0.0), (side * 0.13, 0.535, -0.42), 0.082, 0.062),
              ("limb", (side * 0.13, 0.535, -0.42), (side * 0.13, 0.12, -0.45), 0.06, 0.044)]
    avatar.box((0.1, 0.08, 0.25), "white", (side * 0.13, 0.044, -0.5), bevel=0.034, segments=5)
avatar.organic(shirt, "shirt", voxel=0.011, smooth=5)
avatar.organic(sleeves, "sleeve", voxel=0.01, smooth=3)
avatar.organic(pants, "pants")
avatar.cylinder(0.066, 0.055, "shirt", NECK + Vector((0, 0.002, 0.004)), top=0.058, bevel=0.008, sides=40)
avatar.finish(sharp_angle=60)

for side, (_, elbow, wrist) in JOINTS.items():
    tag = "L" if side < 0 else "R"
    reach = wrist - elbow
    forearm = Model(f"avatar_forearm_{tag}", Vector(SEAT) + elbow)
    forearm.organic([("limb", (0, 0, 0), reach * 0.93, 0.05, 0.037)], "sleeve", voxel=0.008, smooth=3, ratio=0.15)
    for k in range(5):  # manset rajut
        forearm.tube([reach * (0.85 + k * 0.03), reach * (0.874 + k * 0.03)], 0.043 if k % 2 else 0.041, "sleeve", sides=28)
    forearm = forearm.finish(sharp_angle=60)

    hand = Model(f"avatar_hand_{tag}", reach, forearm)
    hand.organic([("limb", reach * -0.12, (-side * 0.004, 0.002, -0.03), 0.027, 0.029),
                  ("ball", (-side * 0.006, 0.0, -0.066), (0.044, 0.02, 0.042))], "skin", voxel=0.0055, smooth=4)
    hand = hand.finish(sharp_angle=60)
    for finger in range(4):
        # Dari kelingking (luar) ke telunjuk (dalam)
        knuckle = (side * (0.027 - finger * 0.0215) - side * 0.006, -0.004, -0.094 - (0, 0.007, 0.009, 0.005)[finger])
        digit = Model(f"avatar_finger_{tag}{finger}", knuckle, hand)
        digit.organic([("limb", (0, 0, 0.012), (0, 0.007, -0.022), 0.0125, 0.0118),
                       ("limb", (0, 0.007, -0.022), (0, -0.026, -0.047), 0.0118, 0.0095)], "skin", voxel=0.0038, smooth=3, ratio=0.14)
        digit.finish(sharp_angle=60)
    thumb = Model(f"avatar_finger_{tag}4", (-side * 0.036, -0.004, -0.045), hand)
    thumb.organic([("limb", (side * 0.012, 0, 0.01), (-side * 0.016, -0.004, -0.02), 0.0135, 0.0125),
                   ("limb", (-side * 0.016, -0.004, -0.02), (-side * 0.018, -0.022, -0.045), 0.0125, 0.01)], "skin", voxel=0.0038, smooth=3, ratio=0.14)
    thumb.finish(sharp_angle=60)

head = Model("avatar_head", Vector(SEAT) + NECK)
head.organic([("limb", (0, -0.04, 0.0), (0, 0.05, -0.004), 0.046, 0.046), ("ball", (0, 0.19, 0), (0.165, 0.16, 0.158)),
              ("ball", (0, 0.112, -0.03), (0.13, 0.086, 0.116)), ("ball", (0, 0.122, -0.158), (0.019, 0.017, 0.024))],
             "skin", voxel=0.0075, smooth=5)
for side in (-1, 1):
    head.slab((0.062, 0.017, 0.016), 0.007, "hair", (side * 0.068, 0.243, -0.143), (0.25, -side * 0.42, side * 0.07), bevel=0.004)
head.tube([(-0.036, 0.086, -0.13), (-0.018, 0.078, -0.137), (0.004, 0.076, -0.139), (0.024, 0.081, -0.137), (0.042, 0.092, -0.129)], 0.0028, "mouth", sides=8)
# Rambut: alas lalu helai tebal yang memancar dari ubun-ubun
head.organic([("ball", (0, 0.235, 0.022), (0.17, 0.135, 0.158)), ("ball", (0, 0.16, 0.05), (0.162, 0.115, 0.125))], "hair", voxel=0.009, smooth=3)
CROWN = Vector((0, 0.215, 0.012))


def lock(azimuth, elevation, length, width=0.036, droop=0.5, swirl=0.35):
    """Satu helai: pangkal di kulit kepala, ujung meruncing dan terkulai. Azimut 0 menghadap wajah (-Z)."""
    def at(radius, a, e):
        return CROWN + Vector((math.sin(a) * math.cos(e), math.sin(e), -math.cos(a) * math.cos(e))) * radius
    points = [at(0.125, azimuth, elevation), at(0.168, azimuth + swirl * 0.4, elevation - droop * 0.25),
              at(0.178 + length * 0.5, azimuth + swirl * 0.75, elevation - droop * 0.65), at(0.17 + length, azimuth + swirl, elevation - droop)]
    radii = (width, width * 0.95, width * 0.68, width * 0.2)
    head.organic([("limb", points[k], points[k + 1], radii[k], radii[k + 1]) for k in range(3)], "hair", voxel=0.0075, smooth=3, ratio=0.12)


for k in range(6):
    lock(k * math.tau / 6 + 0.2, 1.12, 0.05, 0.04, 0.55)
for k in range(11):
    front = math.cos(k * math.tau / 11) > 0.55
    lock(k * math.tau / 11, 0.72, 0.022 if front else 0.05, 0.036, 0.4 if front else 0.6, 0.3)
for azimuth in (1.05, -1.2, 2.15, 2.6, 3.05, 3.5, 3.95):
    lock(azimuth, 0.18, 0.03, 0.036, 0.65, 0.2)
lock(-0.15, 1.3, 0.1, 0.042, 0.35, 0.5)
lock(0.35, 1.0, 0.1, 0.038, 0.35, 0.3)
# Headphone
for side in (-1, 1):
    head.cylinder(0.064, 0.04, "black", (side * 0.176, 0.165, 0.008), "X", bevel=0.014, sides=40)
    head.cylinder(0.058, 0.03, "silver", (side * 0.196, 0.165, 0.008), "X", bevel=0.004, sides=40)
    head.cylinder(0.053, 0.03, "dark", (side * 0.204, 0.165, 0.008), "X", bevel=0.008, sides=40)
    head.cylinder(0.03, 0.006, "orange", (side * 0.22, 0.165, 0.008), "X", bevel=0.002, sides=32)
    head.box((0.02, 0.075, 0.036), "silver", (side * 0.198, 0.245, 0.008), (0, 0, side * 0.12), bevel=0.006)
band = [(-0.196, 0.27, 0.008), (-0.165, 0.355, 0.008), (-0.09, 0.405, 0.008), (0, 0.42, 0.008),
        (0.09, 0.405, 0.008), (0.165, 0.355, 0.008), (0.196, 0.27, 0.008)]
head.tube(band, 0.022, "dark", sides=16, flat=0.42)
head.tube([(x * 1.03, y + 0.008, z) for x, y, z in band], 0.013, "silver", sides=12, flat=0.4)
head = head.finish(sharp_angle=60)
# Mata terpisah agar bisa berkedip (skala Y)
eyes = Model("avatar_eyes", (0, 0.172, 0), head)
for side in (-1, 1):
    x = side * 0.064
    eyes.ball((0.037, 0.046, 0.034), "white", (x, 0, -0.118))
    eyes.ball((0.0225, 0.0285, 0.01), "iris", (x - side * 0.004, -0.001, -0.1455))
    eyes.ball((0.0135, 0.0175, 0.007), "black", (x - side * 0.004, -0.001, -0.1505))
    eyes.ball((0.0055, 0.0065, 0.003), "paper", (x - side * 0.004 + 0.007, 0.011, -0.1565))
eyes.finish(sharp_angle=60)

# ---------------------------------------------------------------- kucing
# Bergaya serval: telinga besar berjambul, bintik cokelat, ekor bergelang. Menghadap +Z, telapak di y = 0.
# Kepala, telinga, mata, paha, betis, telapak, dan ruas ekor terpisah dengan origin di sendinya;
# catGait.ts menggerakkan kaki, catEars.ts mensimulasikan kain telinga.
rng = random.Random(7)
cat = Model("cat_body")
cat.organic([("ball", (0, 0.275, 0.115), (0.07, 0.085, 0.088)), ("ball", (0, 0.29, -0.12), (0.068, 0.078, 0.085)),
             ("limb", (0, 0.285, 0.11), (0, 0.292, -0.12), 0.068, 0.064), ("limb", (0, 0.31, 0.15), (0, 0.4, 0.205), 0.055, 0.045)],
            "fur", voxel=0.008, smooth=5, ratio=0.35)
tree = BVHTree.FromBMesh(cat.bm)
cat.spots(tree, [((0, 0.27, 0.5), (0, 0.29, 0.1), 0.05, 0.034, 0)], "fur_light", 0.002)  # dada
marks = []
for row in range(9):
    z = 0.165 - row * 0.043
    for column in range(-4, 5):
        angle = (column + (0.5 if row % 2 else 0)) * 0.46 + rng.uniform(-0.07, 0.07)
        if abs(angle) > 2.0:
            continue
        depth = z + rng.uniform(-0.006, 0.006)
        size = rng.uniform(0.0095, 0.0135)
        stretch = 1.75 if abs(angle) < 0.7 else 1.25  # garis memanjang di punggung, bulat di perut
        marks.append(((0.3 * math.sin(angle), 0.285 + 0.3 * math.cos(angle), depth), (0, 0.285, depth),
                      size * stretch, size, rng.uniform(-0.3, 0.3)))
cat.spots(tree, marks, "fur_dark", 0.0026)  # cukup tinggi agar tidak tenggelam saat punggung melengkung
body = cat.finish(sharp_angle=80)

head = Model("cat_head", (0, 0.4, 0.2), body)
head.organic([("limb", (0, -0.015, 0), (0, 0.03, 0.03), 0.045, 0.05), ("ball", (0, 0.055, 0.045), (0.088, 0.074, 0.076)),
              ("ball", (0, 0.03, 0.085), (0.05, 0.036, 0.04))]
             + [("ball", (side * 0.055, 0.028, 0.045), (0.036, 0.034, 0.04)) for side in (-1, 1)], "fur", voxel=0.0065, smooth=4, ratio=0.4)
tree = BVHTree.FromBMesh(head.bm)
head.organic([("ball", (side * 0.017, 0.022, 0.113), (0.021, 0.016, 0.017)) for side in (-1, 1)]
             + [("ball", (0, 0.008, 0.103), (0.02, 0.013, 0.018))], "fur_light", voxel=0.004, smooth=3, ratio=0.35)
head.ball((0.0105, 0.007, 0.007), "nose", (0, 0.037, 0.129))
marks = [((x, 0.4, 0.2), (x * 0.9, 0.09, 0.07), 0.018, 0.0045, x * 6) for x in (-0.026, -0.009, 0.009, 0.026)]
marks += [((x, 0.4, 0.02), (x, 0.09, 0.02), 0.012, 0.005, 0) for x in (-0.034, -0.012, 0.012, 0.034)]
for side in (-1, 1):
    marks += [((side * 0.3, 0.03 + dy, 0.075 + dz), (0, 0.03 + dy, 0.06 + dz), size, size * 0.7, 0)
              for dy, dz, size in ((0.018, -0.005, 0.02), (-0.004, 0.0, 0.009), (-0.016, -0.026, 0.009), (0.004, -0.045, 0.011), (0.035, -0.05, 0.01))]
head.spots(tree, marks, "fur_dark")
for side in (-1, 1):
    for dy in (-0.004, 0.005):  # kumis
        head.tube([(side * 0.026, 0.021 + dy, 0.12), (side * 0.06, 0.022 + dy * 2.4, 0.118), (side * 0.094, 0.014 + dy * 3.6, 0.104)],
                  0.0007, "paper", sides=5)
head = head.finish(sharp_angle=80)
for side, tag in ((-1, "L"), (1, "R")):
    # Telinga: lembar meruncing yang condong keluar, bagian dalam menghadap depan. Origin di pangkalnya;
    # TIP di catEars.ts harus sama dengan tip di sini.
    base, tip = Vector((side * 0.052, 0.098, 0.03)), Vector((side * 0.046, 0.137, -0.008))
    middle = tip * 0.45 + Vector((side * 0.008, 0, 0))
    ear = Model(f"cat_ear_{tag}", base, head)
    ear.organic([("limb", (0, 0, 0), middle, 0.044, 0.038), ("limb", middle, tip, 0.038, 0.008)], "fur", voxel=0.0045, smooth=3, ratio=0.6)
    ear.bm.transform(Matrix.Diagonal((1, 1, 0.7, 1)))  # lebih pipih supaya lenturnya seperti kain
    tree = BVHTree.FromBMesh(ear.bm)
    lean = math.atan2(side * 0.046, 0.137)
    # Normal menghadap depan, jadi "forward" pada spots() adalah +Y; putar mengikuti kemiringan telinga.
    target = tip * 0.42 + Vector((side * 0.004, 0, 0))
    ear.spots(tree, [(target + Vector((0, 0, 0.2)), target, 0.054, 0.025, -lean)], "ear_inner", 0.0028, (0.17, 0.33, 0.5, 0.67, 0.83, 1), 24)
    back = tip * 0.55
    ear.spots(tree, [(back - Vector((0, 0, 0.2)), back, 0.032, 0.03, lean)], "fur_dark", 0.0028, (0.25, 0.5, 0.75, 1), 24)
    for dx in (-0.006, 0.0, 0.007):  # jambul di ujung
        ear.tube([tip - Vector((0, 0.022, 0)), tip + Vector((side * 0.004 + dx * 0.5, 0.012, 0)),
                  tip + Vector((side * 0.012 + dx * 1.6, 0.036 - abs(dx), 0))], 0.0034, "fur_dark", sides=6)
    ear.finish(sharp_angle=80)
eyes = Model("cat_eyes", (0, 0.063, 0.0), head)
for side in (-1, 1):
    turn = (0, side * 0.42, 0)
    normal = Vector((math.sin(turn[1]), 0, math.cos(turn[1])))
    center = Vector((side * 0.041, 0, 0.098))
    eyes.ball((0.0265, 0.0258, 0.014), "black", center, turn)
    eyes.ball((0.0235, 0.0228, 0.012), "white", center + normal * 0.0035, turn)
    eyes.ball((0.019, 0.0202, 0.009), "amber", center + normal * 0.008 - Vector((side * 0.001, 0, 0)), turn)
    eyes.ball((0.0112, 0.0145, 0.006), "black", center + normal * 0.0125 - Vector((side * 0.001, 0, 0)), turn)
    eyes.ball((0.0042, 0.0042, 0.003), "paper", center + normal * 0.0172 + Vector((0.004, 0.007, 0)), turn)
eyes.finish(sharp_angle=80)

LEGS = {  # sendi atas, arah paha, arah betis sampai telapak
    "F": (Vector((0.043, 0.25, 0.125)), Vector((0, -0.115, -0.012)), Vector((0, -0.113, 0.012)), (0.039, 0.024, 0.02)),
    "B": (Vector((0.043, 0.27, -0.125)), Vector((0, -0.125, 0.04)), Vector((0, -0.123, -0.055)), (0.053, 0.027, 0.019)),
}
for end, (joint, thigh, shin, (top, knee, ankle)) in LEGS.items():
    for side, tag in ((-1, "L"), (1, "R")):
        upper = Model(f"cat_leg_{end}{tag}", Vector((side * joint.x, joint.y, joint.z)), body)
        upper.organic([("limb", (0, 0, 0), thigh, top, knee)], "fur", voxel=0.0065, smooth=3, ratio=0.35)
        tree = BVHTree.FromBMesh(upper.bm)
        upper.spots(tree, [(thigh * k + Vector((side * 0.2, dy, dz)), thigh * k + Vector((0, dy, dz)), size, size * 0.8, 0.4)
                           for k, dy, dz, size in ((0.05, 0, 0.018, 0.011), (0.1, 0, -0.018, 0.012), (0.42, 0, 0.0, 0.011),
                                                   (0.7, 0, 0.012, 0.008), (0.75, 0, -0.012, 0.008))], "fur_dark")
        upper = upper.finish(sharp_angle=80)
        lower = Model(f"cat_shin_{end}{tag}", thigh, upper)
        foot = Vector((0, shin.y, shin.z))
        heel = foot * 0.86
        lower.organic([("limb", (0, 0, 0), heel, knee, ankle)], "fur", voxel=0.0055, smooth=3, ratio=0.35)
        tree = BVHTree.FromBMesh(lower.bm)
        lower.spots(tree, [(foot * k + Vector((side * 0.2, 0, dz)), foot * k + Vector((0, 0, dz)), 0.006, 0.0045, 0)
                           for k, dz in ((0.12, 0.008), (0.32, -0.006), (0.5, 0.005), (0.68, -0.004))], "fur_dark")
        lower = lower.finish(sharp_angle=80)
        # Telapak terpisah supaya tetap rata di lantai saat betis miring.
        paw = Model(f"cat_paw_{end}{tag}", heel, lower)
        sole = foot - heel
        paw.organic([("limb", (0, 0, 0), sole * 0.5, ankle, ankle), ("ball", sole + Vector((0, 0.006, 0.014)), (0.026, 0.0185, 0.034))],
                    "fur", voxel=0.0055, smooth=3, ratio=0.35)
        for toe in (-0.008, 0.008):
            paw.box((0.0016, 0.012, 0.004), "fur_dark", sole + Vector((toe, 0.004, 0.0465)))
        paw.finish(sharp_angle=80)

# Ekor: tiap ruas anak dari ruas sebelumnya, arah +Y; lengkungnya diatur FloorCat.tsx
parent, joint = body, Vector((0, 0.325, -0.19))
for index in range(6):
    radius = 0.021 - index * 0.0008
    segment = Model(f"cat_tail_{index}", joint, parent)
    shade = "fur" if index < 3 else "fur_dark" if index % 2 else "fur_light"
    segment.cylinder(radius, 0.05, shade, (0, 0.025, 0), top=radius - 0.0008, sides=20)
    segment.ball((radius,) * 3, shade)
    if index < 3:
        for k in range(3):
            angle = k * math.tau / 3 + index
            tree = BVHTree.FromBMesh(segment.bm)
            direction = Vector((math.sin(angle), 0, math.cos(angle)))
            segment.spots(tree, [(direction * 0.1 + Vector((0, 0.028, 0)), (0, 0.028, 0), 0.011, 0.008, 0)], "fur_dark")
    if index == 5:
        segment.ball((radius - 0.0008, 0.03, radius - 0.0008), shade, (0, 0.05, 0))
    parent, joint = segment.finish(sharp_angle=80), Vector((0, 0.05, 0))

frames = Model("mesh_certificates", (-1.6, 1.85, -1.13))
SLOTS = (-0.52, 0.0, 0.52)
for x in SLOTS:
    for y in (-0.16, 0.16):
        frames.box((0.46, 0.024, 0.03), "wood", (x, y, 0.004), bevel=0.005)
    for side in (-0.218, 0.218):
        frames.box((0.024, 0.32, 0.03), "wood", (x + side, 0, 0.004), bevel=0.005)
    frames.box((0.43, 0.31, 0.012), "dark", (x, 0, -0.006), bevel=0.002)
    frames.box((0.1, 0.008, 0.012), "led_cyan", (x, 0.185, 0.01))
parent = frames.finish()
for index, x in enumerate(SLOTS):
    # Bidang ber-UV: teksturnya diganti gambar dari public/certificates/ saat tersedia.
    paper = Model(f"cert_image_{index}", (x, 0, 0.004), parent)
    corners = ((-0.205, -0.145), (0.205, -0.145), (0.205, 0.145), (-0.205, 0.145))
    face = paper.bm.faces.new([paper.bm.verts.new((cx, cy, 0)) for cx, cy in corners])
    layer = paper.bm.loops.layers.uv.new("UVMap")
    for loop, uv in zip(face.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[layer].uv = uv
    paper.slots.append("paper")
    paper.finish(weighted=False)
    blank = Model(f"cert_placeholder_{index}", (x, 0, 0.0055), parent)
    blank.box((0.24, 0.018, 0.001), "ink", (0, 0.08, 0))
    for y, width in ((0.03, 0.3), (0.005, 0.26), (-0.02, 0.28)):
        blank.box((width, 0.005, 0.001), "fabric", (0, y, 0))
    blank.box((0.09, 0.004, 0.001), "ink", (-0.11, -0.1, 0))
    blank.cylinder(0.024, 0.001, "seal", (0.13, -0.085, 0), "Z")
    blank.finish(weighted=False)

# ---------------------------------------------------------------- ekspor
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(OUT),
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_draco_position_quantization=14,
    export_draco_normal_quantization=10,
)
print("OK", os.path.getsize(OUT), "bytes,", sum(len(m.polygons) for m in bpy.data.meshes), "faces")
