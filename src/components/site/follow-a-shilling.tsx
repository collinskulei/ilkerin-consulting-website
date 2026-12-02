"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type Step = {
  title: string;
  body: React.ReactNode;
  link?: { href: string; label: string };
};

const steps: Step[] = [
  {
    title: "The loan goes out",
    body: (
      <>
        A borrower in Nakuru takes a KES 10,000 loan on their phone. The money
        leaves the lender&apos;s platform in seconds, and so do the obligations
        that come with it.
      </>
    ),
  },
  {
    title: "The taxman takes a look",
    body: (
      <>
        Before the shilling settles, the Kenya Revenue Authority has a claim.
        Excise duty is 20% of the fees a digital lender charges, but not the
        interest, and 15% of mobile money transfer fees. Recording fees and
        interest separately keeps the lender on the right side of the rules.
      </>
    ),
    link: {
      href: "/services/tax-compliance",
      label: "Tax and compliance advisory",
    },
  },
];

/**
 * Scroll story: a sticky illustration that changes as each step of text scrolls past the middle
 * of the screen. CSS does the animating; this component only reports which step is in view.
 */
export function FollowAShilling({
  stepHeading: StepHeading = "h3",
}: {
  stepHeading?: "h2" | "h3";
}) {
  const [step, setStep] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // The active step is the last one whose centre has risen above 60% of the screen height (0 = none yet).
    // Measured on scroll, once per frame, so jumps (keyboard, links, instant scrolling) land correctly.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.6;
      let active = 0;
      stepRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top + r.height / 2 <= line) active = i + 1;
      });
      setStep(active);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
      {/* Illustration: sticky under the header on phones, centred in the viewport on desktop. */}
      <div className="sticky top-[4.5rem] z-10 -mx-4 bg-surface px-4 pb-2 pt-3 lg:order-2 lg:top-[calc(50vh-11rem)] lg:mx-0 lg:self-start lg:p-0">
        <Stage step={step} />
      </div>

      <ol className="lg:order-1">
        {steps.map((s, i) => (
          <li
            key={s.title}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-active={step === i + 1 || (step === 0 && i === 0)}
            className={cn(
              "fas-step",
              "flex min-h-[55vh] flex-col justify-center py-8 lg:min-h-[70vh]",
            )}
          >
            <div className="fas-step-body flex flex-col items-start">
              <p className="font-heading text-sm font-semibold uppercase tracking-wider text-brand-dark">
                Step {i + 1} of 5
              </p>
              <StepHeading className="mt-2 text-2xl font-semibold sm:text-3xl">
                {s.title}
              </StepHeading>
              <p className="mt-4 max-w-xl text-lg text-muted">{s.body}</p>
              {s.link && (
                <Link
                  href={s.link.href}
                  className="mt-4 font-semibold text-brand-dark underline underline-offset-4"
                >
                  {s.link.label}
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stage({ step }: { step: number }) {
  return (
    <svg
      viewBox="0 0 520 380"
      data-step={step}
      className={cn(
        "fas-stage",
        "mx-auto block h-auto w-full max-w-[32rem] rounded-xl bg-surface-alt",
      )}
      aria-hidden="true"
      focusable="false"
    >
      {/* Track from phone to beyond the gate */}
      <line
        className="fas-track"
        x1="170"
        y1="190"
        x2="480"
        y2="190"
        stroke="var(--color-line)"
        strokeWidth="4"
        strokeDasharray="2 10"
        strokeLinecap="round"
      />

      {/* Phone */}
      <rect
        x="40"
        y="80"
        width="120"
        height="220"
        rx="18"
        fill="var(--color-ink)"
      />
      <rect x="50" y="102" width="100" height="176" rx="8" fill="#fff" />
      <rect
        x="85"
        y="90"
        width="30"
        height="4"
        rx="2"
        fill="#fff"
        opacity="0.35"
      />
      <text
        x="100"
        y="135"
        textAnchor="middle"
        fontSize="11"
        fill="var(--color-muted)"
        fontFamily="var(--font-sans)"
      >
        Loan approved
      </text>
      <text
        x="100"
        y="158"
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="var(--color-ink)"
        fontFamily="var(--font-heading)"
      >
        KES
      </text>
      <text
        x="100"
        y="186"
        textAnchor="middle"
        fontSize="24"
        fontWeight="600"
        fill="var(--color-ink)"
        fontFamily="var(--font-heading)"
      >
        10,000
      </text>
      <rect
        x="64"
        y="222"
        width="72"
        height="26"
        rx="13"
        fill="var(--color-brand-dark)"
      />
      <text
        x="100"
        y="239"
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="#fff"
        fontFamily="var(--font-sans)"
      >
        Sent ✓
      </text>

      {/* Tax gate */}
      <circle
        className="fas-ring"
        cx="358"
        cy="190"
        r="70"
        fill="none"
        stroke="var(--color-brand)"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <rect
        x="326"
        y="132"
        width="12"
        height="118"
        rx="4"
        fill="var(--color-ink)"
      />
      <rect
        x="378"
        y="132"
        width="12"
        height="118"
        rx="4"
        fill="var(--color-ink)"
      />
      <rect
        className="fas-beam"
        x="312"
        y="108"
        width="92"
        height="30"
        rx="7"
        fill="var(--color-ink)"
      />
      <text
        x="358"
        y="128"
        textAnchor="middle"
        fontSize="13"
        fontWeight="600"
        fill="#fff"
        fontFamily="var(--font-heading)"
        letterSpacing="1"
      >
        KRA
      </text>

      {/* Tax chips that split off at the gate */}
      <g>
        <g className="fas-chip">
          <rect
            x="236"
            y="30"
            width="244"
            height="34"
            rx="17"
            fill="#fff"
            stroke="var(--color-brand)"
          />
          <text
            x="358"
            y="52"
            textAnchor="middle"
            fontSize="12"
            fill="var(--color-ink)"
            fontFamily="var(--font-sans)"
          >
            Fee KES 500 → excise 20% = KES 100
          </text>
        </g>
        <g className="fas-chip">
          <rect
            x="250"
            y="272"
            width="216"
            height="34"
            rx="17"
            fill="#fff"
            stroke="var(--color-line)"
          />
          <text
            x="358"
            y="294"
            textAnchor="middle"
            fontSize="12"
            fill="var(--color-ink)"
            fontFamily="var(--font-sans)"
          >
            Interest: no excise duty
          </text>
        </g>
        <g className="fas-chip">
          <rect
            x="236"
            y="316"
            width="244"
            height="34"
            rx="17"
            fill="#fff"
            stroke="var(--color-line)"
          />
          <text
            x="358"
            y="338"
            textAnchor="middle"
            fontSize="12"
            fill="var(--color-ink)"
            fontFamily="var(--font-sans)"
          >
            Transfer fee: excise 15%
          </text>
        </g>
      </g>

      {/* The shilling (positioned at the phone; CSS moves it along the track) */}
      <g transform="translate(150 190)">
        <g className="fas-coin">
          <circle r="22" fill="var(--color-brand)" />
          <circle
            r="16"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <text
            y="4.5"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#fff"
            fontFamily="var(--font-heading)"
          >
            KSh
          </text>
        </g>
      </g>

      <text
        x="500"
        y="368"
        textAnchor="end"
        fontSize="10"
        fill="var(--color-muted)"
        fontFamily="var(--font-sans)"
      >
        Illustrative figures
      </text>
    </svg>
  );
}
