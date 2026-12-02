-- Migration 003: Grant service_role table privileges, enable RLS on claims & notification_deliveries, and configure private findr-images bucket
-- Run after supabase_schema.sql and 002_create_claims_and_deliveries.sql

GRANT USAGE ON SCHEMA public TO service_role, authenticated, anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

ALTER TABLE claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_deliveries ENABLE ROW LEVEL SECURITY;

-- Deny direct anon access by default; service_role bypasses RLS for verified Next.js API routes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'claims' AND policyname = 'Service role claims access'
  ) THEN
    CREATE POLICY "Service role claims access" ON claims
      FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'notification_deliveries' AND policyname = 'Service role deliveries access'
  ) THEN
    CREATE POLICY "Service role deliveries access" ON notification_deliveries
      FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- Ensure private storage bucket exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('findr-images', 'findr-images', false)
ON CONFLICT (id) DO UPDATE SET public = false;
