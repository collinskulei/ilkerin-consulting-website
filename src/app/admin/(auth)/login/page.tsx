import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getStaffUser } from "@/lib/admin/auth";
import type { ActionState } from "@/lib/admin/form";

export const metadata: Metadata = { title: "Sign in" };

function safeNext(next: string | string[] | undefined) {
  return typeof next === "string" && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if (await getStaffUser()) redirect(next);

  let notice: ActionState | undefined;
  if (params.signed_out) notice = { status: "success", message: "You have been signed out." };
  if (params.password_set) notice = { status: "success", message: "Password saved. Sign in with your new password." };

  return (
    <>
      <h1 className="text-2xl font-semibold">Sign in to the dashboard</h1>
      <p className="mt-1 mb-6 text-sm text-muted">For Ilkerin Consulting staff only.</p>
      <LoginForm next={next} notice={notice} />
    </>
  );
}
