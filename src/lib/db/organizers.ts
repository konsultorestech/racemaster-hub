import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type Organizer = Database["public"]["Tables"]["organizers"]["Row"];
export type OrganizerInsert =
  Database["public"]["Tables"]["organizers"]["Insert"];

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
