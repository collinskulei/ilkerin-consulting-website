import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/types/supabase";
import { requireSupabaseEnv } from "./env";

/**
 * Cookie-aware Supabase client for the logged-in admin (Server Components,
 * Server Actions, Route Handlers). Create a new one per request.
 * Never use inside `'use cache'` — it reads request cookies.
 */
export async function createSupabaseServerClient() {
  const { url, key } = requireSupabaseEnv();
  // Request-time only: the auth client reads the clock as soon as it starts, which
  // Next.js forbids while prerendering (e.g. when prefetching dashboard links).
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // proxy.ts refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}
