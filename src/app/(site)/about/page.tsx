import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import type { ReactNode } from "react";
import { Handshake, Leaf, Lightbulb, ShieldCheck } from "lucide-react";
import { ClientLogos } from "@/components/site/client-logos";
import { CtaBand } from "@/components/site/cta-band";
import { PageHeader } from "@/components/site/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { company, industries } from "@/content/site";

export const metadata: Metadata = withSocial({
  title: "About us",
  description:
    "Ilkerin Consulting helps financial-sector businesses in Kenya achieve growth, compliance and sustainability. Learn about our mission, values and approach.",
  alternates: { canonical: "/about" },
});

const valueIcons: Record<string, ReactNode> = {
  Integrity: <ShieldCheck aria-hidden />,
  Innovation: <Lightbulb aria-hidden />,
  Teamwork: <Handshake aria-hidden />,
  "Eco-friendliness": <Leaf aria-hidden />,
};

export default function AboutPage() {
  return (
    <>
      <PageHeader path="/about" title="About us" intro="Driving excellence in financial sector solutions." />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">Who we are</h2>
            <p className="mt-5 text-lg">{company.about}</p>
            <p className="mt-5 text-lg text-muted">{company.approach}</p>
          </div>
          <aside className="rounded-xl bg-ink p-8 text-white sm:p-10">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-light">Our mission</h2>
            <p className="mt-4 font-heading text-xl font-medium leading-snug text-white sm:text-2xl">
              {company.mission}
            </p>
          </aside>
        </div>
      </Section>

      <Section tone="alt" title="Our values">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {company.values.map((v) => (
            <li key={v.name} className="rounded-lg border border-line bg-surface p-6">
              <span className="text-brand [&_svg]:size-7">{valueIcons[v.name]}</span>
              <h3 className="mt-4 text-lg font-semibold">{v.name}</h3>
              <p className="mt-2 text-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Who we work with">
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {industries.map((i) => (
            <li key={i.slug} className="border-l-2 border-brand pl-5">
              <h3 className="font-semibold">{i.name}</h3>
              <p className="mt-1 text-muted">{i.tagline}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/team" variant="outline">
            Meet the team
          </ButtonLink>
          <ButtonLink href="/services" variant="outline">
            Explore our services
          </ButtonLink>
        </div>
      </Section>

      <Section tone="alt" title="Clients we have worked with">
        <ClientLogos />
      </Section>

      <CtaBand />
    </>
  );
}
