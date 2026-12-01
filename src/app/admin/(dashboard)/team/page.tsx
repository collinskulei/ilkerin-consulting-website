import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { SavedNotice } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { SortableList } from "@/components/admin/sortable-list";
import { ButtonLink } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Team" };

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default async function TeamPage({ searchParams }: PageProps<"/admin/team">) {
  await requireStaff();
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("team_members")
    .select("id, name, role, photo_url, is_published, is_placeholder")
    .order("sort_order")
    .order("created_at");
  const placeholders = (data ?? []).filter((m) => m.is_placeholder).length;

  return (
    <>
      <SavedNotice params={params} />
      <PageTitle
        title="Team"
        description="People on the Team page, in the order shown."
        actions={
          <ButtonLink href="/admin/team/new" size="sm">
            <Plus aria-hidden className="size-4" /> Add team member
          </ButtonLink>
        }
      />
      {placeholders > 0 && (
        <p className="mb-4 rounded-lg border border-orange-300 bg-orange-50 p-3.5 text-sm text-orange-950">
          {placeholders} {placeholders === 1 ? "entry is a placeholder" : "entries are placeholders"}. Replace them with real names, titles, bios and photos, then untick
          &ldquo;This is a placeholder&rdquo;.
        </p>
      )}
      <SortableList
        table="team_members"
        editBase="/admin/team"
        empty="No team members yet."
        items={(data ?? []).map((m) => ({
          id: m.id,
          title: m.name,
          subtitle: m.role,
          published: m.is_published,
          note: m.is_placeholder ? "Placeholder" : undefined,
          thumb: m.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
            <img src={m.photo_url} alt="" className="size-11 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-surface-alt text-sm font-semibold text-muted">
              {initials(m.name)}
            </span>
          ),
        }))}
      />
    </>
  );
}
