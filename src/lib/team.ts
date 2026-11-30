import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  photoUrl: string | null;
  linkedinUrl: string | null;
  isPlaceholder: boolean;
};

export const TEAM_TAG = "team";

/** Same placeholders as the migration, used if the table isn't reachable. */
const placeholderTeam: TeamMember[] = [
  ["Managing Partner", "Leads client engagements across tax, compliance and corporate finance for financial institutions."],
  ["Head of Tax and Compliance", "Advises banks and digital lenders on tax, AML/CTF and regulatory reporting."],
  ["Head of Corporate Finance", "Supports licensing, capital raising, due diligence and financial modelling."],
  ["Head of Technology and Data", "Runs ICT audits, cybersecurity assurance and data governance projects."],
  ["Lead, People Development", "Designs board, governance and workplace wellness programmes."],
  ["Senior Consultant", "Delivers compliance reviews and training for financial-sector clients."],
].map(([role, bio], i) => ({
  id: `placeholder-${i}`,
  name: "Team Member Name",
  role,
  bio: `Placeholder bio. ${bio}`,
  photoUrl: null,
  linkedinUrl: null,
  isPlaceholder: true,
}));

/** Published team members, cached; the dashboard revalidates TEAM_TAG on save. */
export async function getTeamMembers(): Promise<TeamMember[]> {
  "use cache";
  cacheTag(TEAM_TAG);
  cacheLife("days");

  if (!isSupabaseConfigured) return placeholderTeam;

  const { data, error } = await createPublicClient()
    .from("team_members")
    .select("id, name, role, bio, photo_url, linkedin_url, is_placeholder")
    .eq("is_published", true)
    .order("sort_order")
    .order("name");

  if (error) {
    console.error("[team] falling back to placeholders:", error.message);
    return placeholderTeam;
  }
  if (!data.length) return placeholderTeam;

  return data.map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    bio: m.bio,
    photoUrl: m.photo_url,
    linkedinUrl: m.linkedin_url,
    isPlaceholder: m.is_placeholder,
  }));
}
