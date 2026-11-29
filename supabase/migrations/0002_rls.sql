-- 0002_rls.sql (Phase 8) : lock everything down.
-- RLS on + no policies + no grants = unreachable with the public (anon) key.
-- Only the service-role key, used by server code only (/api/contact, later /api/kk), can read or write.

alter table public.contact_messages enable row level security;
alter table public.rate_limits      enable row level security;
alter table public.kk_knowledge     enable row level security;

revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

revoke all on function public.check_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, int, int) to service_role;
