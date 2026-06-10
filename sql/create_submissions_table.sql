-- ============================================================
-- Academic Pathway Recommendation Engine — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- 1. Create custom ENUM types
CREATE TYPE qualification_level AS ENUM (
  'high_school',
  'diploma',
  'bachelors',
  'masters',
  'phd',
  'dba'
);

CREATE TYPE recommendation_type AS ENUM (
  'certification',
  'dba',
  'phd',
  'honorary_doctorate'
);

-- 2. Create the submissions table
CREATE TABLE submissions (
  id                        UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name                 TEXT          NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 100),
  email                     TEXT          NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  highest_qualification     qualification_level NOT NULL,
  years_of_experience       INTEGER       NOT NULL CHECK (years_of_experience >= 0 AND years_of_experience <= 50),
  current_profession        TEXT          NOT NULL CHECK (char_length(current_profession) >= 2 AND char_length(current_profession) <= 100),
  career_goal               TEXT          NOT NULL CHECK (char_length(career_goal) >= 10 AND char_length(career_goal) <= 500),
  recommendation            recommendation_type NOT NULL,
  recommendation_reasoning  TEXT          NOT NULL CHECK (char_length(recommendation_reasoning) >= 20),
  created_at                TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- 3. Indexes
CREATE INDEX idx_submissions_created_at ON submissions (created_at DESC);
CREATE INDEX idx_submissions_email ON submissions (email);

-- 4. Row Level Security (RLS)
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert" ON submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public select" ON submissions
  FOR SELECT
  TO anon, authenticated
  USING (true);
