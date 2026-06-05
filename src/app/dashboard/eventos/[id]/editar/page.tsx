import { notFound } from "next/navigation";
import { getEventById } from "@/lib/db/events";
import { ensureOrganizerForCurrentUser } from "@/lib/actions/organizer";
import EditEventForm from "./edit-form";

type Params = Promise<{ id: string }>;

export const dynamic = "force-dynamic";

export default async function EditEventPage({ params }: { params: Params }) {
  const { id } = await params;

  const organizer = await ensureOrganizerForCurrentUser();
  const event = await getEventById(id);

  if (!event) notFound();
  if (!organizer || event.organizer_id !== organizer.id) {
    // El usuario actual no es duenio del evento
    notFound();
  }

  return <EditEventForm event={event} />;
}
