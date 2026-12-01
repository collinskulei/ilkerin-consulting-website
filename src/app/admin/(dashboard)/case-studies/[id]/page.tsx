import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyForm } from "@/components/admin/collection-forms";
import { DeleteItem } from "@/components/admin/delete-item";
import { isUuid } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";
import { industryOptions, serviceOptionsForCases } from "@/lib/admin/case-study-options";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit case study" };

export default async function EditCaseStudyPage({ params }: PageProps<"/admin/case-studies/[id]">) {
  await requireStaff();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: c } = await supabase.from("case_studies").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();

  return (
    <>
      <PageTitle title={c.title} back={{ href: "/admin/case-studies", label: "Case studies" }} />
      <CaseStudyForm
        industries={industryOptions}
        services={serviceOptionsForCases}
        caseStudy={{
          id: c.id,
          title: c.title,
          slug: c.slug,
          client_name: c.client_name ?? "",
          industry_slug: c.industry_slug ?? "",
          service_slug: c.service_slug ?? "",
          summary: c.summary ?? "",
          body_html: c.body_html,
          cover_image_url: c.cover_image_url ?? "",
          cover_image_alt: c.cover_image_alt ?? "",
          is_published: c.status === "published",
        }}
      />
      <DeleteItem table="case_studies" id={c.id} label={`"${c.title}"`} />
    </>
  );
}
