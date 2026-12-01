import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clients as fallbackClients, testimonials as fallbackTestimonials } from "@/content/site";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const TESTIMONIALS_TAG = "testimonials";
export const CLIENTS_TAG = "clients";

export type Testimonial = { id: string; quote: string; name: string; role: string | null; company: string | null };
export type Client = { id: string; name: string; logoUrl: string };

/** Published testimonials (managed in the dashboard); falls back to the copies in content/site.ts. */
export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag(TESTIMONIALS_TAG);
  cacheLife("days");
  const fallback = fallbackTestimonials.map((t, i) => ({ id: `t${i}`, role: null, ...t }));
  if (!isSupabaseConfigured) return fallback;

  const { data, error } = await createPublicClient()
    .from("testimonials")
    .select("id, quote, name, role, company")
    .eq("is_published", true)
    .order("sort_order");
  if (error || !data?.length) {
    if (error) console.error("[testimonials] falling back:", error.message);
    return fallback;
  }
  return data;
}

/** Published client logos; falls back to the bundled list. */
export async function getClients(): Promise<Client[]> {
  "use cache";
  cacheTag(CLIENTS_TAG);
  cacheLife("days");
  const fallback = fallbackClients.map((c, i) => ({ id: `c${i}`, name: c.name, logoUrl: `/clients/${c.logo}` }));
  if (!isSupabaseConfigured) return fallback;

  const { data, error } = await createPublicClient()
    .from("clients")
    .select("id, name, logo_url")
    .eq("is_published", true)
    .order("sort_order");
  if (error || !data?.length) {
    if (error) console.error("[clients] falling back:", error.message);
    return fallback;
  }
  return data.map((c) => ({ id: c.id, name: c.name, logoUrl: c.logo_url }));
}
