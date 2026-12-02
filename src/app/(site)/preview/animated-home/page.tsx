import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { ClientMarquee } from "@/components/motion/client-marquee";
import { CoinScene } from "@/components/motion/coin-scene";
import { Reveal } from "@/components/motion/reveal";
import { TestimonialCard } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { industries } from "@/content/site";
import { cn } from "@/lib/cn";
import { getTestimonials } from "@/lib/showcase";

// Mock of the home page with animation, for the owner to try. Not linked, not in the sitemap,
// not indexed. Same content as the real home page; motion styles are in globals.css ("Motion").
export const metadata: Metadata = {
  title: "Home page with animation (mock)",
  robots: { index: false, follow: false },
};

export default async function AnimatedHomeMock() {
  const testimonials = await getTestimonials();

  return (
    <>
      {/* Hero: the coin video, scrubbed by scroll. Each scroll moves the coin past its next obstacle
             and brings in one piece of the home page: the heading, "trusted navigator", the four
             capabilities, then the free consultation. Replaces the hero, services and CTA sections. */}
      <CoinScene />

      {/* 5. Industries: cards reveal in turn; photos zoom gently on hover. */}
      <MockSection title="Industries We Serve">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((ind, i) => (
            <Reveal
              as="li"
              key={ind.slug}
              delay={i * 80}
              className="group relative isolate flex aspect-[16/10] items-end overflow-hidden rounded-xl bg-ink sm:aspect-[4/5]"
            >
              <Image
                src={ind.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="photo-zoom -z-20 object-cover"
              />
              <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
              <h3 className="p-6 text-xl font-semibold leading-snug text-white">{ind.name}</h3>
            </Reveal>
          ))}
        </ul>
      </MockSection>

      {/* 6. Clients: a slowly scrolling logo strip instead of the grid (pauses on hover). */}
      <MockSection title="Discover the clients who trust Ilkerin Consulting for their professional consulting needs.">
        <ClientMarquee />
      </MockSection>

      {/* 7. Testimonials: reveal in turn. */}
      <MockSection tone="alt" title="What our clients say">
        <div className="grid gap-6 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={i * 100} className="h-full">
              <TestimonialCard quote={t.quote} name={t.name} role={t.role ?? undefined} company={t.company ?? undefined} />
            </Reveal>
          ))}
        </div>
      </MockSection>

      <p className="fixed bottom-4 left-4 z-30 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink shadow-lg">
        Animation mock · not public
      </p>
    </>
  );
}

/** Like <Section>, but the heading block also reveals on scroll. */
function MockSection({
  id,
  tone = "white",
  title,
  intro,
  children,
}: {
  id?: string;
  tone?: "white" | "alt";
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("py-16 sm:py-20 lg:py-24", tone === "alt" ? "bg-surface-alt" : "bg-surface")}>
      <Container>
        <Reveal className="mb-10 max-w-2xl sm:mb-12">
          <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h2>
          {intro && <p className="mt-4 text-lg text-muted">{intro}</p>}
        </Reveal>
        {children}
      </Container>
    </section>
  );
}
