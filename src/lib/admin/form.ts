import { z } from "zod";
import type { ActionState } from "./form-state";

export { idleState, slugify, type ActionState } from "./form-state";

export const ok = (message: string): ActionState => ({ status: "success", message, at: Date.now() });
export const fail = (message: string, errors?: ActionState["errors"]): ActionState => ({
  status: "error",
  message,
  errors,
  at: Date.now(),
});

/** Zod failure -> first message per field. */
export function zodFail(error: z.ZodError, message = "Please fix the highlighted fields."): ActionState {
  const { fieldErrors } = z.flattenError(error);
  const errors: Record<string, string> = {};
  for (const [key, messages] of Object.entries(fieldErrors)) {
    const first = (messages as string[] | undefined)?.[0];
    if (first) errors[key] = first;
  }
  return fail(message, errors);
}

/** FormData -> plain object of trimmed strings (missing fields become ""). */
export function formObject(formData: FormData, keys: readonly string[]) {
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = formData.get(key);
    out[key] = typeof value === "string" ? value.trim() : "";
  }
  return out;
}

/** Empty string -> null, for optional text columns. */
export const nullable = (value: string | undefined | null) => (value ? value : null);

/** Reusable Zod pieces. */
export const optionalText = (max: number, label = "This field") =>
  z.string().max(max, { error: `${label} must be ${max} characters or fewer.` });

export const optionalUrl = z
  .string()
  .refine((v) => v === "" || /^https:\/\/\S+$/.test(v) || /^\/\S*$/.test(v), {
    error: "Enter a full link starting with https://",
  });

export const slugSchema = z
  .string()
  .min(3, { error: "The web address needs at least 3 characters." })
  .max(120, { error: "Keep the web address under 120 characters." })
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    error: "Use lowercase letters, numbers and single hyphens only (e.g. tax-update-2025).",
  });

/** Postgres unique violation -> friendly message. */
export function dbErrorMessage(error: { code?: string; message?: string } | null, fallback = "Could not save. Please try again.") {
  if (!error) return fallback;
  if (error.code === "23505") return "That web address (slug) is already used. Choose another.";
  if (error.code === "42501") return "You don't have permission to do that.";
  if (error.message?.includes("last_admin")) return "There must always be at least one active admin. Make someone else an admin first.";
  return fallback;
}
