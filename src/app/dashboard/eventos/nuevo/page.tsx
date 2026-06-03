"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Save } from "lucide-react";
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
import { createEventAction } from "@/lib/actions/events";

// Schema de validacion con zod.
// Cuando conectemos Supabase, este mismo schema se reutiliza en el server.
const eventSchema = z.object({
  name: z.string().min(3, "Minimo 3 caracteres"),
  date: z.string().min(1, "Fecha requerida"),
  location: z.string().min(2, "Ubicacion requerida"),
  state: z.string().min(2, "Estado requerido"),
  distanceKm: z.coerce.number().positive("Distancia debe ser mayor a 0"),
  discipline: z.enum(["trail", "ruta", "caminata"]),
  description: z.string().min(10, "Describe el evento (minimo 10 caracteres)"),
  priceVes: z.coerce.number().min(0),
  priceUsd: z.coerce.number().min(0),
  maxParticipants: z.coerce.number().int().positive(),
});

// Entrada del form (lo que el usuario teclea, strings antes de coerce)
type EventFormInput = z.input<typeof eventSchema>;
// Salida validada (numbers ya coercionados)
type EventFormValues = z.output<typeof eventSchema>;

export default function NewEventPage() {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EventFormInput, unknown, EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      discipline: "trail",
      priceVes: 0,
      priceUsd: 0,
      maxParticipants: 100,
    },
  });

  const discipline = watch("discipline");

  const [serverError, setServerError] = useState<string | null>(null);

  async function onSubmit(values: EventFormValues) {
    setServerError(null);
    const result = await createEventAction(values);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    setSubmitted(true);
    setTimeout(
      () => router.push(`/e/${result.eventSlug}`),
      1500,
    );
  }

  if (submitted) {
    return (
      <div className="p-6 lg:p-10 max-w-2xl mx-auto">
        <Card>
          <CardContent className="pt-8 text-center space-y-3">
            <div className="text-5xl">🏁</div>
            <h2 className="text-xl font-bold">Evento creado</h2>
            <p className="text-sm text-zinc-500">
              Te llevamos a su pagina publica...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2">
          <Link href="/dashboard/eventos">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Volver a eventos
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Crear nuevo evento</h1>
        <p className="text-sm text-zinc-500">
          Completa los datos basicos. Podras editar y publicar cuando quieras.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informacion basica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre del evento</Label>
              <Input
                id="name"
                placeholder="Ej: Ruta Cataratas Rio Hueque 2026"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="date">Fecha</Label>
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
                    setValue("discipline", v as EventFormValues["discipline"])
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
                <Label htmlFor="location">Ubicacion</Label>
                <Input
                  id="location"
                  placeholder="Ej: Cabure, Sierra de San Luis"
                  {...register("location")}
                />
                {errors.location && (
                  <p className="text-xs text-red-600">
                    {errors.location.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="state">Estado</Label>
                <Input
                  id="state"
                  placeholder="Ej: Falcon"
                  {...register("state")}
                />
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
                  placeholder="8"
                  {...register("distanceKm")}
                />
                {errors.distanceKm && (
                  <p className="text-xs text-red-600">
                    {errors.distanceKm.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="maxParticipants">Cupo maximo</Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  placeholder="100"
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
              <Label htmlFor="description">Descripcion</Label>
              <Textarea
                id="description"
                rows={4}
                placeholder="Cuenta de que va el evento, dificultad, recorrido..."
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-red-600">
                  {errors.description.message}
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
                <Label htmlFor="priceVes">Precio en bolivares (Bs.)</Label>
                <Input
                  id="priceVes"
                  type="number"
                  step="1"
                  placeholder="250"
                  {...register("priceVes")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="priceUsd">Precio en USD ($)</Label>
                <Input
                  id="priceUsd"
                  type="number"
                  step="0.01"
                  placeholder="12.00"
                  {...register("priceUsd")}
                />
              </div>
            </div>
            <p className="text-xs text-zinc-500">
              Configuras ambos para que el corredor elija segun como pague. El
              fee de RaceMaster (Junior) es 6% sobre cada inscripcion confirmada.
            </p>
          </CardContent>
        </Card>

        <Separator />

        {serverError && (
          <Card className="border-red-300 bg-red-50">
            <CardContent className="pt-4 text-sm text-red-700">
              {serverError}
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-end gap-3">
          <Button asChild variant="outline" type="button">
            <Link href="/dashboard/eventos">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4 mr-1" />
            {isSubmitting ? "Guardando..." : "Guardar como borrador"}
          </Button>
        </div>
      </form>
    </div>
  );
}
