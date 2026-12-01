"use client";

import { useActionState, useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { submitConsultation } from "@/lib/leads/actions";
import { initialFormState, meetingModes, serviceOptions, timeSlots, todayInNairobi } from "@/lib/leads/schema";
import { cn } from "@/lib/cn";
import { ConsentField } from "./consent-field";
import { fieldProps } from "./field-props";
import { FormExtras } from "./form-extras";
import { FormErrorSummary, FormSuccess } from "./form-status";

/** Tomorrow in Nairobi as YYYY-MM-DD (earliest bookable day). */
function tomorrow() {
  const d = new Date(`${todayInNairobi()}T12:00:00+03:00`);
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function ConsultationForm() {
  const [state, action, pending] = useActionState(submitConsultation, initialFormState);
  // Set after mount so the static page doesn't bake in a build-time date (and hydration matches).
  const [minDate, setMinDate] = useState<string>();
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMinDate(tomorrow()), []);

  if (state.status === "success") return <FormSuccess message={state.message} />;

  const f = (n: string, hint?: string) => fieldProps(state, n, hint);
  const name = f("name");
  const email = f("email");
  const phone = f("phone", "We'll use this to confirm the time.");
  const company = f("company");
  const jobTitle = f("job_title");
  const service = f("service_interest");
  const date = f("preferred_date", "Monday to Friday. We'll confirm the exact time.");
  const time = f("preferred_time");
  const message = f("message");
  const modeError = state.status === "error" ? state.fieldErrors?.meeting_mode : undefined;
  const modeValue = state.status === "error" ? state.values?.meeting_mode : undefined;

  return (
    <form action={action} noValidate className="relative grid gap-5 sm:grid-cols-2" aria-label="Free consultation request">
      <div className="sm:col-span-2">
        <FormErrorSummary state={state} />
      </div>

      <Field id="name" label="Full name" required error={name.error}>
        <Input {...name.control} autoComplete="name" required />
      </Field>
      <Field id="email" label="Work email" required error={email.error}>
        <Input {...email.control} type="email" autoComplete="email" required />
      </Field>
      <Field id="phone" label="Phone" required hint="We'll use this to confirm the time." error={phone.error}>
        <Input {...phone.control} type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX" required />
      </Field>
      <Field id="company" label="Organisation" required error={company.error}>
        <Input {...company.control} autoComplete="organization" required />
      </Field>
      <Field id="job_title" label="Job title" error={jobTitle.error}>
        <Input {...jobTitle.control} autoComplete="organization-title" />
      </Field>
      <Field id="service_interest" label="Area to discuss" required error={service.error}>
        <Select {...service.control} defaultValue={service.control.defaultValue ?? ""} required>
          <option value="" disabled>
            Choose a service
          </option>
          {serviceOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        id="preferred_date"
        label="Preferred date"
        required
        hint="Monday to Friday. We'll confirm the exact time."
        error={date.error}
      >
        <Input {...date.control} type="date" min={minDate} required />
      </Field>
      <Field id="preferred_time" label="Preferred time" required error={time.error}>
        <Select {...time.control} defaultValue={time.control.defaultValue ?? ""} required>
          <option value="" disabled>
            Choose a time
          </option>
          {timeSlots.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>

      <fieldset
        id="meeting_mode"
        className="sm:col-span-2"
        aria-describedby={modeError ? "meeting_mode-error" : undefined}
      >
        <legend className="text-sm font-semibold text-ink">
          How would you like to meet?
          <span className="text-brand-dark" aria-hidden>
            {" "}*
          </span>
        </legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {meetingModes.map((m) => (
            <label
              key={m.value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-md border bg-surface px-4 py-3 text-sm font-medium text-ink has-[:checked]:border-brand-dark has-[:checked]:bg-brand/5",
                modeError ? "border-red-600" : "border-line",
              )}
            >
              <input
                type="radio"
                name="meeting_mode"
                value={m.value}
                defaultChecked={modeValue === m.value}
                required
                className="size-4 accent-brand-dark"
              />
              {m.label}
            </label>
          ))}
        </div>
        {modeError && (
          <p id="meeting_mode-error" className="mt-1.5 text-sm text-red-700">
            {modeError}
          </p>
        )}
      </fieldset>

      <div className="sm:col-span-2">
        <Field id="message" label="What would you like to discuss?" error={message.error}>
          <Textarea {...message.control} rows={4} placeholder="A short description helps us bring the right specialist." />
        </Field>
      </div>

      <div className="sm:col-span-2">
        <ConsentField state={state} />
      </div>

      <FormExtras resetKey={state} />

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending} className="w-full sm:w-auto">
          <CalendarCheck aria-hidden className="size-4" />
          {pending ? "Sending request…" : "Request my free consultation"}
        </Button>
      </div>
    </form>
  );
}
