import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import { PageHeader } from "@/components/site/page-header";
import { Section } from "@/components/ui/section";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = withSocial({
  title: "Privacy policy",
  description: "How Ilkerin Consulting collects, uses and protects personal data under Kenya's Data Protection Act, 2019.",
  alternates: { canonical: "/privacy" },
});

// DRAFT for legal review before launch (see milestone.md, M8).
export default async function PrivacyPage() {
  const { settings } = await getSiteSettings();

  return (
    <>
      <PageHeader path="/privacy" title="Privacy policy" intro="Last updated: 1 December 2026" />

      <Section>
        <div className="max-w-3xl space-y-8 text-text [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
          <div>
            <h2>Who we are</h2>
            <p>
              {settings.companyName} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is a consultancy based at {settings.address}.
              We are the data controller for personal data collected through this website. This policy explains how
              we handle that data in line with Kenya&apos;s Data Protection Act, 2019.
            </p>
          </div>

          <div>
            <h2>What we collect</h2>
            <ul>
              <li>Details you give us in our contact and consultation forms: name, email, phone number, organisation, job title and your message.</li>
              <li>Your preferred date, time and format for a consultation, if you request one.</li>
              <li>Basic technical data such as pages visited and device type, collected in aggregate without cookies for site analytics.</li>
            </ul>
          </div>

          <div>
            <h2>How we use it</h2>
            <ul>
              <li>To respond to your enquiry and arrange consultations.</li>
              <li>To provide the services you ask for and keep records of our engagement.</li>
              <li>To improve our website.</li>
            </ul>
            <p>We rely on your consent and on our legitimate interest in responding to business enquiries. We do not sell personal data.</p>
          </div>

          <div>
            <h2>Who we share it with</h2>
            <p>
              We use trusted service providers to run this website and our email, including hosting (Vercel), database
              (Supabase) and email delivery providers. They process data only on our instructions. Some providers may
              store data outside Kenya; where they do, we rely on appropriate safeguards as required by the Act.
            </p>
          </div>

          <div>
            <h2>How long we keep it</h2>
            <p>
              We keep enquiry data for as long as needed to respond and for up to two years afterwards, unless you become
              a client, in which case we keep records for as long as the law requires.
            </p>
          </div>

          <div>
            <h2>Your rights</h2>
            <p>Under the Data Protection Act, 2019 you can:</p>
            <ul>
              <li>be informed of how your data is used;</li>
              <li>access the personal data we hold about you;</li>
              <li>ask us to correct or delete it;</li>
              <li>object to processing or withdraw consent at any time.</li>
            </ul>
            <p>
              To use these rights, email{" "}
              <a href={`mailto:${settings.primaryEmail}`} className="font-semibold text-brand-dark underline">
                {settings.primaryEmail}
              </a>
              . You can also complain to the Office of the Data Protection Commissioner.
            </p>
          </div>

          <div>
            <h2>Security</h2>
            <p>
              We use encryption in transit, access controls and reputable providers to protect your data. No system is
              perfectly secure, so please don&apos;t send us highly sensitive information through the website.
            </p>
          </div>

          <div>
            <h2>Changes</h2>
            <p>We may update this policy. The date at the top shows when it last changed.</p>
          </div>
        </div>
      </Section>
    </>
  );
}
