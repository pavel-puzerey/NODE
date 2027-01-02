-- Load recipes: which dies were used (sizing, expander mandrel, seating).
-- Run once in the Supabase SQL editor. It does not change the existing loads table.
create table if not exists public.load_dies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  load_id text not null,                  -- id of the load recipe (no foreign key, so a load change never blocks a save)
  sizing_die text default '',
  mandrel_die text default '',
  seating_die text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, load_id)
);

alter table public.load_dies enable row level security;

drop policy if exists "load_dies select own" on public.load_dies;
create policy "load_dies select own" on public.load_dies for select using (auth.uid() = user_id);
drop policy if exists "load_dies insert own" on public.load_dies;
create policy "load_dies insert own" on public.load_dies for insert with check (auth.uid() = user_id);
drop policy if exists "load_dies update own" on public.load_dies;
create policy "load_dies update own" on public.load_dies for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "load_dies delete own" on public.load_dies;
create policy "load_dies delete own" on public.load_dies for delete using (auth.uid() = user_id);

create index if not exists load_dies_user_load on public.load_dies (user_id, load_id);
