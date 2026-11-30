import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type SiteSettings = {
  companyName: string;
  tagline: string;
  primaryPhone: string;
  phones: string[];
  primaryEmail: string;
  emails: string[];
  address: string;
  heroTitle: string;
  heroSubtitle: string;
};

export const SITE_SETTINGS_TAG = "site-settings";

/** Fallback = details from the current website, used until Supabase is connected. */
export const defaultSiteSettings: SiteSettings = {
  companyName: "Ilkerin Consulting",
  tagline: "Driving Excellence in the Digital Financial Services sector",
  primaryPhone: "+254 722 311 578",
  phones: ["+254 722 311 578", "+254 181 625 428", "+254 714 172 460", "+254 752 588 674"],
  primaryEmail: "info@ilkerinconsulting.com",
  emails: [
    "info@ilkerinconsulting.com",
    "info@iacentre.co.ke",
    "labanmolonko@iacentre.co.ke",
    "kamathilimukii@iacentre.co.ke",
  ],
  address:
    "I&A Centre, Regent Court, Block B, Argwings Kodhek Road, P.O Box 13542-00100, Nairobi, Kenya",
  heroTitle: "Driving Excellence in the Digital Financial Services sector",
  heroSubtitle: "Your trusted navigator in the ever-changing financial landscape.",
};

export type SiteSettingsResult = {
  settings: SiteSettings;
  source: "supabase" | "fallback";
  /** Why the fallback was used (diagnostics for the M1 placeholder page). */
  reason?: string;
};

/**
 * Cached for all visitors; the dashboard calls revalidateTag(SITE_SETTINGS_TAG, "max")
 * after saving, so edits appear without a redeploy.
 */
export async function getSiteSettings(): Promise<SiteSettingsResult> {
  "use cache";
  cacheTag(SITE_SETTINGS_TAG);
  cacheLife("days");

  if (!isSupabaseConfigured) {
    return {
      settings: defaultSiteSettings,
      source: "fallback",
      reason: "Supabase env vars missing in this build",
    };
  }

  const { data, error } = await createPublicClient()
    .from("site_settings")
    .select(
      "company_name, tagline, primary_phone, phones, primary_email, emails, address, hero_title, hero_subtitle",
    )
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    console.error("[site-settings] falling back to defaults:", error?.message ?? "no row");
    return {
      settings: defaultSiteSettings,
      source: "fallback",
      reason: error
        ? `query failed: ${error.code ?? ""} ${error.message}`.trim()
        : "site_settings row missing (seed not loaded)",
    };
  }

  const d = defaultSiteSettings;
  return {
    source: "supabase",
    settings: {
      companyName: data.company_name ?? d.companyName,
      tagline: data.tagline ?? d.tagline,
      primaryPhone: data.primary_phone ?? d.primaryPhone,
      phones: data.phones?.length ? data.phones : d.phones,
      primaryEmail: data.primary_email ?? d.primaryEmail,
      emails: data.emails?.length ? data.emails : d.emails,
      address: data.address ?? d.address,
      heroTitle: data.hero_title ?? d.heroTitle,
      heroSubtitle: data.hero_subtitle ?? d.heroSubtitle,
    },
  };
}

/** "+254 722 311 578" -> "tel:+254722311578" */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
