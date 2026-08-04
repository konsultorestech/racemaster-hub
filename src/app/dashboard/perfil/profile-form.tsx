"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { updateOrganizerAction } from "@/lib/actions/organizer";
import { COUNTRIES, LANGUAGES } from "@/lib/countries";
import type { Organizer } from "@/lib/db/organizers";

const schema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  state: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  country: z.string().length(2),
  preferredLanguage: z.enum(["es", "en", "pt"]),
  paymentInstructionsPagoMovil: z.string().optional().or(z.literal("")),
  paymentInstructionsTransferencia: z.string().optional().or(z.literal("")),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export default function ProfileForm({ organizer }: { organizer: Organizer }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: organizer.name,
      state: organizer.state ?? "",
      city: organizer.city ?? "",
      country: organizer.country,
      preferredLanguage: organizer.preferred_language as "es" | "en" | "pt",
      paymentInstructionsPagoMovil:
        organizer.payment_instructions_pago_movil ?? "",
      paymentInstructionsTransferencia:
        organizer.payment_instructions_transferencia ?? "",
    },
  });

  const country = watch("country");
  const language = watch("preferredLanguage");

  async function onSubmit(values: FormValues) {
    setServerError(null);
    setSaved(false);
    const result = await updateOrganizerAction(values);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Perfil del club</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Estos datos identifican a tu club en toda la plataforma.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Identidad</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre del club / organizador *</Label>
              <Input
                id="name"
                placeholder="Ej: Falcón Trail Runners"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Slug público</Label>
              <Input value={organizer.slug} disabled />
              <p className="text-xs text-zinc-500">
                Se usa en URLs. Solo se cambia desde soporte.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="state">Estado / región</Label>
                <Input
                  id="state"
                  placeholder="Ej: Falcón"
                  {...register("state")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="city">Ciudad</Label>
                <Input id="city" placeholder="Ej: Coro" {...register("city")} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              País del club
              <Badge variant="secondary" className="capitalize text-xs">
                Importante
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="country">País *</Label>
              <Select
                value={country}
                onValueChange={(v) => v && setValue("country", v)}
              >
                <SelectTrigger id="country">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      <span className="mr-2">{c.flag}</span>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-zinc-500">
                Lo usaremos para adaptar etiquetas (cédula vs DNI, talla EU vs
                US, moneda local...) y métodos de pago cuando hagamos
                multi-país.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Datos de cobro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-zinc-500">
              Este texto lo verán los corredores al elegir Pago Móvil o
              transferencia bancaria en el formulario de inscripción. Escribe
              banco, cédula/RIF, teléfono o número de cuenta según te
              convenga — es texto libre.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="paymentInstructionsPagoMovil">
                Instrucciones para Pago Móvil
              </Label>
              <Textarea
                id="paymentInstructionsPagoMovil"
                rows={3}
                placeholder={
                  "Banco: Banesco\nCédula: V-12.345.678\nTeléfono: 0414-1234567"
                }
                {...register("paymentInstructionsPagoMovil")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="paymentInstructionsTransferencia">
                Instrucciones para transferencia bancaria
              </Label>
              <Textarea
                id="paymentInstructionsTransferencia"
                rows={3}
                placeholder={
                  "Banco: Banesco\nCuenta: 0134-1234-56-1234567890\nTitular: Falcón Trail Runners"
                }
                {...register("paymentInstructionsTransferencia")}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-lime-600" />
              Idioma del dashboard
              <Badge variant="outline" className="ml-auto text-xs">
                Próximamente
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="preferredLanguage">Idioma preferido</Label>
              <Select
                value={language}
                onValueChange={(v) =>
                  v &&
                  setValue(
                    "preferredLanguage",
                    v as FormInput["preferredLanguage"],
                  )
                }
              >
                <SelectTrigger id="preferredLanguage">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((l) => (
                    <SelectItem key={l.code} value={l.code}>
                      <span className="mr-2">{l.flag}</span>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-zinc-500">
                Guardamos tu preferencia. Los textos del dashboard cambiarán
                cuando integremos i18n completa con next-intl en un sprint
                dedicado.
              </p>
            </div>
          </CardContent>
        </Card>

        {serverError && (
          <Card className="border-red-300 bg-red-50">
            <CardContent className="pt-4 text-sm text-red-700">
              {serverError}
            </CardContent>
          </Card>
        )}

        {saved && (
          <Card className="border-lime-300 bg-lime-50">
            <CardContent className="pt-4 text-sm text-lime-800">
              ✓ Perfil guardado correctamente
            </CardContent>
          </Card>
        )}

        <Separator />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4 mr-1" />
            {isSubmitting ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </form>
    </div>
  );
}
