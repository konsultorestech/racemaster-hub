"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CreditCard,
  Landmark,
  MapPin,
  Smartphone,
} from "lucide-react";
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
import { createInscriptionAction } from "@/lib/actions/inscriptions";

const schema = z.object({
  fullName: z.string().min(3, "Nombre completo requerido"),
  email: z.email("Email inválido"),
  phone: z.string().optional().or(z.literal("")),
  documentId: z.string().optional().or(z.literal("")),
  birthdate: z.string().min(1, "Fecha de nacimiento requerida"),
  gender: z.enum(["M", "F", "X"]),
  tShirtSize: z.enum(["XS", "S", "M", "L", "XL", "XXL"]).optional(),
  emergencyContactName: z.string().optional().or(z.literal("")),
  emergencyContactPhone: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

type Props = {
  eventSlug: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  priceUsd: number;
  priceVes: number;
  isFree: boolean;
  slotsLeft: number;
  paymentInstructionsPagoMovil: string | null;
  paymentInstructionsTransferencia: string | null;
};

type PaymentMethod = "stripe" | "pago_movil" | "transferencia";

export default function InscriptionForm(props: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe");
  const [paymentReference, setPaymentReference] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      gender: "M",
      tShirtSize: "M",
    },
  });

  const gender = watch("gender");
  const tShirtSize = watch("tShirtSize");

  async function onSubmit(values: FormValues) {
    setServerError(null);

    if (!props.isFree && paymentMethod !== "stripe" && !paymentReference.trim()) {
      setServerError("Ingresa el número de referencia del pago.");
      return;
    }

    const result = await createInscriptionAction(
      props.eventSlug,
      values,
      props.isFree ? "stripe" : paymentMethod,
      paymentMethod !== "stripe" ? paymentReference.trim() : undefined,
    );
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    if (result.checkoutUrl) {
      window.location.href = result.checkoutUrl;
      return;
    }
    router.push(
      `/e/${props.eventSlug}/inscripcion/confirmacion?id=${result.inscriptionId}`,
    );
  }

  const dateFormatted = new Date(props.eventDate).toLocaleDateString("es-VE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2">
          <Link href={`/e/${props.eventSlug}`}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            Volver al evento
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">Inscripción</h1>
      </div>

      <Card className="border-lime-500 border-2">
        <CardContent className="pt-6">
          <h2 className="font-bold text-lg">{props.eventName}</h2>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-zinc-600">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4 text-lime-600" />
              <span className="capitalize">{dateFormatted}</span>
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4 text-lime-600" />
              {props.eventLocation}
            </span>
          </div>
          <div className="mt-3">
            {props.isFree ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-lime-100 text-lime-900 px-3 py-1 text-xs font-semibold">
                🎉 Evento gratis · {props.slotsLeft} cupos disponibles
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 text-zinc-900 px-3 py-1 text-xs font-semibold">
                ${props.priceUsd} · Bs. {props.priceVes} · {props.slotsLeft}{" "}
                cupos
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Datos personales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Nombre completo *</Label>
              <Input
                id="fullName"
                placeholder="Nombre y apellidos"
                {...register("fullName")}
              />
              {errors.fullName && (
                <p className="text-xs text-red-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Teléfono / WhatsApp</Label>
                <Input
                  id="phone"
                  placeholder="+58 414 ..."
                  {...register("phone")}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="documentId">Cédula / DNI / pasaporte</Label>
                <Input id="documentId" {...register("documentId")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="birthdate">Fecha de nacimiento *</Label>
                <Input
                  id="birthdate"
                  type="date"
                  {...register("birthdate")}
                />
                {errors.birthdate && (
                  <p className="text-xs text-red-600">
                    {errors.birthdate.message}
                  </p>
                )}
                <p className="text-xs text-zinc-500">
                  De aquí calculamos tu categoría (Junior &lt;20, Senior 20-39,
                  Mayors 40+)
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="gender">Género *</Label>
                <Select
                  value={gender}
                  onValueChange={(v) =>
                    setValue("gender", v as FormInput["gender"])
                  }
                >
                  <SelectTrigger id="gender">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">Masculino</SelectItem>
                    <SelectItem value="F">Femenino</SelectItem>
                    <SelectItem value="X">Otro / prefiero no decir</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tShirtSize">Talla de camiseta</Label>
                <Select
                  value={tShirtSize}
                  onValueChange={(v) =>
                    setValue("tShirtSize", v as FormInput["tShirtSize"])
                  }
                >
                  <SelectTrigger id="tShirtSize">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Contacto de emergencia (opcional)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="emergencyContactName">Nombre</Label>
                <Input
                  id="emergencyContactName"
                  {...register("emergencyContactName")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emergencyContactPhone">Teléfono</Label>
                <Input
                  id="emergencyContactPhone"
                  {...register("emergencyContactPhone")}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notas adicionales</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              rows={3}
              placeholder="Alergias, alguna condición médica, requerimiento especial..."
              {...register("notes")}
            />
          </CardContent>
        </Card>

        {!props.isFree && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Método de pago</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  className={`flex items-center gap-2 rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                    paymentMethod === "stripe"
                      ? "border-lime-500 bg-lime-50"
                      : "border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  Tarjeta
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("pago_movil")}
                  className={`flex items-center gap-2 rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                    paymentMethod === "pago_movil"
                      ? "border-lime-500 bg-lime-50"
                      : "border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                  Pago Móvil
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("transferencia")}
                  className={`flex items-center gap-2 rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                    paymentMethod === "transferencia"
                      ? "border-lime-500 bg-lime-50"
                      : "border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <Landmark className="h-4 w-4" />
                  Transferencia
                </button>
              </div>

              {paymentMethod !== "stripe" && (
                <div className="space-y-3">
                  <div className="rounded-lg bg-zinc-50 border p-3 text-sm whitespace-pre-line">
                    {(paymentMethod === "pago_movil"
                      ? props.paymentInstructionsPagoMovil
                      : props.paymentInstructionsTransferencia) ||
                      "El organizador aún no cargó los datos de cobro para este método. Contáctalo antes de inscribirte."}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="paymentReference">
                      Número de referencia del pago *
                    </Label>
                    <Input
                      id="paymentReference"
                      placeholder="Ej: 001234567890"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {serverError && (
          <Card className="border-red-300 bg-red-50">
            <CardContent className="pt-4 text-sm text-red-700">
              {serverError}
            </CardContent>
          </Card>
        )}

        <Separator />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-zinc-500 max-w-md">
            {props.isFree
              ? "Al inscribirte aceptas las condiciones del evento. La inscripción queda confirmada al instante porque este evento es gratuito."
              : paymentMethod === "stripe"
                ? "Al inscribirte aceptas las condiciones del evento. Pagarás con tarjeta en el siguiente paso."
                : "Al inscribirte aceptas las condiciones del evento. Tu pago quedará pendiente hasta que el organizador lo verifique."}
          </p>
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="rounded-full bg-lime-500 hover:bg-lime-600 text-zinc-950"
          >
            {isSubmitting ? "Procesando..." : "Confirmar inscripción"}
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </form>
    </div>
  );
}
