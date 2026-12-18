-- Feedback pilihan ganda + data untuk funnel penawaran personal setelah submit
alter table public.user_feedback
  add column if not exists most_useful text[],
  add column if not exists improve text[],
  add column if not exists least_needed text[],
  add column if not exists target text,
  add column if not exists stage text,
  add column if not exists deadline_window text,
  add column if not exists critique text,
  add column if not exists offer_log jsonb;
