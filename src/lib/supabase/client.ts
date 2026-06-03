"use client";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Cliente Supabase para usar desde componentes del navegador.
// Usa la publishable key, que esta sometida a Row Level Security.
// IMPORTANTE: en este proyecto la autenticacion la maneja Clerk,
// asi que NO usamos auth de Supabase. Solo persistencia.
export function createBrowserSupabase() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        // Clerk gestiona sesiones; deshabilitamos auto-persistencia de Supabase
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
