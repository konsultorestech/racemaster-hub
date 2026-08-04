import { getInscriptionById } from "@/lib/db/inscriptions";
import { getEventById } from "@/lib/db/events";
import { generateDorsalPdf } from "@/lib/pdf/dorsal";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const inscription = await getInscriptionById(id);
  if (!inscription) {
    return new Response("Inscripcion no encontrada", { status: 404 });
  }

  const event = await getEventById(inscription.event_id);
  if (!event) {
    return new Response("Evento no encontrado", { status: 404 });
  }

  const pdf = await generateDorsalPdf(inscription, event);

  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="dorsal-${inscription.bib_number}.pdf"`,
    },
  });
}
