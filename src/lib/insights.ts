import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { readingMinutes } from "@/lib/html";

/** Cache tags; the dashboard (M6) calls revalidateTag on these after saving. */
export const POSTS_TAG = "posts";
export const CATEGORIES_TAG = "categories";
export const postTag = (slug: string) => `post:${slug}`;

export type Category = { id: string; slug: string; name: string };

export type Author = { name: string; role: string | null; photoUrl: string | null };

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  publishedAt: string;
  categories: Category[];
  readingMinutes: number;
};

export type Post = PostSummary & {
  bodyHtml: string;
  updatedAt: string;
  author: Author | null;
  seoTitle: string | null;
  seoDescription: string | null;
};

const SUMMARY_SELECT =
  "id, slug, title, excerpt, cover_image_url, cover_image_alt, published_at, body_html, post_categories(categories(id, slug, name, sort_order))";

type CategoryRow = { id: string; slug: string; name: string; sort_order: number };
type PostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  published_at: string | null;
  body_html: string;
  post_categories: { categories: CategoryRow | null }[];
};

function toSummary(row: PostRow): PostSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImageUrl: row.cover_image_url,
    coverImageAlt: row.cover_image_alt,
    publishedAt: row.published_at ?? new Date(0).toISOString(),
    categories: row.post_categories
      .map((pc) => pc.categories)
      .filter((c): c is CategoryRow => Boolean(c))
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(({ id, slug, name }) => ({ id, slug, name })),
    readingMinutes: readingMinutes(row.body_html),
  };
}

/** All published posts, newest first. */
export async function getPublishedPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured) return [];

  const { data, error } = await createPublicClient()
    .from("posts")
    .select(SUMMARY_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("[insights] posts query failed:", error.message);
    return [];
  }
  return (data as unknown as PostRow[]).map(toSummary);
}

/** Categories that have at least one published post. */
export async function getActiveCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATEGORIES_TAG, POSTS_TAG);
  cacheLife("hours");
  const posts = await getPublishedPosts();
  const map = new Map<string, Category>();
  for (const p of posts) for (const c of p.categories) map.set(c.slug, c);
  if (!isSupabaseConfigured) return [...map.values()];

  // Keep the editor-defined order.
  const { data } = await createPublicClient().from("categories").select("slug, sort_order").order("sort_order");
  const order = new Map((data ?? []).map((c, i) => [c.slug, i]));
  return [...map.values()].sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99));
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag(POSTS_TAG, postTag(slug));
  cacheLife("hours");
  if (!isSupabaseConfigured) return null;

  const { data, error } = await createPublicClient()
    .from("posts")
    .select(
      `${SUMMARY_SELECT}, updated_at, seo_title, seo_description, team_members(name, role, photo_url, is_placeholder)`,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("[insights] post query failed:", error.message);
    return null;
  }
  if (!data) return null;

  const row = data as unknown as PostRow & {
    updated_at: string;
    seo_title: string | null;
    seo_description: string | null;
    team_members: { name: string; role: string; photo_url: string | null; is_placeholder: boolean } | null;
  };
  const tm = row.team_members;
  return {
    ...toSummary(row),
    bodyHtml: row.body_html,
    updatedAt: row.updated_at,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    // Placeholder team members are never shown as authors.
    author: tm && !tm.is_placeholder ? { name: tm.name, role: tm.role, photoUrl: tm.photo_url } : null,
  };
}

/** Up to `limit` other posts, preferring ones that share a category. */
export async function getRelatedPosts(post: PostSummary, limit = 3): Promise<PostSummary[]> {
  const all = (await getPublishedPosts()).filter((p) => p.slug !== post.slug);
  const cats = new Set(post.categories.map((c) => c.slug));
  const score = (p: PostSummary) => p.categories.filter((c) => cats.has(c.slug)).length;
  return all.sort((a, b) => score(b) - score(a)).slice(0, limit);
}

export function formatPostDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" }).format(
    new Date(iso),
  );
}
