import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./container";

type Tone = "white" | "alt" | "ink";

const toneClasses: Record<Tone, string> = {
  white: "bg-surface",
  alt: "bg-surface-alt",
  ink: "bg-ink text-white/80 [&_h2]:text-white [&_h3]:text-white",
};

type SectionProps = {
  id?: string;
  tone?: Tone;
  title?: ReactNode;
  intro?: ReactNode;
  /** Centre the heading block (default: left-aligned). */
  centered?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Vertical page section with an optional H2 heading and intro paragraph. */
export function Section({ id, tone = "white", title, intro, centered, className, children }: SectionProps) {
  return (
    <section id={id} className={cn("py-16 sm:py-20 lg:py-24", toneClasses[tone], className)}>
      <Container>
        {(title || intro) && (
          <div className={cn("mb-10 max-w-2xl sm:mb-12", centered && "mx-auto text-center")}>
            {title && <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h2>}
            {intro && (
              <p className={cn("mt-4 text-lg", tone === "ink" ? "text-white/75" : "text-muted")}>{intro}</p>
            )}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
