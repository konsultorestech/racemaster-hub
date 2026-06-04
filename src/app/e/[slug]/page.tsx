import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Users,
  Trophy,
  CheckCircle2,
  Mountain,
  Route,
  Footprints,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getEventBySlug } from "@/lib/db/events";

const disciplineIcons = {
  trail: Mountain,
  ruta: Route,
  caminata: Footprints,
};

// Categorias estandar (no estan aun en la BD; iran en Sprint 3)
const STANDARD_CATEGORIES = [
  { id: "junior", name: "Junior", minAge: 16, maxAge: 19 },
  { id: "senior", name: "Senior", minAge: 20, maxAge: 39 },
  { id: "mayors", name: "Mayors", minAge: 40, maxAge: 99 },
];

// Garantiza que la pagina lee siempre datos frescos de Supabase
// (no se cachea estaticamente). Importante mientras editamos por SQL.
export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export default async function PublicEventPage({ params }: { params: Params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const DisciplineIcon =
    disciplineIcons[event.discipline as keyof typeof disciplineIcons] ??
    Trophy;
  const dateFormatted = new Date(event.date).toLocaleDateString("es-VE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeFormatted = new Date(event.date).toLocaleTimeString("es-VE", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const slotsLeft = event.max_participants - event.registered_count;
  const fillPct = Math.round(
    (event.registered_count / event.max_participants) * 100,
  );

  return (
    <article className="flex flex-col">
      <div
        className="relative h-64 sm:h-96 bg-cover bg-center bg-zinc-200"
        style={{
          backgroundImage: event.cover_image_url
            ? `url(${event.cover_image_url})`
            : undefined,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-5xl px-6 py-8 text-white">
          <div className="flex items-center gap-2 mb-3">
            <Badge className="bg-white/20 backdrop-blur text-white border-0 capitalize">
              <DisciplineIcon className="h-3 w-3 mr-1" />
              {event.discipline}
            </Badge>
            <Badge className="bg-white/20 backdrop-blur text-white border-0">
              {event.distance_km}K
            </Badge>
            <Badge className="bg-white/20 backdrop-blur text-white border-0">
              {event.state}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            {event.name}
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-10 grid lg:grid-cols-[1fr_320px] gap-8 w-full">
        <div className="space-y-8">
          <div className="grid sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <Calendar className="h-5 w-5 text-orange-600 mb-2" />
                <p className="text-xs text-zinc-500 uppercase">Fecha</p>
                <p className="font-semibold capitalize">{dateFormatted}</p>
                <p className="text-sm text-zinc-500">{timeFormatted}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <MapPin className="h-5 w-5 text-orange-600 mb-2" />
                <p className="text-xs text-zinc-500 uppercase">Lugar</p>
                <p className="font-semibold">{event.location}</p>
                <p className="text-sm text-zinc-500">{event.state}, Venezuela</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <Users className="h-5 w-5 text-orange-600 mb-2" />
                <p className="text-xs text-zinc-500 uppercase">Cupos</p>
                <p className="font-semibold">
                  {event.registered_count} / {event.max_participants}
                </p>
                <p className="text-sm text-zinc-500">
                  {slotsLeft} disponibles ({fillPct}% lleno)
                </p>
              </CardContent>
            </Card>
          </div>

          <section>
            <h2 className="text-xl font-bold mb-3">Sobre el evento</h2>
            <p className="text-zinc-700 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </section>

          {event.includes.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3">
                Que incluye tu inscripcion
              </h2>
              <ul className="grid sm:grid-cols-2 gap-2">
                {event.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-zinc-700">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-xl font-bold mb-3">Categorias</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {STANDARD_CATEGORIES.map((cat) => (
                <Card key={cat.id}>
                  <CardContent className="pt-6">
                    <Trophy className="h-4 w-4 text-orange-600 mb-2" />
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-sm text-zinc-500">
                      {cat.minAge} - {cat.maxAge} anos
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Card className="border-2 border-lime-500">
            <CardContent className="pt-6 space-y-4">
              <div>
                <p className="text-sm text-zinc-500">Precio de inscripción</p>
                {Number(event.price_usd) === 0 && Number(event.price_ves) === 0 ? (
                  <div className="mt-1">
                    <span className="text-4xl font-black text-lime-600">
                      Gratis
                    </span>
                    <p className="text-xs text-zinc-500 mt-1">
                      Evento entre panas, sin costo de inscripción
                    </p>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-bold">
                      ${event.price_usd}
                    </span>
                    <span className="text-zinc-500">o</span>
                    <span className="text-xl font-semibold">
                      Bs. {event.price_ves}
                    </span>
                  </div>
                )}
              </div>

              <Separator />

              <Button
                asChild
                size="lg"
                className="w-full rounded-full bg-lime-500 hover:bg-lime-600 text-zinc-950"
              >
                <Link href={`/e/${event.slug}/inscripcion`}>
                  Inscribirme ahora
                </Link>
              </Button>

              <div className="text-xs text-zinc-500 space-y-1">
                <p className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Pago
                  Movil y transferencia
                </p>
                <p className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Stripe
                  internacional
                </p>
                <p className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Dorsal
                  con QR incluido
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </article>
  );
}
