import "server-only";
import type { PostFormData } from "@/components/admin/post-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** ISO timestamp -> "YYYY-MM-DDTHH:mm" in Nairobi time, for datetime-local inputs. */
export function toNairobiInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 3 * 3600_000);
  return d.toISOString().slice(0, 16);
}

/** Categories and possible authors for the post editor. */
export async function getPostEditorOptions() {
  const supabase = await createSupabaseServerClient();
  const [{ data: categories }, { data: team }] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    supabase.from("team_members").select("id, name, role, is_placeholder").order("sort_order"),
  ]);
  return {
    categories: categories ?? [],
    authors: (team ?? [])
      .filter((t) => !t.is_placeholder)
      .map((t) => ({ id: t.id, name: t.role ? `${t.name} (${t.role})` : t.name })),
  };
}

export const emptyPost: PostFormData = {
  id: "",
  title: "",
  slug: "",
  excerpt: "",
  body_html: "",
  cover_image_url: "",
  cover_image_alt: "",
  author_id: "",
  status: "draft",
  published_at: "",
  seo_title: "",
  seo_description: "",
  categoryIds: [],
};
