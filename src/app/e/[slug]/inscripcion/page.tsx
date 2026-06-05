import { notFound } from "next/navigation";
import { getEventBySlug } from "@/lib/db/events";
import InscriptionForm from "./inscription-form";

type Params = Promise<{ slug: string }>;

export const dynamic = "force-dynamic";

export default async function InscriptionPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) notFound();
  if (event.status !== "published") notFound();

  const isFree =
    Number(event.price_usd) === 0 && Number(event.price_ves) === 0;
  const slotsLeft = event.max_participants - event.registered_count;

  return (
    <InscriptionForm
      eventSlug={event.slug}
      eventName={event.name}
      eventDate={event.date}
      eventLocation={`${event.location}, ${event.state}`}
      priceUsd={event.price_usd}
      priceVes={event.price_ves}
      isFree={isFree}
      slotsLeft={slotsLeft}
    />
  );
}
