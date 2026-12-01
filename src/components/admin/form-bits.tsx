"use client";

import { createContext, startTransition, use, useActionState, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Field, Input, Select, Textarea, describedBy } from "@/components/ui/form";
import { buttonClasses } from "@/components/ui/button";
import type { ActionState } from "@/lib/admin/form-state";
import { cn } from "@/lib/cn";

/** Success / error banner for a Server Action result. Errors take focus. */
export function FormMessage({ state }: { state: ActionState }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status === "error") ref.current?.focus();
  }, [state]);
  if (state.status === "idle" || !state.message) return null;
  const isError = state.status === "error";
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={isError ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-lg border p-3.5 text-sm outline-none",
        isError ? "border-red-700/30 bg-red-50 text-red-800" : "border-green-700/25 bg-green-50 text-green-900",
      )}
    >
      {isError ? (
        <AlertCircle aria-hidden className="mt-0.5 size-4.5 shrink-0" />
      ) : (
        <CheckCircle2 aria-hidden className="mt-0.5 size-4.5 shrink-0" />
      )}
      <p>{state.message}</p>
    </div>
  );
}

const PendingContext = createContext<boolean | null>(null);

/**
 * useActionState for dashboard forms. Submits through onSubmit + a transition
 * instead of <form action>, because React resets uncontrolled fields after a
 * form action, which would wipe what the user typed when validation fails.
 */
export function useActionForm<S>(action: (state: Awaited<S>, formData: FormData) => S | Promise<S>, initial: Awaited<S>) {
  const [state, dispatch, pending] = useActionState(action, initial);
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = submitter ? new FormData(event.currentTarget, submitter) : new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  };
  return { state, pending, onSubmit };
}

/** <form> that shares its pending state with the SubmitButtons inside it. */
export function ActionForm({ pending, ...props }: ComponentProps<"form"> & { pending: boolean }) {
  return (
    <PendingContext value={pending}>
      <form {...props} />
    </PendingContext>
  );
}

/** Submit button that disables itself while its form is pending. */
export function SubmitButton({
  children,
  pendingLabel = "Saving…",
  variant = "primary",
  className,
  disabled,
  ...props
}: ComponentProps<"button"> & { pendingLabel?: string; variant?: "primary" | "secondary" | "outline" }) {
  const contextPending = use(PendingContext);
  const status = useFormStatus();
  const pending = contextPending ?? status.pending;
  return (
    <button
      type="submit"
      {...props}
      disabled={pending || disabled}
      aria-disabled={pending || undefined}
      className={buttonClasses(variant, "md", className)}
    >
      {pending && <Loader2 aria-hidden className="size-4 motion-safe:animate-spin" />}
      {pending ? pendingLabel : children}
    </button>
  );
}

type TextFieldProps = {
  name: string;
  label: string;
  state?: ActionState;
  required?: boolean;
  hint?: string;
  multiline?: boolean;
  rows?: number;
} & Omit<ComponentProps<"input">, "name">;

/** Labelled text input/textarea wired to an ActionState's field errors. */
export function TextField({ name, label, state, required, hint, multiline, rows, defaultValue, ...rest }: TextFieldProps) {
  const error = state?.errors?.[name];
  const common = {
    id: name,
    name,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(name, { hint, error }),
  } as const;
  return (
    <Field id={name} label={label} required={required} hint={hint} error={error}>
      {multiline ? (
        <Textarea
          {...common}
          rows={rows}
          defaultValue={defaultValue as string | undefined}
          maxLength={rest.maxLength}
          placeholder={rest.placeholder}
          className={rows ? "min-h-0" : undefined}
        />
      ) : (
        <Input {...common} defaultValue={defaultValue} {...rest} />
      )}
    </Field>
  );
}

export function SelectField({
  name,
  label,
  state,
  required,
  hint,
  options,
  defaultValue,
}: {
  name: string;
  label: string;
  state?: ActionState;
  required?: boolean;
  hint?: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
}) {
  const error = state?.errors?.[name];
  return (
    <Field id={name} label={label} required={required} hint={hint} error={error}>
      <Select
        id={name}
        name={name}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(name, { hint, error })}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

export function CheckboxField({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: ReactNode;
  defaultChecked?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <input
        id={name}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        aria-describedby={hint ? `${name}-hint` : undefined}
        className="mt-1 size-4.5 shrink-0 accent-brand-dark"
      />
      <div>
        <label htmlFor={name} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {hint && (
          <p id={`${name}-hint`} className="text-sm text-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
