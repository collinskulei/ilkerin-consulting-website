import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type StaffRole = "admin" | "editor";

export type StaffUser = {
  id: string;
  email: string | null;
  fullName: string;
  role: StaffRole;
};

/**
 * Data Access Layer: the single place that turns the session cookie into a
 * dashboard user. Returns null unless the user has an active staff profile.
 * Memoised per request, so pages and actions can call it freely.
 */
export const getStaffUser = cache(async (): Promise<StaffUser | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createSupabaseServerClient();
  // getClaims() verifies the JWT signature; never trust getSession() on the server.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, is_active")
    .eq("id", userId)
    .maybeSingle();
  if (!profile || !profile.is_active) return null;

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name || profile.email || "Team member",
    role: profile.role,
  };
});

/** For dashboard pages and actions: redirects to login when not signed in. */
export async function requireStaff(): Promise<StaffUser> {
  const user = await getStaffUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** Admin-only screens and actions (users, site settings). */
export async function requireAdmin(): Promise<StaffUser> {
  const user = await requireStaff();
  if (user.role !== "admin") redirect("/admin?denied=1");
  return user;
}
