import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, EmptyState, PageTitle } from "@/components/admin/page-title";
import { ButtonLink } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import { formatDateTime, isFuture, timeAgo } from "@/lib/admin/labels";
import { cn } from "@/lib/cn";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Insights" };

const tabs = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

type Row = {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published";
  published_at: string | null;
  updated_at: string;
  post_categories: { categories: { name: string } | null }[];
};

export default async function PostsPage({ searchParams }: PageProps<"/admin/posts">) {
  await requireStaff();
  const params = await searchParams;
  const status = params.status === "published" || params.status === "draft" ? params.status : "";

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("posts")
    .select("id, title, slug, status, published_at, updated_at, post_categories(categories(name))")
    .order("updated_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data } = await query;
  const posts = (data ?? []) as unknown as Row[];

  return (
    <>
      {params.deleted && (
        <p role="status" className="mb-6 rounded-lg border border-green-700/25 bg-green-50 p-3.5 text-sm text-green-900">
          Article deleted.
        </p>
      )}
      <PageTitle
        title="Insights"
        description="Articles in the Insights section of the website."
        actions={
          <ButtonLink href="/admin/posts/new" size="sm">
            <Plus aria-hidden className="size-4" /> New article
          </ButtonLink>
        }
      />

      <nav aria-label="Filter by status" className="mb-4 flex gap-1">
        {tabs.map((t) => (
          <Link
            key={t.value}
            href={t.value ? `/admin/posts?status=${t.value}` : "/admin/posts"}
            aria-current={status === t.value ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold",
              status === t.value ? "bg-ink text-white" : "text-muted hover:bg-surface hover:text-ink",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <EmptyState>
          No articles here yet.{" "}
          <Link href="/admin/posts/new" className="font-semibold text-brand-dark hover:underline">
            Write one
          </Link>
          .
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {posts.map((p) => {
            const scheduled = p.status === "published" && isFuture(p.published_at);
            const cats = p.post_categories.map((pc) => pc.categories?.name).filter(Boolean).join(", ");
            return (
              <li key={p.id} className="relative flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3.5 hover:bg-surface-alt sm:px-5">
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/posts/${p.id}`} className="font-semibold text-ink after:absolute after:inset-0 hover:text-brand-dark">
                    {p.title}
                  </Link>
                  <p className="truncate text-sm text-muted">{cats || "No category"}</p>
                </div>
                {scheduled ? (
                  <Badge tone="blue">Scheduled {formatDateTime(p.published_at)}</Badge>
                ) : p.status === "published" ? (
                  <Badge tone="green">Published</Badge>
                ) : (
                  <Badge>Draft</Badge>
                )}
                <span className="w-32 text-right text-xs text-muted">Edited {timeAgo(p.updated_at)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
