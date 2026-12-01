import type { Metadata } from "next";
import { SetPasswordForm } from "@/components/admin/auth-forms";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Set your password" };

export default async function SetPasswordPage() {
  const user = await requireStaff();
  return (
    <>
      <h1 className="text-2xl font-semibold">Set your password</h1>
      <p className="mt-1 mb-6 text-sm text-muted">
        Signed in as <strong className="text-ink">{user.email}</strong>.
      </p>
      <SetPasswordForm />
    </>
  );
}
