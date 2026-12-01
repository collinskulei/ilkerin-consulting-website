import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHeader } from "@/components/site/page-header";
import { Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Articles from Ilkerin Consulting on tax, compliance, data governance and pricing in Kenya's digital financial services sector.",
  alternates: { canonical: "/insights" },
};

// Interim list: articles move into Supabase with their own pages in M5.
const articles = [
  {
    title: "Navigating Taxes for Digital Credit Providers",
    category: "Tax and Compliance",
    date: "2 August 2024",
    href: "https://ilkerinconsulting.com/2024/08/02/navigating-taxes-for-digital-credit-providers/",
  },
  {
    title: "Data Compliance and Governance",
    category: "Technology and Data",
    date: "2 August 2024",
    href: "https://ilkerinconsulting.com/2024/08/02/data-compliance-and-governance/",
  },
  {
    title: "Pricing for Digital Financial Products",
    category: "Digital Credit Providers",
    date: "23 June 2024",
    href: "https://ilkerinconsulting.com/2024/06/23/pricing-for-digital-financila-products/",
  },
];

export default function InsightsPage() {
  return (
    <>
      <PageHeader
        title="Insights"
        intro="Analysis and practical guidance on regulation, tax and technology in Kenya's financial sector."
      />

      <Section>
        <ul className="grid gap-6 md:grid-cols-3">
          {articles.map((a) => (
            <li key={a.href}>
              <a
                href={a.href}
                className="group flex h-full flex-col rounded-lg border border-line p-6 hover:border-brand motion-safe:transition-colors"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-dark">{a.category}</span>
                <h2 className="mt-3 text-lg font-semibold group-hover:text-brand-dark">{a.title}</h2>
                <span className="mt-auto flex items-center justify-between pt-6 text-sm text-muted">
                  {a.date}
                  <ArrowUpRight aria-hidden className="size-4" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </>
  );
}
