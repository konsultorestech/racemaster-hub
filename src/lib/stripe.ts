import "server-only";
import Stripe from "stripe";

// Cliente Stripe para usar desde Server Actions y Route Handlers.
// La secret key nunca debe llegar al navegador (por eso "server-only").
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
