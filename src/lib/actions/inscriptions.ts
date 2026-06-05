"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  categoryFromBirthdate,
  createInscription,
  nextBibNumberForEvent,
} from "@/lib/db/inscriptions";
import { getEventBySlug } from "@/lib/db/events";

const inscriptionInputSchema = z.object({
  fullName: z.string().min(3, "Nombre completo requerido"),
  email: z.email("Email invalido"),
  phone: z.string().min(7, "Teléfono requerido").optional().or(z.literal("")),
  documentId: z.string().optional().or(z.literal("")),
  birthdate: z.string().min(1, "Fecha de nacimiento requerida"),
  gender: z.enum(["M", "F", "X"]),
  tShirtSize: z.enum(["XS", "S", "M", "L", "XL", "XXL"]).optional(),
  emergencyContactName: z.string().optional().or(z.literal("")),
  emergencyContactPhone: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type CreateInscriptionResult =
  | { ok: true; inscriptionId: string; bibNumber: number }
  | { ok: false; error: string };

export async function createInscriptionAction(
  eventSlug: string,
  input: unknown,
): Promise<CreateInscriptionResult> {
  const parsed = inscriptionInputSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "Datos invalidos",
    };
  }

  const event = await getEventBySlug(eventSlug);
  if (!event) {
    return { ok: false, error: "Evento no encontrado" };
  }
  if (event.status !== "published") {
    return { ok: false, error: "Este evento no esta abierto a inscripciones" };
  }
  if (event.registered_count >= event.max_participants) {
    return { ok: false, error: "El evento esta lleno" };
  }

  const category = categoryFromBirthdate(parsed.data.birthdate, event.date);
  const bibNumber = await nextBibNumberForEvent(event.id);

  // Si el evento es gratis, el pago queda confirmado al instante
  const isFree =
    Number(event.price_usd) === 0 && Number(event.price_ves) === 0;

  const inscription = await createInscription({
    event_id: event.id,
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    document_id: parsed.data.documentId || null,
    birthdate: parsed.data.birthdate,
    gender: parsed.data.gender,
    t_shirt_size: parsed.data.tShirtSize ?? null,
    emergency_contact_name: parsed.data.emergencyContactName || null,
    emergency_contact_phone: parsed.data.emergencyContactPhone || null,
    notes: parsed.data.notes || null,
    category,
    bib_number: bibNumber,
    payment_status: isFree ? "confirmed" : "pending",
    payment_method: isFree ? "free" : null,
    payment_amount_ves: isFree ? 0 : event.price_ves,
    payment_amount_usd: isFree ? 0 : event.price_usd,
  });

  if (!inscription) {
    return {
      ok: false,
      error:
        "No se pudo guardar la inscripcion. Posiblemente este email ya esta inscrito al evento.",
    };
  }

  revalidatePath(`/e/${eventSlug}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/eventos");

  return {
    ok: true,
    inscriptionId: inscription.id,
    bibNumber: inscription.bib_number,
  };
}
