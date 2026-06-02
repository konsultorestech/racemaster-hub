import * as Sentry from "@sentry/nextjs";

// Next.js llama a register() automáticamente en el arranque del servidor.
// Inicializamos Sentry de forma distinta segun el runtime (Node vs Edge).
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      // Porcentaje de transacciones de performance que se envian (1.0 = 100%)
      tracesSampleRate: 1.0,
      // Activa logs detallados en consola solo en desarrollo
      debug: false,
    });
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      tracesSampleRate: 1.0,
      debug: false,
    });
  }
}

// Hook de Next 15+: captura errores que ocurren al renderizar rutas en el servidor.
export const onRequestError = Sentry.captureRequestError;
