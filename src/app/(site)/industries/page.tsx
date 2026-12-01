import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import type { ReactNode } from "react";
import Link from "next/link";
import { Landmark, Scale, Smartphone, TrendingUp } from "lucide-react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHeader } from "@/components/site/page-header";
import { Section } from "@/components/ui/section";
import { getService, industries } from "@/content/site";

export const metadata: Metadata = withSocial({
  title: "Industries we serve",
  description:
    "Consulting for banks and microfinance banks, digital credit providers, pension funds and investment firms, and financial-sector regulators in Kenya.",
  alternates: { canonical: "/industries" },
});

const industryIcons: Record<string, ReactNode> = {
  banks: <Landmark aria-hidden />,
  "digital-credit-providers": <Smartphone aria-hidden />,
  "pension-investment": <TrendingUp aria-hidden />,
  regulators: <Scale aria-hidden />,
};

export default function IndustriesPage() {
  return (
    <>
      <PageHeader path="/industries"
        title="Industries we serve"
        intro="We focus on the digital financial services sector, from lenders and banks to the funds and regulators that shape it."
      />

      <Section>
        <ul className="grid gap-6 md:grid-cols-2">
          {industries.map((i) => (
            <li key={i.slug} id={i.slug} className="rounded-xl border border-line p-6 sm:p-8">
              <span className="text-brand [&_svg]:size-8">{industryIcons[i.slug]}</span>
              <h2 className="mt-4 text-xl font-semibold sm:text-2xl">{i.name}</h2>
              <p className="mt-2 text-muted">{i.tagline}</p>
              <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-ink">
                Relevant services
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {i.services.map((slug) => {
                  const s = getService(slug);
                  return s ? (
                    <li key={slug}>
                      <Link
                        href={`/services/${slug}`}
                        className="inline-block rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-brand hover:text-brand-dark"
                      >
                        {s.title}
                      </Link>
                    </li>
                  ) : null;
                })}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </>
  );
}
