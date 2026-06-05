"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Save, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  updateEventAction,
  deleteEventAction,
} from "@/lib/actions/events";
import type { EventRow } from "@/lib/db/events";

const editSchema = z.object({
  name: z.string().min(3, "Mínimo 3 caracteres"),
  date: z.string().min(1, "Fecha requerida"),
  location: z.string().min(2, "Ubicación requerida"),
  state: z.string().min(2, "Estado requerido"),
  distanceKm: z.coerce.number().positive("Distancia debe ser mayor a 0"),
  discipline: z.enum(["trail", "ruta", "caminata"]),
  description: z.string().min(10, "Describe el evento (mínimo 10 caracteres)"),
  priceVes: z.coerce.number().min(0),
  priceUsd: z.coerce.number().min(0),
  maxParticipants: z.coerce.number().int().positive(),
  coverImageUrl: z.string().url("URL inválida").optional().or(z.literal("")),
  status: z.enum(["draft", "published", "closed", "completed"]),
});

type EditFormInput = z.input<typeof editSchema>;
type EditFormValues = z.output<typeof editSchema>;

// Convierte un ISO timestamp a 'YYYY-MM-DDTHH:mm' (formato datetime-local).
function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

export default function EditEventForm({ event }: { event: EventRow }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [deletingPending, startDeleting] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EditFormInput, unknown, EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: event.name,
      date: toDatetimeLocal(event.date),
      location: event.location,
      state: event.state,
      distanceKm: event.distance_km,
      discipline: event.discipline,
      description: event.description ?? "",
      priceVes: event.price_ves,
      priceUsd: event.price_usd,
      maxParticipants: event.max_participants,
      coverImageUrl: event.cover_image_url ?? "",
      status: event.status,
    },
  });

  const discipline = watch("discipline");
  const status = watch("status");

  async function onSubmit(values: EditFormValues) {
    setServerError(null);
    const result = await updateEventAction(event.id, values);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    router.push("/dashboard/eventos");
    router.refresh();
  }

  function handleDelete() {
    if (
      !confirm(
        "¿Seguro que quieres borrar este evento? Esta acción no se puede deshacer.",
      )
    ) {
      return;
    }
    startDeleting(async () => {
      try {
        await deleteEventAction(event.id);
      } catch (err) {
        setServerError(
          err instanceof Error ? err.message : "Error desconocido",
        );
      }
    });
  }

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2">
            <Link href="/dashboard/eventos">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Volver a eventos
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">Editar evento</h1>
          <p className="text-sm text-zinc-500">
            Cualquier cambio se publica al instante en{" "}
            <Link
              href={`/e/${event.slug}`}
              target="_blank"
              className="text-lime-700 hover:underline inline-flex items-center gap-1"
            >
              /e/{event.slug}
              <ExternalLink className="h-3 w-3" />
            </Link>
          </p>
        </div>
        <Badge
          variant={status === "published" ? "default" : "secondary"}
          className="capitalize"
        >
          {status}
        </Badge>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Información básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre del evento</Label>
              <Input id="name" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="date">Fecha y hora</Label>
                <Input id="date" type="datetime-local" {...register("date")} />
                {errors.date && (
                  <p className="text-xs text-red-600">{errors.date.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="discipline">Disciplina</Label>
                <Select
                  value={discipline}
                  onValueChange={(v) =>
                    setValue("discipline", v as EditFormInput["discipline"])
                  }
                >
                  <SelectTrigger id="discipline">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trail">Trail</SelectItem>
                    <SelectItem value="ruta">Ruta (asfalto)</SelectItem>
                    <SelectItem value="caminata">Caminata</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="location">Ubicación</Label>
                <Input id="location" {...register("location")} />
                {errors.location && (
                  <p className="text-xs text-red-600">
                    {errors.location.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="state">Estado</Label>
                <Input id="state" {...register("state")} />
                {errors.state && (
                  <p className="text-xs text-red-600">{errors.state.message}</p>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="distanceKm">Distancia (km)</Label>
                <Input
                  id="distanceKm"
                  type="number"
                  step="0.1"
                  {...register("distanceKm")}
                />
                {errors.distanceKm && (
                  <p className="text-xs text-red-600">
                    {errors.distanceKm.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="maxParticipants">Cupo máximo</Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  {...register("maxParticipants")}
                />
                {errors.maxParticipants && (
                  <p className="text-xs text-red-600">
                    {errors.maxParticipants.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                rows={4}
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coverImageUrl">URL de imagen de portada</Label>
              <Input
                id="coverImageUrl"
                type="url"
                placeholder="https://..."
                {...register("coverImageUrl")}
              />
              <p className="text-xs text-zinc-500">
                Pega cualquier URL de imagen (Unsplash, Blogger, tu Cloudinary,
                etc.). En Sprint 4 te pongo subida de archivos directa.
              </p>
              {errors.coverImageUrl && (
                <p className="text-xs text-red-600">
                  {errors.coverImageUrl.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Precio</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="priceVes">Precio en bolívares (Bs.)</Label>
                <Input
                  id="priceVes"
                  type="number"
                  step="1"
                  {...register("priceVes")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="priceUsd">Precio en USD ($)</Label>
                <Input
                  id="priceUsd"
                  type="number"
                  step="0.01"
                  {...register("priceUsd")}
                />
              </div>
            </div>
            <p className="text-xs text-zinc-500">
              Si los dos están en 0 el evento aparece como Gratis para los
              corredores.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Estado de publicación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              value={status}
              onValueChange={(v) =>
                setValue("status", v as EditFormInput["status"])
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Borrador (no público)</SelectItem>
                <SelectItem value="published">
                  Publicado (visible en /eventos)
                </SelectItem>
                <SelectItem value="closed">
                  Cerrado (no admite inscripciones)
                </SelectItem>
                <SelectItem value="completed">Finalizado</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {serverError && (
          <Card className="border-red-300 bg-red-50">
            <CardContent className="pt-4 text-sm text-red-700">
              {serverError}
            </CardContent>
          </Card>
        )}

        <Separator />

        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={deletingPending}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            {deletingPending ? "Borrando..." : "Borrar evento"}
          </Button>

          <div className="flex items-center gap-3">
            <Button asChild variant="outline" type="button">
              <Link href="/dashboard/eventos">Cancelar</Link>
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Save className="h-4 w-4 mr-1" />
              {isSubmitting ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
