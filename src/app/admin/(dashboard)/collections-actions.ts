"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/admin/auth";
import {
  dbErrorMessage,
  fail,
  formObject,
  nullable,
  ok,
  optionalText,
  optionalUrl,
  slugify,
  slugSchema,
  zodFail,
  type ActionState,
} from "@/lib/admin/form";
import { refreshPublic } from "@/lib/admin/refresh";
import { sanitizeArticleHtml } from "@/lib/html";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type SortableTable = "team_members" | "testimonials" | "clients" | "case_studies";

const idSchema = z.union([z.uuid(), z.literal("")]);
const required = (label: string, min: number, max: number) =>
  z
    .string()
    .min(min, { error: min > 2 ? `${label} needs at least ${min} characters.` : `${label} is required.` })
    .max(max, { error: `${label} must be ${max} characters or fewer.` });
const checkbox = (formData: FormData, name: string) => formData.get(name) === "on";

/** New items go to the end of the list. */
async function nextSortOrder(table: SortableTable) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from(table).select("sort_order").order("sort_order", { ascending: false }).limit(1);
  return ((data?.[0]?.sort_order as number | undefined) ?? 0) + 10;
}

/** Insert or update, then return the right state (redirect to the list for new items). */
async function save<T extends Record<string, unknown>>(
  table: SortableTable,
  id: string,
  row: T,
  after: () => void,
  listPath: string,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  if (id) {
    const { error } = await supabase.from(table).update(row as never).eq("id", id);
    if (error) return fail(dbErrorMessage(error), error.code === "23505" ? { slug: "Already used." } : undefined);
    after();
    refresh();
    return ok("Saved. The website is updated.");
  }
  const { error } = await supabase.from(table).insert({ ...row, sort_order: await nextSortOrder(table) } as never);
  if (error) return fail(dbErrorMessage(error), error.code === "23505" ? { slug: "Already used." } : undefined);
  after();
  redirect(`${listPath}?saved=1`);
}

// ---------------------------------------------------------------------------
// Team members
// ---------------------------------------------------------------------------
const teamSchema = z.object({
  id: idSchema,
  name: required("Name", 2, 120),
  role: required("Job title", 2, 120),
  bio: optionalText(1500, "The bio"),
  photo_url: z.string().max(1000),
  email: z.union([z.email({ error: "Enter a valid email address." }), z.literal("")]),
  linkedin_url: optionalUrl,
});

export async function saveTeamMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const parsed = teamSchema.safeParse(formObject(formData, ["id", "name", "role", "bio", "photo_url", "email", "linkedin_url"]));
  if (!parsed.success) return zodFail(parsed.error);
  const v = parsed.data;
  return save(
    "team_members",
    v.id,
    {
      name: v.name,
      role: v.role,
      bio: nullable(v.bio),
      photo_url: nullable(v.photo_url),
      email: nullable(v.email),
      linkedin_url: nullable(v.linkedin_url),
      is_published: checkbox(formData, "is_published"),
      is_placeholder: checkbox(formData, "is_placeholder"),
    },
    refreshPublic.team,
    "/admin/team",
  );
}

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------
const testimonialSchema = z.object({
  id: idSchema,
  quote: required("The quote", 10, 1000),
  name: required("Name", 2, 120),
  role: optionalText(120, "Job title"),
  company: optionalText(160, "Organisation"),
});

export async function saveTestimonial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const parsed = testimonialSchema.safeParse(formObject(formData, ["id", "quote", "name", "role", "company"]));
  if (!parsed.success) return zodFail(parsed.error);
  const v = parsed.data;
  return save(
    "testimonials",
    v.id,
    {
      quote: v.quote,
      name: v.name,
      role: nullable(v.role),
      company: nullable(v.company),
      is_published: checkbox(formData, "is_published"),
    },
    refreshPublic.testimonials,
    "/admin/testimonials",
  );
}

// ---------------------------------------------------------------------------
// Client logos
// ---------------------------------------------------------------------------
const clientSchema = z.object({
  id: idSchema,
  name: required("Client name", 2, 160),
  logo_url: z.string().min(1, { error: "Upload the client's logo." }).max(1000),
});

export async function saveClient(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const parsed = clientSchema.safeParse(formObject(formData, ["id", "name", "logo_url"]));
  if (!parsed.success) return zodFail(parsed.error);
  const v = parsed.data;
  return save(
    "clients",
    v.id,
    { name: v.name, logo_url: v.logo_url, is_published: checkbox(formData, "is_published") },
    refreshPublic.clients,
    "/admin/clients",
  );
}

// ---------------------------------------------------------------------------
// Case studies (public pages come in M10; content can be prepared now)
// ---------------------------------------------------------------------------
const caseStudySchema = z
  .object({
    id: idSchema,
    title: required("Title", 3, 200),
    slug: slugSchema,
    client_name: optionalText(160, "Client"),
    industry_slug: z.string().max(60),
    service_slug: z.string().max(60),
    summary: optionalText(400, "The summary"),
    body_html: z.string().max(500_000),
    cover_image_url: z.string().max(1000),
    cover_image_alt: optionalText(300, "The image description"),
  })
  .refine((v) => !v.cover_image_url || v.cover_image_alt, {
    error: "Describe the cover image for people who can't see it.",
    path: ["cover_image_alt"],
  });

export async function saveCaseStudy(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const raw = formObject(formData, [
    "id", "title", "slug", "client_name", "industry_slug", "service_slug", "summary", "body_html", "cover_image_url", "cover_image_alt",
  ]);
  if (!raw.slug && raw.title) raw.slug = slugify(raw.title);
  const parsed = caseStudySchema.safeParse(raw);
  if (!parsed.success) return zodFail(parsed.error);
  const v = parsed.data;
  const publish = checkbox(formData, "is_published");

  let publishedAt: string | null = null;
  if (v.id) {
    const supabase = await createSupabaseServerClient();
    publishedAt = (await supabase.from("case_studies").select("published_at").eq("id", v.id).maybeSingle()).data?.published_at ?? null;
  }

  return save(
    "case_studies",
    v.id,
    {
      title: v.title,
      slug: v.slug,
      client_name: nullable(v.client_name),
      industry_slug: nullable(v.industry_slug),
      service_slug: nullable(v.service_slug),
      summary: nullable(v.summary),
      body_html: sanitizeArticleHtml(v.body_html),
      cover_image_url: nullable(v.cover_image_url),
      cover_image_alt: nullable(v.cover_image_alt),
      status: publish ? "published" : "draft",
      published_at: publishedAt ?? (publish ? new Date().toISOString() : null),
    },
    () => {},
    "/admin/case-studies",
  );
}
