-- 008_event_poster_and_admin_edits.sql
-- Adds poster_url column to organizer_events for uploaded event posters

ALTER TABLE IF EXISTS public.organizer_events
  ADD COLUMN IF NOT EXISTS poster_url TEXT;

