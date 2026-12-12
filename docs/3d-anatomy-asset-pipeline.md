# Nyro Anatomy 3D Asset Pipeline

## First production asset: right upper limb

Nyro's first source candidate is the **Open3DModel - Upper limb - English labels** atlas, represented in the Ana3D catalogue as the right upper limb.

- Catalogue: https://ana3d.app/en/atlas/o3d-upper-limb/
- Original source/download project: https://anatomytool.org/open3dmodel
- Source atlas: Open3D project; Jan Kooloos, RadboudUMC, Eungyeol Lee, LUMC and collaborators.
- Source licence: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0).
- Scope: right upper limb; bones, joints, ligaments, muscles, tendons/fasciae, arteries, veins, brachial plexus and nerves, bursae and tendon sheaths.
- Catalogue count: 707 structures.

The model is right-sided only. Do not mirror it to create a left limb without a separate review of laterality, orientation, and any asymmetrical structures.

## Asset intake gate

Do not put an uninspected model into production. Before integration:

1. Obtain the original GLB and preserve an untouched copy outside the application bundle.
2. Record its SHA-256, source URL, retrieval date, original file size, and exact licence/credit text.
3. Inspect the GLB container, required glTF extensions, node names, mesh count, triangle count, materials, textures, and bounds.
4. Confirm every selectable mesh has a stable, non-empty node name.
5. Build an explicit reviewed mapping from Nyro structure IDs to one or more source node names. Never select anatomy by loose substring matching.
6. Test parent structures and their sub-parts separately. A muscle may be represented by several meshes, and parent/part overlays must not be mistaken for separate anatomy.
7. Preserve the source asset and attribution record alongside any derivative.

## Performance targets

These are Nyro engineering targets, not claims about the source model:

- Keep the initial route payload free of the 3D model. Load the viewer and model only when the learner opens the 3D lab.
- Prefer a geometry-only derivative where permitted; avoid shipping source textures that do not materially improve learning.
- Use meshopt or Draco compression after checking browser compatibility. If Draco is required, bundle the decoder locally rather than depending on a third-party CDN at runtime.
- Split large regions into independently loadable packs where the model structure allows it.
- Start with a target of 8 MB or less for the first upper-limb download; measure actual transfer and GPU memory on a modest phone before accepting it.
- Keep labels, structure descriptions, quizzes, and metadata separate from the geometry file so text can load first.
- Show a lightweight loading state and a useful fallback if WebGL or the asset is unavailable.
- Cache the downloaded asset for repeat visits, subject to the app's storage budget and cache versioning.

## Proposed repository layout

```
public/
  models/
    upper-limb/
      README.md
      upper-limb.glb             # add only after intake and validation
      structure-map.json         # reviewed Nyro ID -> exact source node names
      model-metadata.json        # measured file and mesh statistics
```

The actual GLB is intentionally not committed yet. The download endpoint must be retrieved and inspected first; a catalogue page or a third-party description is not a substitute for the binary.

## Licence and attribution

The source atlas is identified as CC BY-SA 4.0. Keep the complete source credit and a copy/link to the licence with the model. If Nyro adapts or redistributes the model, the adapted model asset must retain the applicable ShareAlike terms. Keep the model asset and its licence record clearly separated from Nyro's independently authored application code and learning content. Confirm the final distribution arrangement before a commercial release.

Suggested credit (retain the exact source credit supplied with the downloaded asset):

> "Open3DModel - Upper limb - English labels" by Open3D project, Jan Kooloos, RadboudUMC, Eungyeol Lee, LUMC et al. Based on BodyParts3D and Z-Anatomy. Licensed under CC BY-SA 4.0. Source: https://anatomytool.org/open3dmodel

## Acceptance checklist

- [ ] Original GLB obtained and checksum recorded.
- [ ] Licence and full attribution packaged with the asset.
- [ ] GLB validates and all required extensions are supported locally.
- [ ] Mesh/node inventory exported.
- [ ] Exact-name structure map reviewed.
- [ ] Layer visibility and single-structure isolation work.
- [ ] No incorrect parent/part selection.
- [ ] Mobile download size and frame rate measured.
- [ ] Model tested on a low-memory mobile device.
- [ ] Attribution visible in the lab and in repository documentation.
