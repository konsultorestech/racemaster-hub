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
import { getEventBySlug } from "@/lib/mock/events";

const disciplineIcons = {
  trail: Mountain,
  ruta: Route,
  caminata: Footprints,
};

type Params = Promise<{ slug: string }>;

export default async function PublicEventPage({ params }: { params: Params }) {
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const DisciplineIcon = disciplineIcons[event.discipline];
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
  const slotsLeft = event.maxParticipants - event.registeredCount;
  const fillPct = Math.round(
    (event.registeredCount / event.maxParticipants) * 100,
  );

  return (
    <article className="flex flex-col">
      {/* Cover */}
      <div
        className="relative h-64 sm:h-96 bg-cover bg-center"
        style={{ backgroundImage: `url(${event.coverImageUrl})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-5xl px-6 py-8 text-white">
          <div className="flex items-center gap-2 mb-3">
            <Badge className="bg-white/20 backdrop-blur text-white border-0 capitalize">
              <DisciplineIcon className="h-3 w-3 mr-1" />
              {event.discipline}
            </Badge>
            <Badge className="bg-white/20 backdrop-blur text-white border-0">
              {event.distanceKm}K
            </Badge>
            <Badge className="bg-white/20 backdrop-blur text-white border-0">
              {event.state}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            {event.name}
          </h1>
          <p className="text-white/80 mt-2">
            Organizado por {event.organizerName}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-10 grid lg:grid-cols-[1fr_320px] gap-8 w-full">
        {/* Main info */}
        <div className="space-y-8">
          {/* Quick facts */}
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
                  {event.registeredCount} / {event.maxParticipants}
                </p>
                <p className="text-sm text-zinc-500">
                  {slotsLeft} disponibles ({fillPct}% lleno)
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Description */}
          <section>
            <h2 className="text-xl font-bold mb-3">Sobre el evento</h2>
            <p className="text-zinc-700 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </section>

          {/* What's included */}
          <section>
            <h2 className="text-xl font-bold mb-3">Que incluye tu inscripcion</h2>
            <ul className="grid sm:grid-cols-2 gap-2">
              {event.includes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-zinc-700">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Categorias */}
          <section>
            <h2 className="text-xl font-bold mb-3">Categorias</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {event.categories.map((cat) => (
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

        {/* Sticky CTA */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Card className="border-2 border-orange-600">
            <CardContent className="pt-6 space-y-4">
              <div>
                <p className="text-sm text-zinc-500">Precio de inscripcion</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-bold">${event.priceUsd}</span>
                  <span className="text-zinc-500">o</span>
                  <span className="text-xl font-semibold">
                    Bs. {event.priceVes}
                  </span>
                </div>
              </div>

              <Separator />

              <Button
                asChild
                size="lg"
                className="w-full rounded-full bg-orange-600 hover:bg-orange-700"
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
