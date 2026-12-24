# REST API Documentation

All endpoints validate payloads with **Zod** and return structured JSON errors (`400`, `401`, `404`, `429`, `500`).

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/reports` | Public | List reports with optional `category`, `priority`, `area`, `status`, `dateFrom`, `dateTo` filters. |
| `POST` | `/api/reports` | Public | Create a CivicCare report or corroborate an existing report (`supportExistingReportId`). |
| `GET` | `/api/reports/[id]` | Public | Retrieve a single report by UUID or `reportNumber`. |
| `PATCH` | `/api/reports/[id]` | Admin (except citizen corroborate) | Update status, category, severity, or human-review approval. |
| `POST` | `/api/ai/analyze-image` | Public (Rate-limited) | Validate & analyze uploaded image (JPG/PNG/WEBP <= 8 MB). |
| `POST` | `/api/ai/translate` | Public (Rate-limited) | Normalize citizen text to English with uncertainty review flag. |
| `POST` | `/api/ai/classify` | Public (Rate-limited) | Run full multi-agent classification, priority, duplicate, and routing pipeline. |
| `POST` | `/api/ai/detect-duplicates` | Public | Find nearby candidate reports without auto-discarding. |
| `POST` | `/api/ai/chat` | Public (Rate-limited) | Multilingual conversational assistant turn. |
| `POST` | `/api/routing/recommend` | Public | Match category/severity/area to verified Dubai authorities. |
| `GET` | `/api/authorities` | Public | List active verified authority directory entries. |
| `GET` | `/api/analytics/overview` | Public | KPIs, category/priority/language/area breakdowns, and separated impact metrics. |
| `GET` | `/api/analytics/trends` | Public | Monthly reporting and resolution trends. |
| `POST` | `/api/demo/reset` | Admin | Restore the 32-report synthetic Dubai demo dataset. |
