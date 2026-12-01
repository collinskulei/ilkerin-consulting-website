"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, requireStaff } from "@/lib/admin/auth";
import { dbErrorMessage, fail, ok, zodFail, type ActionState } from "@/lib/admin/form";
import { leadStatuses } from "@/lib/admin/labels";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const statusValues = leadStatuses.map((s) => s.value) as [string, ...string[]];

const leadUpdateSchema = z.object({
  id: z.uuid(),
  status: z.enum(statusValues, { error: "Choose a status." }),
  assigned_to: z.union([z.uuid(), z.literal("")]),
  notes: z.string().max(10_000, { error: "Notes are too long (10,000 characters max)." }),
});

export async function updateLead(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const parsed = leadUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    assigned_to: formData.get("assigned_to") ?? "",
    notes: String(formData.get("notes") ?? "").trim(),
  });
  if (!parsed.success) return zodFail(parsed.error);
  const { id, status, assigned_to, notes } = parsed.data;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("leads")
    .update({
      status: status as (typeof leadStatuses)[number]["value"],
      assigned_to: assigned_to || null,
      notes: notes || null,
    })
    .eq("id", id);
  if (error) return fail(dbErrorMessage(error));
  refresh(); // update the status badge and the sidebar count
  return ok("Lead updated.");
}

export async function deleteLead(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("leads").delete().eq("id", id.data);
  redirect("/admin/leads");
}
