-- Planeta de Planes · esquema de Supabase
-- Ejecuta este archivo en el SQL Editor de tu proyecto antes que seed.sql.

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 120),
  description text not null check (char_length(trim(description)) between 20 and 1500),
  category text not null check (char_length(trim(category)) between 2 and 40),
  mood text not null check (mood in ('creativo', 'tranquilo', 'con energía', 'social', 'curioso')),
  duration_minutes integer not null check (duration_minutes between 1 and 1440),
  budget_level text not null check (budget_level in ('gratis', 'bajo', 'flexible')),
  company_types text[] not null default '{}'::text[] check (
    cardinality(company_types) between 1 and 3
    and company_types <@ array['solo', 'amigos', 'familia']::text[]
  ),
  materials text[] not null default '{}'::text[],
  steps text[] not null default '{}'::text[],
  adaptation_solo text,
  adaptation_friends text,
  adaptation_family text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  activity_id uuid not null references public.activities (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint favorites_user_activity_unique unique (user_id, activity_id)
);

create index if not exists activities_published_created_idx
  on public.activities (is_published, created_at desc);

create index if not exists activities_mood_idx
  on public.activities (mood);

create index if not exists activities_budget_idx
  on public.activities (budget_level);

create index if not exists activities_company_types_idx
  on public.activities using gin (company_types);

create index if not exists favorites_user_created_idx
  on public.favorites (user_id, created_at desc);

create index if not exists favorites_activity_idx
  on public.favorites (activity_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists activities_set_updated_at on public.activities;

create trigger activities_set_updated_at
  before update on public.activities
  for each row
  execute function public.set_updated_at();

alter table public.activities enable row level security;
alter table public.favorites enable row level security;

drop policy if exists "Las actividades publicadas son visibles para todos" on public.activities;
create policy "Las actividades publicadas son visibles para todos"
  on public.activities
  for select
  using (is_published = true);

drop policy if exists "Cada persona ve sus propios favoritos" on public.favorites;
create policy "Cada persona ve sus propios favoritos"
  on public.favorites
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Cada persona guarda sus propios favoritos" on public.favorites;
create policy "Cada persona guarda sus propios favoritos"
  on public.favorites
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Cada persona elimina sus propios favoritos" on public.favorites;
create policy "Cada persona elimina sus propios favoritos"
  on public.favorites
  for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on table public.activities from anon, authenticated;
revoke all on table public.favorites from anon, authenticated;

grant select on table public.activities to anon, authenticated;
grant select, insert, delete on table public.favorites to authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;
