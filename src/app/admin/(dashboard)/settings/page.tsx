import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/page-title";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDateTime } from "@/lib/admin/labels";
import { defaultSiteSettings, socialNetworks } from "@/lib/site-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Site settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { data: s } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  const d = defaultSiteSettings;
  const social = (s?.social_links ?? {}) as Record<string, string>;
  const primaryPhone = s?.primary_phone ?? d.primaryPhone;
  const primaryEmail = s?.primary_email ?? d.primaryEmail;

  return (
    <>
      <PageTitle
        title="Site settings"
        description={s?.updated_at ? `Last changed ${formatDateTime(s.updated_at)}` : "Contact details and home page text."}
      />
      <SettingsForm
        settings={{
          company_name: s?.company_name ?? d.companyName,
          tagline: s?.tagline ?? d.tagline,
          primary_phone: primaryPhone,
          phones: (s?.phones?.length ? s.phones : d.phones).filter((p) => p !== primaryPhone).join("\n"),
          primary_email: primaryEmail,
          emails: (s?.emails?.length ? s.emails : d.emails).filter((e) => e !== primaryEmail).join("\n"),
          address: s?.address ?? d.address,
          map_url: s?.map_url ?? d.mapUrl,
          hero_title: s?.hero_title ?? d.heroTitle,
          hero_subtitle: s?.hero_subtitle ?? d.heroSubtitle,
          social: socialNetworks.map((n) => ({ key: n.key, label: n.label, url: social[n.key] ?? "" })),
        }}
      />
    </>
  );
}
