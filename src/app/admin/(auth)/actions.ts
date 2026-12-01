"use server";

import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { z } from "zod";
import { createAccountLink, linkOrigin, sendResetEmail } from "@/lib/admin/account-links";
import { getStaffUser } from "@/lib/admin/auth";
import { fail, ok, zodFail, type ActionState } from "@/lib/admin/form";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(10, { error: "Use at least 10 characters." })
      .max(72, { error: "Use 72 characters or fewer." }),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { error: "The two passwords don't match.", path: ["confirm"] });

/** Only allow redirects back into the dashboard. */
function safeNext(next: FormDataEntryValue | null) {
  return typeof next === "string" && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

// ---------------------------------------------------------------------------
// Forgot password: email a one-time link (no hint whether the account exists)
// ---------------------------------------------------------------------------
const RESET_COOLDOWN_MS = 60_000;

export async function requestPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.email({ error: "Enter a valid email address." }).safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  if (!parsed.success) return fail("Enter a valid email address.", { email: "Enter a valid email address." });
  const email = parsed.data;
  const done = ok("If that email belongs to a dashboard account, a reset link is on its way. Check your inbox (and spam folder).");

  const admin = createSupabaseAdminClient();
  if (!admin) {
    // No secret key on this deployment: fall back to Supabase's own reset email.
    const supabase = await createSupabaseServerClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: await fallbackRedirect() });
    return done;
  }

  // Only active staff get emails, and at most one per minute per account.
  const { data: profile } = await admin.from("profiles").select("id, is_active").eq("email", email).maybeSingle();
  if (!profile?.is_active) return done;
  const { data: authUser } = await admin.auth.admin.getUserById(profile.id);
  const lastSent = authUser.user?.recovery_sent_at ? Date.parse(authUser.user.recovery_sent_at) : 0;
  if (Date.now() - lastSent < RESET_COOLDOWN_MS) return done;

  const link = await createAccountLink("recovery", email);
  if ("error" in link) {
    console.error("[auth] recovery link failed:", link.error);
    return done;
  }
  const sent = await sendResetEmail(email, link.url);
  if (!sent) {
    // Email provider not set up yet: use Supabase's built-in mailer instead.
    const supabase = await createSupabaseServerClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: await fallbackRedirect() });
  }
  return done;
}

// ---------------------------------------------------------------------------
// Confirm a one-time link (invite or password reset), then set a password
// ---------------------------------------------------------------------------
export async function confirmLink(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const tokenHash = String(formData.get("token_hash") ?? "");
  const type = String(formData.get("type") ?? "") as EmailOtpType;
  const code = String(formData.get("code") ?? "");
  const supabase = await createSupabaseServerClient();

  let error: unknown = null;
  if (tokenHash && (type === "invite" || type === "recovery" || type === "magiclink" || type === "email")) {
    ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
  } else if (code) {
    ({ error } = await supabase.auth.exchangeCodeForSession(code));
  } else {
    return fail("This link is incomplete. Copy the whole link from the email, or ask for a new one.");
  }

  if (error) {
    return fail("This link has expired or has already been used. Ask for a new one below.");
  }
  redirect(safeNext(formData.get("next")));
}

export async function setPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getStaffUser();
  if (!user) redirect("/admin/login");

  const parsed = passwordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) return zodFail(parsed.error);

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail(passwordErrorMessage(error));
  redirect("/admin?welcome=1");
}

// ---------------------------------------------------------------------------
// Change password from the account page (asks for the current one first)
// ---------------------------------------------------------------------------
export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getStaffUser();
  if (!user?.email) redirect("/admin/login");

  const current = String(formData.get("current") ?? "");
  const parsed = passwordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!current) return fail("Enter your current password.", { current: "Enter your current password." });
  if (!parsed.success) return zodFail(parsed.error);

  const supabase = await createSupabaseServerClient();
  const { error: authError } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
  if (authError) return fail("Your current password is incorrect.", { current: "Your current password is incorrect." });

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail(passwordErrorMessage(error));
  return ok("Password changed.");
}

function passwordErrorMessage(error: { code?: string; message?: string }) {
  if (error.code === "weak_password") {
    return "That password is too easy to guess or has appeared in a data breach. Choose a different one.";
  }
  if (error.code === "same_password") return "Choose a password that's different from your current one.";
  return "Could not update the password. Please try again.";
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login?signed_out=1");
}

/** Where Supabase's own reset email returns to (must be in Auth > URL Configuration > Redirect URLs). */
async function fallbackRedirect() {
  return `${await linkOrigin()}/admin/auth/confirm?next=/admin/set-password`;
}
