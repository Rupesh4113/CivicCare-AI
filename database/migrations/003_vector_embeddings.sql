-- CivicCare AI: pgvector Extension & Semantic Vector Storage Migration
-- Enables 128-dimensional vector embeddings for semantic search and duplicate detection.

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS public.report_embeddings (
  report_id UUID PRIMARY KEY REFERENCES public.civic_reports(id) ON DELETE CASCADE,
  embedding vector(128) NOT NULL,
  embedding_model TEXT NOT NULL DEFAULT 'civiccare-hash-v1',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_report_embeddings_cosine
  ON public.report_embeddings
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 50);

ALTER TABLE public.report_embeddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read report embeddings" ON public.report_embeddings
  FOR SELECT USING (TRUE);

CREATE OR REPLACE FUNCTION public.match_civic_reports(
  query_embedding vector(128),
  match_threshold FLOAT DEFAULT 0.35,
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  report_id UUID,
  similarity FLOAT
)
LANGUAGE sql STABLE
AS $$
  SELECT
    re.report_id,
    1 - (re.embedding <=> query_embedding) AS similarity
  FROM public.report_embeddings re
  WHERE 1 - (re.embedding <=> query_embedding) > match_threshold
  ORDER BY re.embedding <=> query_embedding
  LIMIT match_count;
$$;
