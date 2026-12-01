import Link from "next/link";
import type { FormState } from "@/lib/leads/schema";

export function ConsentField({ state }: { state: FormState }) {
  const error = state.status === "error" ? state.fieldErrors?.consent : undefined;
  const checked = state.status === "error" ? state.values?.consent === "on" : false;
  return (
    <div>
      <div className="flex gap-3">
        <input
          id="consent"
          name="consent"
          type="checkbox"
          required
          defaultChecked={checked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "consent-error" : undefined}
          className="mt-1 size-4 shrink-0 accent-brand-dark"
        />
        <label htmlFor="consent" className="text-sm text-text">
          I agree that Ilkerin Consulting may use these details to respond to me, as described in the{" "}
          <Link href="/privacy" target="_blank" className="font-semibold text-brand-dark underline">
            privacy policy
          </Link>
          .
        </label>
      </div>
      {error && (
        <p id="consent-error" className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
