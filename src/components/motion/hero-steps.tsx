import { Fragment, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { serviceIcons } from "@/components/site/service-icons";
import { ButtonLink } from "@/components/ui/button";
import { company, consultationCta, services } from "@/content/site";
import { cn } from "@/lib/cn";
import { getSiteSettings } from "@/lib/site-settings";
import type { SceneTrack } from "./scroll-scene";

/*
 * The seven steps of the scroll-driven hero mocks, each one piece of the home page's own copy:
 *
 *   0  hero heading and buttons
 *   1  "Your trusted navigator…"
 *   2  Tax and Compliance
 *   3  Technology & Data
 *   4  Corporate Finance Advisory
 *   5  People Development
 *   6  free consultation
 *
 * Each scene gives the steps a class prefix (e.g. "cs" → .cs-step-0, .cs-dot-0) so its tracks only
 * reach its own elements.
 */
export const HERO_STEPS = 7;

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const FADE = 0.035; // crossfade width around each step boundary (fraction of the whole scene)

/** Text for step k is fully visible across its part of the scroll and crossfades at the edges. */
function stepTrack(prefix: string, k: number): SceneTrack {
  const start = k / HERO_STEPS;
  const end = (k + 1) / HERO_STEPS;
  // visibility keeps hidden steps out of keyboard and screen-reader navigation.
  const hidden = { opacity: 0, transform: "translateY(24px)", visibility: "hidden" };
  const shown = { opacity: 1, transform: "translateY(0)", visibility: "visible" };
  const out = { opacity: 0, transform: "translateY(-24px)", visibility: "hidden" };
  const keyframes: Keyframe[] =
    k === 0
      ? [{ offset: 0, ...shown }, { offset: end - FADE, ...shown, easing: "ease-in" }, { offset: end + 0.005, ...out }]
      : [
          { offset: 0, ...hidden },
          { offset: start - 0.005, ...hidden, easing: EASE },
          { offset: start + FADE, ...shown },
          ...(k === HERO_STEPS - 1
            ? []
            : [{ offset: end - FADE, ...shown, easing: "ease-in" }, { offset: end + 0.005, ...out }]),
        ];
  return { selector: `.${prefix}-step-${k}`, keyframes };
}

/** Progress dot k lights up for its step. */
function dotTrack(prefix: string, k: number): SceneTrack {
  const start = k / HERO_STEPS;
  const end = (k + 1) / HERO_STEPS;
  return {
    selector: `.${prefix}-dot-${k}`,
    keyframes:
      k === HERO_STEPS - 1
        ? [{ offset: 0, opacity: 0 }, { offset: start, opacity: 0 }, { offset: start + 0.01, opacity: 1 }]
        : k === 0
          ? [{ offset: 0, opacity: 1 }, { offset: end, opacity: 1 }, { offset: end + 0.01, opacity: 0 }]
          : [
              { offset: 0, opacity: 0 },
              { offset: start, opacity: 0 },
              { offset: start + 0.01, opacity: 1 },
              { offset: end, opacity: 1 },
              { offset: end + 0.01, opacity: 0 },
            ],
  };
}

/** Tracks for the step text and the progress dots. */
export function heroStepTracks(prefix: string): SceneTrack[] {
  return [
    ...Array.from({ length: HERO_STEPS }, (_, k) => stepTrack(prefix, k)),
    ...Array.from({ length: HERO_STEPS }, (_, k) => dotTrack(prefix, k)),
  ];
}

/** Steps settle at the start, then the middle of every later step. */
export const heroSnapPoints = [0, ...Array.from({ length: HERO_STEPS - 1 }, (_, i) => (i + 1.5) / HERO_STEPS)];

const h2 = "text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl short:text-xl";
const lead = "mt-4 text-base text-white/80 sm:text-lg short:mt-2 short:text-sm";

/** The step texts, stacked in one grid cell (in normal flow with reduced motion). */
export async function HeroSteps({ prefix, className }: { prefix: string; className?: string }) {
  const { settings } = await getSiteSettings();
  const capability = (slug: string) => services.find((s) => s.slug === slug)!;
  const caps = ["tax-compliance", "technology-data", "corporate-finance", "people-development"].map(capability);

  const steps: ReactNode[] = [
    <>
      {/* The page heading is the permanent h1 below; this is its display copy, which hides once
             the visitor scrolls on. */}
      <p aria-hidden className="font-heading text-3xl font-semibold leading-[1.1] text-white sm:text-4xl lg:text-5xl short:text-2xl">
        {settings.heroTitle}
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap short:mt-4">
        <ButtonLink href="/our-capabilities" size="lg">
          Explore our Solutions
        </ButtonLink>
        <ButtonLink href={consultationCta.href} variant="outline-light" size="lg">
          {consultationCta.label}
        </ButtonLink>
      </div>
    </>,
    <>
      <h2 className={h2}>
        {settings.companyName}, {settings.heroSubtitle}
      </h2>
      <p className={lead}>{company.intro}</p>
    </>,
    ...caps.map((s) => (
      <Fragment key={s.slug}>
        <p className="flex items-center gap-2 font-heading text-sm font-semibold uppercase tracking-wider text-brand-light">
          <span className="[&_svg]:size-5">{serviceIcons[s.slug]}</span>
          Our Capabilities
        </p>
        <h2 className={cn(h2, "mt-3 short:mt-1")}>{s.title}</h2>
        <p className={lead}>{s.description}</p>
        <a
          href={`/our-capabilities#${s.slug}`}
          className="mt-5 inline-flex items-center gap-2 font-semibold text-brand-light hover:underline short:mt-2"
        >
          Learn more <ArrowRight aria-hidden className="size-4" />
        </a>
      </Fragment>
    )),
    <>
      <h2 className={h2}>Get Started with a Free Consultation Today</h2>
      <ButtonLink href={consultationCta.href} size="lg" className="mt-8 short:mt-4">
        {consultationCta.label}
      </ButtonLink>
    </>,
  ];

  return (
    <div className={cn("scene-stack", className)}>
      {/* Always in the page, for screen readers and search engines, whichever step is showing. */}
      <h1 className="sr-only">{settings.heroTitle}</h1>
      {steps.map((content, k) => (
        <div key={k} className={`${prefix}-step-${k} ${k > 0 ? "sc-in" : ""} self-center`}>
          {content}
        </div>
      ))}
    </div>
  );
}

/** One dot per step; the current one is lit. Decorative (the text says where you are). */
export function HeroStepDots({ prefix, className }: { prefix: string; className?: string }) {
  return (
    <ol aria-hidden className={cn("scene-motion-only flex gap-2", className)}>
      {Array.from({ length: HERO_STEPS }, (_, k) => (
        <li key={k} className="relative size-2 rounded-full bg-white/25">
          <span className={`${prefix}-dot-${k} ${k > 0 ? "sc-hide-start" : ""} absolute inset-0 rounded-full bg-brand-light`} />
        </li>
      ))}
    </ol>
  );
}
