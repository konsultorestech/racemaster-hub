import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { updateInscriptionPayment } from "@/lib/db/inscriptions";

// Stripe firma cada request con STRIPE_WEBHOOK_SECRET. Necesitamos el body
// crudo (sin parsear) para poder verificar esa firma, por eso usamos req.text()
// en vez de req.json().
export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature!,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "invalid signature";
    console.error("[api/stripe/webhook] firma invalida:", message);
    return new Response(`Webhook Error: ${message}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const inscriptionId = session.metadata?.inscriptionId;

    if (inscriptionId) {
      await updateInscriptionPayment(inscriptionId, {
        payment_status: "confirmed",
        payment_method: "stripe",
        payment_reference:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : (session.payment_intent?.id ?? null),
      });
    } else {
      console.error(
        "[api/stripe/webhook] checkout.session.completed sin inscriptionId en metadata",
      );
    }
  }

  return Response.json({ received: true });
}
