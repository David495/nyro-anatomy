"""
Inspect a downloaded Z-Anatomy Startup.blend before selecting export objects.

Run:
  blender --background "C:/path/to/Startup.blend" --python scripts/inspect_z_anatomy.py -- --output tools/anatomy-source/z-anatomy-inventory.json

The script does not modify the source file. It writes exact mesh names, collection
paths, dimensions, bounds, and material names so the export manifest can be
built from verified source objects rather than guessed labels.
"""
import argparse
import json
import os
import sys

import bpy
from mathutils import Vector


def parse_args():
    argv = sys.argv
    values = argv[argv.index("--") + 1:] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--output",
        default="tools/anatomy-source/z-anatomy-inventory.json",
        help="JSON inventory output path",
    )
    parser.add_argument(
        "--filter",
        default="",
        help="Optional case-insensitive substring filter for object names",
    )
    return parser.parse_args(values)


def collection_paths(collection, prefix=""):
    current = f"{prefix}/{collection.name}" if prefix else collection.name
    yield current
    for child in collection.children:
        yield from collection_paths(child, current)


def object_collection_paths(obj):
    paths = []
    for collection in obj.users_collection:
        paths.extend(collection_paths(collection))
    return sorted(set(paths))


def world_bounds(obj):
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    minimum = [min(point[i] for point in corners) for i in range(3)]
    maximum = [max(point[i] for point in corners) for i in range(3)]
    return {
        "min": [round(value, 6) for value in minimum],
        "max": [round(value, 6) for value in maximum],
        "dimensions": [round(maximum[i] - minimum[i], 6) for i in range(3)],
    }


def main():
    args = parse_args()
    needle = args.filter.casefold().strip()
    records = []
    type_counts = {}
    collection_counts = {}

    for obj in sorted(bpy.data.objects, key=lambda item: item.name.casefold()):
        if needle and needle not in obj.name.casefold():
            continue
        paths = object_collection_paths(obj)
        type_counts[obj.type] = type_counts.get(obj.type, 0) + 1
        for path in paths:
            collection_counts[path] = collection_counts.get(path, 0) + 1

        record = {
            "name": obj.name,
            "type": obj.type,
            "collections": paths,
            "hide_render": bool(obj.hide_render),
            "hide_viewport": bool(obj.hide_viewport),
        }
        if obj.type == "MESH":
            record["mesh"] = {
                "vertices": len(obj.data.vertices),
                "polygons": len(obj.data.polygons),
                "materials": [
                    slot.material.name if slot.material else None
                    for slot in obj.material_slots
                ],
                **world_bounds(obj),
            }
        records.append(record)

    payload = {
        "source": "Z-Anatomy / Models-of-human-anatomy / Startup.blend",
        "blender_version": bpy.app.version_string,
        "scene": bpy.context.scene.name if bpy.context.scene else None,
        "object_count": len(records),
        "type_counts": type_counts,
        "collection_counts": collection_counts,
        "objects": records,
    }

    output = os.path.abspath(args.output)
    os.makedirs(os.path.dirname(output), exist_ok=True)
    with open(output, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)

    print("\n=== Z-ANATOMY SOURCE INVENTORY ===")
    print(f"Objects recorded: {len(records)}")
    print("Object types:")
    for name, count in sorted(type_counts.items()):
        print(f"  {name}: {count}")
    print("Top-level collection counts:")
    for name, count in sorted(collection_counts.items()):
        if "/" not in name:
            print(f"  {name}: {count}")
    print(f"Full inventory: {output}")


if __name__ == "__main__":
    main()
