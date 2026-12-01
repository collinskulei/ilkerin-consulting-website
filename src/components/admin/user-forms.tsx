"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { ActionForm, FormMessage, SelectField, SubmitButton, TextField, useActionForm } from "@/components/admin/form-bits";
import { buttonClasses } from "@/components/ui/button";
import { inviteUser, sendAccessLink, updateUser } from "@/app/admin/(dashboard)/users/actions";
import { idleState, type ActionState } from "@/lib/admin/form-state";

const roles = [
  { value: "editor", label: "Editor: content and leads" },
  { value: "admin", label: "Admin: also users and site settings" },
];

function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 space-y-2">
      <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="One-time sign-in link" className="block w-full rounded-md border border-line bg-surface-alt px-3 py-2 font-mono text-xs" />
      <button
        type="button"
        className={buttonClasses("outline", "sm")}
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          setCopied(true);
        }}
      >
        {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

function Result({ state }: { state: ActionState }) {
  return (
    <>
      <FormMessage state={state} />
      {state.link && <CopyLink link={state.link} />}
    </>
  );
}

export function InviteForm({ disabled }: { disabled?: boolean }) {
  const { state, pending, onSubmit } = useActionForm(inviteUser, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate className="space-y-4" key={state.status === "success" ? state.at : undefined}>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField name="full_name" label="Name" required state={state} maxLength={120} />
        <TextField name="email" label="Email" type="email" required state={state} />
        <SelectField name="role" label="Role" required state={state} options={roles} defaultValue="editor" />
      </div>
      <SubmitButton pendingLabel="Inviting…" disabled={disabled}>
        Send invite
      </SubmitButton>
      <Result state={state} />
    </ActionForm>
  );
}

export function UserRowForm({
  user,
  isSelf,
}: {
  user: { id: string; role: "admin" | "editor"; is_active: boolean };
  isSelf: boolean;
}) {
  const { state, pending, onSubmit } = useActionForm(updateUser, idleState);
  if (isSelf) return <p className="text-sm text-muted">This is you.</p>;
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="id" value={user.id} />
      <label className="text-xs font-semibold text-muted">
        Role
        <select name="role" defaultValue={user.role} className="mt-1 block rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-ink">
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      <label className="text-xs font-semibold text-muted">
        Access
        <select name="is_active" defaultValue={String(user.is_active)} className="mt-1 block rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-ink">
          <option value="true">Active</option>
          <option value="false">Deactivated</option>
        </select>
      </label>
      <SubmitButton variant="outline" className="h-9 px-3 text-sm">
        Update
      </SubmitButton>
      <div className="w-full">
        <FormMessage state={state} />
      </div>
    </ActionForm>
  );
}

export function AccessLinkForm({ id, label }: { id: string; label: string }) {
  const { state, pending, onSubmit } = useActionForm(sendAccessLink, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit}>
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="outline" pendingLabel="Creating link…" className="h-9 px-3 text-sm">
        {label}
      </SubmitButton>
      <div className="mt-2">
        <Result state={state} />
      </div>
    </ActionForm>
  );
}
