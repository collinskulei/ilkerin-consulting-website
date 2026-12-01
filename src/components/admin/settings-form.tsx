"use client";

import { ActionForm, FormMessage, SubmitButton, TextField, useActionForm } from "@/components/admin/form-bits";
import { Panel } from "@/components/admin/page-title";
import { saveSettings } from "@/app/admin/(dashboard)/settings/actions";
import { idleState } from "@/lib/admin/form-state";

export type SettingsFormData = {
  company_name: string;
  tagline: string;
  primary_phone: string;
  phones: string;
  primary_email: string;
  emails: string;
  address: string;
  map_url: string;
  hero_title: string;
  hero_subtitle: string;
  social: { key: string; label: string; url: string }[];
};

export function SettingsForm({ settings }: { settings: SettingsFormData }) {
  const { state, pending, onSubmit } = useActionForm(saveSettings, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate className="max-w-3xl space-y-6">
      <FormMessage state={state} />

      <Panel className="space-y-5">
        <h2 className="text-lg font-semibold">Contact details</h2>
        <p className="-mt-3 text-sm text-muted">Shown in the header, footer and on the Contact page.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="primary_phone" label="Main phone number" required type="tel" state={state} defaultValue={settings.primary_phone} />
          <TextField name="primary_email" label="Main email" required type="email" state={state} defaultValue={settings.primary_email} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="phones" label="Other phone numbers" multiline rows={4} state={state} defaultValue={settings.phones} hint="One per line." />
          <TextField name="emails" label="Other emails" multiline rows={4} state={state} defaultValue={settings.emails} hint="One per line." />
        </div>
        <TextField name="address" label="Office address" multiline rows={2} state={state} defaultValue={settings.address} maxLength={300} />
        <TextField name="map_url" label="Google Maps link" type="url" state={state} defaultValue={settings.map_url} hint="Used for the “Get directions” link." />
      </Panel>

      <Panel className="space-y-5">
        <h2 className="text-lg font-semibold">Home page and brand</h2>
        <TextField name="company_name" label="Company name" required state={state} defaultValue={settings.company_name} maxLength={120} />
        <TextField name="tagline" label="Tagline" state={state} defaultValue={settings.tagline} maxLength={200} hint="Shown in the footer." />
        <TextField name="hero_title" label="Home page headline" state={state} defaultValue={settings.hero_title} maxLength={120} />
        <TextField name="hero_subtitle" label="Home page sub-headline" multiline rows={2} state={state} defaultValue={settings.hero_subtitle} maxLength={240} />
      </Panel>

      <Panel className="space-y-5">
        <h2 className="text-lg font-semibold">Social media</h2>
        <p className="-mt-3 text-sm text-muted">Full links to your company pages. Leave empty to hide. Shown in the footer.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          {settings.social.map((s) => (
            <TextField key={s.key} name={`social_${s.key}`} label={s.label} type="url" state={state} defaultValue={s.url} placeholder="https://" />
          ))}
        </div>
      </Panel>

      <SubmitButton>Save settings</SubmitButton>
    </ActionForm>
  );
}
