import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import { Mail, Phone } from "lucide-react";
import { ConsultationForm } from "@/components/forms/consultation-form";
import { PageHeader } from "@/components/site/page-header";
import { Section } from "@/components/ui/section";
import { getSiteSettings, telHref } from "@/lib/site-settings";

export const metadata: Metadata = withSocial({
  title: "Book a free consultation",
  description:
    "Book a free consultation with Ilkerin Consulting on tax and compliance, corporate finance, technology and data, or people development.",
  alternates: { canonical: "/book-consultation" },
});

const steps = [
  { title: "Tell us what you need", text: "Share a few details about your organisation and the challenge you're facing." },
  { title: "We match you with a specialist", text: "We confirm a time within one working day and connect you with the right person." },
  { title: "Free consultation", text: "A focused conversation, in person, by video or by phone, with practical next steps." },
];

export default async function BookConsultationPage() {
  const { settings } = await getSiteSettings();

  return (
    <>
      <PageHeader path="/book-consultation"
        title="Book a free consultation"
        intro="A no-obligation conversation with our specialists about your compliance, finance, technology or people goals."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:order-2">
            <div className="rounded-xl border border-line p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">Request your consultation</h2>
              <p className="mt-2 text-muted">Fields marked * are required.</p>
              <div className="mt-8">
                <ConsultationForm />
              </div>
            </div>
          </div>

          <div className="lg:order-1">
            <h2 className="text-2xl font-semibold">How it works</h2>
            <ol className="mt-8 space-y-8">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink font-heading font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="mt-1 text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-12 rounded-xl bg-surface-alt p-6">
              <h2 className="font-semibold">Prefer to call or email?</h2>
              <ul className="mt-4 space-y-3">
                <li>
                  <a href={telHref(settings.primaryPhone)} className="flex items-center gap-3 font-medium text-ink hover:text-brand-dark">
                    <Phone aria-hidden className="size-4 text-brand-dark" />
                    {settings.primaryPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${settings.primaryEmail}?subject=${encodeURIComponent("Free consultation request")}`}
                    className="flex items-center gap-3 break-all font-medium text-ink hover:text-brand-dark"
                  >
                    <Mail aria-hidden className="size-4 text-brand-dark" />
                    {settings.primaryEmail}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
