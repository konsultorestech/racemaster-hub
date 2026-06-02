"use client";

import * as Sentry from "@sentry/nextjs";
import NextError from "next/error";
import { useEffect } from "react";

// Error boundary global del App Router.
// Captura cualquier error no manejado a nivel de root layout y lo manda a Sentry.
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html>
      <body>
        {/* NextError es el componente de error por defecto de Next.js */}
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
