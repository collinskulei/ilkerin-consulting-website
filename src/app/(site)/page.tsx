import { CtaBand } from "@/components/site/cta-band";
import { serviceIcons } from "@/components/site/service-icons";
import { ButtonLink } from "@/components/ui/button";
import { ServiceCard } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { consultationCta, industries, services } from "@/content/site";
import { getSiteSettings } from "@/lib/site-settings";

// Interim homepage built from the M2 components. The full homepage lands in M3.
export default async function Home() {
  const { settings, source, reason } = await getSiteSettings();

  return (
    <>
      <section className="bg-surface">
        <Container className="py-20 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">
              {settings.heroTitle}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-muted sm:text-xl">{settings.heroSubtitle}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={consultationCta.href} size="lg">
                {consultationCta.label}
              </ButtonLink>
              <ButtonLink href="/services" variant="outline" size="lg">
                View our services
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <Section
        tone="alt"
        title="How we help"
        intro="Four practice areas built for banks, digital lenders, pension funds and regulators."
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <ServiceCard
              key={s.slug}
              href={`/services/${s.slug}`}
              title={s.title}
              summary={s.summary}
              icon={serviceIcons[s.slug]}
            />
          ))}
        </div>
      </Section>

      <Section tone="ink" title="Who we work with">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((name) => (
            <li key={name} className="border-l-2 border-brand pl-4 font-semibold text-white">
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />

      {/* Temporary M1 diagnostic — removed with the real homepage in M3. */}
      <p className="bg-surface-alt pb-6 text-center text-xs text-muted">
        Data source: {source === "supabase" ? "Supabase ✓" : `fallback (${reason})`}
      </p>
    </>
  );
}
