"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createEvent, slugify } from "@/lib/db/events";
import { ensureOrganizerForCurrentUser } from "./organizer";

// Mismo schema que usa el form en el cliente (mantenidos en sync).
const eventInputSchema = z.object({
  name: z.string().min(3),
  date: z.string().min(1),
  location: z.string().min(2),
  state: z.string().min(2),
  distanceKm: z.coerce.number().positive(),
  discipline: z.enum(["trail", "ruta", "caminata"]),
  description: z.string().min(10),
  priceVes: z.coerce.number().min(0),
  priceUsd: z.coerce.number().min(0),
  maxParticipants: z.coerce.number().int().positive(),
});

export type CreateEventResult =
  | { ok: true; eventSlug: string }
  | { ok: false; error: string };

export async function createEventAction(
  input: unknown,
): Promise<CreateEventResult> {
  // 1. Valida el input
  const parsed = eventInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Datos invalidos" };
  }

  // 2. Asegura que el organizer existe
  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) {
    return { ok: false, error: "Debes iniciar sesion" };
  }

  // 3. Genera slug unico para el evento
  const baseSlug = slugify(parsed.data.name);
  const suffix = Math.random().toString(36).slice(2, 6);
  const slug = `${baseSlug}-${suffix}`;

  // 4. Inserta el evento
  const created = await createEvent({
    organizer_id: organizer.id,
    slug,
    name: parsed.data.name,
    date: new Date(parsed.data.date).toISOString(),
    location: parsed.data.location,
    state: parsed.data.state,
    discipline: parsed.data.discipline,
    distance_km: parsed.data.distanceKm,
    description: parsed.data.description,
    price_ves: parsed.data.priceVes,
    price_usd: parsed.data.priceUsd,
    max_participants: parsed.data.maxParticipants,
    status: "draft",
  });

  if (!created) {
    return {
      ok: false,
      error: "No se pudo guardar el evento. Revisa la consola del servidor.",
    };
  }

  // 5. Invalida los caches relevantes
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/eventos");
  revalidatePath("/");

  return { ok: true, eventSlug: created.slug };
}
