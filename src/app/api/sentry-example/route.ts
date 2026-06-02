// Endpoint que falla a proposito para probar que Sentry captura errores del server.
export async function GET() {
  throw new Error("Sentry test: server-side error from RaceMaster Hub");
}
