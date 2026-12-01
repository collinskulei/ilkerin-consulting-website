import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { supabaseUrl } from "./env";

// Secret (service-role) key: bypasses RLS. Server only, used solely for
// Auth admin calls (invite, deactivate) after an admin role check.
const secretKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

export const isAdminApiConfigured = Boolean(supabaseUrl && secretKey);

export function createSupabaseAdminClient() {
  if (!supabaseUrl || !secretKey) return null;
  return createClient<Database>(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
