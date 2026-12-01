import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHeader } from "@/components/site/page-header";
import { serviceIcons } from "@/components/site/service-icons";
import { ButtonLink } from "@/components/ui/button";
import { ServiceCard } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { consultationCta, getService, industries, services } from "@/content/site";

// These pages read `params` before any <Suspense>. Without this, regenerating them
// after a cache tag is expired (e.g. the dashboard saving site settings, which the
// header and footer use) fails with a 500. Known slugs are still prerendered at build.
export const instant = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Page not found", robots: { index: false } };
  return withSocial({
    title: service.title,
    // The full description is too long for search results (keep under ~160 characters).
    description: `${service.summary} Advisory for banks, SACCOs, fintechs and digital lenders in Kenya.`,
    alternates: { canonical: `/services/${service.slug}` },
  });
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const forIndustries = industries.filter((i) => i.services.includes(service.slug));
  const others = services.filter((s) => s.slug !== service.slug);

  return (
    <>
      <PageHeader path={`/services/${service.slug}`}
        title={service.title}
        intro={service.summary}
        breadcrumbs={[{ href: "/services", label: "Services" }]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <span className="text-brand [&_svg]:size-9">{serviceIcons[service.slug]}</span>
            <p className="mt-5 text-lg">{service.description}</p>

            <h2 className="mt-12 text-2xl font-semibold">What we offer</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {service.items.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                  <span className="font-medium text-ink">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="h-fit rounded-xl border border-line bg-surface-alt p-6 sm:p-8">
            <h2 className="text-lg font-semibold">Who this is for</h2>
            <ul className="mt-4 space-y-4">
              {forIndustries.map((i) => (
                <li key={i.slug}>
                  <div className="font-semibold text-ink">{i.name}</div>
                  <div className="text-sm text-muted">{i.tagline}</div>
                </li>
              ))}
            </ul>
            <ButtonLink href={consultationCta.href} className="mt-8 w-full">
              {consultationCta.label}
            </ButtonLink>
          </aside>
        </div>
      </Section>

      <Section tone="alt" title="Other services">
        <div className="grid gap-6 md:grid-cols-3">
          {others.map((s) => (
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

      <CtaBand />
    </>
  );
}
