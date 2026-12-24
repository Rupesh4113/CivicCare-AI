# CivicCare AI

**An AI agent that transforms ordinary citizens from passive observers into active contributors to smarter, safer and cleaner communities.**

> *"CivicCare AI doesn't just help citizens report problems. It helps communities understand, prioritize and measure the changes that make their cities better."*

---

## Overview

**CivicCare AI** is an open-source (GPL-3.0) multilingual civic intelligence platform initially configured for **Dubai, UAE** and designed to adapt to any city worldwide.

Dubai already provides leading digital civic reporting services (such as Dubai Municipality `800900` and RTA `8009090`). CivicCare AI **complements** these official channels by focusing on:
1. **Multilingual Accessibility & Voice**: English, Arabic (RTL), Hindi, Urdu (RTL), Malayalam, and Filipino with automatic language detection and browser speech recognition + text fallback.
2. **Explainable Computer Vision**: Classifies 10 civic categories (JPG, JPEG, PNG, WEBP up to 8 MB), surfaces visible evidence, flags blurry/irrelevant uploads, and honestly states AI limitations.
3. **Configurable Prioritization & Duplicate Corroboration**: Transparent `35/25/20/10/10` scoring (0–100) and geospatial+textual duplicate detection that lets citizens corroborate existing reports instead of duplicating them.
4. **Smart, Transparent Authority Routing**: Matches reports to verified Dubai authorities (Dubai Municipality `800900`, RTA `8009090`, DEWA `991`, Dubai Police `999 / 901`) with copyable summaries—clearly distinguishing CivicCare AI guidance from official government submission.
5. **Community Impact Dashboard**: Interactive OpenStreetMap + Leaflet map, Recharts analytics, and strict separation of **Verified Outcomes**, **Estimated Potential Benefits**, and **Demonstration Data**.

---

## Tech Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Leaflet (OpenStreetMap)
- **Backend & Validation**: Next.js Route Handlers, Zod, Rate Limiting, Input Sanitization
- **Database & Storage**: Supabase PostgreSQL (8 tables + RLS + Private Storage Bucket) with automatic local/serverless fallback for zero-config demos
- **External AI Inference Service**: Python FastAPI + Hugging Face Transformers (`services/inference/`) with deterministic server-side fallback

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env.local

# 3. Run development server
npm run dev
```

Open `http://localhost:3000`.

### Demo Admin Credentials
- **URL**: `/admin`
- **Demo Passcode**: `civiccare-admin-2026` (configurable via `DEMO_ADMIN_PASSCODE`)

### Running Tests & Production Build
```bash
npm test
npm run build
```

---

## Netlify Deployment (`@netlify/plugin-nextjs`)

1. Push this repository to GitHub.
2. In **Netlify**, click **Add new site → Import an existing project** and select your GitHub repository.
3. Netlify automatically detects [netlify.toml](netlify.toml) (`command = "npm run build"`, `publish = ".next"`, `@netlify/plugin-nextjs`).
4. Add environment variables from [.env.example](.env.example) in **Site configuration → Environment variables** (optional—Demo Fallback mode works out-of-the-box) and click **Deploy site**.

---

## Fly.io / Docker Deployment (Persistent Micro-VM + Volume)

1. Install the Fly CLI (`flyctl`) and authenticate (`fly auth login`).
2. Launch and create the persistent volume (stores local JSON data at `/data` without requiring Supabase):
   ```bash
   fly launch --no-deploy
   fly volumes create civiccare_data --size 1 --region fra
   fly deploy
   ```
3. Or run locally with Docker:
   ```bash
   docker build -t civiccare-ai .
   docker run -p 3000:3000 -v civiccare_data:/data civiccare-ai
   ```

---

## Railway Deployment (Recommended for Full-Stack + Persistent Storage)

1. Push this repository to GitHub.
2. Create a new project in **Railway** → **Deploy from GitHub repo** (uses [railway.toml](railway.toml) automatically).
3. *(Optional)* Attach a Railway Volume (e.g. `/data`) to persist demo/fallback JSON reports across restarts without Supabase, or configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
4. *(Optional)* Add a second Railway service pointing to `services/inference` (uses [services/inference/railway.toml](services/inference/railway.toml)) and set `AI_INFERENCE_URL` on the Next.js service.

---

## Vercel Deployment

1. Push this repository to GitHub.
2. Import the project in the **Vercel Dashboard** (or run `vercel --prod` with Vercel CLI).
3. Configure Environment Variables (see `.env.example`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(Server-only, never prefix with `NEXT_PUBLIC_`)*
   - `AI_INFERENCE_URL` *(External FastAPI service URL, optional—fallback works automatically)*
   - `AI_INFERENCE_API_KEY` *(Server-only)*
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_MAP_TILE_URL`
4. Deploy! CivicCare AI works both with full Supabase + External Inference connected and in standalone Demo Fallback mode.

---

## Limitations
- **Not an Official Government Portal**: Unless an authorized government API integration is connected, CivicCare AI provides assisted referral guidance and copyable summaries rather than direct official submission.
- **Computer Vision Scope**: AI cannot detect hidden structural damage, exact engineering risk, or legal violations from a photograph alone.
- **Demo Data**: Seeded Dubai reports are explicitly labeled `DEMO DATA` and separated from live verified outcomes.
