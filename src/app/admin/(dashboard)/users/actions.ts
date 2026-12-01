"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createAccountLink, sendInviteEmail, sendResetEmail } from "@/lib/admin/account-links";
import { requireAdmin } from "@/lib/admin/auth";
import { dbErrorMessage, fail, ok, zodFail, type ActionState } from "@/lib/admin/form";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const roleSchema = z.enum(["admin", "editor"], { error: "Choose a role." });

const inviteSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }),
  full_name: z.string().min(2, { error: "Enter their name." }).max(120),
  role: roleSchema,
});

const NO_KEY = "Inviting users needs the SUPABASE_SECRET_KEY environment variable on the server. Ask your developer to add it in Vercel.";

export async function inviteUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = inviteSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    full_name: String(formData.get("full_name") ?? "").trim(),
    role: formData.get("role"),
  });
  if (!parsed.success) return zodFail(parsed.error);
  const { email, full_name, role } = parsed.data;

  const link = await createAccountLink("invite", email, full_name);
  if ("error" in link) {
    if (link.error === "missing_secret_key") return fail(NO_KEY);
    if (link.error === "email_exists" || /already/i.test(link.error)) {
      return fail("Someone with that email already has an account. Find them in the list below.", { email: "Already has an account." });
    }
    console.error("[users] invite failed:", link.error);
    return fail("Could not create the invite. Please try again.");
  }

  // The new-user trigger created an Editor profile; set the chosen role and name.
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update({ full_name, role }).eq("id", link.userId);
  if (error) return fail(dbErrorMessage(error));

  refresh();
  if (await sendInviteEmail(email, link.url, admin.fullName, full_name)) {
    return ok(`Invite sent to ${email}. The link works once and expires in 1 hour.`);
  }
  return {
    ...ok(`Account created for ${email}, but the invite email couldn't be sent (email isn't set up yet). Copy this one-time link and send it to them yourself. It expires in 1 hour.`),
    link: link.url,
  };
}

/** New one-time link for someone who lost their invite or forgot their password. */
export async function sendAccessLink(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return fail("Unknown user.");
  const service = createSupabaseAdminClient();
  if (!service) return fail(NO_KEY);

  const { data } = await service.auth.admin.getUserById(id.data);
  const user = data.user;
  if (!user?.email) return fail("Unknown user.");

  const kind = user.email_confirmed_at ? "recovery" : "invite";
  const link = await createAccountLink(kind, user.email);
  if ("error" in link) return fail("Could not create a link. Please try again.");

  const sent = await sendResetEmail(user.email, link.url);
  if (sent) return ok(`Sign-in link emailed to ${user.email}.`);
  return { ...ok(`Email isn't set up yet. Copy this one-time link and send it to ${user.email}. It expires in 1 hour.`), link: link.url };
}

const updateSchema = z.object({ id: z.uuid(), role: roleSchema, is_active: z.boolean() });

export async function updateUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    role: formData.get("role"),
    is_active: formData.get("is_active") === "true",
  });
  if (!parsed.success) return zodFail(parsed.error);
  const { id, role, is_active } = parsed.data;
  if (id === admin.id) return fail("You can't change your own role or access. Ask another admin.");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update({ role, is_active }).eq("id", id);
  if (error) return fail(dbErrorMessage(error));

  // Also block or unblock sign-in at the Auth level, so a deactivated user's
  // existing session stops refreshing.
  const service = createSupabaseAdminClient();
  if (service) {
    await service.auth.admin.updateUserById(id, { ban_duration: is_active ? "none" : "876000h" });
  }

  refresh();
  return ok(is_active ? "User updated." : "User deactivated. They can no longer sign in.");
}
