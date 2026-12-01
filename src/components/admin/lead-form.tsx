"use client";

import { ActionForm, FormMessage, SelectField, SubmitButton, TextField, useActionForm } from "@/components/admin/form-bits";
import { updateLead } from "@/app/admin/(dashboard)/leads/actions";
import { idleState } from "@/lib/admin/form-state";
import { leadStatuses } from "@/lib/admin/labels";

export function LeadForm({
  lead,
  staff,
}: {
  lead: { id: string; status: string; assigned_to: string | null; notes: string | null };
  staff: { id: string; name: string }[];
}) {
  const { state, pending, onSubmit } = useActionForm(updateLead, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="id" value={lead.id} />
      <SelectField
        name="status"
        label="Status"
        required
        state={state}
        defaultValue={lead.status}
        options={leadStatuses.map((s) => ({ value: s.value, label: s.label }))}
      />
      <SelectField
        name="assigned_to"
        label="Assigned to"
        state={state}
        defaultValue={lead.assigned_to ?? ""}
        options={[{ value: "", label: "Nobody yet" }, ...staff.map((s) => ({ value: s.id, label: s.name }))]}
      />
      <TextField
        name="notes"
        label="Internal notes"
        multiline
        rows={6}
        state={state}
        defaultValue={lead.notes ?? ""}
        hint="Only staff can see these. E.g. when you called, what was agreed."
        maxLength={10000}
      />
      <FormMessage state={state} />
      <SubmitButton>Save changes</SubmitButton>
    </ActionForm>
  );
}
