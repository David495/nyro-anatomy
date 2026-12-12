"""
Export the real upper-limb skeletal and muscular meshes from Z-Anatomy to GLB.

Run with Blender:
  blender --background Startup.blend --python scripts/export_upper_limb_glb.py -- \
    --manifest tools/anatomy-source/upper-limb-manifest.json \
    --output public/models/upper-limb/upper-limb.glb

The manifest is generated locally and is intentionally not committed.
"""
import argparse
import json
import os
import sys

import bpy

EXCLUDED_OBJECTS = {"Manubrium of sternum"}


def parse_args():
    argv = sys.argv
    values = argv[argv.index("--") + 1:] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--manifest",
        default="tools/anatomy-source/upper-limb-manifest.json",
    )
    parser.add_argument(
        "--output",
        default="public/models/upper-limb/upper-limb.glb",
    )
    parser.add_argument(
        "--metadata-output",
        default="public/models/upper-limb/structure-map.json",
    )
    return parser.parse_args(values)


def main():
    args = parse_args()
    manifest_path = os.path.abspath(args.manifest)
    output_path = os.path.abspath(args.output)
    metadata_path = os.path.abspath(args.metadata_output)

    if not os.path.isfile(manifest_path):
        raise FileNotFoundError(
            f"Manifest not found: {manifest_path}\n"
            "Run scripts/build_upper_limb_manifest.py first."
        )

    with open(manifest_path, "r", encoding="utf-8") as handle:
        manifest = json.load(handle)

    records = [
        record
        for record in manifest.get("objects", [])
        if record.get("name") not in EXCLUDED_OBJECTS
        and any(layer in record.get("category", []) for layer in ("bones", "muscles"))
    ]
    if not records:
        raise RuntimeError("The manifest contains no exportable upper-limb structures.")

    missing = []
    selected = []
    metadata = []

    bpy.ops.object.select_all(action="DESELECT")

    for record in records:
        name = record["name"]
        obj = bpy.data.objects.get(name)
        if obj is None:
            missing.append(name)
            continue
        if obj.type != "MESH" or not obj.data.polygons:
            missing.append(name)
            continue

        layers = record.get("category", [])
        layer = "bones" if "bones" in layers else "muscles"

        # glTF node extras let the viewer identify each anatomical layer without
        # relying on fragile name matching or a separately maintained lookup.
        obj["nyro_layer"] = layer
        obj["nyro_source"] = "Z-Anatomy"
        obj["nyro_source_name"] = name

        obj.hide_set(False)
        obj.hide_render = False
        obj.select_set(True)
        selected.append(obj)

        metadata.append({
            "id": name,
            "name": name,
            "layer": layer,
            "nodeNames": [name],
            "source": "Z-Anatomy",
            "vertices": record.get("vertices", 0),
            "polygons": record.get("polygons", 0),
        })

    if missing:
        preview = "\n".join(f"  - {name}" for name in missing[:20])
        raise RuntimeError(
            f"{len(missing)} manifest object(s) were not found in the Blender scene:\n"
            f"{preview}"
        )

    expected = len(records)
    if len(selected) != expected:
        raise RuntimeError(f"Expected {expected} meshes, selected {len(selected)}.")

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    os.makedirs(os.path.dirname(metadata_path), exist_ok=True)

    bpy.context.view_layer.objects.active = selected[0]

    result = bpy.ops.export_scene.gltf(
        filepath=output_path,
        export_format="GLB",
        use_selection=True,
        export_apply=False,
        export_yup=True,
        export_extras=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_skins=False,
        export_animations=False,
    )
    if "FINISHED" not in result:
        raise RuntimeError(f"Blender glTF export did not finish: {result}")

    with open(metadata_path, "w", encoding="utf-8") as handle:
        json.dump(
            {
                "source": manifest.get("source", "Z-Anatomy"),
                "license": "CC BY-SA 4.0 / CC BY-SA 2.1 Japan; see THIRD-PARTY-NOTICES.md",
                "structureCount": len(metadata),
                "structures": metadata,
            },
            handle,
            ensure_ascii=False,
            separators=(",", ":"),
        )

    total_polygons = sum(record.get("polygons", 0) for record in records)
    bones = sum(item["layer"] == "bones" for item in metadata)
    muscles = sum(item["layer"] == "muscles" for item in metadata)

    print("\n=== Z-ANATOMY UPPER-LIMB GLB EXPORT ===")
    print(f"Exported mesh objects: {len(selected)}")
    print(f"Bones: {bones}")
    print(f"Muscles: {muscles}")
    print(f"Source polygons: {total_polygons:,}")
    print(f"GLB: {output_path}")
    print(f"GLB size: {os.path.getsize(output_path) / (1024 * 1024):.2f} MB")
    print(f"Structure map: {metadata_path}")
    print(f"Structure map size: {os.path.getsize(metadata_path) / 1024:.1f} KB")
    print("\nThe sternum manubrium was excluded. Original source mesh geometry was not decimated.")


if __name__ == "__main__":
    main()
