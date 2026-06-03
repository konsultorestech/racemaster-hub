import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import {
  Trophy,
  Users,
  CreditCard,
  MessageSquare,
  QrCode,
  ChartBar,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { listPublishedEvents } from "@/lib/db/events";

const features = [
  {
    icon: CreditCard,
    title: "Pagos locales e internacionales",
    description:
      "Pago Movil, transferencia en bolivares y Stripe USD desde el primer evento. Sin pelearte con capturas de WhatsApp.",
  },
  {
    icon: QrCode,
    title: "Dorsales automaticos con QR",
    description:
      "Genera dorsales personalizados en PDF para cada inscrito en segundos. Olvida el Canva manual.",
  },
  {
    icon: Users,
    title: "Club y comunidad",
    description:
      "Gestiona tus corredores, invitalos a tus eventos, y haz que descubran los de toda la comunidad RaceMaster.",
  },
  {
    icon: MessageSquare,
    title: "Email y WhatsApp",
    description:
      "Confirmaciones, recordatorios y notificaciones logisticas automaticas por los dos canales.",
  },
  {
    icon: ChartBar,
    title: "Dashboard en tiempo real",
    description:
      "Inscritos, pagos confirmados, categorias, tallas... todo lo que el dia del evento te ahorra horas.",
  },
  {
    icon: Trophy,
    title: "Pensado para LATAM",
    description:
      "Hecho desde Venezuela para Venezuela, Colombia, Panama, Mexico y resto de LATAM. En espanol.",
  },
];

export default async function HomePage() {
  const featured = await listPublishedEvents();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-orange-50 via-white to-zinc-50" />
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="flex flex-col items-start gap-6 max-w-3xl">
            <Badge variant="secondary" className="rounded-full">
              🏁 Plataforma running #1 para LATAM
            </Badge>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight">
              Organiza, corre y conecta.{" "}
              <span className="text-orange-600">Todo en un solo lugar.</span>
            </h1>
            <p className="text-lg text-zinc-600 max-w-2xl">
              RaceMaster Hub es el todo-en-uno para clubes, organizadores y
              corredores. Inscripciones, pagos, dorsales y comunidad &mdash;
              hecho para Venezuela y LATAM.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <Show when="signed-out">
                <SignUpButton mode="modal">
                  <Button size="lg" className="rounded-full">
                    Empezar gratis
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </SignUpButton>
              </Show>
              <Show when="signed-in">
                <Button asChild size="lg" className="rounded-full">
                  <Link href="/dashboard">
                    Ir a mi dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </Show>
              <Button asChild variant="outline" size="lg" className="rounded-full">
                <Link href="#eventos">Ver eventos</Link>
              </Button>
            </div>
            <p className="text-xs text-zinc-500 mt-2">
              Sin tarjeta de credito. Plan Junior gratis para siempre.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Lo que tu evento necesita.{" "}
            <span className="text-zinc-500">Sin Excel ni WhatsApp.</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <Card key={f.title}>
              <CardContent className="pt-6">
                <f.icon className="h-6 w-6 text-orange-600 mb-3" />
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-zinc-600">{f.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured events */}
      <section id="eventos" className="bg-zinc-50 border-y">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Proximos eventos
              </h2>
              <p className="text-zinc-600 mt-2">
                Las carreras que ya estan abiertas en RaceMaster Hub.
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map((event) => (
              <Link key={event.id} href={`/e/${event.slug}`} className="group">
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div
                    className="h-40 bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${event.cover_image_url ?? ""})`,
                    }}
                  />
                  <CardContent className="pt-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize">
                        {event.discipline}
                      </Badge>
                      <Badge variant="secondary">{event.distance_km}K</Badge>
                    </div>
                    <h3 className="font-semibold group-hover:text-orange-600 transition-colors">
                      {event.name}
                    </h3>
                    <p className="text-sm text-zinc-500">
                      {new Date(event.date).toLocaleDateString("es-VE", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      &middot; {event.location}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Tres planes pensados para crecer contigo
          </h2>
          <p className="text-zinc-600 mt-2">
            Empieza gratis con Junior. Sube a Senior o Mayors cuando tu club o
            tu agenda lo necesiten.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              tier: "Junior",
              price: "Gratis",
              tagline: "Para empezar",
              perks: [
                "Hasta 50 miembros por club",
                "Eventos ilimitados",
                "Pago Movil + transferencia",
                "Soporte por email",
              ],
            },
            {
              tier: "Senior",
              price: "Proximamente",
              tagline: "Para organizadores activos",
              perks: [
                "Hasta 250 miembros",
                "Fee reducido por inscripcion",
                "Integraciones con CRM",
                "Soporte por chat",
              ],
              highlight: true,
            },
            {
              tier: "Mayors",
              price: "Proximamente",
              tagline: "Para clubes grandes",
              perks: [
                "Hasta 1.000 miembros",
                "Fee minimo",
                "Soporte WhatsApp prioritario",
                "Todas las integraciones",
              ],
            },
          ].map((plan) => (
            <Card
              key={plan.tier}
              className={
                plan.highlight ? "border-orange-600 border-2 relative" : ""
              }
            >
              {plan.highlight && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-600">
                  Mas popular
                </Badge>
              )}
              <CardContent className="pt-6">
                <div className="mb-4">
                  <p className="text-sm text-zinc-500">{plan.tagline}</p>
                  <h3 className="text-2xl font-bold mt-1">{plan.tier}</h3>
                  <p className="text-xl font-semibold text-orange-600 mt-1">
                    {plan.price}
                  </p>
                </div>
                <ul className="space-y-2 text-sm">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <span className="text-orange-600 mt-0.5">✓</span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-zinc-50">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-zinc-500">
            &copy; 2026 RaceMaster Hub. Hecho con 🏁 en Venezuela.
          </p>
          <div className="flex gap-4 text-sm text-zinc-500">
            <Link href="#" className="hover:text-zinc-900">
              Terminos
            </Link>
            <Link href="#" className="hover:text-zinc-900">
              Privacidad
            </Link>
            <Link href="#" className="hover:text-zinc-900">
              Contacto
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
