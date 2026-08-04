import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type InscriptionRow =
  Database["public"]["Tables"]["inscriptions"]["Row"];
export type InscriptionInsert =
  Database["public"]["Tables"]["inscriptions"]["Insert"];

// Devuelve el siguiente numero de dorsal libre para un evento.
// Estrategia simple: MAX(bib_number) + 1, empezando en 1.
// Para eventos con miles de inscripciones reformaremos con secuencias.
export async function nextBibNumberForEvent(eventId: string): Promise<number> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("inscriptions")
    .select("bib_number")
    .eq("event_id", eventId)
    .order("bib_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("[db/inscriptions] nextBibNumberForEvent:", error);
    return 1;
  }
  return data ? data.bib_number + 1 : 1;
}

export async function createInscription(
  values: InscriptionInsert,
): Promise<InscriptionRow | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("inscriptions")
    .insert(values)
    .select()
    .single();

  if (error) {
    console.error("[db/inscriptions] createInscription:", error);
    return null;
  }
  return data;
}

export async function updateInscriptionPayment(
  id: string,
  values: Pick<
    InscriptionRow,
    "payment_status" | "payment_method" | "payment_reference"
  >,
): Promise<InscriptionRow | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("inscriptions")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[db/inscriptions] updateInscriptionPayment:", error);
    return null;
  }
  return data;
}

export async function getInscriptionById(
  id: string,
): Promise<InscriptionRow | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("inscriptions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[db/inscriptions] getInscriptionById:", error);
    return null;
  }
  return data;
}

export async function listInscriptionsByEvent(
  eventId: string,
): Promise<InscriptionRow[]> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("inscriptions")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[db/inscriptions] listInscriptionsByEvent:", error);
    return [];
  }
  return data ?? [];
}

// Helper: decide la categoria deportiva segun la fecha de nacimiento
// y la fecha del evento. Junior <20, Senior 20-39, Mayors 40+.
export function categoryFromBirthdate(
  birthdate: string,
  eventDate: string,
): "junior" | "senior" | "mayors" {
  const birth = new Date(birthdate);
  const event = new Date(eventDate);
  let age = event.getFullYear() - birth.getFullYear();
  const m = event.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && event.getDate() < birth.getDate())) {
    age--;
  }
  if (age < 20) return "junior";
  if (age < 40) return "senior";
  return "mayors";
}
