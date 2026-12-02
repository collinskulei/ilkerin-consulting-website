import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { serviceIcons } from "@/components/site/service-icons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { company, consultationCta, homeServiceOrder, services } from "@/content/site";
import { getSiteSettings } from "@/lib/site-settings";
import { ScrollScene, type SceneTrack } from "./scroll-scene";

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
/** Fade up into place between scroll progress `from` and `to`. */
const enter = (selector: string, from: number, to: number): SceneTrack => ({
  selector,
  keyframes: [
    { offset: 0, opacity: 0, transform: "translateY(32px)" },
    { offset: from, opacity: 0, transform: "translateY(32px)", easing: EASE },
    { offset: to, opacity: 1, transform: "translateY(0)" },
  ],
});

/*
 * Scroll timeline of the opening scene (0 = top of page, 1 = end of the pinned section):
 *   0.00–0.08  "Scroll" hint fades out
 *   0.00–1.00  photo slowly zooms in
 *   0.15–0.38  heading and buttons lift away
 *   0.20–0.50  photo darkens
 *   0.32–0.52  "Ilkerin Consulting, Your trusted navigator…" rises in
 *   0.55–0.91  the four capabilities arrive one by one
 */
const tracks: SceneTrack[] = [
  { selector: ".hs-photo", keyframes: [{ transform: "scale(1)" }, { transform: "scale(1.15)" }] },
  { selector: ".hs-hint", keyframes: [{ offset: 0, opacity: 1 }, { offset: 0.08, opacity: 0 }] },
  {
    selector: ".hs-title",
    keyframes: [
      { offset: 0, opacity: 1, transform: "translateY(0)" },
      { offset: 0.15, opacity: 1, transform: "translateY(0)", easing: "ease-in-out" },
      { offset: 0.38, opacity: 0, transform: "translateY(-60px)" },
    ],
  },
  { selector: ".hs-shade", keyframes: [{ offset: 0, opacity: 0 }, { offset: 0.2, opacity: 0 }, { offset: 0.5, opacity: 1 }] },
  enter(".hs-nav", 0.32, 0.52),
  ...[0, 1, 2, 3].map((i) => enter(`.hs-cap-${i}`, 0.55 + i * 0.08, 0.67 + i * 0.08)),
];

/** Home-page opening scene, pinned and scrubbed by scroll. Same copy as the original home page. */
export async function HeroScene() {
  const { settings } = await getSiteSettings();
  const homeServices = homeServiceOrder.map((slug) => services.find((s) => s.slug === slug)!);

  return (
    <ScrollScene height="260vh" tracks={tracks} headerOverlay stickyClassName="bg-ink text-white">
      <div className="hs-photo absolute inset-0">
        <Image src="/images/hero-home.webp" alt="" fill sizes="100vw" preload className="object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/70 to-ink/40" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
      <div aria-hidden className="hs-shade sc-hide-start absolute inset-0 bg-ink/60" />

      <Container className="relative flex h-full items-center pb-16 pt-28">
        <div className="scene-stack w-full">
          {/* Layer 1: the hero as it first appears */}
          <div className="hs-title self-center">
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] text-white sm:text-5xl lg:text-[3.5rem]">
              {settings.heroTitle}
            </h1>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#services" size="lg">
                Explore our Solutions
              </ButtonLink>
              <ButtonLink href={consultationCta.href} variant="outline-light" size="lg">
                {consultationCta.label}
              </ButtonLink>
            </div>
          </div>

          {/* Layer 2: who we are, then what we do */}
          <div className="self-center">
            <div className="hs-nav sc-in max-w-3xl">
              <h2 className="text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">
                {settings.companyName}, {settings.heroSubtitle}
              </h2>
              <p className="mt-4 text-lg text-white/80">{company.intro}</p>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {homeServices.map((s, i) => (
                <li
                  key={s.slug}
                  className={`hs-cap-${i} sc-in flex items-center gap-3 rounded-lg border border-white/15 bg-white/10 p-3 backdrop-blur-sm sm:p-4`}
                >
                  <span className="text-brand-light [&_svg]:size-6">{serviceIcons[s.slug]}</span>
                  <span className="text-sm font-semibold text-white sm:text-base">{s.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      <div
        aria-hidden
        className="hs-hint scene-motion-only absolute inset-x-0 bottom-6 flex flex-col items-center gap-1 text-sm text-white/80"
      >
        Scroll
        <ChevronDown className="size-5 motion-safe:animate-bounce" />
      </div>
    </ScrollScene>
  );
}
