-- ============================================================================
-- Migracion 0003 — Tabla inscriptions
-- ============================================================================
-- Cada inscripcion es la participacion de un corredor en un evento concreto.
-- En esta primera version no hay tabla "runners" separada: guardamos los
-- datos del inscrito directamente. Cuando metamos perfiles persistentes,
-- migraremos a una tabla runners y aqui solo guardaremos runner_id.
-- ============================================================================

create table if not exists public.inscriptions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,

  -- Datos personales del corredor
  full_name text not null,
  email text not null,
  phone text,
  document_id text, -- cedula / dni / pasaporte
  birthdate date not null,
  gender text check (gender in ('M', 'F', 'X')),

  -- Logistica
  t_shirt_size text check (t_shirt_size in ('XS','S','M','L','XL','XXL')),
  emergency_contact_name text,
  emergency_contact_phone text,

  -- Categoria asignada automaticamente al inscribirse
  category text not null check (category in ('junior', 'senior', 'mayors')),

  -- Numero de dorsal (lo asigna el sistema; unico por evento)
  bib_number integer not null,

  -- Pago
  -- pending: esperando validacion (Pago Movil con captura)
  -- confirmed: pago verificado o evento gratis
  -- failed: rechazado
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'confirmed', 'failed')
  ),
  payment_method text check (
    payment_method in ('pago_movil', 'transferencia', 'stripe', 'free')
  ),
  payment_amount_ves numeric default 0,
  payment_amount_usd numeric default 0,
  payment_reference text, -- referencia bancaria, txid stripe, etc.

  notes text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inscriptions_event_id_idx on public.inscriptions(event_id);
create index if not exists inscriptions_email_idx on public.inscriptions(email);
create index if not exists inscriptions_payment_status_idx on public.inscriptions(payment_status);
create unique index if not exists inscriptions_event_bib_unique on public.inscriptions(event_id, bib_number);
-- Evita que el mismo email se inscriba dos veces al mismo evento
create unique index if not exists inscriptions_event_email_unique on public.inscriptions(event_id, lower(email));

-- Trigger updated_at
drop trigger if exists set_inscriptions_updated_at on public.inscriptions;
create trigger set_inscriptions_updated_at
  before update on public.inscriptions
  for each row execute function public.set_updated_at();

-- Trigger para mantener events.registered_count sincronizado
create or replace function public.update_event_registered_count()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') then
    if new.payment_status = 'confirmed' then
      update public.events set registered_count = registered_count + 1 where id = new.event_id;
    end if;
    return new;
  elsif (tg_op = 'UPDATE') then
    if old.payment_status != 'confirmed' and new.payment_status = 'confirmed' then
      update public.events set registered_count = registered_count + 1 where id = new.event_id;
    elsif old.payment_status = 'confirmed' and new.payment_status != 'confirmed' then
      update public.events set registered_count = greatest(0, registered_count - 1) where id = new.event_id;
    end if;
    return new;
  elsif (tg_op = 'DELETE') then
    if old.payment_status = 'confirmed' then
      update public.events set registered_count = greatest(0, registered_count - 1) where id = old.event_id;
    end if;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists sync_event_registered_count on public.inscriptions;
create trigger sync_event_registered_count
  after insert or update or delete on public.inscriptions
  for each row execute function public.update_event_registered_count();

-- RLS abierta para MVP (igual que organizers y events)
alter table public.inscriptions enable row level security;

drop policy if exists "inscriptions public read" on public.inscriptions;
create policy "inscriptions public read" on public.inscriptions
  for select using (true);

drop policy if exists "inscriptions open write" on public.inscriptions;
create policy "inscriptions open write" on public.inscriptions
  for all using (true) with check (true);
