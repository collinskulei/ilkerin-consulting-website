import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHeader } from "@/components/site/page-header";
import { serviceIcons } from "@/components/site/service-icons";
import { Container } from "@/components/ui/container";
import { services } from "@/content/site";
import { cn } from "@/lib/cn";

export const metadata: Metadata = withSocial({
  title: "Our services",
  description:
    "Tax and compliance, people development, corporate finance advisory, and technology and data services for banks, digital lenders, pension funds and regulators.",
  alternates: { canonical: "/services" },
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader path="/services"
        title="Our services"
        intro="Comprehensive services for financial success and compliance, in four practice areas."
      />

      {services.map((s, i) => (
        <section key={s.slug} id={s.slug} className={cn("py-16 sm:py-20", i % 2 === 1 && "bg-surface-alt")}>
          <Container className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="text-brand [&_svg]:size-9">{serviceIcons[s.slug]}</span>
              <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">{s.title}</h2>
              <p className="mt-4 text-lg text-muted">{s.description}</p>
              <Link
                href={`/services/${s.slug}`}
                className="mt-6 inline-flex items-center gap-2 font-semibold text-brand-dark hover:underline"
              >
                More about {s.title} <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className="grid content-start gap-3 sm:grid-cols-2">
              {s.items.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 rounded-lg border border-line bg-surface p-4 text-sm font-medium text-ink"
                >
                  <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
                  {item}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ))}

      <CtaBand />
    </>
  );
}
