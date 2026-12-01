import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ClientLogos } from "@/components/site/client-logos";
import { CtaBand } from "@/components/site/cta-band";
import { serviceIcons } from "@/components/site/service-icons";
import { ButtonLink } from "@/components/ui/button";
import { ServiceCard, TestimonialCard } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { company, consultationCta, industries, services } from "@/content/site";
import { getTestimonials } from "@/lib/showcase";
import { getSiteSettings } from "@/lib/site-settings";

const homeTitle = "Ilkerin Consulting | Excellence in Digital Financial Services";
const homeDescription =
  "Unlock growth and ensure regulatory compliance with Ilkerin Consulting. Trusted corporate finance, technology, and tax advisors for Africa's financial sector.";

export const metadata: Metadata = withSocial({
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: { title: homeTitle },
  twitter: { title: homeTitle },
});

export default async function Home() {
  const [{ settings }, testimonials] = await Promise.all([getSiteSettings(), getTestimonials()]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-surface">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 hidden size-[36rem] rounded-full bg-brand/8 lg:block"
        />
        <Container className="relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:py-28">
          <div>
            <h1 className="text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-[3.5rem]">
              {settings.heroTitle}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-muted sm:text-xl">
              {settings.heroSubtitle} {company.intro}
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={consultationCta.href} size="lg">
                {consultationCta.label}
              </ButtonLink>
              <ButtonLink href="/services" variant="outline" size="lg">
                View our services
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold">What we do</h2>
            <ul className="mt-5 divide-y divide-line">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group flex items-center gap-4 py-4 hover:text-brand-dark"
                  >
                    <span className="text-brand [&_svg]:size-6">{serviceIcons[s.slug]}</span>
                    <span className="flex-1 font-semibold text-ink group-hover:text-brand-dark">{s.title}</span>
                    <ArrowRight
                      aria-hidden
                      className="size-4 text-muted motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:text-brand-dark"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Services */}
      <Section
        tone="alt"
        title="Comprehensive services for financial success and compliance"
        intro={company.about}
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <ServiceCard
              key={s.slug}
              href={`/services/${s.slug}`}
              title={s.title}
              summary={s.summary}
              items={s.items}
              icon={serviceIcons[s.slug]}
            />
          ))}
        </div>
      </Section>

      {/* Industries */}
      <Section tone="ink" title="Industries we serve">
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((i) => (
            <li key={i.slug} className="border-l-2 border-brand pl-5">
              <h3 className="font-semibold text-white">{i.name}</h3>
              <p className="mt-2 text-sm text-white/70">{i.tagline}</p>
            </li>
          ))}
        </ul>
        <Link
          href="/industries"
          className="mt-12 inline-flex items-center gap-2 font-semibold text-brand-light hover:underline"
        >
          How we help each sector <ArrowRight aria-hidden className="size-4" />
        </Link>
      </Section>

      {/* Approach */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">Our approach</h2>
            <p className="mt-5 text-lg text-muted">{company.approach}</p>
            <ButtonLink href="/about" variant="outline" className="mt-8">
              About Ilkerin Consulting
            </ButtonLink>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {company.values.map((v) => (
              <li key={v.name} className="rounded-lg border border-line p-5">
                <CheckCircle2 aria-hidden className="size-5 text-brand" />
                <h3 className="mt-3 font-semibold">{v.name}</h3>
                <p className="mt-1 text-sm text-muted">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Clients */}
      <Section
        tone="alt"
        title="Trusted by financial institutions across Kenya"
        intro="Banks, pension funds, digital lenders and public bodies we have worked with."
      >
        <ClientLogos />
      </Section>

      {/* Testimonials */}
      <Section title="What our clients say">
        <div className="grid gap-6 lg:grid-cols-3">
          {testimonials.map((t) => (
            <TestimonialCard
              key={t.id}
              quote={t.quote}
              name={t.name}
              role={t.role ?? undefined}
              company={t.company ?? undefined}
            />
          ))}
        </div>
      </Section>

      <CtaBand title="Get started with a free consultation today" />
    </>
  );
}
