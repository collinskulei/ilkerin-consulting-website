import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { SavedNotice } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { SortableList } from "@/components/admin/sortable-list";
import { ButtonLink } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Case studies" };

export default async function CaseStudiesPage({ searchParams }: PageProps<"/admin/case-studies">) {
  await requireStaff();
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("case_studies")
    .select("id, title, client_name, summary, status")
    .order("sort_order")
    .order("created_at");

  return (
    <>
      <SavedNotice params={params} />
      <PageTitle
        title="Case studies"
        description="Prepare client stories now. Case study pages go live on the website in a later update."
        actions={
          <ButtonLink href="/admin/case-studies/new" size="sm">
            <Plus aria-hidden className="size-4" /> Add case study
          </ButtonLink>
        }
      />
      <SortableList
        table="case_studies"
        editBase="/admin/case-studies"
        empty="No case studies yet."
        publishedLabel="Ready to publish"
        hiddenLabel="Draft"
        items={(data ?? []).map((c) => ({
          id: c.id,
          title: c.title,
          subtitle: [c.client_name, c.summary].filter(Boolean).join(" · "),
          published: c.status === "published",
        }))}
      />
    </>
  );
}
