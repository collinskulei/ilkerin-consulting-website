"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/admin/auth";
import { dbErrorMessage, fail, formObject, nullable, ok, optionalText, slugify, slugSchema, zodFail, type ActionState } from "@/lib/admin/form";
import { refreshPublic } from "@/lib/admin/refresh";
import { sanitizeArticleHtml, wordCount } from "@/lib/html";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const postSchema = z
  .object({
    id: z.union([z.uuid(), z.literal("")]),
    intent: z.enum(["save", "publish", "unpublish"]),
    title: z
      .string()
      .min(3, { error: "Give the article a title (at least 3 characters)." })
      .max(200, { error: "Keep the title under 200 characters." }),
    slug: slugSchema,
    excerpt: optionalText(400, "The summary"),
    body_html: z.string().max(500_000, { error: "The article is too long." }),
    cover_image_url: z.string().max(1000),
    cover_image_alt: optionalText(300, "The image description"),
    author_id: z.union([z.uuid(), z.literal("")]),
    published_at: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/), z.literal("")], {
      error: "Enter a valid date and time.",
    }),
    seo_title: optionalText(70, "The search title"),
    seo_description: optionalText(170, "The search description"),
  })
  .superRefine((v, ctx) => {
    if (v.cover_image_url && !v.cover_image_alt) {
      ctx.addIssue({
        code: "custom",
        path: ["cover_image_alt"],
        message: "Describe the cover image for people who can't see it.",
      });
    }
    if (v.intent === "publish" && wordCount(v.body_html) < 30) {
      ctx.addIssue({ code: "custom", path: ["body_html"], message: "Write the article before publishing (at least 30 words)." });
    }
  });

const FIELDS = [
  "id", "intent", "title", "slug", "excerpt", "body_html", "cover_image_url", "cover_image_alt",
  "author_id", "published_at", "seo_title", "seo_description",
] as const;

export async function savePost(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const raw = formObject(formData, FIELDS);
  if (!raw.slug && raw.title) raw.slug = slugify(raw.title);
  if (!raw.intent) raw.intent = "save";

  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return zodFail(parsed.error);
  const v = parsed.data;
  const categoryIds = formData.getAll("categories").filter((c): c is string => typeof c === "string" && z.uuid().safeParse(c).success);

  const supabase = await createSupabaseServerClient();
  const existing = v.id
    ? (await supabase.from("posts").select("slug, status, published_at").eq("id", v.id).maybeSingle()).data
    : null;
  if (v.id && !existing) return fail("This article no longer exists.");

  // Status and publish date.
  let status: "draft" | "published" = existing?.status ?? "draft";
  if (v.intent === "publish") status = "published";
  if (v.intent === "unpublish") status = "draft";
  const chosenDate = v.published_at ? new Date(`${v.published_at}:00+03:00`).toISOString() : null; // Nairobi time
  const publishedAt =
    status === "published" ? (chosenDate ?? existing?.published_at ?? new Date().toISOString()) : (chosenDate ?? existing?.published_at ?? null);

  const row = {
    title: v.title,
    slug: v.slug,
    excerpt: nullable(v.excerpt),
    body_html: sanitizeArticleHtml(v.body_html),
    cover_image_url: nullable(v.cover_image_url),
    cover_image_alt: nullable(v.cover_image_alt),
    author_id: nullable(v.author_id),
    seo_title: nullable(v.seo_title),
    seo_description: nullable(v.seo_description),
    status,
    published_at: publishedAt,
  };

  let id = v.id;
  if (id) {
    const { error } = await supabase.from("posts").update(row).eq("id", id);
    if (error) return fail(dbErrorMessage(error), error.code === "23505" ? { slug: "Already used by another article." } : undefined);
  } else {
    const { data, error } = await supabase.from("posts").insert({ ...row, created_by: user.id }).select("id").single();
    if (error || !data) return fail(dbErrorMessage(error), error?.code === "23505" ? { slug: "Already used by another article." } : undefined);
    id = data.id;
  }

  // Replace categories.
  await supabase.from("post_categories").delete().eq("post_id", id);
  if (categoryIds.length) {
    const { error } = await supabase.from("post_categories").insert(categoryIds.map((category_id) => ({ post_id: id, category_id })));
    if (error) return fail("The article was saved, but its categories could not be updated. Try saving again.");
  }

  refreshPublic.posts(existing?.slug, v.slug);

  const message =
    v.intent === "publish"
      ? new Date(publishedAt!) > new Date()
        ? "Scheduled. It will appear on the website within about an hour of the publish date."
        : "Published. It's live on the website now."
      : v.intent === "unpublish"
        ? "Unpublished. It's no longer on the website."
        : status === "published"
          ? "Saved. The live article is updated."
          : "Draft saved.";

  if (!v.id) redirect(`/admin/posts/${id}?created=${v.intent === "publish" ? "published" : "draft"}`);
  refresh();
  return ok(message);
}

export async function deletePost(formData: FormData) {
  await requireStaff();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("posts").delete().eq("id", id.data).select("slug").maybeSingle();
  refreshPublic.posts(data?.slug);
  redirect("/admin/posts?deleted=1");
}
