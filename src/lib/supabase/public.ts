import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseEnv } from "./env";

/**
 * Cookie-less Supabase client for PUBLIC data (RLS: anon role).
 * Safe to call inside `'use cache'` functions because it never reads cookies,
 * so public pages can be prerendered and revalidated with cache tags.
 */
export function createPublicClient() {
  const { url, key } = requireSupabaseEnv();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
