import type { Metadata } from "next";
import { Badge, PageTitle, Panel } from "@/components/admin/page-title";
import { AccessLinkForm, InviteForm, UserRowForm } from "@/components/admin/user-forms";
import { requireAdmin } from "@/lib/admin/auth";
import { timeAgo } from "@/lib/admin/labels";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, is_active, created_at")
    .order("created_at");

  // Sign-in details come from the Auth admin API (needs the secret key).
  const service = createSupabaseAdminClient();
  const authUsers = new Map<string, { lastSignIn: string | null; confirmed: boolean }>();
  if (service) {
    const { data } = await service.auth.admin.listUsers({ perPage: 200 });
    for (const u of data?.users ?? []) {
      authUsers.set(u.id, { lastSignIn: u.last_sign_in_at ?? null, confirmed: Boolean(u.email_confirmed_at) });
    }
  }

  return (
    <>
      <PageTitle title="Users" description="People who can sign in to this dashboard." />

      <Panel className="mb-6">
        <h2 className="text-lg font-semibold">Invite someone</h2>
        <p className="mb-4 text-sm text-muted">
          They&apos;ll get an email with a link to set their password. Editors manage content and leads; admins can also manage users and site
          settings.
        </p>
        {!service && (
          <p role="alert" className="mb-4 rounded-lg border border-orange-300 bg-orange-50 p-3 text-sm text-orange-950">
            Inviting is turned off: the <code>SUPABASE_SECRET_KEY</code> environment variable isn&apos;t set on the server.
          </p>
        )}
        <InviteForm disabled={!service} />
      </Panel>

      <ul className="space-y-3">
        {(profiles ?? []).map((p) => {
          const auth = authUsers.get(p.id);
          const pending = auth && !auth.confirmed;
          return (
            <li key={p.id} className="rounded-xl border border-line bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{p.full_name || p.email}</p>
                  <p className="text-sm break-all text-muted">{p.email}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge tone={p.role === "admin" ? "ink" : "grey"}>{p.role === "admin" ? "Admin" : "Editor"}</Badge>
                    {!p.is_active && <Badge tone="red">Deactivated</Badge>}
                    {pending && <Badge tone="orange">Invite not accepted yet</Badge>}
                  </div>
                  {auth && (
                    <p className="mt-2 text-xs text-muted">
                      {auth.lastSignIn ? `Last signed in ${timeAgo(auth.lastSignIn)}` : "Never signed in"}
                    </p>
                  )}
                </div>
                <div className="space-y-3">
                  <UserRowForm user={p} isSelf={p.id === me.id} />
                  {service && p.is_active && p.id !== me.id && (
                    <AccessLinkForm id={p.id} label={pending ? "Resend invite" : "Send password reset link"} />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
