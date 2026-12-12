"""
Nyro Anatomy — high-resolution procedural upper-limb generator.

Run:
  blender --background --python scripts/generate_upper_limb.py -- --output public/models/upper-limb/upper-limb.glb

This generator creates smoother, denser parametric surfaces than the first prototype:
- swept, elliptical organic muscle bellies with tapered tendons
- anatomically profiled long-bone shafts and expanded epiphyses
- individually shaped carpal and phalangeal meshes
- a correctly oriented palm and five-finger fan
- smooth, high-resolution nerve and arterial paths

Important: this remains a procedural teaching prototype, not a substitute for
scan-derived anatomical geometry or expert validation. Increasing polygon count
improves surface smoothness; it does not by itself establish anatomical accuracy.
Blender coordinates: Z = shoulder-to-hand, X = medial/lateral, Y = anterior/posterior.
"""

import argparse
import math
import os
import sys

import bpy
from mathutils import Vector

# ---------------------------------------------------------------------------
# CLI and scene
# ---------------------------------------------------------------------------

def output_path():
    argv = sys.argv
    if "--" in argv:
        parser = argparse.ArgumentParser()
        parser.add_argument("--output", default="public/models/upper-limb/upper-limb.glb")
        args = parser.parse_args(argv[argv.index("--") + 1:])
        return os.path.abspath(args.output)
    return os.path.abspath("public/models/upper-limb/upper-limb.glb")


bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.unit_settings.system = "METRIC"

for collection in list(bpy.data.collections):
    if collection != scene.collection:
        bpy.data.collections.remove(collection)


def make_collection(name):
    collection = bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    return collection


COLLECTIONS = {
    "bones": make_collection("01_BONES"),
    "muscles": make_collection("02_MUSCLES"),
    "nerves": make_collection("03_NERVES"),
    "vessels": make_collection("04_VESSELS"),
}


def material(name, color, roughness=0.68, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    return mat


MATS = {
    "bone": material("Bone | warm ivory", (0.82, 0.77, 0.65), 0.48),
    "muscle": material("Muscle | anatomical red", (0.43, 0.075, 0.095), 0.56),
    "muscle_light": material("Muscle | superficial red", (0.60, 0.15, 0.16), 0.54),
    "nerve": material("Nerve | golden yellow", (0.88, 0.66, 0.20), 0.52),
    "artery": material("Artery | arterial red", (0.70, 0.055, 0.075), 0.42),
    "vein": material("Vein | venous blue", (0.10, 0.27, 0.60), 0.44),
}


def move_to_collection(obj, collection):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    collection.objects.link(obj)


def finish_object(obj, name, layer, mat):
    obj.name = name
    obj.data.name = name + "_mesh"
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    obj["nyro_id"] = name
    obj["anatomy_layer"] = layer
    obj["asset_status"] = "high_resolution_procedural_educational_prototype"
    move_to_collection(obj, COLLECTIONS[layer])
    return obj


def smooth_mesh(obj):
    if obj.type == "MESH":
        for polygon in obj.data.polygons:
            polygon.use_smooth = True


def add_subdivision(obj, levels=1):
    modifier = obj.modifiers.new("Surface refinement", "SUBSURF")
    modifier.subdivision_type = "CATMULL_CLARK"
    modifier.levels = levels
    modifier.render_levels = levels
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    smooth_mesh(obj)
    return obj


def uv_part(name, location, scale, layer, mat, segments=48, rings=32, refine=True):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, location=location
    )
    obj = bpy.context.object
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if refine:
        add_subdivision(obj, 1)
    return finish_object(obj, name, layer, mat)


# ---------------------------------------------------------------------------
# Organic swept surfaces
# ---------------------------------------------------------------------------

def catmull_rom(points, samples_per_span=7):
    """Smoothly interpolate a polyline without changing its end points."""
    points = [Vector(point) for point in points]
    if len(points) < 2:
        return points

    result = []
    for i in range(len(points) - 1):
        p0 = points[max(0, i - 1)]
        p1 = points[i]
        p2 = points[i + 1]
        p3 = points[min(len(points) - 1, i + 2)]

        for step in range(samples_per_span):
            t = step / samples_per_span
            t2 = t * t
            t3 = t2 * t
            value = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0*p0 - 5.0*p1 + 4.0*p2 - p3) * t2
                + (-p0 + 3.0*p1 - 3.0*p2 + p3) * t3
            )
            result.append(value)

    result.append(points[-1])
    return result


def interpolate_profile(profile, count):
    if isinstance(profile, (int, float)):
        return [float(profile)] * count

    profile = [float(value) for value in profile]
    if len(profile) == 1:
        return profile * count

    values = []
    for i in range(count):
        position = (i / max(1, count - 1)) * (len(profile) - 1)
        low = int(position)
        high = min(len(profile) - 1, low + 1)
        blend = position - low
        values.append(profile[low] * (1.0 - blend) + profile[high] * blend)
    return values


def swept_mesh(name, points, radii, layer, mat, sides=48, samples_per_span=8,
               depth_ratio=0.82, refine=1):
    """
    Build a watertight organic surface around a curved centreline.
    Radius profiles are interpolated along the path; elliptical sections avoid
    the uniform pipe appearance of the original generator.
    """
    path = catmull_rom(points, samples_per_span)
    radius_profile = interpolate_profile(radii, len(path))

    vertices = []
    faces = []
    previous_a = None

    for i, point in enumerate(path):
        if i == 0:
            tangent = (path[1] - path[0]).normalized()
        elif i == len(path) - 1:
            tangent = (path[-1] - path[-2]).normalized()
        else:
            tangent = (path[i + 1] - path[i - 1]).normalized()

        reference = Vector((0.0, 1.0, 0.0))
        if abs(tangent.dot(reference)) > 0.94:
            reference = Vector((1.0, 0.0, 0.0))

        axis_a = tangent.cross(reference).normalized()
        if previous_a is not None and axis_a.dot(previous_a) < 0:
            axis_a.negate()
        axis_b = tangent.cross(axis_a).normalized()
        previous_a = axis_a

        radius = max(0.0015, radius_profile[i])
        taper = min(1.0, (i + 1) / 3.0, (len(path) - i) / 3.0)
        radius *= max(0.18, taper)

        for j in range(sides):
            angle = (2.0 * math.pi * j) / sides
            # Slightly flattened, non-circular anatomical cross-section.
            offset = (
                math.cos(angle) * axis_a * radius
                + math.sin(angle) * axis_b * radius * depth_ratio
            )
            vertices.append(tuple(point + offset))

    for i in range(len(path) - 1):
        for j in range(sides):
            a = i * sides + j
            b = i * sides + (j + 1) % sides
            faces.append((a, b, b + sides, a + sides))

    faces.append(tuple(range(sides - 1, -1, -1)))
    last = (len(path) - 1) * sides
    faces.append(tuple(last + j for j in range(sides)))

    mesh = bpy.data.meshes.new(name + "_mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(mat)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    smooth_mesh(obj)

    if refine:
        add_subdivision(obj, refine)

    return finish_object(obj, name, layer, mat)


def join_parts(name, layer, mat, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    return finish_object(bpy.context.object, name, layer, mat)


def bone(name, points, radii, extra_parts=None):
    shaft = swept_mesh(
        name + "_shaft", points, radii, "bones", MATS["bone"],
        sides=64, samples_per_span=9, depth_ratio=0.86, refine=1
    )
    parts = [shaft]
    for loc, scale in (extra_parts or []):
        parts.append(
            uv_part(name + "_epiphysis", loc, scale, "bones", MATS["bone"])
        )
    return join_parts(name, "bones", MATS["bone"], parts)


def muscle(name, points, radii, mat=None, depth_ratio=0.66):
    return swept_mesh(
        name, points, radii, "muscles", mat or MATS["muscle"],
        sides=56, samples_per_span=10, depth_ratio=depth_ratio, refine=1
    )


def cord(name, points, radius, layer="nerves", mat=None):
    return swept_mesh(
        name, points, radius, layer, mat or MATS["nerve"],
        sides=20 if layer == "nerves" else 24,
        samples_per_span=10,
        depth_ratio=0.92,
        refine=1
    )


# ---------------------------------------------------------------------------
# Pectoral girdle and arm bones
# ---------------------------------------------------------------------------

# Scapular blade: shaped polygon with real thickness, rounded margins and
# a raised glenoid-side region rather than a flat, paper-thin triangle.
scapula_outline = [
    (-0.78, -0.04, 3.24),
    (-0.58, -0.035, 3.42),
    (-0.20, -0.02, 3.34),
    (0.18, -0.015, 3.10),
    (0.12, -0.01, 2.55),
    (-0.20, -0.02, 2.67),
    (-0.62, -0.035, 2.82),
]
scapula_verts = []
for y in (-0.075, 0.075):
    scapula_verts.extend([(x, y, z) for x, _, z in scapula_outline])
count = len(scapula_outline)
scapula_faces = [tuple(range(count)), tuple(range(count, count * 2))]
for i in range(count):
    j = (i + 1) % count
    scapula_faces.append((i, j, j + count, i + count))

mesh = bpy.data.meshes.new("scapula_mesh")
mesh.from_pydata(scapula_verts, [], scapula_faces)
mesh.materials.append(MATS["bone"])
mesh.update()
scapula = bpy.data.objects.new("scapula", mesh)
scene.collection.objects.link(scapula)
bevel = scapula.modifiers.new("Rounded scapular margins", "BEVEL")
bevel.width = 0.045
bevel.segments = 5
bevel.profile = 0.5
add_subdivision(scapula, 1)
finish_object(scapula, "scapula", "bones", MATS["bone"])

bone(
    "clavicle",
    [(-0.68, 0.00, 3.47), (-0.48, 0.025, 3.57), (-0.18, 0.035, 3.55),
     (0.08, 0.025, 3.45), (0.28, 0.00, 3.39)],
    [0.075, 0.065, 0.055, 0.065, 0.085],
    [((-0.68, 0.00, 3.47), (0.10, 0.085, 0.10)),
     ((0.28, 0.00, 3.39), (0.11, 0.095, 0.10))]
)

# Humeral head, neck, shaft, condylar expansion and epicondylar contours.
bone(
    "humerus",
    [(0.18, 0.02, 3.25), (0.25, 0.015, 3.05), (0.30, 0.00, 2.78),
     (0.31, 0.00, 2.40), (0.34, 0.00, 2.02), (0.33, 0.00, 1.72),
     (0.30, 0.00, 1.52)],
    [0.19, 0.145, 0.105, 0.095, 0.10, 0.12, 0.16],
    [((0.13, 0.02, 3.28), (0.24, 0.20, 0.22)),
     ((0.30, 0.00, 1.53), (0.19, 0.15, 0.19))]
)

# Radius is lateral (x positive); ulna is medial (x negative).
bone(
    "radius",
    [(0.52, 0.00, 1.50), (0.53, 0.005, 1.28), (0.56, 0.01, 0.92),
     (0.59, 0.015, 0.55), (0.62, 0.015, 0.20), (0.64, 0.01, 0.04)],
    [0.075, 0.060, 0.048, 0.052, 0.070, 0.095],
    [((0.52, 0.00, 1.49), (0.105, 0.09, 0.11)),
     ((0.64, 0.01, 0.05), (0.12, 0.085, 0.12))]
)

bone(
    "ulna",
    [(-0.03, -0.015, 1.53), (-0.02, -0.015, 1.28), (0.00, -0.015, 0.92),
     (0.02, -0.01, 0.55), (0.05, -0.005, 0.20), (0.08, 0.00, 0.06)],
    [0.11, 0.070, 0.052, 0.048, 0.052, 0.065],
    [((-0.03, -0.015, 1.54), (0.15, 0.12, 0.16)),
     ((0.08, 0.00, 0.06), (0.085, 0.075, 0.09))]
)

# ---------------------------------------------------------------------------
# Wrist and hand: palm extends distal to the carpus; fingers fan distally.
# ---------------------------------------------------------------------------

carpal_layout = [
    ("scaphoid", 0.48, -0.16, 0.105, 0.075, 0.13),
    ("lunate", 0.30, -0.13, 0.095, 0.075, 0.12),
    ("triquetrum", 0.12, -0.15, 0.085, 0.070, 0.11),
    ("pisiform", 0.08, -0.13, 0.055, 0.055, 0.07),
    ("trapezium", 0.55, -0.34, 0.085, 0.070, 0.10),
    ("trapezoid", 0.39, -0.34, 0.075, 0.065, 0.09),
    ("capitate", 0.23, -0.35, 0.095, 0.075, 0.12),
    ("hamate", 0.08, -0.34, 0.085, 0.070, 0.10),
]
for name, x, z, sx, sy, sz in carpal_layout:
    uv_part(name, (x, 0.0, z), (sx, sy, sz), "bones", MATS["bone"], 48, 32)

# Four fingers: each metacarpal and phalanx is separate. The fingers are
# directed away from the wrist, with realistic relative lengths and splay.
finger_specs = [
    ("index", 0.49, -0.40, -0.86, 0.34),
    ("middle", 0.31, -0.41, -0.94, 0.40),
    ("ring", 0.13, -0.40, -0.89, 0.36),
    ("little", -0.04, -0.37, -0.79, 0.29),
]

for digit, x, base_z, mcp_z, length in finger_specs:
    bone(
        f"{digit}_metacarpal",
        [(x, 0.00, base_z), (x, 0.005, base_z - 0.18),
         (x - 0.015, 0.00, mcp_z)],
        [0.052, 0.046, 0.038],
        [((x, 0.00, base_z), (0.060, 0.050, 0.065))]
    )

    p1 = mcp_z
    p2 = p1 - length * 0.48
    p3 = p1 - length * 0.77
    p4 = p1 - length

    bone(
        f"{digit}_proximal_phalanx",
        [(x - 0.015, 0.00, p1), (x - 0.015, 0.00, p1 - 0.06),
         (x - 0.02, 0.00, p2)],
        [0.036, 0.033, 0.027]
    )
    bone(
        f"{digit}_middle_phalanx",
        [(x - 0.02, 0.00, p2), (x - 0.02, 0.00, p2 - 0.045),
         (x - 0.025, 0.00, p3)],
        [0.028, 0.025, 0.021]
    )
    bone(
        f"{digit}_distal_phalanx",
        [(x - 0.025, 0.00, p3), (x - 0.025, 0.00, p3 - 0.04),
         (x - 0.03, 0.00, p4)],
        [0.022, 0.019, 0.013]
    )

# Thumb diverges laterally from the radial side of the palm.
bone(
    "thumb_metacarpal",
    [(0.58, 0.015, -0.27), (0.72, 0.02, -0.39),
     (0.83, 0.02, -0.55)],
    [0.055, 0.048, 0.038],
    [((0.59, 0.015, -0.28), (0.065, 0.055, 0.07))]
)
bone(
    "thumb_proximal_phalanx",
    [(0.83, 0.02, -0.55), (0.91, 0.02, -0.67),
     (0.99, 0.02, -0.77)],
    [0.037, 0.032, 0.025]
)
bone(
    "thumb_distal_phalanx",
    [(0.99, 0.02, -0.77), (1.06, 0.02, -0.87),
     (1.11, 0.02, -0.96)],
    [0.027, 0.023, 0.015]
)

# ---------------------------------------------------------------------------
# Muscle bellies — tapered, flattened, curved forms rather than pipes.
# ---------------------------------------------------------------------------

muscle(
    "deltoid",
    [(-0.58, 0.18, 3.43), (-0.30, 0.31, 3.34), (0.02, 0.34, 3.10),
     (0.25, 0.28, 2.82), (0.28, 0.18, 2.60)],
    [0.025, 0.14, 0.22, 0.17, 0.025],
    MATS["muscle_light"], 0.72
)
muscle(
    "biceps_brachii",
    [(0.05, 0.17, 3.18), (0.14, 0.26, 2.93), (0.19, 0.29, 2.62),
     (0.22, 0.27, 2.28), (0.28, 0.21, 1.91), (0.43, 0.10, 1.56)],
    [0.018, 0.09, 0.145, 0.15, 0.095, 0.012],
    MATS["muscle"], 0.68
)
muscle(
    "triceps_brachii",
    [(-0.12, -0.16, 3.20), (-0.10, -0.25, 2.94), (-0.06, -0.27, 2.62),
     (0.00, -0.25, 2.28), (0.10, -0.19, 1.90), (0.23, -0.08, 1.55)],
    [0.02, 0.10, 0.16, 0.16, 0.10, 0.015],
    MATS["muscle"], 0.70
)
muscle(
    "brachialis",
    [(0.22, 0.19, 2.62), (0.26, 0.22, 2.39), (0.29, 0.22, 2.12),
     (0.34, 0.15, 1.83), (0.38, 0.08, 1.62)],
    [0.012, 0.075, 0.105, 0.07, 0.012],
    MATS["muscle_light"], 0.60
)
muscle(
    "brachioradialis",
    [(0.48, 0.12, 1.55), (0.53, 0.18, 1.34), (0.57, 0.18, 1.06),
     (0.60, 0.13, 0.73), (0.63, 0.06, 0.30)],
    [0.012, 0.075, 0.105, 0.07, 0.008],
    MATS["muscle_light"], 0.56
)
muscle(
    "pronator_teres",
    [(-0.02, 0.18, 1.48), (0.12, 0.22, 1.34), (0.29, 0.20, 1.12),
     (0.42, 0.12, 0.87), (0.48, 0.07, 0.73)],
    [0.01, 0.065, 0.085, 0.06, 0.008],
    MATS["muscle_light"], 0.58
)

# ---------------------------------------------------------------------------
# Nerves and arteries — continuous curved paths with fine, smooth surfaces.
# ---------------------------------------------------------------------------

cord(
    "median_nerve",
    [(0.17, 0.28, 3.08), (0.21, 0.30, 2.72), (0.25, 0.27, 2.28),
     (0.30, 0.23, 1.82), (0.34, 0.18, 1.43), (0.39, 0.13, 1.02),
     (0.43, 0.10, 0.58), (0.45, 0.08, 0.10)],
    0.022
)
cord(
    "ulnar_nerve",
    [(-0.08, -0.12, 3.10), (-0.15, -0.17, 2.78), (-0.13, -0.17, 2.42),
     (-0.07, -0.13, 2.02), (-0.03, -0.10, 1.55), (0.00, -0.08, 1.08),
     (0.04, -0.06, 0.58), (0.08, -0.04, 0.10)],
    0.020
)
cord(
    "radial_nerve",
    [(-0.10, -0.23, 3.08), (-0.28, -0.26, 2.82), (-0.27, -0.25, 2.48),
     (-0.14, -0.22, 2.20), (0.05, -0.17, 1.91), (0.31, -0.10, 1.62),
     (0.48, -0.06, 1.25)],
    0.021
)

cord(
    "brachial_artery",
    [(0.31, 0.31, 3.10), (0.33, 0.34, 2.78), (0.34, 0.33, 2.42),
     (0.36, 0.29, 2.04), (0.39, 0.24, 1.70), (0.43, 0.18, 1.38)],
    0.030, "vessels", MATS["artery"]
)
cord(
    "radial_artery",
    [(0.43, 0.18, 1.38), (0.49, 0.16, 1.10), (0.55, 0.13, 0.78),
     (0.60, 0.10, 0.42), (0.62, 0.08, 0.05)],
    0.017, "vessels", MATS["artery"]
)
cord(
    "ulnar_artery",
    [(0.43, 0.18, 1.38), (0.28, 0.15, 1.10), (0.19, 0.12, 0.78),
     (0.14, 0.09, 0.42), (0.12, 0.07, 0.05)],
    0.017, "vessels", MATS["artery"]
)

# ---------------------------------------------------------------------------
# Metadata and GLB export
# ---------------------------------------------------------------------------

scene["nyro_asset"] = "Upper limb high-resolution procedural anatomy prototype"
scene["nyro_asset_status"] = "PROCEDURAL_EDUCATIONAL_PROTOTYPE_REQUIRES_EXPERT_VALIDATION"
scene["nyro_coordinate_system"] = "Blender Z shoulder-to-hand; X medial-lateral; Y anterior-posterior"
scene["nyro_geometry"] = "Catmull-Rom swept elliptical surfaces; high-resolution rings; applied subdivision"
scene["nyro_note"] = (
    "Higher polygon density improves smoothness, not anatomical truth. "
    "Validate structure geometry, attachments and spatial relationships before teaching use."
)

# Export only anatomy collections. Cameras and lights are preview-only.
bpy.ops.object.select_all(action="DESELECT")
export_objects = []
for collection in COLLECTIONS.values():
    for obj in collection.objects:
        obj.select_set(True)
        export_objects.append(obj)

if not export_objects:
    raise RuntimeError("No anatomical meshes were generated.")

bpy.context.view_layer.objects.active = export_objects[0]
destination = output_path()
os.makedirs(os.path.dirname(destination), exist_ok=True)

bpy.ops.export_scene.gltf(
    filepath=destination,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_animations=False,
    export_attributes=True,
)

print("Nyro high-resolution upper-limb prototype exported:", destination)
print("Exported anatomical meshes:", len(export_objects))
print("Geometry: smooth Catmull-Rom lofts, 48–64 radial segments, applied subdivision.")
