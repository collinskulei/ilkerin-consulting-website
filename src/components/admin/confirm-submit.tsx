"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/**
 * Submit button that asks "Are you sure?" before a destructive action.
 * Use inside a <form action={serverAction}>.
 */
export function ConfirmSubmit({
  message,
  children,
  tone = "danger",
  className,
}: {
  message: string;
  children: ReactNode;
  tone?: "danger" | "plain";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className={cn(
        tone === "danger"
          ? "inline-flex h-9 items-center gap-2 rounded-md border border-red-700/40 px-4 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
          : buttonClasses("outline", "sm"),
        className,
      )}
    >
      {children}
    </button>
  );
}
