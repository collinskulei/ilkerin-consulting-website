import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/admin/auth-forms";
import { PageTitle, Panel } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await requireStaff();
  return (
    <>
      <PageTitle title="Your account" />
      <Panel className="mb-6 max-w-2xl">
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[8rem_1fr]">
          <dt className="text-muted">Name</dt>
          <dd className="text-ink">{user.fullName}</dd>
          <dt className="text-muted">Email</dt>
          <dd className="break-all text-ink">{user.email}</dd>
          <dt className="text-muted">Role</dt>
          <dd className="text-ink">{user.role === "admin" ? "Admin" : "Editor"}</dd>
        </dl>
      </Panel>
      <Panel className="max-w-2xl">
        <h2 className="mb-4 text-lg font-semibold">Change password</h2>
        <ChangePasswordForm />
      </Panel>
    </>
  );
}
