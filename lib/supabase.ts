import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Cliente server-only: usa la service role key, que salta RLS. Nunca se
// expone al navegador (no lleva prefijo NEXT_PUBLIC_) y solo se importa desde
// código de servidor (API routes, Server Components).
let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  }

  client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
  return client;
}

export const DEMO_LOGOS_BUCKET = 'logos';
