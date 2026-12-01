import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeamMemberForm } from "@/components/admin/collection-forms";
import { DeleteItem } from "@/components/admin/delete-item";
import { isUuid } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit team member" };

export default async function EditTeamMemberPage({ params }: PageProps<"/admin/team/[id]">) {
  await requireStaff();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: m } = await supabase.from("team_members").select("*").eq("id", id).maybeSingle();
  if (!m) notFound();

  return (
    <>
      <PageTitle title={m.name} description={m.role} back={{ href: "/admin/team", label: "Team" }} />
      <TeamMemberForm
        member={{
          id: m.id,
          name: m.name,
          role: m.role,
          bio: m.bio ?? "",
          photo_url: m.photo_url ?? "",
          email: m.email ?? "",
          linkedin_url: m.linkedin_url ?? "",
          is_published: m.is_published,
          is_placeholder: m.is_placeholder,
        }}
      />
      <DeleteItem table="team_members" id={m.id} label={m.name} />
    </>
  );
}
