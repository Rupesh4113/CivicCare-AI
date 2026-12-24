# Architecture Overview

## System Components
1. **Presentation Layer (Next.js App Router + React + Tailwind CSS)**
   - RTL-aware `AppProvider` managing language, direction (`ltr`/`rtl`), and accessibility modes (large text, high contrast).
   - Client-side OpenStreetMap + Leaflet (`DubaiMap`) and Recharts analytics visualizations.
2. **API & Orchestration Layer (Next.js Route Handlers)**
   - Zod request validation, IP rate limiting, HTML/script sanitization, and cookie-based/Supabase admin RBAC.
   - `runCivicAgentWorkflow` coordinates all 7 AI agents with structured JSON outputs and graceful fallbacks.
3. **External AI Inference Service (`services/inference/`)**
   - Independently deployable FastAPI service hosting Hugging Face vision and translation models, keeping heavy ML dependencies out of Vercel serverless functions.
4. **Persistence Layer (`src/lib/db/`)**
   - Primary: Supabase PostgreSQL + Private Storage (`report-images` with signed URLs) + Row Level Security.
   - Fallback: Server-side JSON store with 32 synthetic Dubai `DEMO DATA` records so the MVP runs out-of-the-box without external keys.
