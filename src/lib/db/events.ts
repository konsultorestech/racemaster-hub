import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type EventRow = Database["public"]["Tables"]["events"]["Row"];
export type EventInsert = Database["public"]["Tables"]["events"]["Insert"];
export type EventUpdate = Database["public"]["Tables"]["events"]["Update"];

// Lista todos los eventos de un organizador (para su dashboard).
export async function listEventsByOrganizer(
  organizerId: string,
): Promise<EventRow[]> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("organizer_id", organizerId)
    .order("date", { ascending: true });

  if (error) {
    console.error("[db/events] listEventsByOrganizer:", error);
    return [];
  }
  return data ?? [];
}

// Lista eventos publicados (para la landing publica).
export async function listPublishedEvents(): Promise<EventRow[]> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("status", "published")
    .order("date", { ascending: true });

  if (error) {
    console.error("[db/events] listPublishedEvents:", error);
    return [];
  }
  return data ?? [];
}

// Recupera un evento por su slug publico.
export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("[db/events] getEventBySlug:", error);
    return null;
  }
  return data;
}

// Recupera un evento por su id (para edicion en dashboard).
export async function getEventById(id: string): Promise<EventRow | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[db/events] getEventById:", error);
    return null;
  }
  return data;
}

// Crea un evento nuevo.
export async function createEvent(
  values: EventInsert,
): Promise<EventRow | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .insert(values)
    .select()
    .single();

  if (error) {
    console.error("[db/events] createEvent:", error);
    return null;
  }
  return data;
}

// Actualiza un evento existente. Solo aplica los campos pasados.
export async function updateEvent(
  id: string,
  values: EventUpdate,
): Promise<EventRow | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[db/events] updateEvent:", error);
    return null;
  }
  return data;
}

// Borra un evento por id. Las inscripciones asociadas caen en cascada.
export async function deleteEvent(id: string): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase.from("events").delete().eq("id", id);

  if (error) {
    console.error("[db/events] deleteEvent:", error);
    return false;
  }
  return true;
}

// Helper: convierte un nombre legible en slug URL-friendly.
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quitar acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
