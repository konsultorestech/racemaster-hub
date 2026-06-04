-- ============================================================================
-- Seed — Primer evento real (cliente cero)
-- ============================================================================
-- Inserta el organizador Falcon Trail Runners y la Ruta Cataratas Rio Hueque
-- 2026. Pensado para que al ejecutar la migracion la app no este vacia.
--
-- Nota: el evento es gratis ("entre panas") asi que price_ves y price_usd
-- van a 0. La cover_image_url apunta a una imagen tropical de Unsplash que
-- el club puede sustituir mas adelante por una foto propia del rio Hueque.
-- ============================================================================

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
  '2026-06-13T07:00:00.000Z',
  'Cabure, Sierra de San Luis',
  'Falcon',
  'trail',
  8,
  'Caminata-trail de 8K por la ruta de las cataratas del rio Hueque, en la Sierra de San Luis. Evento entre panas, sin costo de inscripcion, abierto a corredores y caminantes que quieran disfrutar del paisaje. Recorrido tecnico pero accesible para principiantes. Trae hidratacion y ganas.',
  0,
  0,
  100,
  23,
  'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEisuvhrfnFUkkpXJ0-l7sVsVzf8BfycymCweD3wrn1MNA6vaL5G0HgqCLFHKlSXxikfBK-G-asJgMPuyfalu9ZK-SuAC-rlUGUzIXPbd2fxNd_NF_cOl_2y_odJH4o1K4UL79AYhCIDcl8v/s1600/Espectacular+I.JPG',
  'published',
  array[
    'Hidratacion en ruta',
    'Dorsal personalizado con QR',
    'Compania de la mejor banda de trail de Falcon',
    'Paisaje increible'
  ]
from org
on conflict (slug) do nothing;
