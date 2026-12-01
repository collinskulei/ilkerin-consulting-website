import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";
import { entityHref, entityLabels, formatDateTime } from "@/lib/admin/labels";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Activity log" };

const PAGE_SIZE = 100;

// Friendlier names for changed columns.
const fieldLabels: Record<string, string> = {
  body_html: "text",
  published_at: "publish date",
  is_published: "visibility",
  sort_order: "order",
  cover_image_url: "cover image",
  cover_image_alt: "image description",
  photo_url: "photo",
  logo_url: "logo",
  assigned_to: "assignee",
  is_active: "access",
  is_placeholder: "placeholder flag",
  seo_title: "search title",
  seo_description: "search description",
  social_links: "social links",
  hero_title: "headline",
  hero_subtitle: "sub-headline",
  author_id: "author",
};
const field = (f: string) => fieldLabels[f] ?? f.replace(/_/g, " ");

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  await requireStaff();
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1);
  const supabase = await createSupabaseServerClient();
  const { data, count } = await supabase
    .from("activity_log")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <>
      <PageTitle title="Activity log" description="Every change made in the dashboard: who, what and when." />
      {!data?.length ? (
        <EmptyState>Nothing has been changed yet.</EmptyState>
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {data.map((a) => {
            const href = a.action !== "deleted" ? entityHref(a.entity, a.entity_id) : null;
            const what = (entityLabels[a.entity] ?? a.entity).toLowerCase();
            return (
              <li key={a.id} className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-3 text-sm sm:px-5">
                <time dateTime={a.created_at} className="w-36 shrink-0 text-muted">
                  {formatDateTime(a.created_at)}
                </time>
                <p className="min-w-0 flex-1">
                  <span className="font-semibold text-ink">{a.actor_name ?? "Someone"}</span> {a.action} {what}{" "}
                  {a.label &&
                    (href ? (
                      <Link href={href} className="font-semibold text-brand-dark hover:underline">
                        {a.label}
                      </Link>
                    ) : (
                      <span className="font-semibold text-ink">{a.label}</span>
                    ))}
                  {a.changes.length > 0 && <span className="text-muted"> ({a.changes.map(field).join(", ")})</span>}
                </p>
              </li>
            );
          })}
        </ol>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link href={`/admin/activity?page=${page - 1}`} className="font-semibold text-brand-dark hover:underline">
              ← Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={`/admin/activity?page=${page + 1}`} className="font-semibold text-brand-dark hover:underline">
              Older →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
