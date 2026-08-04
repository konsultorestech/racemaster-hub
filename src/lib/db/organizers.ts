import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type Organizer = Database["public"]["Tables"]["organizers"]["Row"];
export type OrganizerInsert =
  Database["public"]["Tables"]["organizers"]["Insert"];
export type OrganizerUpdate =
  Database["public"]["Tables"]["organizers"]["Update"];

// Recupera un organizer por su clerk_user_id, o null si no existe todavia.
export async function getOrganizerByClerkId(
  clerkUserId: string,
): Promise<Organizer | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("organizers")
    .select("*")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (error) {
    console.error("[db/organizers] getOrganizerByClerkId:", error);
    return null;
  }
  return data;
}

// Recupera un organizer por su id (para mostrar sus datos de cobro en el
// formulario publico de inscripcion).
export async function getOrganizerById(
  id: string,
): Promise<Organizer | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("organizers")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[db/organizers] getOrganizerById:", error);
    return null;
  }
  return data;
}

// Crea un organizer nuevo asociado a un usuario Clerk.
export async function createOrganizer(
  values: OrganizerInsert,
): Promise<Organizer | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("organizers")
    .insert(values)
    .select()
    .single();

  if (error) {
    console.error("[db/organizers] createOrganizer:", error);
    return null;
  }
  return data;
}

// Actualiza datos del organizer (perfil del club).
export async function updateOrganizer(
  id: string,
  values: OrganizerUpdate,
): Promise<Organizer | null> {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("organizers")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[db/organizers] updateOrganizer:", error);
    return null;
  }
  return data;
}
