"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { submitContact } from "@/lib/leads/actions";
import { initialFormState, serviceOptions } from "@/lib/leads/schema";
import { ConsentField } from "./consent-field";
import { fieldProps } from "./field-props";
import { FormExtras } from "./form-extras";
import { FormErrorSummary, FormSuccess } from "./form-status";

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initialFormState);

  if (state.status === "success") return <FormSuccess message={state.message} />;

  const name = fieldProps(state, "name");
  const email = fieldProps(state, "email");
  const phone = fieldProps(state, "phone");
  const company = fieldProps(state, "company");
  const service = fieldProps(state, "service_interest");
  const message = fieldProps(state, "message");

  return (
    <form action={action} noValidate className="relative grid gap-5 sm:grid-cols-2" aria-label="Contact form">
      <div className="sm:col-span-2">
        <FormErrorSummary state={state} />
      </div>

      <Field id="name" label="Full name" required error={name.error}>
        <Input {...name.control} autoComplete="name" required />
      </Field>
      <Field id="email" label="Email" required error={email.error}>
        <Input {...email.control} type="email" autoComplete="email" required />
      </Field>
      <Field id="phone" label="Phone" error={phone.error}>
        <Input {...phone.control} type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX" />
      </Field>
      <Field id="company" label="Organisation" error={company.error}>
        <Input {...company.control} autoComplete="organization" />
      </Field>
      <div className="sm:col-span-2">
        <Field id="service_interest" label="What can we help with?" error={service.error}>
          <Select {...service.control} defaultValue={service.control.defaultValue ?? ""}>
            <option value="">Choose a service</option>
            {serviceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field id="message" label="Message" required error={message.error}>
          <Textarea {...message.control} rows={6} required />
        </Field>
      </div>

      <div className="sm:col-span-2">
        <ConsentField state={state} />
      </div>

      <FormExtras resetKey={state} />

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
          <Send aria-hidden className="size-4" />
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
