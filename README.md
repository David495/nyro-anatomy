# Nyro Anatomy

**Explore. Understand. Master Anatomy.**

Nyro Anatomy is an interactive anatomy learning platform built around structured learning, assessment, and an immersive 3D anatomy laboratory.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Three.js / React Three Fiber (planned for the anatomy laboratory)
- Supabase (planned for authentication, profiles, and learning progress)
- Cloudflare R2 + CDN (planned for anatomy assets)
- Paystack (planned for subscriptions)

## Getting started
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment
Copy `.env.example` to `.env.local` when backend services are configured. Never commit secrets.

## Product principles
- Designed for mobile devices and unreliable network connections.
- Keep large 3D assets on object storage/CDN, not the application server.
- Support downloadable learning packages and offline study.
- Anatomical content and 3D assets must be reviewed for accuracy and licensing before publication.

## Current status
Initial frontend foundation. Authentication, database, payments, offline packages, and the 3D lab will be implemented in later phases.
