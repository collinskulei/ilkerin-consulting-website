import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { buttonClasses } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { getSiteSettings, telHref } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Book a free consultation",
  description:
    "Book a free consultation with Ilkerin Consulting on tax and compliance, corporate finance, technology and data, or people development.",
  alternates: { canonical: "/book-consultation" },
};

const steps = [
  { title: "Tell us what you need", text: "Share a few details about your organisation and the challenge you're facing." },
  { title: "We match you with a specialist", text: "We confirm a time and connect you with the right person on our team." },
  { title: "Free consultation", text: "A focused conversation, in person, by video or by phone, with practical next steps." },
];

// Interim page: the online booking form is added in M4.
export default async function BookConsultationPage() {
  const { settings } = await getSiteSettings();

  return (
    <>
      <PageHeader
        title="Book a free consultation"
        intro="A no-obligation conversation with our specialists about your compliance, finance, technology or people goals."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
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
          </div>

          <div className="rounded-xl border border-line bg-surface-alt p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Request your consultation</h2>
            <p className="mt-3 text-muted">
              Call or email us and mention &ldquo;free consultation&rdquo;. Online booking is coming soon.
            </p>
            <div className="mt-6 grid gap-3">
              <a href={telHref(settings.primaryPhone)} className={buttonClasses("primary", "lg", "w-full")}>
                <Phone aria-hidden className="size-4" />
                Call {settings.primaryPhone}
              </a>
              <a
                href={`mailto:${settings.primaryEmail}?subject=${encodeURIComponent("Free consultation request")}`}
                className={buttonClasses("outline", "lg", "w-full")}
              >
                <Mail aria-hidden className="size-4" />
                Email {settings.primaryEmail}
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
