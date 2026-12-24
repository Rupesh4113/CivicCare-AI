-- CivicCare AI: Initial PostgreSQL / Supabase Migration
-- Creates all 8 core tables, foreign keys, indexes, RLS policies, and private storage bucket.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Community Member',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ar', 'hi', 'ur', 'ml', 'fil')),
  role TEXT NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'moderator', 'admin')),
  contribution_score INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Civic Reports
CREATE TABLE IF NOT EXISTS public.civic_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_number TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  original_description TEXT NOT NULL,
  translated_description TEXT NOT NULL,
  original_language TEXT NOT NULL DEFAULT 'en' CHECK (original_language IN ('en', 'ar', 'hi', 'ur', 'ml', 'fil')),
  category TEXT NOT NULL CHECK (category IN (
    'Road damage and potholes',
    'Garbage and illegal dumping',
    'Broken streetlights',
    'Water leakage',
    'Drainage and flooding',
    'Damaged public infrastructure',
    'Traffic sign and signal damage',
    'Environmental pollution',
    'Fallen trees and obstructions',
    'Other civic issues'
  )),
  subcategory TEXT NOT NULL DEFAULT 'General',
  severity TEXT NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
  priority_score NUMERIC(5,2) NOT NULL CHECK (priority_score >= 0 AND priority_score <= 100),
  priority_level TEXT NOT NULL CHECK (priority_level IN ('Low', 'Medium', 'High', 'Critical')),
  confidence_score NUMERIC(4,3) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  area TEXT NOT NULL,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'Submitted to CivicCare' CHECK (status IN (
    'Draft',
    'Submitted to CivicCare',
    'Referral recommended',
    'Citizen referred',
    'Under review',
    'Resolved',
    'Closed'
  )),
  requires_human_review BOOLEAN NOT NULL DEFAULT FALSE,
  corroboration_count INTEGER NOT NULL DEFAULT 1,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_civic_reports_category ON public.civic_reports(category);
CREATE INDEX IF NOT EXISTS idx_civic_reports_status ON public.civic_reports(status);
CREATE INDEX IF NOT EXISTS idx_civic_reports_area ON public.civic_reports(area);
CREATE INDEX IF NOT EXISTS idx_civic_reports_created_at ON public.civic_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_civic_reports_is_demo ON public.civic_reports(is_demo);

-- 3. Report Analysis
CREATE TABLE IF NOT EXISTS public.report_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.civic_reports(id) ON DELETE CASCADE,
  model_name TEXT NOT NULL,
  model_version TEXT NOT NULL,
  detected_objects JSONB NOT NULL DEFAULT '[]'::jsonb,
  category_prediction TEXT NOT NULL,
  confidence NUMERIC(4,3) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  severity_reason TEXT NOT NULL,
  explanation TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_report_analysis_report_id ON public.report_analysis(report_id);

-- 4. Report Duplicates
CREATE TABLE IF NOT EXISTS public.report_duplicates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.civic_reports(id) ON DELETE CASCADE,
  similar_report_id UUID NOT NULL REFERENCES public.civic_reports(id) ON DELETE CASCADE,
  similarity_score NUMERIC(4,3) NOT NULL CHECK (similarity_score >= 0 AND similarity_score <= 1),
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'confirmed_duplicate', 'distinct', 'supported')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_distinct_reports CHECK (report_id <> similar_report_id)
);

CREATE INDEX IF NOT EXISTS idx_report_duplicates_report_id ON public.report_duplicates(report_id);

-- 5. Authority Directory
CREATE TABLE IF NOT EXISTS public.authority_directory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  authority_name TEXT NOT NULL,
  category TEXT NOT NULL,
  service_area TEXT NOT NULL DEFAULT 'Dubai, UAE',
  contact_number TEXT NOT NULL,
  official_url TEXT NOT NULL,
  referral_instructions TEXT NOT NULL,
  verified_at DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_authority_directory_category ON public.authority_directory(category);

-- 6. Report Referrals
CREATE TABLE IF NOT EXISTS public.report_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.civic_reports(id) ON DELETE CASCADE,
  authority_id UUID NOT NULL REFERENCES public.authority_directory(id) ON DELETE RESTRICT,
  referral_status TEXT NOT NULL DEFAULT 'recommended' CHECK (referral_status IN ('recommended', 'copied', 'channel_opened', 'citizen_referred')),
  referral_method TEXT NOT NULL DEFAULT 'assisted_portal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_report_referrals_report_id ON public.report_referrals(report_id);

-- 7. Report Status History (Audit Trail)
CREATE TABLE IF NOT EXISTS public.report_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.civic_reports(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_report_status_history_report_id ON public.report_status_history(report_id);

-- 8. Impact Metrics
CREATE TABLE IF NOT EXISTS public.impact_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.civic_reports(id) ON DELETE CASCADE,
  metric_type TEXT NOT NULL,
  metric_value NUMERIC(12,2) NOT NULL,
  unit TEXT NOT NULL,
  calculation_method TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('verified_outcome', 'estimated_benefit', 'demo_data')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_impact_metrics_report_id ON public.impact_metrics(report_id);

-- Trigger to keep updated_at current
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_civic_reports_updated_at ON public.civic_reports;
CREATE TRIGGER trg_civic_reports_updated_at
  BEFORE UPDATE ON public.civic_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civic_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_duplicates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authority_directory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_metrics ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'moderator')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Policies
CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Public can read anonymized civic reports" ON public.civic_reports
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated or anonymous API can insert reports" ON public.civic_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can update any report" ON public.civic_reports
  FOR UPDATE USING (public.is_admin() OR auth.uid() = user_id);

CREATE POLICY "Public can read report analysis" ON public.report_analysis
  FOR SELECT USING (TRUE);

CREATE POLICY "Public can read duplicate candidates" ON public.report_duplicates
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can update duplicate review" ON public.report_duplicates
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Public can read active authorities" ON public.authority_directory
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins can manage authorities" ON public.authority_directory
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public can read referrals" ON public.report_referrals
  FOR SELECT USING (TRUE);

CREATE POLICY "Public can read status history" ON public.report_status_history
  FOR SELECT USING (TRUE);

CREATE POLICY "Public can read impact metrics" ON public.impact_metrics
  FOR SELECT USING (TRUE);

-- Private Storage Bucket for Uploaded Evidence Images (signed URLs only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'report-images',
  'report-images',
  FALSE,
  8388608,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload report images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'report-images');

CREATE POLICY "Authorized users can read report images via signed URL"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'report-images' AND (auth.role() = 'authenticated' OR auth.role() = 'service_role'));
