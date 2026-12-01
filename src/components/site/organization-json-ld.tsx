import { JsonLd } from "@/components/site/json-ld";
import { services } from "@/content/site";
import { getSiteSettings } from "@/lib/site-settings";
import { absoluteUrl } from "@/lib/site-url";

/** Who we are, for search engines: a professional services firm in Nairobi. */
export async function OrganizationJsonLd() {
  const { settings } = await getSiteSettings();
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "@id": absoluteUrl("/#organization"),
        name: settings.companyName,
        description: settings.tagline,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/brand/logo-color.png"),
        image: absoluteUrl("/opengraph-image"),
        telephone: settings.primaryPhone,
        email: settings.primaryEmail,
        address: {
          "@type": "PostalAddress",
          streetAddress: "I&A Centre, Regent Court, Block B, Argwings Kodhek Road",
          postOfficeBoxNumber: "13542-00100",
          addressLocality: "Nairobi",
          addressCountry: "KE",
        },
        geo: { "@type": "GeoCoordinates", latitude: -1.2944008, longitude: 36.7963857 },
        areaServed: [{ "@type": "Country", name: "Kenya" }, { "@type": "Place", name: "Africa" }],
        knowsAbout: services.map((s) => s.title),
        sameAs: settings.socialLinks.map((l) => l.url),
        hasMap: settings.mapUrl,
      }}
    />
  );
}
