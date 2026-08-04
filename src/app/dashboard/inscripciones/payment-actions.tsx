"use client";

import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { confirmInscriptionPaymentAction } from "@/lib/actions/inscriptions";

export default function PaymentActions({
  inscriptionId,
}: {
  inscriptionId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function decide(decision: "confirmed" | "failed") {
    setError(null);
    startTransition(async () => {
      const result = await confirmInscriptionPaymentAction(
        inscriptionId,
        decision,
      );
      if (!result.ok) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex items-center gap-1.5">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isPending}
        className="h-7 px-2 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50"
        onClick={() => decide("confirmed")}
      >
        <Check className="h-3 w-3 mr-1" />
        Confirmar pago
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isPending}
        className="h-7 px-2 text-xs border-red-300 text-red-700 hover:bg-red-50"
        onClick={() => decide("failed")}
      >
        <X className="h-3 w-3 mr-1" />
        Rechazar
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
