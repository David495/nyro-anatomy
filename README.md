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

## Current status
Early product foundation with a working 3D viewer prototype. Authentication and verified anatomical learning content are being developed.
