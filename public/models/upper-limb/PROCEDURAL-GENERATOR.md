# Generate the first Nyro upper-limb model

## Requirements

- Blender 4.x with the glTF 2.0 exporter enabled (the exporter is included in standard Blender distributions).
- No third-party Python packages are required by the generator.

## Run

From the repository root:

```bash
blender --background --python scripts/generate_upper_limb.py -- --output public/models/upper-limb/upper-limb.glb
npm run anatomy:inspect
```

The generator creates separately named meshes for the clavicle, scapula, humerus, radius, ulna, carpals, selected muscles, nerves and arteries. It exports only anatomy meshes; the preview camera and light are excluded.

## Important anatomical limitation

This is a **procedural visual prototype**, not a validated anatomical atlas. The geometry is intentionally simplified and does not yet model every attachment, origin, insertion, branching pattern, small structure, hand bone or anatomical variation. The generated file must not be used as a clinical reference or presented to students as fully accurate anatomy.

Before educational release:
1. Review the model with anatomy references and a qualified anatomy educator.
2. Correct orientation, laterality, spatial relationships, origins/insertions and nerve/vessel paths.
3. Add the remaining hand structures and any missing muscles/branches.
4. Build a reviewed exact-name map from Nyro's lesson IDs to GLB node names.
5. Test the exported GLB in the browser, optimise its geometry, and measure mobile download size and frame rate.

## Stable object names

The generator uses names such as `humerus`, `biceps_brachii`, `median_nerve` and `brachial_artery`. Keep these names stable once the viewer's structure map depends on them. Each object also receives `nyro_id`, `anatomy_layer` and `asset_status` custom properties in Blender; verify which metadata survives GLB export before relying on it in the web app.
