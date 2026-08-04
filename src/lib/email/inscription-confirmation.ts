import "server-only";
import { resend } from "@/lib/resend";
import { generateDorsalPdf } from "@/lib/pdf/dorsal";
import type { InscriptionRow } from "@/lib/db/inscriptions";
import type { EventRow } from "@/lib/db/events";

const CATEGORY_LABELS: Record<InscriptionRow["category"], string> = {
  junior: "Junior",
  senior: "Senior",
  mayors: "Mayors",
};

export async function sendInscriptionConfirmationEmail(
  inscription: InscriptionRow,
  event: EventRow,
): Promise<void> {
  try {
    const dorsalPdf = await generateDorsalPdf(inscription, event);

    const dateFormatted = new Date(event.date).toLocaleDateString("es-VE", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const paymentStatusHtml =
      inscription.payment_status === "confirmed"
        ? `<p style="color:#166534;font-weight:600;">✓ Pago confirmado</p>`
        : `<p style="color:#92400e;font-weight:600;">⏳ Pago pendiente</p>
           <p style="font-size:14px;color:#78716c;">El organizador verificará tu pago y actualizará tu inscripción.</p>`;

    const html = `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
        <h1 style="font-size:20px;">¡Inscripción recibida!</h1>
        <p>Hola ${inscription.full_name},</p>
        <p>Quedaste inscrito en <strong>${event.name}</strong>.</p>
        <div style="background:#f4f4f5;border-radius:8px;padding:16px;margin:16px 0;">
          <p style="margin:0 0 4px;"><strong>Dorsal:</strong> #${inscription.bib_number}</p>
          <p style="margin:0 0 4px;"><strong>Categoría:</strong> ${CATEGORY_LABELS[inscription.category]}</p>
          <p style="margin:0 0 4px;"><strong>Fecha:</strong> ${dateFormatted}</p>
          <p style="margin:0;"><strong>Lugar:</strong> ${event.location}, ${event.state}</p>
        </div>
        ${paymentStatusHtml}
        <p style="font-size:14px;color:#78716c;">
          Adjunto va tu dorsal en PDF, con código QR incluido — llévalo el día
          del evento (impreso o en tu teléfono) para acreditarte más rápido.
        </p>
      </div>
    `;

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: inscription.email,
      subject: `Inscripción confirmada — ${event.name}`,
      html,
      attachments: [
        {
          filename: `dorsal-${inscription.bib_number}.pdf`,
          content: Buffer.from(dorsalPdf).toString("base64"),
        },
      ],
    });
  } catch (err) {
    console.error(
      "[email/inscription-confirmation] no se pudo enviar el correo:",
      err,
    );
  }
}
