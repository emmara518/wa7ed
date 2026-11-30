-- ============================================================================
-- WA7ED SHAWERMA — Supabase production schema
-- Run this whole file once in Supabase Dashboard → SQL Editor.
--
-- Model: one row (id = 'main') whose `data` JSONB column holds the complete
-- MenuOverrides document: { items, customItems, offers, customOffers, brand,
-- updatedAt }. The browser reads it publicly and subscribes to Realtime.
-- ============================================================================

create table if not exists public.menu_state (
  id text primary key default 'main',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint menu_state_single_row check (id = 'main')
);

comment on table public.menu_state is
  'Single-row JSONB document with WA7ED menu overrides. Public read; authenticated writes only.';
comment on column public.menu_state.data is
  'MenuOverrides JSON: items, customItems, offers, customOffers, brand, updatedAt.';

-- Seed the empty MenuOverrides document exactly once.
insert into public.menu_state (id, data)
values (
  'main',
  '{"items":{},"customItems":[],"offers":{},"customOffers":[],"brand":{},"updatedAt":null}'::jsonb
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.menu_state enable row level security;

drop policy if exists "menu_state_public_read" on public.menu_state;
create policy "menu_state_public_read"
  on public.menu_state
  for select
  to anon, authenticated
  using (true);

drop policy if exists "menu_state_admin_insert" on public.menu_state;
create policy "menu_state_admin_insert"
  on public.menu_state
  for insert
  to authenticated
  with check (id = 'main');

drop policy if exists "menu_state_admin_update" on public.menu_state;
create policy "menu_state_admin_update"
  on public.menu_state
  for update
  to authenticated
  using (id = 'main')
  with check (id = 'main');

-- Deliberately no DELETE policy and no DELETE grant: the row must always exist.

grant usage on schema public to anon, authenticated;
grant select on public.menu_state to anon, authenticated;
grant insert, update on public.menu_state to authenticated;

-- ---------------------------------------------------------------------------
-- Timestamp maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_menu_state_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_menu_state_updated_at on public.menu_state;
create trigger set_menu_state_updated_at
before insert or update on public.menu_state
for each row
execute function public.set_menu_state_updated_at();

-- ---------------------------------------------------------------------------
-- Supabase Realtime
-- postgres_changes must be allowed to see the row for anon subscribers.
-- ---------------------------------------------------------------------------
alter table public.menu_state replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) then
    execute 'create publication supabase_realtime';
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'menu_state'
  ) then
    execute 'alter publication supabase_realtime add table public.menu_state';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- Notes
-- ---------------------------------------------------------------------------
-- * Admin writes are read-modify-write of the entire JSONB document.
--   This project assumes a single trusted admin; concurrent saves use
--   "last write wins". Do not run parallel editors against the same row.
-- * Any authenticated Supabase user can update the row. Only create trusted
--   admin users and disable public sign-ups in Authentication settings.
-- * Never use or expose the service-role key in the browser.
