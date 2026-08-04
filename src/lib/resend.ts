import "server-only";
import { Resend } from "resend";

// Cliente Resend para usar desde Server Actions.
// La API key nunca debe llegar al navegador (por eso "server-only").
export const resend = new Resend(process.env.RESEND_API_KEY!);
