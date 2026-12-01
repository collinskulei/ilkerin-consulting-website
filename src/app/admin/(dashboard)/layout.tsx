import { AdminShell } from "@/components/admin/admin-shell";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const supabase = await createSupabaseServerClient();
  const { count } = await supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new");

  return (
    <AdminShell user={user} newLeads={count ?? 0}>
      {children}
    </AdminShell>
  );
}
