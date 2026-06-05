"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createEvent,
  deleteEvent,
  getEventById,
  slugify,
  updateEvent,
} from "@/lib/db/events";
import { ensureOrganizerForCurrentUser } from "./organizer";

// Schema base del evento. Lo usan create y update.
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
  coverImageUrl: z.string().url().optional().or(z.literal("")),
  status: z
    .enum(["draft", "published", "closed", "completed"])
    .optional(),
});

export type CreateEventResult =
  | { ok: true; eventSlug: string }
  | { ok: false; error: string };

export async function createEventAction(
  input: unknown,
): Promise<CreateEventResult> {
  const parsed = eventInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Datos invalidos" };
  }

  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) {
    return { ok: false, error: "Debes iniciar sesion" };
  }

  const baseSlug = slugify(parsed.data.name);
  const suffix = Math.random().toString(36).slice(2, 6);
  const slug = `${baseSlug}-${suffix}`;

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
    cover_image_url: parsed.data.coverImageUrl || null,
    status: "draft",
  });

  if (!created) {
    return {
      ok: false,
      error: "No se pudo guardar el evento. Revisa la consola del servidor.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/eventos");
  revalidatePath("/");

  return { ok: true, eventSlug: created.slug };
}

// ---------------------------------------------------------------------------
// UPDATE
// ---------------------------------------------------------------------------

export type UpdateEventResult =
  | { ok: true; eventSlug: string }
  | { ok: false; error: string };

export async function updateEventAction(
  eventId: string,
  input: unknown,
): Promise<UpdateEventResult> {
  const parsed = eventInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Datos invalidos" };
  }

  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) {
    return { ok: false, error: "Debes iniciar sesion" };
  }

  // Asegura que el evento pertenece a este organizer
  const existing = await getEventById(eventId);
  if (!existing) {
    return { ok: false, error: "Evento no encontrado" };
  }
  if (existing.organizer_id !== organizer.id) {
    return { ok: false, error: "No tienes permiso para editar este evento" };
  }

  const updated = await updateEvent(eventId, {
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
    cover_image_url: parsed.data.coverImageUrl || null,
    ...(parsed.data.status ? { status: parsed.data.status } : {}),
  });

  if (!updated) {
    return { ok: false, error: "No se pudo actualizar el evento" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/eventos");
  revalidatePath(`/dashboard/eventos/${eventId}/editar`);
  revalidatePath(`/e/${updated.slug}`);
  revalidatePath("/");

  return { ok: true, eventSlug: updated.slug };
}

// ---------------------------------------------------------------------------
// DELETE
// ---------------------------------------------------------------------------

export async function deleteEventAction(eventId: string): Promise<void> {
  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) {
    throw new Error("Debes iniciar sesion");
  }

  const existing = await getEventById(eventId);
  if (!existing) {
    throw new Error("Evento no encontrado");
  }
  if (existing.organizer_id !== organizer.id) {
    throw new Error("No tienes permiso para borrar este evento");
  }

  const ok = await deleteEvent(eventId);
  if (!ok) {
    throw new Error("No se pudo borrar el evento");
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/eventos");
  revalidatePath("/");
  redirect("/dashboard/eventos");
}
