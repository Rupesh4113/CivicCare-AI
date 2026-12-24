# Privacy & Security

1. **Row Level Security (RLS)**: Enabled across all 8 Supabase PostgreSQL tables. Admin mutations require `admin` or `moderator` role.
2. **Private Image Storage**: Uploaded photos are stored in a private `report-images` bucket (max 8 MB, JPG/PNG/WEBP only) accessed via signed URLs.
3. **No Unauthorized Model Training**: Citizen photographs are never used to train ML models without explicit informed consent.
4. **Anonymous Reporting & Data Minimization**: Citizens may submit without creating an account or sharing personal identifiers.
5. **Consent-Based Geolocation**: Browser geolocation is only requested when the user explicitly clicks the location button.
6. **Server-Side Secrets**: `SUPABASE_SERVICE_ROLE_KEY` and `AI_INFERENCE_API_KEY` are strictly server-side and never exposed in `NEXT_PUBLIC_*` variables.
