import type { FormState } from "@/lib/leads/schema";

/** Common props for a form control: id/name, previous value, and error wiring. */
export function fieldProps(state: FormState, name: string, hint?: string) {
  const error = state.status === "error" ? state.fieldErrors?.[name] : undefined;
  const defaultValue = state.status === "error" ? state.values?.[name] : undefined;
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return {
    error,
    control: {
      id: name,
      name,
      defaultValue,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": describedBy,
    },
  };
}
