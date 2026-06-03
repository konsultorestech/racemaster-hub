import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import {
  Calendar,
  ClipboardList,
  TrendingUp,
  Users,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAllEvents } from "@/lib/mock/events";

// Overview privado del organizador.
// Por ahora con datos mock; en Sprint 2 leera de Supabase.
export default async function DashboardOverviewPage() {
  const user = await currentUser();
  const events = getAllEvents();

  const totalRegistered = events.reduce(
    (sum, e) => sum + e.registeredCount,
    0,
  );
  const totalRevenueUsd = events.reduce(
    (sum, e) => sum + e.registeredCount * e.priceUsd,
    0,
  );
  const activeEvents = events.filter((e) => e.status === "published").length;

  const stats = [
    {
      label: "Eventos activos",
      value: activeEvents,
      icon: Calendar,
      color: "text-orange-600",
    },
    {
      label: "Inscripciones",
      value: totalRegistered,
      icon: ClipboardList,
      color: "text-blue-600",
    },
    {
      label: "Ingresos estimados",
      value: `$${totalRevenueUsd.toFixed(0)}`,
      icon: TrendingUp,
      color: "text-emerald-600",
    },
    {
      label: "Miembros del club",
      value: 0,
      icon: Users,
      color: "text-violet-600",
    },
  ];

  return (
    <div className="p-6 lg:p-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">Bienvenido de vuelta</p>
          <h1 className="text-2xl font-bold">
            Hola, {user?.firstName ?? "corredor"} 🏁
          </h1>
        </div>
        <Button asChild className="rounded-full">
          <Link href="/dashboard/eventos/nuevo">
            <Plus className="h-4 w-4 mr-1" />
            Crear evento
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-zinc-500">{stat.label}</p>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Próximas acciones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Proximos pasos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              label: "Conecta tu Supabase para guardar eventos de verdad",
              done: false,
              href: "#",
            },
            {
              label: "Conecta una pasarela de pago",
              done: false,
              href: "#",
            },
            {
              label: "Importa los corredores de tu club via CSV",
              done: false,
              href: "#",
            },
            {
              label: "Crea tu primer evento",
              done: events.length > 0,
              href: "/dashboard/eventos/nuevo",
            },
          ].map((step) => (
            <Link
              key={step.label}
              href={step.href}
              className="flex items-center justify-between p-3 rounded-md hover:bg-zinc-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center text-xs ${
                    step.done
                      ? "bg-emerald-500 border-emerald-500 text-white"
                      : "border-zinc-300"
                  }`}
                >
                  {step.done && "✓"}
                </span>
                <span
                  className={
                    step.done ? "line-through text-zinc-400" : "text-zinc-700"
                  }
                >
                  {step.label}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-400" />
            </Link>
          ))}
        </CardContent>
      </Card>

      {/* Recent events */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Tus eventos recientes</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/eventos">
              Ver todos
              <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          </Button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.slice(0, 3).map((event) => (
            <Card key={event.id}>
              <CardContent className="pt-6">
                <Badge
                  variant={event.status === "published" ? "default" : "secondary"}
                  className="mb-2 capitalize"
                >
                  {event.status === "published" ? "Publicado" : "Borrador"}
                </Badge>
                <h3 className="font-semibold mb-1">{event.name}</h3>
                <p className="text-sm text-zinc-500 mb-3">
                  {new Date(event.date).toLocaleDateString("es-VE", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <div className="text-sm text-zinc-600">
                  <span className="font-semibold">{event.registeredCount}</span>{" "}
                  / {event.maxParticipants} inscritos
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
