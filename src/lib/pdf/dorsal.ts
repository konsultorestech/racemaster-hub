import "server-only";
import QRCode from "qrcode";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { InscriptionRow } from "@/lib/db/inscriptions";
import type { EventRow } from "@/lib/db/events";

const CATEGORY_LABELS: Record<InscriptionRow["category"], string> = {
  junior: "Junior",
  senior: "Senior",
  mayors: "Mayors",
};

const CARD_WIDTH = 320;
const CARD_HEIGHT = 480;

// Genera el PDF del dorsal: nombre del evento, numero de dorsal, corredor,
// categoria y un QR que enlaza a la pagina publica de confirmacion.
export async function generateDorsalPdf(
  inscription: InscriptionRow,
  event: EventRow,
): Promise<Uint8Array> {
  const confirmationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/e/${event.slug}/inscripcion/confirmacion?id=${inscription.id}`;
  const qrPng = await QRCode.toBuffer(confirmationUrl, { width: 400 });

  const dateFormatted = new Date(event.date).toLocaleDateString("es-VE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([CARD_WIDTH, CARD_HEIGHT]);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const lime = rgb(0.51, 0.85, 0.14);
  const dark = rgb(0.11, 0.11, 0.13);
  const gray = rgb(0.4, 0.4, 0.44);

  let y = CARD_HEIGHT - 40;

  const eventName = event.name.length > 34 ? `${event.name.slice(0, 34)}...` : event.name;
  page.drawText(eventName, {
    x: 24,
    y,
    size: 13,
    font: fontBold,
    color: dark,
  });
  y -= 18;
  page.drawText(`${dateFormatted} · ${event.location}, ${event.state}`, {
    x: 24,
    y,
    size: 9,
    font: fontRegular,
    color: gray,
  });

  y -= 40;
  page.drawRectangle({
    x: 0,
    y: y - 70,
    width: CARD_WIDTH,
    height: 90,
    color: lime,
  });
  page.drawText("DORSAL", {
    x: 24,
    y: y - 20,
    size: 11,
    font: fontBold,
    color: dark,
  });
  page.drawText(`#${inscription.bib_number}`, {
    x: 24,
    y: y - 55,
    size: 42,
    font: fontBold,
    color: dark,
  });

  y -= 110;
  page.drawText(inscription.full_name, {
    x: 24,
    y,
    size: 15,
    font: fontBold,
    color: dark,
  });
  y -= 20;
  page.drawText(`Categoria: ${CATEGORY_LABELS[inscription.category]}`, {
    x: 24,
    y,
    size: 11,
    font: fontRegular,
    color: gray,
  });

  const qrImage = await pdfDoc.embedPng(qrPng);
  const qrSize = 180;
  page.drawImage(qrImage, {
    x: (CARD_WIDTH - qrSize) / 2,
    y: 40,
    width: qrSize,
    height: qrSize,
  });

  page.drawText("Presenta este codigo el dia del evento", {
    x: 24,
    y: 24,
    size: 8,
    font: fontRegular,
    color: gray,
  });

  return pdfDoc.save();
}
