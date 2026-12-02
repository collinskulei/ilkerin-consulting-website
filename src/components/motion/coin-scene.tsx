import { Fragment, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { serviceIcons } from "@/components/site/service-icons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { company, consultationCta, services } from "@/content/site";
import { getSiteSettings } from "@/lib/site-settings";
import { FrameSequence } from "./frame-sequence";
import { ScrollScene, type SceneTrack } from "./scroll-scene";

/*
 * Hero scene built on the coin video (public/video/coin: every 2nd frame of the original 10 s
 * clip, 154 WebP frames). Each step pairs one part of the coin's run with one piece of the home
 * page's own copy:
 *
 *   step  frames    the coin…                     the text
 *   0     0–6       waits at the start             hero heading and buttons
 *   1     6–22      rolls past the spikes          "Your trusted navigator…"
 *   2     22–42     clears the pendulums           Tax and Compliance
 *   3     42–64     dodges the blade               Technology & Data
 *   4     64–102    passes the orange gates        Corporate Finance Advisory
 *   5     102–135   runs along the glass panels    People Development
 *   6     135–153   lands by the big coin          free consultation
 */
const SEGMENTS: [number, number][] = [
  [0, 6],
  [6, 22],
  [22, 42],
  [42, 64],
  [64, 102],
  [102, 135],
  [135, 153],
];
const STEPS = SEGMENTS.length;
/** Scroll per step, in vh. */
const STEP_VH = 90;
const DISTANCE = `${STEPS * STEP_VH}vh`;

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const FADE = 0.035; // crossfade width around each step boundary (fraction of the whole scene)

/** Text for step k is fully visible across its part of the scroll and crossfades at the edges. */
function stepTrack(k: number): SceneTrack {
  const start = k / STEPS;
  const end = (k + 1) / STEPS;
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
          ...(k === STEPS - 1
            ? []
            : [{ offset: end - FADE, ...shown, easing: "ease-in" }, { offset: end + 0.005, ...out }]),
        ];
  return { selector: `.cs-step-${k}`, keyframes };
}

/** Progress dot k lights up for its step. */
function dotTrack(k: number): SceneTrack {
  const start = k / STEPS;
  const end = (k + 1) / STEPS;
  return {
    selector: `.cs-dot-${k}`,
    keyframes:
      k === STEPS - 1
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

const tracks: SceneTrack[] = [
  ...Array.from({ length: STEPS }, (_, k) => stepTrack(k)),
  ...Array.from({ length: STEPS }, (_, k) => dotTrack(k)),
  { selector: ".cs-hint", keyframes: [{ offset: 0, opacity: 1 }, { offset: 0.04, opacity: 0 }] },
];

/** Steps settle at the start, then the middle of every later step. */
const SNAP_POINTS = [0, ...Array.from({ length: STEPS - 1 }, (_, i) => (i + 1.5) / STEPS)];

export async function CoinScene() {
  const { settings } = await getSiteSettings();
  // Capabilities in the order the coin meets them (see the table above).
  const capability = (slug: string) => services.find((s) => s.slug === slug)!;
  const caps = ["tax-compliance", "technology-data", "corporate-finance", "people-development"].map(capability);

  const steps: ReactNode[] = [
    <>
      <h1 className="text-3xl font-semibold leading-[1.1] text-white sm:text-4xl lg:text-5xl">{settings.heroTitle}</h1>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/our-capabilities" size="lg">
          Explore our Solutions
        </ButtonLink>
        <ButtonLink href={consultationCta.href} variant="outline-light" size="lg">
          {consultationCta.label}
        </ButtonLink>
      </div>
    </>,
    <>
      <h2 className="text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">
        {settings.companyName}, {settings.heroSubtitle}
      </h2>
      <p className="mt-4 text-base text-white/80 sm:text-lg">{company.intro}</p>
    </>,
    ...caps.map((s) => (
      <Fragment key={s.slug}>
        <p className="flex items-center gap-2 font-heading text-sm font-semibold uppercase tracking-wider text-brand-light">
          <span className="[&_svg]:size-5">{serviceIcons[s.slug]}</span>
          Our Capabilities
        </p>
        <h2 className="mt-3 text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">{s.title}</h2>
        <p className="mt-4 text-base text-white/80 sm:text-lg">{s.description}</p>
        <a
          href={`/our-capabilities#${s.slug}`}
          className="mt-5 inline-flex items-center gap-2 font-semibold text-brand-light hover:underline"
        >
          Learn more <ArrowRight aria-hidden className="size-4" />
        </a>
      </Fragment>
    )),
    <>
      <h2 className="text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">
        Get Started with a Free Consultation Today
      </h2>
      <ButtonLink href={consultationCta.href} size="lg" className="mt-8">
        {consultationCta.label}
      </ButtonLink>
    </>,
  ];

  return (
    <ScrollScene
      height={`calc(${DISTANCE} + 100vh)`}
      tracks={tracks}
      snapPoints={SNAP_POINTS}
      headerOverlay
      // #161a20 is the video's own background, so the frames blend into the page.
      stickyClassName="bg-[#161a20] text-white"
    >
      <Container className="grid h-full content-start gap-5 pb-14 pt-[5rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:content-center lg:items-center lg:gap-12 lg:pb-8">
        <div className="lg:order-2">
          {/* Static fallback (reduced motion / no JavaScript): one representative frame. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- plain frame, same file as the sequence */}
          <img
            src="/video/coin/l/082.webp"
            alt=""
            width={1200}
            height={900}
            className="scene-static-only h-auto w-full"
          />
          <div className="scene-motion-only mx-auto max-w-[min(100%,calc(38svh*4/3))] lg:max-w-none">
            <FrameSequence large="/video/coin/l" small="/video/coin/s" count={154} segments={SEGMENTS} />
          </div>
        </div>

        <div className="scene-stack lg:order-1">
          {steps.map((content, k) => (
            <div key={k} className={`cs-step-${k} ${k > 0 ? "sc-in" : ""} self-start lg:self-center`}>
              {content}
            </div>
          ))}
        </div>
      </Container>

      {/* Step dots */}
      <ol
        aria-hidden
        className="scene-motion-only absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2 lg:bottom-auto lg:left-auto lg:right-6 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 lg:flex-col"
      >
        {SEGMENTS.map((_, k) => (
          <li key={k} className="relative size-2 rounded-full bg-white/25">
            <span className={`cs-dot-${k} ${k > 0 ? "sc-hide-start" : ""} absolute inset-0 rounded-full bg-brand-light`} />
          </li>
        ))}
      </ol>

      <div aria-hidden className="cs-hint scene-motion-only absolute bottom-10 left-1/2 hidden -translate-x-1/2 text-sm text-white/70 lg:block">
        Scroll to follow the coin
      </div>
    </ScrollScene>
  );
}
