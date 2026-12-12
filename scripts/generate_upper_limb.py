"""
Nyro Anatomy — procedural upper-limb asset generator
Run with:
  blender --background --python scripts/generate_upper_limb.py -- --output public/models/upper-limb/upper-limb.glb

This creates a clearly labelled educational prototype, not a clinically validated anatomical atlas.
Each study structure is exported as a separately named mesh so the web viewer can isolate it.
Coordinates: Z runs shoulder-to-hand; X is medial/lateral; Y is anterior/posterior.
"""
import argparse
import math
import os
import sys
import bpy
from mathutils import Vector

# ---------------------------- CLI -------------------------------------------
def output_path():
    argv = sys.argv
    if "--" in argv:
        parser = argparse.ArgumentParser()
        parser.add_argument("--output", default="public/models/upper-limb/upper-limb.glb")
        args = parser.parse_args(argv[argv.index("--") + 1:])
        return os.path.abspath(args.output)
    return os.path.abspath("public/models/upper-limb/upper-limb.glb")

# ------------------------- scene / materials -------------------------------
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for collection in list(bpy.data.collections):
    if collection.name != bpy.context.scene.collection.name:
        bpy.data.collections.remove(collection)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.unit_settings.system = "METRIC"

def make_collection(name):
    col = bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col

COLLECTIONS = {
    "bones": make_collection("01_BONES"),
    "muscles": make_collection("02_MUSCLES"),
    "nerves": make_collection("03_NERVES"),
    "vessels": make_collection("04_VESSELS"),
}

def material(name, color, roughness=0.72, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat

MATS = {
    "bone": material("Bone | ivory", (0.82, 0.77, 0.64)),
    "muscle": material("Muscle | deep anatomical red", (0.48, 0.12, 0.15)),
    "muscle_light": material("Muscle | lighter red", (0.66, 0.23, 0.22)),
    "nerve": material("Nerve | warm gold", (0.88, 0.68, 0.20)),
    "artery": material("Artery | red", (0.72, 0.08, 0.12)),
    "vein": material("Vein | blue", (0.12, 0.32, 0.68)),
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
    obj["asset_status"] = "educational_procedural_prototype_not_clinically_validated"
    move_to_collection(obj, COLLECTIONS[layer])
    return obj

def uv_part(name, location, scale, layer, mat, segments=24, rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=location)
    obj = bpy.context.object
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish_object(obj, name, layer, mat)

def tube_mesh(name, points, radii, layer, mat, sides=12):
    """Create a smooth tapered tube along a polyline; points are XYZ tuples."""
    pts = [Vector(p) for p in points]
    verts, faces = [], []
    for i, point in enumerate(pts):
        tangent = (pts[min(i + 1, len(pts)-1)] - pts[max(i - 1, 0)]).normalized()
        ref = Vector((0, 1, 0))
        if abs(tangent.dot(ref)) > 0.92:
            ref = Vector((1, 0, 0))
        axis_a = tangent.cross(ref).normalized()
        axis_b = tangent.cross(axis_a).normalized()
        radius = radii[i] if isinstance(radii, (list, tuple)) else radii
        for j in range(sides):
            angle = 2.0 * math.pi * j / sides
            v = point + radius * (math.cos(angle) * axis_a + math.sin(angle) * axis_b)
            verts.append(tuple(v))
    for i in range(len(pts) - 1):
        for j in range(sides):
            a = i * sides + j
            b = i * sides + (j + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces.append(tuple(range(sides - 1, -1, -1)))
    last = (len(pts) - 1) * sides
    faces.append(tuple(last + j for j in range(sides)))
    mesh = bpy.data.meshes.new(name + "_mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mat)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    move_to_collection(obj, COLLECTIONS[layer])
    obj["nyro_id"] = name
    obj["anatomy_layer"] = layer
    obj["asset_status"] = "educational_procedural_prototype_not_clinically_validated"
    for poly in mesh.polygons:
        poly.use_smooth = True
    return obj

def join_parts(name, layer, mat, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    return finish_object(obj, name, layer, mat)

def bone(name, points, radii, extra_parts=None):
    shaft = tube_mesh(name + "_shaft", points, radii, "bones", MATS["bone"], 16)
    parts = [shaft]
    for loc, scale in (extra_parts or []):
        parts.append(uv_part(name + "_end", loc, scale, "bones", MATS["bone"]))
    return join_parts(name, "bones", MATS["bone"], parts)

def muscle(name, points, radii, mat=None):
    return tube_mesh(name, points, radii, "muscles", mat or MATS["muscle"], 20)

def cord(name, points, radius, layer="nerves", mat=None):
    return tube_mesh(name, points, radius, layer, mat or MATS["nerve"], 8)

# ------------------------------ BONES ---------------------------------------
# Pectoral girdle: simplified spatial forms, with each named structure separate.
scapula_outline = [
    (-0.78, -0.02, 3.18), (-0.48, -0.02, 3.36), (0.12, -0.02, 3.12),
    (0.18, -0.02, 2.52), (-0.42, -0.02, 2.70), (-0.78, -0.02, 3.18)
]
# Thin triangulated blade with modest thickness.
verts = [(x, y, z) for x, y, z in scapula_outline[:-1]]
faces = [(0, 1, 2), (0, 2, 3), (0, 3, 4)]
mesh = bpy.data.meshes.new("scapula_mesh")
mesh.from_pydata(verts, [], faces)
mesh.materials.append(MATS["bone"])
scapula = bpy.data.objects.new("scapula", mesh)
scene.collection.objects.link(scapula)
solid = scapula.modifiers.new("Scapula thickness", "SOLIDIFY")
solid.thickness = 0.075
bevel = scapula.modifiers.new("Soft anatomical edges", "BEVEL")
bevel.width = 0.035
bevel.segments = 2
finish_object(scapula, "scapula", "bones", MATS["bone"])

bone("clavicle",
     [(-0.62, 0.02, 3.48), (-0.35, 0.02, 3.55), (-0.05, 0.02, 3.52), (0.22, 0.02, 3.43)],
     [0.075, 0.07, 0.065, 0.08],
     [((-0.62, 0.02, 3.48), (0.09, 0.08, 0.09)), ((0.22, 0.02, 3.43), (0.10, 0.09, 0.09))])

bone("humerus",
     [(0.20, 0.00, 3.28), (0.25, 0.00, 2.92), (0.30, 0.00, 2.38), (0.34, 0.00, 1.82), (0.30, 0.00, 1.52)],
     [0.17, 0.13, 0.105, 0.09, 0.13],
     [((0.18, 0.00, 3.27), (0.23, 0.19, 0.22)),
      ((0.30, 0.00, 1.54), (0.17, 0.15, 0.18))])

bone("radius",
     [(0.50, 0.02, 1.48), (0.53, 0.02, 1.12), (0.57, 0.02, 0.68), (0.62, 0.02, 0.20), (0.65, 0.02, 0.02)],
     [0.065, 0.052, 0.045, 0.055, 0.075],
     [((0.50, 0.02, 1.48), (0.09, 0.08, 0.09)), ((0.65, 0.02, 0.04), (0.10, 0.08, 0.11))])

bone("ulna",
     [(0.10, -0.02, 1.50), (0.12, -0.02, 1.12), (0.14, -0.02, 0.68), (0.16, -0.02, 0.22), (0.18, -0.02, 0.04)],
     [0.075, 0.055, 0.048, 0.052, 0.06],
     [((0.10, -0.02, 1.52), (0.13, 0.10, 0.15)), ((0.18, -0.02, 0.04), (0.08, 0.07, 0.09))])

# Carpal bones: eight separately selectable structures (not one joined cluster).
carpal_layout = [
    ("scaphoid", 0.20, -0.10), ("lunate", 0.35, -0.10),
    ("triquetrum", 0.50, -0.10), ("pisiform", 0.63, -0.08),
    ("trapezium", 0.20, -0.28), ("trapezoid", 0.35, -0.29),
    ("capitate", 0.50, -0.29), ("hamate", 0.65, -0.27),
]
for name, x, z in carpal_layout:
    uv_part(name, (x, 0.0, z), (0.075, 0.07, 0.09), "bones", MATS["bone"])

# Metacarpals and phalanges: each bone is an independent mesh with a stable ID.
# The hand is a simplified spatial layout for layer-isolation and interaction tests.
finger_rows = [
    ("index", -0.08, 0.82),
    ("middle", -0.20, 0.88),
    ("ring", -0.32, 0.84),
    ("little", -0.44, 0.77),
]
for digit, z, end_x in finger_rows:
    bone(f"{digit}_metacarpal",
         [(0.48, 0.0, z), (0.62, 0.0, z), (end_x, 0.0, z)],
         [0.045, 0.052, 0.038],
         [((0.49, 0.0, z), (0.05, 0.045, 0.055)),
          ((end_x, 0.0, z), (0.045, 0.04, 0.05))])
    p1 = end_x
    p2 = p1 + 0.17
    p3 = p2 + 0.14
    bone(f"{digit}_proximal_phalanx",
         [(p1, 0.0, z), (p1 + 0.08, 0.0, z), (p2, 0.0, z)],
         [0.035, 0.032, 0.027],
         [((p1, 0.0, z), (0.035, 0.032, 0.04))])
    bone(f"{digit}_middle_phalanx",
         [(p2, 0.0, z), (p2 + 0.07, 0.0, z), (p3, 0.0, z)],
         [0.027, 0.025, 0.022])
    bone(f"{digit}_distal_phalanx",
         [(p3, 0.0, z), (p3 + 0.06, 0.0, z), (p3 + 0.11, 0.0, z)],
         [0.022, 0.020, 0.014])

# The thumb has two phalanges and a separate metacarpal.
bone("thumb_metacarpal",
     [(0.28, 0.02, -0.02), (0.43, 0.02, 0.04), (0.60, 0.02, 0.13)],
     [0.05, 0.047, 0.036],
     [((0.29, 0.02, -0.02), (0.055, 0.05, 0.06))])
bone("thumb_proximal_phalanx",
     [(0.60, 0.02, 0.13), (0.72, 0.02, 0.19), (0.82, 0.02, 0.23)],
     [0.035, 0.032, 0.026])
bone("thumb_distal_phalanx",
     [(0.82, 0.02, 0.23), (0.92, 0.02, 0.27), (1.00, 0.02, 0.30)],
     [0.027, 0.024, 0.016])

# ------------------------------ MUSCLES -------------------------------------
muscle("deltoid",
       [(-0.55, 0.22, 3.36), (-0.22, 0.30, 3.18), (0.12, 0.29, 2.91), (0.26, 0.23, 2.60)],
       [0.07, 0.22, 0.20, 0.075], MATS["muscle_light"])
muscle("biceps_brachii",
       [(0.12, 0.24, 3.12), (0.18, 0.31, 2.80), (0.23, 0.32, 2.38), (0.30, 0.26, 1.93), (0.43, 0.18, 1.55)],
       [0.07, 0.15, 0.18, 0.14, 0.045])
muscle("triceps_brachii",
       [(-0.12, -0.22, 3.12), (-0.04, -0.28, 2.80), (0.02, -0.25, 2.38), (0.12, -0.20, 1.92), (0.23, -0.13, 1.56)],
       [0.08, 0.17, 0.18, 0.13, 0.045])
muscle("brachialis",
       [(0.24, 0.30, 2.48), (0.28, 0.32, 2.20), (0.32, 0.27, 1.88), (0.35, 0.19, 1.62)],
       [0.045, 0.09, 0.085, 0.035], MATS["muscle_light"])
muscle("brachioradialis",
       [(0.48, 0.18, 1.54), (0.53, 0.22, 1.20), (0.58, 0.18, 0.82), (0.62, 0.11, 0.38)],
       [0.035, 0.10, 0.085, 0.025], MATS["muscle_light"])
muscle("pronator_teres",
       [(0.02, 0.24, 1.48), (0.18, 0.30, 1.25), (0.35, 0.25, 0.94), (0.48, 0.16, 0.72)],
       [0.035, 0.075, 0.065, 0.025])

# ------------------------- NERVES / VESSELS ---------------------------------
cord("median_nerve",
     [(0.20, 0.36, 3.08), (0.25, 0.34, 2.60), (0.30, 0.33, 2.08), (0.37, 0.29, 1.58),
      (0.40, 0.26, 1.16), (0.46, 0.22, 0.70), (0.49, 0.18, 0.18)], 0.022)
cord("ulnar_nerve",
     [(-0.10, -0.18, 3.12), (-0.18, -0.20, 2.72), (-0.12, -0.20, 2.10), (-0.02, -0.16, 1.60),
      (0.02, -0.12, 1.12), (0.08, -0.10, 0.60), (0.12, -0.08, 0.12)], 0.020)
cord("radial_nerve",
     [(-0.08, -0.30, 3.05), (-0.28, -0.31, 2.68), (-0.22, -0.28, 2.30), (0.04, -0.22, 1.94),
      (0.34, -0.15, 1.54), (0.48, -0.08, 1.08)], 0.021)

cord("brachial_artery",
     [(0.32, 0.42, 3.05), (0.34, 0.42, 2.62), (0.35, 0.40, 2.16), (0.38, 0.36, 1.68),
      (0.42, 0.31, 1.34)], 0.032, "vessels", MATS["artery"])
cord("radial_artery",
     [(0.42, 0.31, 1.34), (0.51, 0.28, 1.02), (0.59, 0.24, 0.64), (0.65, 0.18, 0.20)], 0.018, "vessels", MATS["artery"])
cord("ulnar_artery",
     [(0.42, 0.31, 1.34), (0.27, 0.26, 1.02), (0.19, 0.21, 0.62), (0.17, 0.16, 0.20)], 0.018, "vessels", MATS["artery"])

# ------------------------- metadata / export -------------------------------
scene["nyro_asset"] = "Upper limb procedural learning model"
scene["nyro_asset_status"] = "PROTOTYPE_NOT_CLINICALLY_VALIDATED"
scene["nyro_coordinate_system"] = "Z shoulder-to-hand; X medial-lateral; Y anterior-posterior"
scene["nyro_note"] = "Procedural educational prototype. Verify all geometry and anatomical relationships before educational release."

# Make a clean camera/light setup for Blender preview; GLB consumers can ignore cameras.
bpy.ops.object.camera_add(location=(4.8, 6.5, 2.0))
camera = bpy.context.object
camera.name = "Preview_Camera"
camera.rotation_euler = (Vector((0.0, 0.0, 1.65)) - camera.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = camera
bpy.ops.object.light_add(type="AREA", location=(3.0, 4.0, 5.5))
light = bpy.context.object
light.name = "Preview_Key_Light"
light.data.energy = 650
light.data.shape = "DISK"
light.data.size = 5.0
light.rotation_euler = (Vector((0.0, 0.0, 1.7)) - light.location).to_track_quat("-Z", "Y").to_euler()

# Export meshes only: no preview camera/light, and keep named anatomy objects.
bpy.ops.object.select_all(action="DESELECT")
for col in COLLECTIONS.values():
    for obj in col.objects:
        obj.select_set(True)
bpy.context.view_layer.objects.active = next(iter(COLLECTIONS["bones"].objects))
destination = output_path()
os.makedirs(os.path.dirname(destination), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=destination,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_animations=False,
)
print("Nyro upper-limb prototype exported:", destination)
print("Exported anatomical meshes:", sum(len(c.objects) for c in COLLECTIONS.values()))
