-- ============================================================================
-- Migracion 0005 — Instrucciones de cobro del organizador
-- ============================================================================
-- Texto libre que cada club redacta a su manera (banco, cedula/RIF, telefono,
-- numero de cuenta, titular...). El corredor lo ve al elegir Pago Movil o
-- Transferencia en el formulario de inscripcion.
-- ============================================================================

alter table public.organizers
  add column if not exists payment_instructions_pago_movil text,
  add column if not exists payment_instructions_transferencia text;
