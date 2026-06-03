-- ============================================================================
-- RaceMaster Hub — Migracion inicial
-- ============================================================================
-- Crea las dos tablas base del MVP:
--   - organizers  (clubes/organizadores, mapeados 1:1 a usuarios Clerk)
--   - events      (eventos creados por organizadores)
--
-- RLS abierto para MVP (lectura publica, escritura por publishable key).
-- En el Sprint 4 (seguridad) sustituiremos por policies basadas en JWT Clerk.
-- ============================================================================

-- Extensiones necesarias
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Tabla: organizers
-- ----------------------------------------------------------------------------
create table if not exists public.organizers (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  name text not null,
  slug text unique not null,
  plan text not null default 'junior' check (plan in ('junior', 'senior', 'mayors')),
  state text,
  city text,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists organizers_clerk_user_id_idx on public.organizers(clerk_user_id);
create index if not exists organizers_slug_idx on public.organizers(slug);

-- ----------------------------------------------------------------------------
-- Tabla: events
-- ----------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references public.organizers(id) on delete cascade,
  slug text unique not null,
  name text not null,
  date timestamptz not null,
  location text not null,
  state text not null,
  discipline text not null check (discipline in ('trail', 'ruta', 'caminata')),
  distance_km numeric not null check (distance_km > 0),
  description text,
  price_ves numeric not null default 0,
  price_usd numeric not null default 0,
  max_participants integer not null default 100 check (max_participants > 0),
  registered_count integer not null default 0,
  cover_image_url text,
  status text not null default 'draft' check (status in ('draft', 'published', 'closed', 'completed')),
  includes text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_organizer_id_idx on public.events(organizer_id);
create index if not exists events_slug_idx on public.events(slug);
create index if not exists events_status_idx on public.events(status);
create index if not exists events_date_idx on public.events(date);

-- ----------------------------------------------------------------------------
-- Trigger para mantener updated_at al dia
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_organizers_updated_at on public.organizers;
create trigger set_organizers_updated_at
  before update on public.organizers
  for each row execute function public.set_updated_at();

drop trigger if exists set_events_updated_at on public.events;
create trigger set_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security (abierta para MVP)
-- ----------------------------------------------------------------------------
-- IMPORTANTE: estas policies son intencionalmente permisivas para
-- avanzar rapido. En un sprint dedicado a seguridad sustituiremos por
-- validacion contra el JWT de Clerk via Supabase RLS templates.
-- ----------------------------------------------------------------------------

alter table public.organizers enable row level security;
alter table public.events enable row level security;

-- Lectura publica de ambas
drop policy if exists "organizers public read" on public.organizers;
create policy "organizers public read" on public.organizers
  for select using (true);

drop policy if exists "events public read" on public.events;
create policy "events public read" on public.events
  for select using (true);

-- Escritura abierta para MVP (publishable key puede insertar/actualizar)
-- TODO: restringir a clerk_user_id = auth.jwt() ->> 'sub' cuando integremos JWT
drop policy if exists "organizers open write" on public.organizers;
create policy "organizers open write" on public.organizers
  for all using (true) with check (true);

drop policy if exists "events open write" on public.events;
create policy "events open write" on public.events
  for all using (true) with check (true);
