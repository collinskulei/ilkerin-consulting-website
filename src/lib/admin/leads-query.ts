import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { leadStatuses, leadTypes } from "./labels";

export type LeadFilters = {
  q: string;
  type: string;
  status: string;
  service: string;
  from: string;
  to: string;
};

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export function parseLeadFilters(params: Record<string, string | string[] | undefined>): LeadFilters {
  const type = one(params.type);
  const status = one(params.status);
  const from = one(params.from);
  const to = one(params.to);
  return {
    // Characters that have meaning in PostgREST filters are dropped from search.
    q: one(params.q).replace(/[,()%*\\:"']/g, " ").slice(0, 80).trim(),
    type: leadTypes.some((t) => t.value === type) ? type : "",
    status: status === "open" || status === "all" || leadStatuses.some((s) => s.value === status) ? status : "",
    service: one(params.service).replace(/[^a-z0-9-]/g, "").slice(0, 60),
    from: isDate(from) ? from : "",
    to: isDate(to) ? to : "",
  };
}

/** Applies filters. Default view hides spam; "all" includes it. */
export function leadsQuery(supabase: SupabaseClient<Database>, f: LeadFilters, columns: string) {
  let query = supabase.from("leads").select(columns, { count: "exact" });
  if (f.q) query = query.or(`name.ilike.%${f.q}%,email.ilike.%${f.q}%,company.ilike.%${f.q}%,phone.ilike.%${f.q}%`);
  if (f.type) query = query.eq("type", f.type as "contact" | "consultation");
  if (f.status === "open") query = query.in("status", ["new", "contacted", "scheduled"]);
  else if (f.status && f.status !== "all") query = query.eq("status", f.status as (typeof leadStatuses)[number]["value"]);
  else if (!f.status) query = query.neq("status", "spam");
  if (f.service) query = query.eq("service_interest", f.service);
  // Dates are Nairobi calendar days (UTC+3).
  if (f.from) query = query.gte("created_at", `${f.from}T00:00:00+03:00`);
  if (f.to) query = query.lte("created_at", `${f.to}T23:59:59.999+03:00`);
  return query.order("created_at", { ascending: false });
}

export function filtersToSearch(f: LeadFilters, extra: Record<string, string> = {}) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...extra })) if (v) params.set(k, v);
  const s = params.toString();
  return s ? `?${s}` : "";
}
