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
  Zap,
  Sparkles,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { listPublishedEvents } from "@/lib/db/events";

// Datos frescos en cada visita (no cachear). Critico mientras hay
// pocos eventos y cualquier cambio en BD debe verse al instante.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = await listPublishedEvents();

  return (
    <div className="flex flex-col">
      {/* ============ HERO oscuro con acento neon ============ */}
      <section className="relative overflow-hidden bg-zinc-950 text-white">
        {/* Decoracion: blobs de luz */}
        <div className="absolute inset-0 -z-0 opacity-60">
          <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-lime-400/30 blur-3xl" />
          <div className="absolute top-1/2 right-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/20 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />
        </div>
        {/* Grid de fondo */}
        <div
          className="absolute inset-0 -z-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-24 sm:py-32">
          <div className="flex flex-col items-start gap-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-medium text-lime-300 backdrop-blur">
              <Sparkles className="h-3 w-3" />
              La plataforma running de LATAM
            </div>

            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[0.95] max-w-4xl">
              Tu carrera.
              <br />
              <span className="text-lime-400">Tu comunidad.</span>
              <br />
              Una plataforma.
            </h1>

            <p className="text-lg sm:text-xl text-zinc-300 max-w-2xl leading-relaxed">
              Inscripciones, pagos, dorsales y club &mdash; todo en un solo
              lugar. Hecho desde Venezuela para corredores de toda LATAM.
            </p>

            {/* CTAs: Club vs Corredor */}
            <div className="flex flex-col gap-3 w-full sm:w-auto">
              <p className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Empieza aquí gratis
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Show when="signed-out">
                  <SignUpButton
                    mode="modal"
                    forceRedirectUrl="/dashboard?role=club"
                  >
                    <button
                      type="button"
                      className="group relative inline-flex items-center justify-between gap-3 rounded-full bg-lime-400 px-7 py-4 text-base font-semibold text-zinc-950 transition-all hover:bg-lime-300 hover:scale-[1.02] active:scale-100 min-w-[200px]"
                    >
                      <span className="flex items-center gap-2">
                        <Trophy className="h-5 w-5" />
                        Soy un Club
                      </span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </SignUpButton>
                  <SignUpButton
                    mode="modal"
                    forceRedirectUrl="/dashboard?role=runner"
                  >
                    <button
                      type="button"
                      className="group relative inline-flex items-center justify-between gap-3 rounded-full border border-white/30 bg-white/5 px-7 py-4 text-base font-semibold text-white backdrop-blur transition-all hover:bg-white/10 hover:border-white/50 hover:scale-[1.02] active:scale-100 min-w-[200px]"
                    >
                      <span className="flex items-center gap-2">
                        <Zap className="h-5 w-5" />
                        Soy Corredor
                      </span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </SignUpButton>
                </Show>
                <Show when="signed-in">
                  <Link
                    href="/dashboard"
                    className="group relative inline-flex items-center justify-between gap-3 rounded-full bg-lime-400 px-7 py-4 text-base font-semibold text-zinc-950 transition-all hover:bg-lime-300 hover:scale-[1.02] min-w-[240px]"
                  >
                    <span>Ir a mi dashboard</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Show>
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Sin tarjeta. Plan Junior gratis para siempre.
              </p>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative z-10 border-t border-white/10 bg-zinc-950/50 backdrop-blur">
          <div className="mx-auto max-w-6xl px-6 py-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { value: "100+", label: "Clubes objetivo año 1" },
              { value: "2.000+", label: "Corredores en comunidad" },
              { value: "0%", label: "Excel ni WhatsApp" },
              { value: "100%", label: "En español" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl sm:text-4xl font-black text-lime-400">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ BENTO de features ============ */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-3xl mb-12">
            <Badge variant="secondary" className="rounded-full mb-4">
              Lo que incluye
            </Badge>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight">
              Lo que tu club necesita
              <br />
              <span className="text-zinc-400">para crecer en serio.</span>
            </h2>
          </div>

          {/* Bento grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[minmax(180px,auto)]">
            {/* Card grande destacada */}
            <div className="sm:col-span-2 lg:row-span-2 group rounded-3xl bg-zinc-950 text-white p-8 flex flex-col justify-between overflow-hidden relative">
              <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-lime-400/20 blur-3xl" />
              <CreditCard className="h-10 w-10 text-lime-400 relative" />
              <div className="relative">
                <h3 className="text-2xl font-bold mb-2">
                  Pagos locales e internacionales
                </h3>
                <p className="text-zinc-400">
                  Pago Móvil, transferencia en bolívares y Stripe USD desde el
                  primer evento. Sin pelearte con capturas de WhatsApp ni
                  validar pagos a mano.
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {["Pago Móvil", "Transferencia", "Stripe", "Pronto: USDT"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full text-xs border border-white/20 bg-white/5"
                      >
                        {tag}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            {/* Dorsales */}
            <div className="rounded-3xl bg-lime-400 text-zinc-950 p-6 flex flex-col justify-between group hover:scale-[1.02] transition-transform">
              <QrCode className="h-8 w-8" />
              <div>
                <h3 className="text-xl font-bold mb-1">
                  Dorsales con QR automáticos
                </h3>
                <p className="text-sm text-zinc-900/80">
                  PDF personalizado por inscrito en segundos.
                </p>
              </div>
            </div>

            {/* Comunidad */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 flex flex-col justify-between group hover:border-zinc-300 transition-colors">
              <Users className="h-8 w-8 text-orange-500" />
              <div>
                <h3 className="text-xl font-bold mb-1">Club y comunidad</h3>
                <p className="text-sm text-zinc-600">
                  Gestiona corredores e invítalos a tus eventos y a los de toda
                  la red.
                </p>
              </div>
            </div>

            {/* Email + WhatsApp */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 flex flex-col justify-between group hover:border-zinc-300 transition-colors">
              <MessageSquare className="h-8 w-8 text-fuchsia-500" />
              <div>
                <h3 className="text-xl font-bold mb-1">
                  Email + WhatsApp auto
                </h3>
                <p className="text-sm text-zinc-600">
                  Confirmaciones y recordatorios sin que muevas un dedo.
                </p>
              </div>
            </div>

            {/* Dashboard tiempo real */}
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 flex flex-col justify-between group hover:bg-white hover:border-zinc-300 transition-all">
              <ChartBar className="h-8 w-8 text-sky-500" />
              <div>
                <h3 className="text-xl font-bold mb-1">
                  Dashboard en tiempo real
                </h3>
                <p className="text-sm text-zinc-600">
                  Inscritos, pagos, categorías. Todo lo que el día del evento te
                  ahorra horas.
                </p>
              </div>
            </div>

            {/* Hecho LATAM */}
            <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 flex flex-col justify-between group hover:scale-[1.02] transition-transform sm:col-span-2 lg:col-span-1">
              <Trophy className="h-8 w-8" />
              <div>
                <h3 className="text-xl font-bold mb-1">Pensado para LATAM</h3>
                <p className="text-sm text-white/85">
                  Venezuela, Colombia, Panamá, México y todo el resto. En
                  español, con pagos locales.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ Eventos ============ */}
      <section id="eventos" className="bg-zinc-50 border-y">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
            <div>
              <h2 className="text-4xl sm:text-6xl font-black tracking-tight flex items-center gap-3">
                <Calendar className="h-10 w-10 text-lime-500" />
                Próximos eventos
              </h2>
              <p className="text-zinc-600 mt-3 max-w-xl">
                Lo que está pasando en RaceMaster Hub ahora mismo.
              </p>
            </div>
          </div>

          {featured.length === 0 ? (
            <Card className="border-dashed border-2 border-zinc-300 bg-white">
              <CardContent className="py-16 text-center">
                <Calendar className="h-12 w-12 mx-auto text-zinc-300 mb-4" />
                <h3 className="text-xl font-bold mb-2">
                  Aún no hay eventos publicados
                </h3>
                <p className="text-sm text-zinc-500 max-w-md mx-auto mb-6">
                  Cuando los clubes empiecen a publicar carreras aparecerán aquí.
                  Si eres un club, empieza creando tu primer evento.
                </p>
                <Show when="signed-out">
                  <SignUpButton mode="modal">
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
                    >
                      Crear el primero
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </SignUpButton>
                </Show>
                <Show when="signed-in">
                  <Link
                    href="/dashboard/eventos/nuevo"
                    className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
                  >
                    Crear el primero
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </Show>
              </CardContent>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.map((event) => (
                <Link
                  key={event.id}
                  href={`/e/${event.slug}`}
                  className="group rounded-2xl overflow-hidden bg-white border border-zinc-200 hover:border-zinc-300 hover:shadow-xl transition-all"
                >
                  <div
                    className="h-44 bg-cover bg-center bg-zinc-100"
                    style={{
                      backgroundImage: event.cover_image_url
                        ? `url(${event.cover_image_url})`
                        : undefined,
                    }}
                  />
                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-lime-100 text-lime-900 capitalize">
                        {event.discipline}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700">
                        {event.distance_km}K
                      </span>
                    </div>
                    <h3 className="font-bold text-lg group-hover:text-lime-700 transition-colors leading-tight">
                      {event.name}
                    </h3>
                    <p className="text-sm text-zinc-500">
                      {new Date(event.date).toLocaleDateString("es-VE", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      · {event.location}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ Pricing ============ */}
      <section className="bg-zinc-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge
              variant="secondary"
              className="rounded-full mb-4 bg-white/10 text-white border-white/20"
            >
              Pricing
            </Badge>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight">
              Tres planes.
              <br />
              <span className="text-lime-400">Crece a tu ritmo.</span>
            </h2>
            <p className="text-zinc-400 mt-4">
              Empieza gratis en Junior. Sube cuando tu club necesite más.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                tier: "Junior",
                price: "Gratis",
                priceSuffix: "para siempre",
                annual: null,
                tagline: "Para empezar",
                perks: [
                  "Hasta 50 miembros",
                  "Eventos ilimitados",
                  "Pago Móvil + transferencia",
                  "Soporte por email",
                ],
              },
              {
                tier: "Senior",
                price: "$4.99",
                priceSuffix: "/mes",
                annual: "o $41.93/año · ahorras 30%",
                tagline: "Clubes en crecimiento",
                perks: [
                  "Hasta 250 miembros",
                  "Fee reducido por inscripción",
                  "Integraciones con CRM",
                  "Soporte por chat",
                ],
                highlight: true,
              },
              {
                tier: "Mayors",
                price: "$9.99",
                priceSuffix: "/mes",
                annual: "o $83.92/año · ahorras 30%",
                tagline: "Clubes grandes",
                perks: [
                  "Hasta 1.000 miembros",
                  "Fee mínimo",
                  "Soporte WhatsApp prioritario",
                  "Todas las integraciones",
                ],
              },
            ].map((plan) => (
              <div
                key={plan.tier}
                className={
                  plan.highlight
                    ? "relative rounded-2xl bg-lime-400 text-zinc-950 p-8 ring-4 ring-lime-400/20"
                    : "relative rounded-2xl border border-white/10 bg-white/5 p-8"
                }
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-zinc-950 px-3 py-1 text-xs font-bold text-lime-400">
                    Más popular
                  </div>
                )}
                <div className="mb-6">
                  <p
                    className={
                      plan.highlight ? "text-sm text-zinc-700" : "text-sm text-zinc-400"
                    }
                  >
                    {plan.tagline}
                  </p>
                  <h3 className="text-3xl font-black mt-1">{plan.tier}</h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span
                      className={
                        plan.highlight
                          ? "text-4xl font-black"
                          : "text-4xl font-black text-lime-400"
                      }
                    >
                      {plan.price}
                    </span>
                    <span
                      className={
                        plan.highlight
                          ? "text-sm text-zinc-700"
                          : "text-sm text-zinc-400"
                      }
                    >
                      {plan.priceSuffix}
                    </span>
                  </div>
                  {plan.annual && (
                    <p
                      className={
                        plan.highlight
                          ? "text-xs mt-1 font-medium text-zinc-700"
                          : "text-xs mt-1 font-medium text-lime-300"
                      }
                    >
                      {plan.annual}
                    </p>
                  )}
                </div>
                <ul className="space-y-3">
                  {plan.perks.map((perk) => (
                    <li
                      key={perk}
                      className={
                        plan.highlight
                          ? "flex items-start gap-2 text-sm text-zinc-800"
                          : "flex items-start gap-2 text-sm text-zinc-300"
                      }
                    >
                      <span
                        className={
                          plan.highlight
                            ? "h-1.5 w-1.5 mt-2 rounded-full bg-zinc-950 shrink-0"
                            : "h-1.5 w-1.5 mt-2 rounded-full bg-lime-400 shrink-0"
                        }
                      />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA final ============ */}
      <section className="bg-lime-400 text-zinc-950">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <h2 className="text-4xl sm:text-6xl font-black tracking-tight mb-6">
            ¿Listo para correr?
          </h2>
          <p className="text-lg text-zinc-800 mb-8 max-w-xl mx-auto">
            Únete gratis hoy. Tu club o tu próxima carrera te esperan.
          </p>
          <Show when="signed-out">
            <SignUpButton mode="modal">
              <button
                type="button"
                className="group inline-flex items-center gap-3 rounded-full bg-zinc-950 px-8 py-4 text-base font-semibold text-white hover:bg-zinc-800 transition-all hover:scale-105"
              >
                Crear cuenta gratis
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-3 rounded-full bg-zinc-950 px-8 py-4 text-base font-semibold text-white hover:bg-zinc-800 transition-all hover:scale-105"
            >
              Ir a mi dashboard
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Show>
        </div>
      </section>

      {/* ============ Footer ============ */}
      <footer className="bg-zinc-950 text-zinc-400 border-t border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm text-center sm:text-left space-y-1">
            <p>
              &copy; 2026 RaceMaster Hub. Hecho con ❤️ en Falcón, Venezuela.
            </p>
            <p className="text-xs text-zinc-500">
              By{" "}
              <a
                href="https://konsultores.tech/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-lime-400 hover:text-lime-300 transition-colors"
              >
                Konsultores Tech
              </a>
            </p>
          </div>
          <div className="flex gap-6 text-sm">
            <Link href="#" className="hover:text-white">
              Términos
            </Link>
            <Link href="#" className="hover:text-white">
              Privacidad
            </Link>
            <Link href="#" className="hover:text-white">
              Contacto
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
