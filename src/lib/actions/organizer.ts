"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { currentUser } from "@clerk/nextjs/server";
import {
  createOrganizer,
  getOrganizerByClerkId,
  updateOrganizer,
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

// ---------------------------------------------------------------------------
// UPDATE
// ---------------------------------------------------------------------------

const profileSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  state: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  country: z.string().length(2, "Pais en codigo ISO (2 letras)"),
  preferredLanguage: z.enum(["es", "en", "pt"]),
  paymentInstructionsPagoMovil: z.string().optional().or(z.literal("")),
  paymentInstructionsTransferencia: z.string().optional().or(z.literal("")),
});

export type UpdateOrganizerResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateOrganizerAction(
  input: unknown,
): Promise<UpdateOrganizerResult> {
  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) {
    return { ok: false, error: "Debes iniciar sesion" };
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Datos invalidos",
    };
  }

  const updated = await updateOrganizer(organizer.id, {
    name: parsed.data.name,
    state: parsed.data.state || null,
    city: parsed.data.city || null,
    country: parsed.data.country.toUpperCase(),
    preferred_language: parsed.data.preferredLanguage,
    payment_instructions_pago_movil:
      parsed.data.paymentInstructionsPagoMovil || null,
    payment_instructions_transferencia:
      parsed.data.paymentInstructionsTransferencia || null,
  });

  if (!updated) {
    return { ok: false, error: "No se pudo guardar el perfil" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/perfil");
  return { ok: true };
}
