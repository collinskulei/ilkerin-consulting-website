import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ScrollScene, type SceneTrack } from "./scroll-scene";

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const pop = (selector: string, from: number): SceneTrack => ({
  selector,
  keyframes: [
    { offset: 0, opacity: 0, transform: "translateY(10px)" },
    { offset: from, opacity: 0, transform: "translateY(10px)", easing: EASE },
    { offset: from + 0.08, opacity: 1, transform: "translateY(0)" },
  ],
});

/*
 * Scroll timeline (0 = scene pinned, 1 = scene released):
 *   0.05–0.35  track draws out from the phone        0.42–0.56  caption 1 → caption 2
 *   0.04–0.40  coin appears and travels to the gate   0.50–0.72  coin passes through the gate
 *   0.55–0.68  gate lights up                         0.70–0.92  tax notes pop out, one by one
 */
const tracks: SceneTrack[] = [
  {
    selector: ".fs-cap-1",
    keyframes: [
      { offset: 0, opacity: 1, transform: "translateY(0)" },
      { offset: 0.42, opacity: 1, transform: "translateY(0)", easing: "ease-in" },
      { offset: 0.5, opacity: 0, transform: "translateY(-24px)" },
    ],
  },
  {
    selector: ".fs-cap-2",
    keyframes: [
      { offset: 0, opacity: 0, transform: "translateY(32px)" },
      { offset: 0.48, opacity: 0, transform: "translateY(32px)", easing: EASE },
      { offset: 0.56, opacity: 1, transform: "translateY(0)" },
    ],
  },
  {
    selector: ".fs-track",
    keyframes: [
      { offset: 0, transform: "scaleX(0)" },
      { offset: 0.05, transform: "scaleX(0)" },
      { offset: 0.35, transform: "scaleX(1)" },
    ],
  },
  {
    selector: ".fs-coin",
    keyframes: [
      { offset: 0, opacity: 0, transform: "translateX(0px) scale(0.9)" },
      { offset: 0.04, opacity: 0, transform: "translateX(0px) scale(0.9)" },
      { offset: 0.1, opacity: 1, transform: "translateX(0px) scale(1)", easing: "ease-in-out" },
      { offset: 0.4, opacity: 1, transform: "translateX(118px) scale(1)" },
      { offset: 0.5, opacity: 1, transform: "translateX(118px) scale(1)", easing: "ease-in-out" },
      { offset: 0.72, opacity: 1, transform: "translateX(292px) scale(1)" },
    ],
  },
  { selector: ".fs-glow", keyframes: [{ offset: 0, opacity: 0 }, { offset: 0.55, opacity: 0 }, { offset: 0.62, opacity: 1 }] },
  {
    selector: ".fs-ring",
    keyframes: [
      { offset: 0, opacity: 0, transform: "scale(0.9)" },
      { offset: 0.58, opacity: 0, transform: "scale(0.9)", easing: EASE },
      { offset: 0.68, opacity: 1, transform: "scale(1)" },
    ],
  },
  pop(".fs-chip-1", 0.7),
  pop(".fs-chip-2", 0.77),
  pop(".fs-chip-3", 0.84),
];

/** "Follow a shilling", scrubbed by scroll: scenes 1–2 of 5 (mock). */
export function ShillingScene() {
  return (
    <ScrollScene height="300vh" tracks={tracks} stickyClassName="bg-surface">
      <Container className="grid h-full content-center gap-6 pb-6 pt-24 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-20">
        <div className="lg:order-2">
          <Stage />
        </div>
        <div className="scene-stack lg:order-1">
          <Caption n={1} className="fs-cap-1" title="The loan goes out">
            A borrower in Nakuru takes a KES 10,000 loan on their phone. The money leaves the lender&apos;s platform in
            seconds, and so do the obligations that come with it.
          </Caption>
          <Caption n={2} className="fs-cap-2 sc-in" title="The taxman takes a look" link>
            Before the shilling settles, the Kenya Revenue Authority has a claim. Excise duty is 20% of the fees a
            digital lender charges, but not the interest, and 15% of mobile money transfer fees. Recording fees and
            interest separately keeps the lender on the right side of the rules.
          </Caption>
        </div>
      </Container>
    </ScrollScene>
  );
}

function Caption({
  n,
  title,
  className,
  link,
  children,
}: {
  n: number;
  title: string;
  className: string;
  link?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <p className="font-heading text-sm font-semibold uppercase tracking-wider text-brand-dark">Step {n} of 5</p>
      <h3 className="mt-2 text-2xl font-semibold sm:text-3xl">{title}</h3>
      <p className="mt-3 max-w-xl text-base text-muted sm:mt-4 sm:text-lg">{children}</p>
      {link && (
        <Link href="/our-capabilities#tax-compliance" className="mt-3 inline-block font-semibold text-brand-dark underline underline-offset-4">
          Tax and compliance advisory
        </Link>
      )}
    </div>
  );
}

const font = { sans: "var(--font-sans)", heading: "var(--font-heading)" };

function Stage() {
  return (
    <svg
      viewBox="0 0 520 380"
      className="mx-auto block h-auto max-h-[42svh] w-full max-w-[32rem] rounded-xl bg-surface-alt lg:max-h-none"
      aria-hidden="true"
      focusable="false"
    >
      <line className="fs-track" x1="170" y1="190" x2="480" y2="190" stroke="var(--color-line)" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />

      {/* Phone */}
      <rect x="40" y="80" width="120" height="220" rx="18" fill="var(--color-ink)" />
      <rect x="50" y="102" width="100" height="176" rx="8" fill="#fff" />
      <text x="100" y="135" textAnchor="middle" fontSize="11" fill="var(--color-muted)" fontFamily={font.sans}>
        Loan approved
      </text>
      <text x="100" y="158" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-ink)" fontFamily={font.heading}>
        KES
      </text>
      <text x="100" y="186" textAnchor="middle" fontSize="24" fontWeight="600" fill="var(--color-ink)" fontFamily={font.heading}>
        10,000
      </text>
      <rect x="64" y="222" width="72" height="26" rx="13" fill="var(--color-brand-dark)" />
      <text x="100" y="239" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff" fontFamily={font.sans}>
        Sent ✓
      </text>

      {/* Tax gate */}
      <circle className="fs-ring sc-hide-start" cx="358" cy="190" r="70" fill="none" stroke="var(--color-brand)" strokeOpacity="0.3" strokeWidth="2" />
      <rect x="326" y="132" width="12" height="118" rx="4" fill="var(--color-ink)" />
      <rect x="378" y="132" width="12" height="118" rx="4" fill="var(--color-ink)" />
      <rect x="312" y="108" width="92" height="30" rx="7" fill="var(--color-ink)" />
      <rect className="fs-glow sc-hide-start" x="312" y="108" width="92" height="30" rx="7" fill="var(--color-brand-dark)" />
      <text x="358" y="128" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff" fontFamily={font.heading} letterSpacing="1">
        KRA
      </text>

      {/* Tax notes */}
      <g className="fs-chip-1 sc-hide-start">
        <rect x="236" y="30" width="244" height="34" rx="17" fill="#fff" stroke="var(--color-brand)" />
        <text x="358" y="52" textAnchor="middle" fontSize="12" fill="var(--color-ink)" fontFamily={font.sans}>
          Fee KES 500 → excise 20% = KES 100
        </text>
      </g>
      <g className="fs-chip-2 sc-hide-start">
        <rect x="250" y="272" width="216" height="34" rx="17" fill="#fff" stroke="var(--color-line)" />
        <text x="358" y="294" textAnchor="middle" fontSize="12" fill="var(--color-ink)" fontFamily={font.sans}>
          Interest: no excise duty
        </text>
      </g>
      <g className="fs-chip-3 sc-hide-start">
        <rect x="236" y="316" width="244" height="34" rx="17" fill="#fff" stroke="var(--color-line)" />
        <text x="358" y="338" textAnchor="middle" fontSize="12" fill="var(--color-ink)" fontFamily={font.sans}>
          Transfer fee: excise 15%
        </text>
      </g>

      {/* The shilling (sits at the phone; the scene moves it) */}
      <g transform="translate(150 190)">
        <g className="fs-coin sc-hide-start">
          <circle r="22" fill="var(--color-brand)" />
          <circle r="16" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" />
          <text y="4.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff" fontFamily={font.heading}>
            KSh
          </text>
        </g>
      </g>

      <text x="500" y="370" textAnchor="end" fontSize="10" fill="var(--color-muted)" fontFamily={font.sans}>
        Illustrative figures
      </text>
    </svg>
  );
}
