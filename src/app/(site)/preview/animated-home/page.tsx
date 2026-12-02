import type { Metadata } from "next";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ClientMarquee } from "@/components/motion/client-marquee";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/site/cta-band";
import { FollowAShilling } from "@/components/site/follow-a-shilling";
import { serviceIcons } from "@/components/site/service-icons";
import { ButtonLink } from "@/components/ui/button";
import { ServiceCard, TestimonialCard } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { company, consultationCta, homeServiceOrder, industries, services } from "@/content/site";
import { cn } from "@/lib/cn";
import { getTestimonials } from "@/lib/showcase";
import { getSiteSettings } from "@/lib/site-settings";

// Mock of the home page with animation, for the owner to try. Not linked, not in the sitemap,
// not indexed. Same content as the real home page; motion styles are in globals.css ("Motion").
export const metadata: Metadata = {
  title: "Home page with animation (mock)",
  robots: { index: false, follow: false },
};

export default async function AnimatedHomeMock() {
  const [{ settings }, testimonials] = await Promise.all([getSiteSettings(), getTestimonials()]);
  const homeServices = homeServiceOrder.map((slug) => services.find((s) => s.slug === slug)!);

  return (
    <>
      {/* 1. Hero: photo settles from a slight zoom; heading and buttons rise in, staggered. */}
      <section data-header-overlay className="relative isolate overflow-hidden bg-ink">
        <div className="hero-settle absolute inset-0 -z-20">
          <Image src="/images/hero-home.webp" alt="" fill sizes="100vw" preload className="object-cover" />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/90 via-ink/70 to-ink/40" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
        <Container className="pb-24 pt-40 sm:pb-32 sm:pt-48 lg:pb-40 lg:pt-56">
          <h1
            className="hero-enter max-w-3xl text-4xl font-semibold leading-[1.1] text-white sm:text-5xl lg:text-[3.5rem]"
            style={{ "--enter-delay": "150ms" } as CSSProperties}
          >
            {settings.heroTitle}
          </h1>
          <div
            className="hero-enter mt-10 flex flex-col gap-3 sm:flex-row"
            style={{ "--enter-delay": "350ms" } as CSSProperties}
          >
            <ButtonLink href="#about" size="lg">
              Explore our Solutions
            </ButtonLink>
            <ButtonLink href={consultationCta.href} variant="outline-light" size="lg">
              {consultationCta.label}
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* 2. Your trusted navigator: photo and text reveal on scroll. */}
      <section id="about" className="bg-surface">
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:py-24">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-xl lg:aspect-[4/5]">
            <Image
              src="/images/navigator.webp"
              alt="A hand using a calculator over a printed business summary"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </Reveal>
          <Reveal delay={120}>
            <h2 className="text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl">
              {settings.companyName}, {settings.heroSubtitle}
            </h2>
            <p className="mt-5 text-lg text-muted">{company.intro}</p>
            <ButtonLink href="#services" variant="outline" className="mt-8">
              View Services
            </ButtonLink>
          </Reveal>
        </Container>
      </section>

      {/* 3. Services: cards reveal one after another. */}
      <MockSection id="services" tone="alt" title="Driving Excellence in the Digital Financial Services sector.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {homeServices.map((s, i) => (
            <Reveal key={s.slug} delay={i * 80} className="h-full">
              <ServiceCard
                href={`/our-capabilities#${s.slug}`}
                title={s.title}
                description={s.description}
                icon={serviceIcons[s.slug]}
              />
            </Reveal>
          ))}
        </div>
      </MockSection>

      {/* 4. NEW: "Follow a shilling" scroll story (scenes 1–2 of 5). */}
      <MockSection
        title="Follow a shilling"
        intro="Every digital loan touches four parts of a business. Scroll to follow one through."
      >
        <FollowAShilling />
      </MockSection>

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

      <Reveal>
        <CtaBand />
      </Reveal>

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
