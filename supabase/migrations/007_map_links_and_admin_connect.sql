-- 007_map_links_and_admin_connect.sql
-- Adds venue_map_url to organizer_accounts, organizer_events, and stall_passes

ALTER TABLE IF EXISTS public.organizer_accounts
  ADD COLUMN IF NOT EXISTS venue_map_url TEXT;

ALTER TABLE IF EXISTS public.organizer_events
  ADD COLUMN IF NOT EXISTS venue_map_url TEXT;

ALTER TABLE IF EXISTS public.stall_passes
  ADD COLUMN IF NOT EXISTS venue_map_url TEXT;

