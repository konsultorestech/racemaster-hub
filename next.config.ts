import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  /* config options here */
};

// withSentryConfig envuelve la config de Next para:
// - Subir source maps a Sentry en build (si SENTRY_AUTH_TOKEN esta definido)
// - Inyectar el SDK en client/server/edge
// - Activar integraciones automaticas
export default withSentryConfig(nextConfig, {
  // Datos de tu proyecto en Sentry. Se leen de variables de entorno
  // para no hardcodearlos en codigo. Rellenar SENTRY_ORG y SENTRY_PROJECT
  // en .env.local cuando quieras source maps en produccion.
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,

  // Silencia logs del plugin salvo en CI
  silent: !process.env.CI,

  // Sube tambien los chunks de cliente para mejor stacktrace
  widenClientFileUpload: true,

  // Oculta los source maps al publico (recomendado)
  hideSourceMaps: true,

  // Quita el logger de Sentry del bundle de produccion
  disableLogger: true,
});
