"use client";

import Link from "next/link";
import { ActionForm, FormMessage, SubmitButton, TextField, useActionForm } from "@/components/admin/form-bits";
import { changePassword, confirmLink, requestPasswordReset, setPassword } from "@/app/admin/(auth)/actions";
import { idleState } from "@/lib/admin/form-state";

export function ForgotPasswordForm() {
  const { state, pending, onSubmit } = useActionForm(requestPasswordReset, idleState);
  if (state.status === "success") {
    return (
      <div className="space-y-5">
        <FormMessage state={state} />
        <Link href="/admin/login" className="text-sm font-semibold text-brand-dark hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate className="space-y-5">
      <FormMessage state={state} />
      <TextField name="email" label="Email" type="email" autoComplete="username" required state={state} autoFocus />
      <SubmitButton pendingLabel="Sending…" className="w-full">
        Email me a reset link
      </SubmitButton>
      <p className="text-center text-sm">
        <Link href="/admin/login" className="font-semibold text-brand-dark hover:underline">
          Back to sign in
        </Link>
      </p>
    </ActionForm>
  );
}

export function ConfirmLinkForm({
  tokenHash,
  type,
  code,
  next,
  label,
}: {
  tokenHash?: string;
  type?: string;
  code?: string;
  next: string;
  label: string;
}) {
  const { state, pending, onSubmit } = useActionForm(confirmLink, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} className="space-y-5">
      <FormMessage state={state} />
      <input type="hidden" name="token_hash" value={tokenHash ?? ""} />
      <input type="hidden" name="type" value={type ?? ""} />
      <input type="hidden" name="code" value={code ?? ""} />
      <input type="hidden" name="next" value={next} />
      <SubmitButton pendingLabel="Checking link…" className="w-full">
        {label}
      </SubmitButton>
      {state.status === "error" && (
        <p className="text-center text-sm">
          <Link href="/admin/forgot-password" className="font-semibold text-brand-dark hover:underline">
            Request a new link
          </Link>
        </p>
      )}
    </ActionForm>
  );
}

const passwordHint = "At least 10 characters. A short sentence is easy to remember and hard to guess.";

export function SetPasswordForm() {
  const { state, pending, onSubmit } = useActionForm(setPassword, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate className="space-y-5">
      <FormMessage state={state} />
      <TextField name="password" label="New password" type="password" autoComplete="new-password" required minLength={10} hint={passwordHint} state={state} />
      <TextField name="confirm" label="Repeat new password" type="password" autoComplete="new-password" required state={state} />
      <SubmitButton className="w-full">Save password and continue</SubmitButton>
    </ActionForm>
  );
}

export function ChangePasswordForm() {
  const { state, pending, onSubmit } = useActionForm(changePassword, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate className="max-w-md space-y-5" key={state.status === "success" ? state.at : "form"}>
      <FormMessage state={state} />
      <TextField name="current" label="Current password" type="password" autoComplete="current-password" required state={state} />
      <TextField name="password" label="New password" type="password" autoComplete="new-password" required minLength={10} hint={passwordHint} state={state} />
      <TextField name="confirm" label="Repeat new password" type="password" autoComplete="new-password" required state={state} />
      <SubmitButton>Change password</SubmitButton>
    </ActionForm>
  );
}
