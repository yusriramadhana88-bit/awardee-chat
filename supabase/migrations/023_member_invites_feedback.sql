-- Migration 023: link undangan member (mentee/klien khusus) + masukan pengguna (UX feedback).
CREATE TABLE IF NOT EXISTS public.member_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  label TEXT,
  tier TEXT NOT NULL DEFAULT 'vvip',
  grant_start TIMESTAMPTZ NOT NULL,
  grant_end TIMESTAMPTZ NOT NULL,
  max_uses INT NOT NULL DEFAULT 1,
  uses INT NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.member_invites ENABLE ROW LEVEL SECURITY;  -- hanya service role

CREATE TABLE IF NOT EXISTS public.user_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  email TEXT,
  tier TEXT,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  area TEXT,
  liked TEXT,
  confusing TEXT,
  suggestion TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;  -- hanya service role
CREATE INDEX IF NOT EXISTS user_feedback_created_idx ON public.user_feedback(created_at DESC);
