import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { readingMinutes, sanitizeArticleHtml } from "@/lib/html";
import { formatPostDate } from "@/lib/insights";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Preview" };

/** Shows an article (draft or published) the way it will look on the website. */
export default async function PreviewPostPage({ params }: PageProps<"/admin/posts/[id]/preview">) {
  await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: post } = await supabase
    .from("posts")
    .select("*, post_categories(categories(name)), team_members(name, is_placeholder)")
    .eq("id", id)
    .maybeSingle();
  if (!post) notFound();

  const author = post.team_members && !post.team_members.is_placeholder ? post.team_members.name : "Ilkerin Consulting";
  const categories = post.post_categories.map((pc) => pc.categories?.name).filter(Boolean);

  return (
    <>
      <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-orange-300 bg-orange-50 p-3.5 text-sm text-orange-950">
        <span>
          <strong>Preview.</strong> {post.status === "published" ? "This article is published." : "This draft is not on the website yet."}
        </span>
        <Link href={`/admin/posts/${post.id}`} className="font-semibold underline">
          Back to editing
        </Link>
      </div>

      <article className="overflow-hidden rounded-xl border border-line bg-surface">
        <header className="border-b border-line bg-surface-alt px-6 py-10 sm:px-12">
          {categories.length > 0 && (
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark">{categories.join(" · ")}</p>
          )}
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{post.title}</h1>
          {post.excerpt && <p className="mt-4 text-lg text-muted">{post.excerpt}</p>}
          <p className="mt-5 text-sm text-muted">
            By <span className="font-semibold text-ink">{author}</span>
            {post.published_at && <> · {formatPostDate(post.published_at)}</>} · {readingMinutes(post.body_html)} min read
          </p>
        </header>
        {post.cover_image_url && (
          // eslint-disable-next-line @next/next/no-img-element -- preview only
          <img src={post.cover_image_url} alt={post.cover_image_alt ?? ""} className="aspect-[16/8] w-full object-cover" />
        )}
        <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8">
          <div className="article-body" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(post.body_html) }} />
        </div>
      </article>
    </>
  );
}
