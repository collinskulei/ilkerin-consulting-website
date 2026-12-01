// Client-safe form helpers (no Zod), shared by Server Actions and forms.

/** Result returned by every dashboard Server Action (used with useActionState). */
export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<string, string>>;
  /** Bumped on each submit so the UI can re-announce the same message. */
  at?: number;
  /** One-time sign-in link to hand over manually when email isn't set up. */
  link?: string;
};

export const idleState: ActionState = { status: "idle" };

/** "Café Tax Update: 2025!" -> "cafe-tax-update-2025" */
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}
