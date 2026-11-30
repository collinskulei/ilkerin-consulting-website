import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Page-width wrapper: 16px gutters on phones, max 1200px content width. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[75rem] px-4 sm:px-6 lg:px-8", className)} {...props} />;
}
