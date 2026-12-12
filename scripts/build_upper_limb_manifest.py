"""
Build a compact upper-limb manifest from the complete Z-Anatomy collection branches.

Only real mesh geometry is included. Empty mesh placeholders used as collection
organisers are excluded. Objects in nested child collections inherit the category
of their selected anatomical root collection.
"""
import argparse
import json
import os
import sys

import bpy
from mathutils import Vector

TARGETS = {
    "Bones of pectoral girdle": "bones",
    "Bones of upper limb": "bones",
    "Right hand": "bones",
    "Left hand": "bones",
    "Muscles of upper limb": "muscles",
    "Muscles of hand": "muscles",
}


def parse_args():
    argv = sys.argv
    values = argv[argv.index("--") + 1:] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="tools/anatomy-source/upper-limb-manifest.json")
    return parser.parse_args(values)


def walk_collection(collection, parent_path=""):
    path = f"{parent_path}/{collection.name}" if parent_path else collection.name
    yield collection, path
    for child in collection.children:
        yield from walk_collection(child, path)


def world_bounds(obj):
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    low = [min(point[i] for point in corners) for i in range(3)]
    high = [max(point[i] for point in corners) for i in range(3)]
    return {
        "min": [round(v, 5) for v in low],
        "max": [round(v, 5) for v in high],
        "dimensions": [round(high[i] - low[i], 5) for i in range(3)],
    }


def is_hand_bone(name):
    """Keep only the 27 named skeletal elements in each hand collection."""
    lower = name.casefold()
    carpal_names = (
        "capitate bone.", "hamate bone.", "lunate bone.", "pisiform bone.",
        "scaphoid bone.", "trapezium bone.", "trapezoid bone.", "triquetrum bone.",
    )
    return (
        any(token in lower for token in carpal_names)
        or "metacarpal bone." in lower
        or ("phalanx of" in lower and "finger of hand." in lower)
    )


def main():
    args = parse_args()
    records_by_name = {}
    direct_counts = {name: 0 for name in TARGETS}
    branch_collection_counts = {name: 0 for name in TARGETS}
    branch_mesh_counts = {name: 0 for name in TARGETS}
    excluded_empty_meshes = 0

    # Find each exact anatomical root, then include its nested collections.
    # This preserves the source hierarchy without matching broad name substrings.
    roots = []
    for collection, path in walk_collection(bpy.context.scene.collection):
        if collection.name in TARGETS:
            roots.append((collection, path, TARGETS[collection.name]))

    for root, root_path, category in roots:
        root_name = root.name
        for collection, path in walk_collection(root):
            branch_collection_counts[root_name] += 1
            direct_counts[root_name] += len(collection.objects) if collection == root else 0
            for obj in collection.objects:
                if root_name in ("Right hand", "Left hand") and not is_hand_bone(obj.name):
                    continue
                if obj.type != "MESH":
                    continue
                if not obj.data.polygons:
                    excluded_empty_meshes += 1
                    continue
                branch_mesh_counts[root_name] += 1
                entry = records_by_name.setdefault(
                    obj.name,
                    {"object": obj, "categories": set(), "source_collections": set()},
                )
                entry["categories"].add(category)
                entry["source_collections"].add(path)

    records = []
    for name in sorted(records_by_name, key=str.casefold):
        entry = records_by_name[name]
        obj = entry["object"]
        records.append({
            "name": obj.name,
            "category": sorted(entry["categories"]),
            "source_collections": sorted(entry["source_collections"]),
            "vertices": len(obj.data.vertices),
            "polygons": len(obj.data.polygons),
            "materials": [
                slot.material.name if slot.material else None
                for slot in obj.material_slots
            ],
            **world_bounds(obj),
        })

    payload = {
        "source": "Z-Anatomy / Models-of-human-anatomy / Startup.blend",
        "blender_version": bpy.app.version_string,
        "collection_direct_object_counts": direct_counts,
        "collection_branch_counts": branch_collection_counts,
        "branch_mesh_object_counts": branch_mesh_counts,
        "excluded_empty_mesh_count": excluded_empty_meshes,
        "object_count": len(records),
        "objects": records,
    }

    output = os.path.abspath(args.output)
    os.makedirs(os.path.dirname(output), exist_ok=True)
    with open(output, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, separators=(",", ":"))

    print("\n=== RECURSIVE UPPER-LIMB MANIFEST ===")
    print(f"Unique anatomical mesh objects: {len(records)}")
    print(f"Bones: {sum('bones' in r['category'] for r in records)}")
    print(f"Muscles: {sum('muscles' in r['category'] for r in records)}")
    print(f"Excluded empty mesh placeholders: {excluded_empty_meshes}")
    print("Anatomical collection branches:")
    for name in TARGETS:
        print(
            f"  {name}: {branch_collection_counts[name]} collections, "
            f"{branch_mesh_counts[name]} mesh links "
            f"({direct_counts[name]} direct root links)"
        )
    print("\nBone mesh names:")
    for record in records:
        if "bones" in record["category"]:
            print(f"  {record['name']} ({record['polygons']:,} faces)")
    print(f"\nManifest: {output}")
    print(f"Size: {os.path.getsize(output) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
