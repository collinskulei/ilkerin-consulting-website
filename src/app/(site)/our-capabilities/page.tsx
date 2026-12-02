import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { serviceIcons } from "@/components/site/service-icons";
import { Container } from "@/components/ui/container";
import { services } from "@/content/site";
import { cn } from "@/lib/cn";

export const metadata: Metadata = withSocial({
  title: "Our Capabilities",
  description:
    "Tax and compliance, people development, corporate finance advisory, and technology and data services for banks, digital lenders, pension funds and regulators.",
  alternates: { canonical: "/our-capabilities" },
});

// Same four capabilities, copy and order as the original page. Each has an anchor (#slug)
// so links from the home page land on the right section.
export default function CapabilitiesPage() {
  return (
    <>
      <PageHeader path="/our-capabilities" title="Our Capabilities" image="/images/hero-capabilities.webp" />

      {services.map((s, i) => (
        <section key={s.slug} id={s.slug} className={cn(i % 2 ? "bg-surface-alt" : "bg-surface")}>
          <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <span className="text-brand [&_svg]:size-9">{serviceIcons[s.slug]}</span>
              <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">{s.title}</h2>
              <p className="mt-5 text-lg text-muted">{s.description}</p>
            </div>
            <ul className="grid content-start gap-3">
              {s.items.map((item) => (
                <li key={item} className="flex gap-3 rounded-lg border border-line bg-surface p-4">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                  <span className="font-medium text-ink">{item}</span>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ))}

    </>
  );
}
