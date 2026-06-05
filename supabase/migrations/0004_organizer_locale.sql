-- ============================================================================
-- Migracion 0004 — País e idioma preferido del organizador
-- ============================================================================
-- country: ISO 3166-1 alpha-2 (VE, CO, MX, PA, AR, CL, PE, EC...).
--   Por defecto VE porque el MVP arranca en Venezuela.
-- preferred_language: codigo BCP 47 corto (es, en, pt). Por ahora solo se
--   guarda la preferencia; la traduccion real llegara cuando integremos
--   next-intl en un sprint dedicado.
-- ============================================================================

alter table public.organizers
  add column if not exists country text not null default 'VE',
  add column if not exists preferred_language text not null default 'es';

-- Indice opcional por si filtramos por pais en el futuro
create index if not exists organizers_country_idx on public.organizers(country);

-- Constraint blanda: country debe ser 2 letras
alter table public.organizers
  drop constraint if exists organizers_country_format;
alter table public.organizers
  add constraint organizers_country_format check (length(country) = 2);
