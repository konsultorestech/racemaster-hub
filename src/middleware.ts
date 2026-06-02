import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Lista de rutas privadas (requieren sesion iniciada).
// Cualquier URL que case con estos patrones llama a auth.protect().
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/api/protected(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Aplica a todas las rutas excepto archivos estaticos (_next, imagenes, etc.)
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Y siempre aplica a rutas de API
    "/(api|trpc)(.*)",
  ],
};
