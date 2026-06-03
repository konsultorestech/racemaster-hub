"use server";

import { currentUser } from "@clerk/nextjs/server";
import {
  createOrganizer,
  getOrganizerByClerkId,
  type Organizer,
} from "@/lib/db/organizers";
import { slugify } from "@/lib/db/events";

// Garantiza que existe una fila organizers para el usuario Clerk autenticado.
// Si no existe, la crea con un nombre y slug derivados del usuario.
// Devuelve el organizer (o null si no hay sesion).
export async function ensureOrganizerForCurrentUser(): Promise<Organizer | null> {
  const user = await currentUser();
  if (!user) return null;

  // Busca primero por si ya existe
  const existing = await getOrganizerByClerkId(user.id);
  if (existing) return existing;

  // Si no, lo crea
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    user.emailAddresses[0]?.emailAddress.split("@")[0] ||
    "Organizador";

  const baseSlug = slugify(name);
  // Anade sufijo aleatorio corto para evitar colisiones de slug
  const suffix = Math.random().toString(36).slice(2, 6);
  const slug = `${baseSlug}-${suffix}`;

  return createOrganizer({
    clerk_user_id: user.id,
    name,
    slug,
    plan: "junior",
  });
}
