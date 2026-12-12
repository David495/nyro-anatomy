"""Diagnose where Z-Anatomy stores upper-limb and hand bones."""
import re
import bpy

TERMS = re.compile(
    r"(clavicle|scapula|humerus|radius|ulna|carpal|scaphoid|lunate|"
    r"triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|"
    r"metacarp|phalan|sternum|bone)",
    re.IGNORECASE,
)


def collection_path(collection):
    paths = []
    def walk(current, prefix=""):
        path = f"{prefix}/{current.name}" if prefix else current.name
        if current == collection:
            paths.append(path)
            return True
        for child in current.children:
            if walk(child, path):
                return True
        return False
    walk(bpy.context.scene.collection)
    return paths[0] if paths else collection.name


print("\n=== GLOBAL BONE-NAME OBJECT SEARCH ===")
matches = []
for obj in bpy.data.objects:
    if TERMS.search(obj.name):
        collections = [collection_path(c) for c in obj.users_collection]
        vertices = len(obj.data.vertices) if obj.type == "MESH" else 0
        polygons = len(obj.data.polygons) if obj.type == "MESH" else 0
        matches.append((obj.name, obj.type, vertices, polygons, collections))

for name, kind, vertices, polygons, collections in sorted(matches, key=lambda x: x[0].casefold()):
    print(f"{kind:8} {name} | vertices={vertices} faces={polygons} | {', '.join(collections)}")

print(f"\nTotal matching objects: {len(matches)}")

print("\n=== COLLECTIONS WITH BONE / HAND TERMS ===")
for collection in sorted(bpy.data.collections, key=lambda c: c.name.casefold()):
    if re.search(r"(bone|carpal|hand|phal|metacarp|skelet)", collection.name, re.I):
        direct = [
            f"{obj.name} [{obj.type}]"
            for obj in collection.objects
        ]
        print(f"COLLECTION {collection.name} | direct objects: {len(direct)}")
        for item in direct:
            print(f"  {item}")
