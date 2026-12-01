import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge, EmptyState, PageTitle, Panel } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";
import { formatDateTime, statusLabel, statusTone, timeAgo, typeLabel, entityLabels } from "@/lib/admin/labels";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Overview" };

/** Start of the current week (Monday) and month, in Nairobi time, as ISO strings. */
function periodStarts(now = new Date()) {
  const nairobi = new Date(now.getTime() + 3 * 3600_000); // UTC+3, no DST
  const y = nairobi.getUTCFullYear();
  const m = nairobi.getUTCMonth();
  const d = nairobi.getUTCDate();
  const dow = (nairobi.getUTCDay() + 6) % 7; // Monday = 0
  const toIso = (yy: number, mm: number, dd: number) => new Date(Date.UTC(yy, mm, dd) - 3 * 3600_000).toISOString();
  return { week: toIso(y, m, d - dow), month: toIso(y, m, 1) };
}

export default async function OverviewPage({ searchParams }: PageProps<"/admin">) {
  const user = await requireStaff();
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { week, month } = periodStarts();
  const count = { count: "exact", head: true } as const;

  const [newLeads, weekLeads, monthLeads, waitingConsults, published, drafts, latest, activity] = await Promise.all([
    supabase.from("leads").select("id", count).eq("status", "new"),
    supabase.from("leads").select("id", count).gte("created_at", week).neq("status", "spam"),
    supabase.from("leads").select("id", count).gte("created_at", month).neq("status", "spam"),
    supabase.from("leads").select("id", count).eq("type", "consultation").eq("status", "new"),
    supabase.from("posts").select("id", count).eq("status", "published"),
    supabase.from("posts").select("id", count).eq("status", "draft"),
    supabase
      .from("leads")
      .select("id, type, status, name, company, created_at")
      .neq("status", "spam")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("activity_log")
      .select("id, actor_name, action, entity, label, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const stats = [
    { label: "New leads to handle", value: newLeads.count ?? 0, href: "/admin/leads?status=new", highlight: true },
    { label: "Consultations waiting for a reply", value: waitingConsults.count ?? 0, href: "/admin/leads?type=consultation&status=new" },
    { label: "Leads this week", value: weekLeads.count ?? 0, href: "/admin/leads" },
    { label: "Leads this month", value: monthLeads.count ?? 0, href: "/admin/leads" },
    { label: "Published articles", value: published.count ?? 0, href: "/admin/posts" },
    { label: "Draft articles", value: drafts.count ?? 0, href: "/admin/posts?status=draft" },
  ];

  const firstName = user.fullName.split(/[\s@]/)[0];

  return (
    <>
      {params.denied && (
        <p role="alert" className="mb-6 rounded-lg border border-red-700/30 bg-red-50 p-3.5 text-sm text-red-800">
          That page is for admins only.
        </p>
      )}
      {params.welcome && (
        <p role="status" className="mb-6 rounded-lg border border-green-700/25 bg-green-50 p-3.5 text-sm text-green-900">
          Your password is set. Welcome to the dashboard.
        </p>
      )}
      <PageTitle title={`Hello, ${firstName}`} description="Here's what's happening on the website." />

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <Link
              href={s.href}
              className="block h-full rounded-xl border border-line bg-surface p-4 hover:border-brand sm:p-5"
            >
              <span className={`block font-heading text-3xl font-semibold ${s.highlight && s.value > 0 ? "text-brand-dark" : "text-ink"}`}>
                {s.value}
              </span>
              <span className="mt-1 block text-sm text-muted">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Latest enquiries</h2>
            <Link href="/admin/leads" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-dark hover:underline">
              All leads <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          {latest.data?.length ? (
            <ul className="divide-y divide-line">
              {latest.data.map((lead) => (
                <li key={lead.id}>
                  <Link href={`/admin/leads/${lead.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 hover:text-brand-dark">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{lead.name}</span>
                      <span className="block truncate text-sm text-muted">
                        {typeLabel(lead.type)}
                        {lead.company ? ` · ${lead.company}` : ""}
                      </span>
                    </span>
                    <Badge tone={statusTone(lead.status)}>{statusLabel(lead.status)}</Badge>
                    <time dateTime={lead.created_at} title={formatDateTime(lead.created_at)} className="w-24 text-right text-xs text-muted">
                      {timeAgo(lead.created_at)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No enquiries yet.</EmptyState>
          )}
        </Panel>

        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent changes</h2>
            <Link href="/admin/activity" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-dark hover:underline">
              Activity log <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          {activity.data?.length ? (
            <ul className="space-y-3 text-sm">
              {activity.data.map((a) => (
                <li key={a.id}>
                  <span className="font-semibold text-ink">{a.actor_name}</span> {a.action}{" "}
                  {(entityLabels[a.entity] ?? a.entity).toLowerCase()}
                  {a.label ? <> &ldquo;{a.label}&rdquo;</> : null}
                  <span className="block text-xs text-muted">{timeAgo(a.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No changes yet.</EmptyState>
          )}
        </Panel>
      </div>
    </>
  );
}
