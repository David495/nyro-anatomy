"""
Build a compact, accurate upper-limb manifest from the Z-Anatomy Blender source.

Run:
  blender --background "C:/path/to/Startup.blend" --python scripts/build_upper_limb_manifest.py -- --output tools/anatomy-source/upper-limb-manifest.json

Unlike the first inventory script, this walks the real collection tree and records
only objects directly linked to collections in the selected upper-limb branches.
It does not infer membership by recursively assigning every descendant to its
parent collection.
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
    "Muscles of upper limb": "muscles",
    "Muscles of hand": "muscles",
}


def parse_args():
    argv = sys.argv
    values = argv[argv.index("--") + 1:] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--output",
        default="tools/anatomy-source/upper-limb-manifest.json",
    )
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


def main():
    args = parse_args()
    memberships = {}
    matched_collection_counts = {name: 0 for name in TARGETS}
    matched_object_names = {}

    for collection, path in walk_collection(bpy.context.scene.collection):
        category = TARGETS.get(collection.name)
        if not category:
            continue
        matched_collection_counts[collection.name] += len(collection.objects)
        for obj in collection.objects:
            if obj.type != "MESH":
                continue
            entry = matched_object_names.setdefault(
                obj.name,
                {"object": obj, "categories": set(), "source_collections": set()},
            )
            entry["categories"].add(category)
            entry["source_collections"].add(path)

    records = []
    for name in sorted(matched_object_names, key=str.casefold):
        entry = matched_object_names[name]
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
        "collection_direct_object_counts": matched_collection_counts,
        "object_count": len(records),
        "objects": records,
    }

    output = os.path.abspath(args.output)
    os.makedirs(os.path.dirname(output), exist_ok=True)
    with open(output, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, separators=(",", ":"))

    print("\n=== COMPACT UPPER-LIMB MANIFEST ===")
    print(f"Unique mesh objects: {len(records)}")
    print(f"Bones: {sum('bones' in r['category'] for r in records)}")
    print(f"Muscles: {sum('muscles' in r['category'] for r in records)}")
    print("Direct object links in target collections:")
    for name, count in matched_collection_counts.items():
        print(f"  {name}: {count}")
    print("\nMesh names:")
    for record in records:
        print(f"  [{','.join(record['category'])}] {record['name']} ({record['polygons']:,} faces)")
    print(f"\nManifest: {output}")
    print(f"Size: {os.path.getsize(output) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
