# Nyro Anatomy

**Explore. Understand. Master Anatomy.**

Nyro Anatomy is an interactive anatomy learning platform built around structured learning, assessment, and an immersive 3D anatomy laboratory.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Three.js / React Three Fiber
- Supabase authentication and student profiles
- Cloudflare R2 + CDN for large anatomy assets when needed

## Getting started
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment
Copy `.env.example` to `.env.local` and add the Supabase publishable key for the Nyro Anatomy project. Never commit secrets.

## Product principles
- Learning features are currently available without payment.
- Designed for mobile devices and unreliable network connections.
- Keep large 3D assets on object storage/CDN, not the application server.
- Support downloadable learning packages and offline study.
- Anatomical content and 3D assets must be reviewed for accuracy and licensing before publication.

## Upper-limb anatomical source pipeline

The upper-limb skeletal and muscular meshes are being migrated from the
procedural prototype to source-derived anatomical geometry from Z-Anatomy /
BodyParts3D. The source archive is downloaded to the ignored `.cache/`
directory and is never committed to the repository.

On Windows PowerShell:

1. Download and verify the upstream source archive:

   ```powershell
   .\scripts\download_z_anatomy.ps1
   ```

2. Inspect the exact source object names and collection hierarchy with Blender
   4.5 (replace the path with the one printed by the download script):

   ```powershell
   & "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" --background "C:\path\to\Startup.blend" --python scripts/inspect_z_anatomy.py -- --output tools/anatomy-source/z-anatomy-inventory.json
   ```

3. Use the generated inventory to build the upper-limb export manifest. The
   export will include only verified skeletal and muscular source objects,
   retaining separate mesh names for interactive selection in the viewer.

Do not export unrelated atlas systems. The upstream atlas contains some
third-party contributions with different licence terms; the upper-limb pipeline
is intentionally restricted to the skeletal and muscular systems.

### Third-party model attribution

See [upper-limb model notices](public/models/upper-limb/THIRD-PARTY-NOTICES.md).
Derived anatomical mesh assets must retain the applicable ShareAlike licence
and attribution. Nyro's independently written application code is not relicensed
by this model notice.

## Current status
Early product foundation with a working 3D viewer prototype. Authentication and verified anatomical learning content are being developed.
