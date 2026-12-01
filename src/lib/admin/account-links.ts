import "server-only";
import { headers } from "next/headers";
import { escapeHtml, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site-url";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type LinkKind = "invite" | "recovery";

/**
 * Base URL for links in account emails. Production always uses the canonical
 * domain (never the request Host header, which could be spoofed); previews and
 * local dev use the host they were opened on so the links work there.
 */
export async function linkOrigin() {
  if (process.env.VERCEL_ENV === "production") return siteUrl;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return siteUrl;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Creates a one-time sign-in link that lands on our own confirm page
 * (/admin/auth/confirm), which verifies it with a button press. Email scanners
 * that open links automatically therefore can't use up the token.
 */
export async function createAccountLink(
  kind: LinkKind,
  email: string,
  fullName?: string,
): Promise<{ url: string; userId: string } | { error: string }> {
  const admin = createSupabaseAdminClient();
  if (!admin) return { error: "missing_secret_key" };

  const { data, error } =
    kind === "invite"
      ? await admin.auth.admin.generateLink({ type: "invite", email, options: { data: { full_name: fullName } } })
      : await admin.auth.admin.generateLink({ type: "recovery", email });

  if (error || !data.properties?.hashed_token) {
    return { error: error?.code ?? error?.message ?? "link_failed" };
  }

  const params = new URLSearchParams({
    token_hash: data.properties.hashed_token,
    type: kind,
    next: "/admin/set-password",
  });
  return { url: `${await linkOrigin()}/admin/auth/confirm?${params}`, userId: data.user.id };
}

const button = (url: string, label: string) =>
  `<p style="margin:28px 0"><a href="${escapeHtml(url)}" style="background:#c9431a;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600">${label}</a></p>`;

const wrap = (body: string) =>
  `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#23282b;max-width:560px">${body}<p style="color:#6b6b6b;font-size:13px;margin-top:32px">Ilkerin Consulting website dashboard</p></div>`;

export async function sendInviteEmail(to: string, url: string, inviterName: string, fullName?: string) {
  const hello = fullName ? `Hello ${escapeHtml(fullName)},` : "Hello,";
  return sendEmail({
    to,
    subject: "You're invited to the Ilkerin Consulting website dashboard",
    html: wrap(
      `<p>${hello}</p><p>${escapeHtml(inviterName)} has invited you to manage the Ilkerin Consulting website (articles, team page and enquiries).</p>` +
        button(url, "Accept invite and set password") +
        `<p>This link works once and expires in 1 hour. If it has expired, ask for a new invite.</p>`,
    ),
    text: `${hello}\n\n${inviterName} has invited you to the Ilkerin Consulting website dashboard.\n\nAccept the invite and set your password:\n${url}\n\nThis link works once and expires in 1 hour. If it has expired, ask for a new invite.`,
  });
}

export async function sendResetEmail(to: string, url: string) {
  return sendEmail({
    to,
    subject: "Reset your Ilkerin Consulting dashboard password",
    html: wrap(
      `<p>Someone (hopefully you) asked to reset the password for this dashboard account.</p>` +
        button(url, "Choose a new password") +
        `<p>This link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email; your password won't change.</p>`,
    ),
    text: `Someone asked to reset the password for your Ilkerin Consulting dashboard account.\n\nChoose a new password:\n${url}\n\nThis link works once and expires in 1 hour. If you didn't ask for this, ignore this email.`,
  });
}
