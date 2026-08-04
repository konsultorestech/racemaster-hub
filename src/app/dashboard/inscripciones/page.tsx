import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Trophy,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ensureOrganizerForCurrentUser } from "@/lib/actions/organizer";
import { listEventsByOrganizer } from "@/lib/db/events";
import { listInscriptionsByEvent } from "@/lib/db/inscriptions";
import PaymentActions from "./payment-actions";

export const dynamic = "force-dynamic";

export default async function InscriptionsPage() {
  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) {
    return null;
  }

  const events = await listEventsByOrganizer(organizer.id);
  const inscriptionsByEvent = await Promise.all(
    events.map(async (event) => ({
      event,
      inscriptions: await listInscriptionsByEvent(event.id),
    })),
  );

  const totalInscriptions = inscriptionsByEvent.reduce(
    (sum, e) => sum + e.inscriptions.length,
    0,
  );
  const totalConfirmed = inscriptionsByEvent.reduce(
    (sum, e) =>
      sum + e.inscriptions.filter((i) => i.payment_status === "confirmed").length,
    0,
  );
  const totalPending = inscriptionsByEvent.reduce(
    (sum, e) =>
      sum + e.inscriptions.filter((i) => i.payment_status === "pending").length,
    0,
  );

  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inscripciones</h1>
        <p className="text-sm text-zinc-500">
          Todas las inscripciones a los eventos de tu club.
        </p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm text-zinc-500">Total inscripciones</p>
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <p className="text-2xl font-bold">{totalInscriptions}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm text-zinc-500">Confirmadas</p>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold">{totalConfirmed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm text-zinc-500">Pago pendiente</p>
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold">{totalPending}</p>
          </CardContent>
        </Card>
      </div>

      {events.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-16">
            <Calendar className="h-12 w-12 mx-auto text-zinc-300 mb-3" />
            <p className="font-medium mb-1">
              Aún no tienes eventos creados
            </p>
            <p className="text-sm text-zinc-500 mb-4">
              Crea un evento primero para empezar a recibir inscripciones.
            </p>
            <Link
              href="/dashboard/eventos/nuevo"
              className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              Crear evento
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {inscriptionsByEvent.map(({ event, inscriptions }) => (
            <section key={event.id}>
              <div className="flex items-baseline justify-between mb-3 gap-4">
                <div>
                  <h2 className="font-semibold text-lg">
                    <Link
                      href={`/e/${event.slug}`}
                      target="_blank"
                      className="hover:underline"
                    >
                      {event.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-zinc-500">
                    {new Date(event.date).toLocaleDateString("es-VE", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    · {inscriptions.length} inscritos /{" "}
                    {event.max_participants} cupos
                  </p>
                </div>
                <Badge
                  variant={
                    event.status === "published" ? "default" : "secondary"
                  }
                  className="capitalize shrink-0"
                >
                  {event.status}
                </Badge>
              </div>

              {inscriptions.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-8 text-center text-sm text-zinc-500">
                    Nadie se ha inscrito todavía a este evento.
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                          <tr>
                            <th className="text-left px-4 py-2">#</th>
                            <th className="text-left px-4 py-2">Corredor</th>
                            <th className="text-left px-4 py-2">Contacto</th>
                            <th className="text-left px-4 py-2">Categoría</th>
                            <th className="text-left px-4 py-2">Talla</th>
                            <th className="text-left px-4 py-2">Pago</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {inscriptions.map((insc) => (
                            <tr key={insc.id} className="hover:bg-zinc-50">
                              <td className="px-4 py-3 font-mono font-semibold">
                                #{insc.bib_number}
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-medium">{insc.full_name}</p>
                                {insc.document_id && (
                                  <p className="text-xs text-zinc-500">
                                    {insc.document_id}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <p className="flex items-center gap-1 text-xs">
                                  <Mail className="h-3 w-3 text-zinc-400" />
                                  {insc.email}
                                </p>
                                {insc.phone && (
                                  <p className="flex items-center gap-1 text-xs text-zinc-500 mt-0.5">
                                    <Phone className="h-3 w-3 text-zinc-400" />
                                    {insc.phone}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <Badge
                                  variant="secondary"
                                  className="capitalize"
                                >
                                  <Trophy className="h-3 w-3 mr-1" />
                                  {insc.category}
                                </Badge>
                              </td>
                              <td className="px-4 py-3">
                                {insc.t_shirt_size ?? "—"}
                              </td>
                              <td className="px-4 py-3">
                                {insc.payment_status === "confirmed" ? (
                                  <Badge className="bg-emerald-100 text-emerald-900 border-0">
                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                    Confirmado
                                  </Badge>
                                ) : insc.payment_status === "pending" ? (
                                  <div className="space-y-1.5">
                                    <Badge className="bg-amber-100 text-amber-900 border-0">
                                      <Clock className="h-3 w-3 mr-1" />
                                      Pendiente
                                    </Badge>
                                    {(insc.payment_method === "pago_movil" ||
                                      insc.payment_method ===
                                        "transferencia") && (
                                      <>
                                        <p className="text-xs text-zinc-500">
                                          {insc.payment_method ===
                                          "pago_movil"
                                            ? "Pago Móvil"
                                            : "Transferencia"}{" "}
                                          · Ref:{" "}
                                          {insc.payment_reference ?? "—"}
                                        </p>
                                        <PaymentActions
                                          inscriptionId={insc.id}
                                        />
                                      </>
                                    )}
                                  </div>
                                ) : (
                                  <Badge
                                    variant="destructive"
                                    className="capitalize"
                                  >
                                    {insc.payment_status}
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
