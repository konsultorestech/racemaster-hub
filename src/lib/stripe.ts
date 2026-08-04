import "server-only";
import Stripe from "stripe";

// Cliente Stripe para usar desde Server Actions y Route Handlers.
// La secret key nunca debe llegar al navegador (por eso "server-only").
// Se crea de forma perezosa (no al cargar el modulo) para que Next.js no
// intente instanciarlo durante el analisis estatico del build, antes de que
// las variables de entorno esten disponibles.
let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return _stripe;
}
