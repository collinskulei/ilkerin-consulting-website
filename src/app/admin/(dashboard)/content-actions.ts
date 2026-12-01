"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/admin/auth";
import { refreshPublic } from "@/lib/admin/refresh";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Shared list actions for the simple content collections.
const tables = {
  team_members: { list: "/admin/team", refresh: refreshPublic.team },
  testimonials: { list: "/admin/testimonials", refresh: refreshPublic.testimonials },
  clients: { list: "/admin/clients", refresh: refreshPublic.clients },
  case_studies: { list: "/admin/case-studies", refresh: () => {} }, // no public pages yet (M10)
} as const;

type Table = keyof typeof tables;

const input = z.object({
  table: z.enum(Object.keys(tables) as [Table, ...Table[]]),
  id: z.uuid(),
});

function parse(formData: FormData) {
  return input.safeParse({ table: formData.get("table"), id: formData.get("id") });
}

/** Move an item one place up or down (swaps sort_order with its neighbour). */
export async function moveItem(formData: FormData) {
  await requireStaff();
  const parsed = parse(formData);
  const direction = formData.get("direction") === "up" ? -1 : 1;
  if (!parsed.success) return;
  const { table, id } = parsed.data;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from(table).select("id, sort_order").order("sort_order").order("created_at");
  const rows = (data ?? []) as { id: string; sort_order: number }[];
  const index = rows.findIndex((r) => r.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= rows.length) return;

  // If orders are tied (or messy), renumber everything first: 10, 20, 30…
  const distinct = new Set(rows.map((r) => r.sort_order)).size === rows.length;
  if (!distinct) {
    await Promise.all(rows.map((r, i) => supabase.from(table).update({ sort_order: (i + 1) * 10 }).eq("id", r.id)));
    rows.forEach((r, i) => (r.sort_order = (i + 1) * 10));
  }
  const a = rows[index];
  const b = rows[target];
  await supabase.from(table).update({ sort_order: b.sort_order }).eq("id", a.id);
  await supabase.from(table).update({ sort_order: a.sort_order }).eq("id", b.id);

  tables[table].refresh();
  refresh();
}

/** Show or hide an item on the website. */
export async function togglePublished(formData: FormData) {
  await requireStaff();
  const parsed = parse(formData);
  if (!parsed.success) return;
  const { table, id } = parsed.data;
  const publish = formData.get("publish") === "true";
  const supabase = await createSupabaseServerClient();

  if (table === "case_studies") {
    const { data } = await supabase.from("case_studies").select("published_at").eq("id", id).maybeSingle();
    await supabase
      .from("case_studies")
      .update({ status: publish ? "published" : "draft", published_at: data?.published_at ?? (publish ? new Date().toISOString() : null) })
      .eq("id", id);
  } else {
    await supabase.from(table).update({ is_published: publish }).eq("id", id);
  }

  tables[table].refresh();
  refresh();
}

export async function deleteItem(formData: FormData) {
  await requireStaff();
  const parsed = parse(formData);
  if (!parsed.success) return;
  const { table, id } = parsed.data;
  const supabase = await createSupabaseServerClient();
  await supabase.from(table).delete().eq("id", id);
  tables[table].refresh();
  redirect(`${tables[table].list}?deleted=1`);
}
