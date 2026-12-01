"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { FormMessage } from "@/components/admin/form-bits";
import { buttonClasses } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { ActionState } from "@/lib/admin/form-state";

/**
 * Signs in from the browser so Supabase's per-IP login rate limit applies to
 * the visitor's own IP (a server-side sign-in would make every attempt come
 * from the same Vercel IP). The server re-checks the session on every page.
 */
export function LoginForm({ next, notice }: { next: string; notice?: ActionState }) {
  const [state, setState] = useState<ActionState>(notice ?? { status: "idle" });
  const [pending, setPending] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!email || !password) {
      setState({ status: "error", message: "Enter your email and password.", at: Date.now() });
      return;
    }

    setPending(true);
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setPending(false);
      if (passwordRef.current) passwordRef.current.value = "";
      const message =
        error.status === 429
          ? "Too many sign-in attempts. Wait a few minutes, then try again."
          : error.code === "email_not_confirmed"
            ? "This account hasn't been activated yet. Use the link in your invite email."
            : "The email or password is incorrect.";
      setState({ status: "error", message, at: Date.now() });
      return;
    }

    const { data: profile } = await supabase.from("profiles").select("is_active").eq("id", data.user.id).maybeSingle();
    if (!profile?.is_active) {
      await supabase.auth.signOut();
      setPending(false);
      setState({
        status: "error",
        message: "This account doesn't have dashboard access. Ask an admin to check your account.",
        at: Date.now(),
      });
      return;
    }

    // Full page load so the server sees the new session cookie.
    window.location.assign(next);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <FormMessage state={state} />
      <Field id="email" label="Email" required>
        <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </Field>
      <Field id="password" label="Password" required>
        <Input ref={passwordRef} id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <button type="submit" disabled={pending} className={buttonClasses("primary", "md", "w-full")}>
        {pending && <Loader2 aria-hidden className="size-4 motion-safe:animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm">
        <Link href="/admin/forgot-password" className="font-semibold text-brand-dark hover:underline">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}
