-- ============================================================================
-- Seed — Primer evento real (cliente cero)
-- ============================================================================
-- Inserta el organizador Falcon Trail Runners y la Ruta Cataratas Rio Hueque
-- 2026. Pensado para que al ejecutar la migracion la app no este vacia.
-- ============================================================================

-- Organizador demo (clerk_user_id = 'demo_organizer' es placeholder; cuando
-- crees tu usuario real, puedes actualizar este campo o eliminar la fila)
insert into public.organizers (
  clerk_user_id, name, slug, plan, state, city, verified
) values (
  'demo_organizer',
  'Falcon Trail Runners',
  'falcon-trail-runners',
  'junior',
  'Falcon',
  'Coro',
  true
)
on conflict (clerk_user_id) do nothing;

-- Evento de prueba — Ruta Cataratas
with org as (
  select id from public.organizers where slug = 'falcon-trail-runners' limit 1
)
insert into public.events (
  organizer_id, slug, name, date, location, state,
  discipline, distance_km, description,
  price_ves, price_usd, max_participants, registered_count,
  cover_image_url, status, includes
)
select
  org.id,
  'ruta-cataratas-rio-hueque-2026',
  'Ruta Cataratas Rio Hueque 2026',
  '2026-03-15T07:00:00.000Z',
  'Cabure, Sierra de San Luis',
  'Falcon',
  'trail',
  8,
  'Caminata-trail de 8K por la ruta de las cataratas del rio Hueque. Recorrido tecnico pero accesible para principiantes. Incluye hidratacion en ruta, dorsal personalizado y almuerzo opcional al finalizar.',
  250,
  12,
  100,
  23,
  'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200&q=80',
  'published',
  array[
    'Hidratacion en ruta',
    'Dorsal personalizado con QR',
    'Medalla finisher',
    'Seguro deportivo',
    'Foto oficial'
  ]
from org
on conflict (slug) do nothing;
