-- Kode diskon unik sekali pakai (lynk "Diskon Feedback 20% (kode unik)"), 1 kode per akun/email
create table if not exists public.feedback_discount_codes (
  code text primary key,
  assigned_user uuid,
  assigned_email text,
  assigned_at timestamptz,
  used_at timestamptz,
  created_at timestamptz default now()
);
create unique index if not exists feedback_codes_user_uq on public.feedback_discount_codes (assigned_user) where assigned_user is not null;
create unique index if not exists feedback_codes_email_uq on public.feedback_discount_codes (lower(assigned_email)) where assigned_email is not null;
alter table public.feedback_discount_codes enable row level security;
alter table public.user_feedback add column if not exists discount_code text;

-- Ambil kode untuk user/email: kembalikan kode lama bila sudah punya, kalau belum ambil 1 kode bebas secara atomik
create or replace function public.claim_feedback_code(p_user uuid, p_email text) returns text
language plpgsql security definer as $$
declare c text;
begin
  select code into c from feedback_discount_codes
   where (p_user is not null and assigned_user = p_user) or (p_email is not null and lower(assigned_email) = lower(p_email)) limit 1;
  if c is not null then return c; end if;
  update feedback_discount_codes set assigned_user = p_user, assigned_email = lower(p_email), assigned_at = now()
   where code = (select code from feedback_discount_codes where assigned_at is null order by created_at, code limit 1 for update skip locked)
   returning code into c;
  return c;
end $$;
revoke all on function public.claim_feedback_code(uuid, text) from public, anon, authenticated;
