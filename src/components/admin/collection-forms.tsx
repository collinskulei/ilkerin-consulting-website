"use client";

import { useState } from "react";
import { ActionForm, CheckboxField, FormMessage, SelectField, SubmitButton, TextField, useActionForm } from "@/components/admin/form-bits";
import { ImageUpload } from "@/components/admin/image-upload";
import { Panel } from "@/components/admin/page-title";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Field, describedBy } from "@/components/ui/form";
import {
  saveCaseStudy,
  saveClient,
  saveTeamMember,
  saveTestimonial,
} from "@/app/admin/(dashboard)/collections-actions";
import { idleState, slugify } from "@/lib/admin/form-state";

export function TeamMemberForm({
  member,
}: {
  member: {
    id: string;
    name: string;
    role: string;
    bio: string;
    photo_url: string;
    email: string;
    linkedin_url: string;
    is_published: boolean;
    is_placeholder: boolean;
  };
}) {
  const { state, pending, onSubmit } = useActionForm(saveTeamMember, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="id" value={member.id} />
      <Panel className="max-w-3xl space-y-5">
        <FormMessage state={state} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="name" label="Full name" required state={state} defaultValue={member.name} maxLength={120} />
          <TextField name="role" label="Job title" required state={state} defaultValue={member.role} maxLength={120} />
        </div>
        <TextField
          name="bio"
          label="Short bio"
          multiline
          rows={5}
          state={state}
          defaultValue={member.bio}
          maxLength={1500}
          hint="Two or three sentences about their experience and focus."
        />
        <ImageUpload name="photo_url" label="Photo" folder="team" shape="square" defaultValue={member.photo_url} hint="A square, head-and-shoulders photo works best. Initials are shown if there's no photo." />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="email" label="Email" type="email" state={state} defaultValue={member.email} hint="Not shown on the website." />
          <TextField name="linkedin_url" label="LinkedIn profile" type="url" state={state} defaultValue={member.linkedin_url} placeholder="https://www.linkedin.com/in/…" />
        </div>
        <div className="space-y-3 border-t border-line pt-5">
          <CheckboxField name="is_published" label="Show on the Team page" defaultChecked={member.is_published} />
          <CheckboxField
            name="is_placeholder"
            label="This is a placeholder"
            defaultChecked={member.is_placeholder}
            hint="Untick once the name, title and bio are real. Placeholders are never shown as article authors."
          />
        </div>
        <SubmitButton>{member.id ? "Save changes" : "Add team member"}</SubmitButton>
      </Panel>
    </ActionForm>
  );
}

export function TestimonialForm({
  testimonial,
}: {
  testimonial: { id: string; quote: string; name: string; role: string; company: string; is_published: boolean };
}) {
  const { state, pending, onSubmit } = useActionForm(saveTestimonial, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="id" value={testimonial.id} />
      <Panel className="max-w-3xl space-y-5">
        <FormMessage state={state} />
        <TextField name="quote" label="Quote" required multiline rows={6} state={state} defaultValue={testimonial.quote} maxLength={1000} hint="In the client's own words. Check they're happy for it to be published." />
        <TextField name="name" label="Name" required state={state} defaultValue={testimonial.name} maxLength={120} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="role" label="Job title" state={state} defaultValue={testimonial.role} maxLength={120} />
          <TextField name="company" label="Organisation" state={state} defaultValue={testimonial.company} maxLength={160} />
        </div>
        <CheckboxField name="is_published" label="Show on the website" defaultChecked={testimonial.is_published} />
        <SubmitButton>{testimonial.id ? "Save changes" : "Add testimonial"}</SubmitButton>
      </Panel>
    </ActionForm>
  );
}

export function ClientForm({ client }: { client: { id: string; name: string; logo_url: string; is_published: boolean } }) {
  const { state, pending, onSubmit } = useActionForm(saveClient, idleState);
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="id" value={client.id} />
      <Panel className="max-w-2xl space-y-5">
        <FormMessage state={state} />
        <TextField name="name" label="Client name" required state={state} defaultValue={client.name} maxLength={160} hint="Used as the logo's description for screen readers." />
        <ImageUpload
          name="logo_url"
          label="Logo"
          folder="clients"
          shape="logo"
          defaultValue={client.logo_url}
          error={state.errors?.logo_url}
          hint="PNG or JPG on a white or transparent background."
        />
        <CheckboxField name="is_published" label="Show on the website" defaultChecked={client.is_published} />
        <SubmitButton>{client.id ? "Save changes" : "Add client"}</SubmitButton>
      </Panel>
    </ActionForm>
  );
}

export function CaseStudyForm({
  caseStudy,
  industries,
  services,
}: {
  caseStudy: {
    id: string;
    title: string;
    slug: string;
    client_name: string;
    industry_slug: string;
    service_slug: string;
    summary: string;
    body_html: string;
    cover_image_url: string;
    cover_image_alt: string;
    is_published: boolean;
  };
  industries: { value: string; label: string }[];
  services: { value: string; label: string }[];
}) {
  const { state, pending, onSubmit } = useActionForm(saveCaseStudy, idleState);
  const [slug, setSlug] = useState(caseStudy.slug);
  const [touched, setTouched] = useState(Boolean(caseStudy.id));
  const slugError = state.errors?.slug;
  return (
    <ActionForm pending={pending} onSubmit={onSubmit} noValidate className="space-y-6">
      <input type="hidden" name="id" value={caseStudy.id} />
      <Panel className="space-y-5">
        <FormMessage state={state} />
        <TextField
          name="title"
          label="Title"
          required
          state={state}
          defaultValue={caseStudy.title}
          maxLength={200}
          onChange={(e) => !touched && setSlug(slugify(e.target.value))}
        />
        <Field id="slug" label="Web address" required hint="Filled in from the title." error={slugError}>
          <input
            id="slug"
            name="slug"
            value={slug}
            onChange={(e) => {
              setTouched(true);
              setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
            }}
            aria-invalid={slugError ? true : undefined}
            aria-describedby={describedBy("slug", { hint: "Filled in from the title.", error: slugError })}
            className="block w-full rounded-md border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField name="client_name" label="Client" state={state} defaultValue={caseStudy.client_name} hint='Can be anonymous, e.g. "A tier-2 bank".' />
          <SelectField name="industry_slug" label="Industry" state={state} defaultValue={caseStudy.industry_slug} options={[{ value: "", label: "Not set" }, ...industries]} />
          <SelectField name="service_slug" label="Service" state={state} defaultValue={caseStudy.service_slug} options={[{ value: "", label: "Not set" }, ...services]} />
        </div>
        <TextField name="summary" label="Summary" multiline rows={3} state={state} defaultValue={caseStudy.summary} maxLength={400} hint="The challenge and the result, in one or two sentences." />
        <RichTextEditor name="body_html" label="Full story" defaultValue={caseStudy.body_html} folder="case-studies" />
        <div className="grid gap-5 sm:grid-cols-2">
          <ImageUpload name="cover_image_url" label="Cover image" folder="case-studies" defaultValue={caseStudy.cover_image_url} />
          <TextField name="cover_image_alt" label="Cover image description" state={state} defaultValue={caseStudy.cover_image_alt} maxLength={300} />
        </div>
        <CheckboxField
          name="is_published"
          label="Ready to publish"
          defaultChecked={caseStudy.is_published}
          hint="Case study pages go live on the website in a later update; published ones will appear automatically."
        />
        <SubmitButton>{caseStudy.id ? "Save changes" : "Add case study"}</SubmitButton>
      </Panel>
    </ActionForm>
  );
}
