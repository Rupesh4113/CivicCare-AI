# Database Design

## Entity Relationship Diagram

```mermaid
erDiagram
  profiles ||--o{ civic_reports : submits
  civic_reports ||--o{ report_analysis : has
  civic_reports ||--o{ report_duplicates : compares
  civic_reports ||--o{ report_referrals : routes_to
  authority_directory ||--o{ report_referrals : receives
  civic_reports ||--o{ report_status_history : audits
  civic_reports ||--o{ impact_metrics : measures
```

## Migrations
Run `database/migrations/001_initial_schema.sql` followed by `database/migrations/002_seed_authorities_and_demo.sql` in your Supabase SQL Editor. All 8 tables have Row Level Security (RLS) enabled and foreign-key constraints enforced.
