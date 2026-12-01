import type { Metadata } from "next";
import { ConfirmLinkForm } from "@/components/admin/auth-forms";

export const metadata: Metadata = { title: "Continue" };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/**
 * Landing page for one-time links in invite and reset emails. The link is only
 * used when the person presses the button, so email security scanners that
 * open links automatically can't use it up first.
 */
export default async function ConfirmPage({ searchParams }: PageProps<"/admin/auth/confirm">) {
  const params = await searchParams;
  const type = one(params.type);
  const next = one(params.next) ?? "/admin/set-password";
  const isInvite = type === "invite";

  return (
    <>
      <h1 className="text-2xl font-semibold">{isInvite ? "Welcome to the dashboard" : "Choose a new password"}</h1>
      <p className="mt-1 mb-6 text-sm text-muted">
        {isInvite
          ? "Accept your invite, then choose a password for your account."
          : "Continue to set a new password for your account."}
      </p>
      <ConfirmLinkForm
        tokenHash={one(params.token_hash)}
        type={type}
        code={one(params.code)}
        next={next}
        label={isInvite ? "Accept invite" : "Continue"}
      />
    </>
  );
}
