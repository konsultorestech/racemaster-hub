import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Cliente Supabase para usar desde Server Components, Route Handlers
// y Server Actions. Por ahora usa la publishable key (igual que el
// navegador). Cuando anadamos SUPABASE_SECRET_KEY en .env, este cliente
// la usara para operaciones admin que necesiten saltarse RLS.
export function createServerSupabase() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const key = secretKey ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
