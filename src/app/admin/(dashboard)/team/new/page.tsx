import type { Metadata } from "next";
import { TeamMemberForm } from "@/components/admin/collection-forms";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add team member" };

export default async function NewTeamMemberPage() {
  await requireStaff();
  return (
    <>
      <PageTitle title="Add team member" back={{ href: "/admin/team", label: "Team" }} />
      <TeamMemberForm
        member={{ id: "", name: "", role: "", bio: "", photo_url: "", email: "", linkedin_url: "", is_published: true, is_placeholder: false }}
      />
    </>
  );
}
