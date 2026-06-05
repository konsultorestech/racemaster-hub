import { notFound } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Calendar,
  MapPin,
  Trophy,
  Hash,
  Mail,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getEventBySlug } from "@/lib/db/events";
import { getInscriptionById } from "@/lib/db/inscriptions";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ id?: string }>;

export const dynamic = "force-dynamic";

export default async function InscriptionConfirmationPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ slug }, { id }] = await Promise.all([params, searchParams]);
  if (!id) notFound();

  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const inscription = await getInscriptionById(id);
  if (!inscription || inscription.event_id !== event.id) notFound();

  const dateFormatted = new Date(event.date).toLocaleDateString("es-VE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-2xl px-6 py-12 space-y-6">
      <Card className="border-lime-500 border-2">
        <CardContent className="pt-8 text-center space-y-4">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-lime-100">
            <CheckCircle2 className="h-9 w-9 text-lime-600" />
          </div>
          <div>
            <h1 className="text-3xl font-black">¡Inscripción confirmada!</h1>
            <p className="text-zinc-600 mt-2">
              Te esperamos en la línea de salida 🏁
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-white">
            <Hash className="h-4 w-4 text-lime-400" />
            <span className="text-sm uppercase tracking-wider text-zinc-400">
              Dorsal
            </span>
            <span className="text-2xl font-black text-lime-400">
              #{inscription.bib_number}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <h2 className="font-bold text-lg">{event.name}</h2>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-zinc-600">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4 text-lime-600" />
                <span className="capitalize">{dateFormatted}</span>
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-lime-600" />
                {event.location}, {event.state}
              </span>
            </div>
          </div>

          <div className="border-t pt-4 grid sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-zinc-500 uppercase">Corredor</p>
              <p className="font-medium">{inscription.full_name}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase">Categoría</p>
              <Badge variant="secondary" className="capitalize mt-0.5">
                <Trophy className="h-3 w-3 mr-1" />
                {inscription.category}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase">Email</p>
              <p className="font-medium break-all">{inscription.email}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase">Talla camiseta</p>
              <p className="font-medium">{inscription.t_shirt_size ?? "—"}</p>
            </div>
          </div>

          <div className="border-t pt-4">
            {inscription.payment_status === "confirmed" ? (
              <div className="rounded-lg bg-lime-50 border border-lime-200 p-3 text-sm">
                <p className="font-semibold text-lime-900">
                  ✓ Pago confirmado
                </p>
                <p className="text-lime-800 text-xs mt-1">
                  {inscription.payment_method === "free"
                    ? "Evento gratuito, sin pago necesario."
                    : "Pago verificado por el organizador."}
                </p>
              </div>
            ) : (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm">
                <p className="font-semibold text-amber-900">
                  ⏳ Pago pendiente
                </p>
                <p className="text-amber-800 text-xs mt-1">
                  El organizador te contactará por email con los datos de pago.
                </p>
              </div>
            )}
          </div>

          <div className="border-t pt-4 text-sm text-zinc-600">
            <p className="flex items-start gap-2">
              <Mail className="h-4 w-4 mt-0.5 text-zinc-400 shrink-0" />
              <span>
                En Sprint 4 recibirás un email automático con esta confirmación
                y, próximo al evento, tu dorsal en PDF.
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button asChild variant="outline" className="rounded-full">
          <Link href={`/e/${event.slug}`}>Volver al evento</Link>
        </Button>
      </div>
    </div>
  );
}
