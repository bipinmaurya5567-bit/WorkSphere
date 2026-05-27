-- WorkSphere Supabase Database Schema
-- Run this in your Supabase SQL Editor at: https://supabase.com/dashboard/project/<your-project>/sql

-- ─────────────────────────────────────────────
-- 1. FAVORITES TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS favorites (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      TEXT NOT NULL,               -- Clerk user ID
  venue_id     TEXT NOT NULL,               -- OSM node ID
  name         TEXT NOT NULL,
  category     TEXT NOT NULL,               -- cafe | library | coworking | other
  address      TEXT,
  lat          DOUBLE PRECISION NOT NULL,
  lng          DOUBLE PRECISION NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, venue_id)
);

-- Index for fast per-user lookups
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);

-- RLS: Each user only sees their own favorites
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own favorites" ON favorites
  FOR ALL USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');


-- ─────────────────────────────────────────────
-- 2. SEARCH HISTORY TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS search_history (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      TEXT NOT NULL,
  query        TEXT NOT NULL,
  lat          DOUBLE PRECISION DEFAULT 0,
  lng          DOUBLE PRECISION DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_created ON search_history(created_at DESC);

ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own history" ON search_history
  FOR ALL USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');


-- ─────────────────────────────────────────────
-- 3. RATINGS TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ratings (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      TEXT NOT NULL,
  venue_id     TEXT NOT NULL,
  rating       SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,
  created_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, venue_id)
);

CREATE INDEX IF NOT EXISTS idx_ratings_venue_id ON ratings(venue_id);
CREATE INDEX IF NOT EXISTS idx_ratings_user_id  ON ratings(user_id);

ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own ratings" ON ratings
  FOR ALL USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');


-- ─────────────────────────────────────────────
-- 4. USER PREFERENCES TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id          TEXT PRIMARY KEY,
  default_radius   INTEGER DEFAULT 2000,       -- meters
  default_filters  TEXT[] DEFAULT ARRAY['cafe','library','coworking'],
  updated_at       TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own preferences" ON user_preferences
  FOR ALL USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');
