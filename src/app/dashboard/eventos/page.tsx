import Link from "next/link";
import { Plus, ExternalLink, Edit, Users, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { listEventsByOrganizer } from "@/lib/db/events";
import { ensureOrganizerForCurrentUser } from "@/lib/actions/organizer";

export default async function EventsListPage() {
  const organizer = await ensureOrganizerForCurrentUser();
  const events = organizer ? await listEventsByOrganizer(organizer.id) : [];

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Eventos</h1>
          <p className="text-sm text-zinc-500">
            {events.length} {events.length === 1 ? "evento" : "eventos"} en
            total
          </p>
        </div>
        <Button asChild className="rounded-full">
          <Link href="/dashboard/eventos/nuevo">
            <Plus className="h-4 w-4 mr-1" />
            Nuevo evento
          </Link>
        </Button>
      </div>

      {events.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-16">
            <Calendar className="h-12 w-12 mx-auto text-zinc-300 mb-3" />
            <p className="font-medium mb-1">Aun no tienes eventos</p>
            <p className="text-sm text-zinc-500 mb-4">
              Cuando crees tu primer evento aparecera aqui.
            </p>
            <Button asChild>
              <Link href="/dashboard/eventos/nuevo">
                <Plus className="h-4 w-4 mr-1" />
                Crear el primero
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {events.map((event) => (
            <Card key={event.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  <div
                    className="h-32 sm:h-auto sm:w-48 bg-cover bg-center shrink-0 bg-zinc-100"
                    style={{
                      backgroundImage: event.cover_image_url
                        ? `url(${event.cover_image_url})`
                        : undefined,
                    }}
                  />
                  <div className="flex-1 p-5 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant={
                              event.status === "published"
                                ? "default"
                                : "secondary"
                            }
                            className="capitalize"
                          >
                            {event.status === "published"
                              ? "Publicado"
                              : "Borrador"}
                          </Badge>
                          <Badge variant="outline" className="capitalize">
                            {event.discipline}
                          </Badge>
                          <Badge variant="outline">{event.distance_km}K</Badge>
                        </div>
                        <h3 className="font-semibold text-lg">{event.name}</h3>
                        <p className="text-sm text-zinc-500">
                          {new Date(event.date).toLocaleDateString("es-VE", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}{" "}
                          &middot; {event.location}, {event.state}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-zinc-600 mt-1">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span className="font-medium text-zinc-900">
                          {event.registered_count}
                        </span>{" "}
                        / {event.max_participants}
                      </div>
                      <div>
                        <span className="text-zinc-500">Bs.</span>{" "}
                        <span className="font-medium text-zinc-900">
                          {event.price_ves}
                        </span>{" "}
                        <span className="text-zinc-400">/</span>{" "}
                        <span className="font-medium text-zinc-900">
                          ${event.price_usd}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/e/${event.slug}`} target="_blank">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Ver pagina publica
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/eventos/${event.id}/editar`}>
                          <Edit className="h-3 w-3 mr-1" />
                          Editar
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
