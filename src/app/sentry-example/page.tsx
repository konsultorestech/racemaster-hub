"use client";

import * as Sentry from "@sentry/nextjs";
import { useState } from "react";

// Pagina de prueba para verificar que Sentry funciona.
// Visita /sentry-example y pulsa los botones; los errores deberian
// aparecer en tu dashboard de Sentry en pocos segundos.
export default function SentryExamplePage() {
  const [serverResponse, setServerResponse] = useState<string | null>(null);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold">Sentry — Pagina de prueba</h1>
      <p className="text-sm text-gray-500 max-w-md text-center">
        Pulsa cualquier boton para lanzar un error a proposito. Comprueba luego
        que aparece en tu dashboard de Sentry.
      </p>

      <button
        type="button"
        onClick={() => {
          throw new Error(
            "Sentry test: client-side error from RaceMaster Hub",
          );
        }}
        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
      >
        Lanzar error de cliente
      </button>

      <button
        type="button"
        onClick={async () => {
          try {
            const res = await Sentry.startSpan(
              { name: "Test API call", op: "http.client" },
              async () => fetch("/api/sentry-example"),
            );
            const data = await res.json();
            setServerResponse(JSON.stringify(data));
          } catch (err) {
            setServerResponse(`Error: ${(err as Error).message}`);
          }
        }}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
      >
        Lanzar error de servidor (via API)
      </button>

      {serverResponse && (
        <pre className="text-sm bg-gray-100 p-4 rounded max-w-md overflow-auto">
          {serverResponse}
        </pre>
      )}
    </main>
  );
}
