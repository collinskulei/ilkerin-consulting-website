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
      stickyClassName="bg-ink text-white"
    >
      {/* Background: the coin video, scrubbed by scroll (a still frame with reduced motion). */}
      {/* eslint-disable-next-line @next/next/no-img-element -- plain frame, same file as the sequence */}
      <img
        src="/video/coin/l/082.webp"
        alt=""
        width={1200}
        height={900}
        className="scene-static-only absolute inset-0 size-full object-cover"
      />
      <FrameSequence
        large="/video/coin/l"
        small="/video/coin/s"
        count={154}
        frameWidth={1200}
        frameHeight={900}
        segments={SEGMENTS}
        focusX={0.6}
        className="scene-motion-only absolute inset-0"
      />

      {/* Ilkerin charcoal over the video, a little deeper behind the text. */}
      <div aria-hidden className="absolute inset-0 bg-ink/55 lg:bg-ink/25" />
      <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-ink/85 via-ink/50 to-transparent lg:block" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/70 to-transparent" />

      <Container className="relative flex h-full items-center pb-16 pt-[5rem]">
        <div className="scene-stack w-full max-w-xl">
          {steps.map((content, k) => (
            <div key={k} className={`cs-step-${k} ${k > 0 ? "sc-in" : ""} self-center`}>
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
