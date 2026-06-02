import * as Sentry from "@sentry/nextjs";

// Inicialización de Sentry en el navegador.
// Se ejecuta automáticamente al cargar cualquier pagina en cliente.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance monitoring (1.0 = 100% de las transacciones).
  // En produccion conviene bajarlo a 0.1 o asi para no consumir cuota.
  tracesSampleRate: 1.0,

  // Session Replay: graba la sesion del usuario para reproducir bugs.
  // Privacidad: por defecto Sentry oculta texto y entradas sensibles.
  replaysSessionSampleRate: 0.1, // 10% de sesiones normales
  replaysOnErrorSampleRate: 1.0, // 100% de sesiones con error

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],

  debug: false,
});

// Hook de Next 15+ para capturar transiciones de ruta del cliente.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
