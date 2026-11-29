-- 0001_schema.sql (Phase 8)
-- Supabase holds only what needs a database. Your portfolio TEXT stays in src/content/content.ts.
--   contact_messages : messages sent through the Contact form
--   rate_limits      : shared counter that limits the Contact form (works on serverless hosting)
--   kk_knowledge     : facts the KK assistant may use (Phase 9)
-- All three are private: only server code with the service-role key can touch them (see 0002_rls.sql).

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254),
  subject text not null check (char_length(subject) between 1 and 150),
  message text not null check (char_length(message) between 10 and 5000),
  ip_hash text,                       -- salted hash only, never the raw IP
  created_at timestamptz not null default now()
);
create index contact_messages_created_idx on public.contact_messages (created_at desc);

create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 1,
  primary key (key, window_start)
);

-- Returns true while the caller is within p_limit hits per window, false once over.
create or replace function public.check_rate_limit(p_key text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_start timestamptz; v_hits int;
begin
  v_start := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, v_start, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;
  return v_hits <= p_limit;
end $$;

-- source = 'content': generated from content.ts by `npm run kk:sql` (safe to regenerate).
-- source = 'manual'  : rows you add yourself in the dashboard; regeneration never touches them.
create table public.kk_knowledge (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  content text not null check (char_length(content) between 1 and 2000),
  source text not null default 'manual' check (source in ('content', 'manual')),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index kk_knowledge_active_idx on public.kk_knowledge (is_active);
create trigger kk_knowledge_updated before update on public.kk_knowledge
  for each row execute function public.set_updated_at();
