# Changelog

## [1.0.0] - 2026-12-24
### Added
- Complete Next.js App Router MVP with 7 pages (`/`, `/report`, `/assistant`, `/reports`, `/dashboard`, `/admin`, `/transparency`).
- 6-language i18n framework (`en`, `ar`, `hi`, `ur`, `ml`, `fil`) with RTL layout for Arabic and Urdu, automatic language detection, and browser voice input with text fallback.
- Multi-agent AI pipeline (`LanguageDetectionAgent`, `MultilingualNormalizationAgent`, `ComputerVisionAgent`, `IssueClassificationAgent`, `DuplicateDetectionAgent`, `PrioritizationAgent`, `ServiceRoutingAgent`).
- 13+ Zod-validated REST API endpoints with rate limiting and RBAC admin protection.
- Supabase PostgreSQL schema & RLS migrations (`database/migrations/`) plus zero-config local/serverless fallback store with 32 seeded Dubai `DEMO DATA` reports.
- Standalone Python FastAPI + Hugging Face inference service (`services/inference/`).
- Comprehensive documentation, automated Vitest test suite, and 12-slide competition presentation.
