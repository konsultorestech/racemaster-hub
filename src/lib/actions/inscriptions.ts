"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  categoryFromBirthdate,
  createInscription,
  getInscriptionById,
  nextBibNumberForEvent,
  updateInscriptionPayment,
} from "@/lib/db/inscriptions";
import { getEventById, getEventBySlug } from "@/lib/db/events";
import { getStripe } from "@/lib/stripe";
import { ensureOrganizerForCurrentUser } from "@/lib/actions/organizer";
import { sendInscriptionConfirmationEmail } from "@/lib/email/inscription-confirmation";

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
  | { ok: true; inscriptionId: string; bibNumber: number; checkoutUrl?: string }
  | { ok: false; error: string };

export async function createInscriptionAction(
  eventSlug: string,
  input: unknown,
  paymentMethod: "stripe" | "pago_movil" | "transferencia" = "stripe",
  paymentReference?: string,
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
    payment_method: isFree
      ? "free"
      : paymentMethod === "stripe"
        ? null
        : paymentMethod,
    payment_reference:
      !isFree && paymentMethod !== "stripe" ? paymentReference || null : null,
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

  await sendInscriptionConfirmationEmail(inscription, event);

  if (isFree || paymentMethod !== "stripe") {
    return {
      ok: true,
      inscriptionId: inscription.id,
      bibNumber: inscription.bib_number,
    };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    customer_email: parsed.data.email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: `Inscripcion: ${event.name}` },
          unit_amount: Math.round(Number(event.price_usd) * 100),
        },
        quantity: 1,
      },
    ],
    metadata: { inscriptionId: inscription.id },
    success_url: `${appUrl}/e/${eventSlug}/inscripcion/confirmacion?id=${inscription.id}`,
    cancel_url: `${appUrl}/e/${eventSlug}/inscripcion?canceled=1`,
  });

  return {
    ok: true,
    inscriptionId: inscription.id,
    bibNumber: inscription.bib_number,
    checkoutUrl: session.url ?? undefined,
  };
}

// ---------------------------------------------------------------------------
// Verificacion manual (Pago Movil / transferencia)
// ---------------------------------------------------------------------------

export type ConfirmPaymentResult = { ok: true } | { ok: false; error: string };

export async function confirmInscriptionPaymentAction(
  inscriptionId: string,
  decision: "confirmed" | "failed",
): Promise<ConfirmPaymentResult> {
  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) {
    return { ok: false, error: "Debes iniciar sesion" };
  }

  const inscription = await getInscriptionById(inscriptionId);
  if (!inscription) {
    return { ok: false, error: "Inscripcion no encontrada" };
  }

  const event = await getEventById(inscription.event_id);
  if (!event || event.organizer_id !== organizer.id) {
    return { ok: false, error: "No tienes permiso sobre esta inscripcion" };
  }

  const updated = await updateInscriptionPayment(inscriptionId, {
    payment_status: decision,
    payment_method: inscription.payment_method,
    payment_reference: inscription.payment_reference,
  });

  if (!updated) {
    return { ok: false, error: "No se pudo actualizar la inscripcion" };
  }

  revalidatePath("/dashboard/inscripciones");
  return { ok: true };
}
