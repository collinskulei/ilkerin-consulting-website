import type { Metadata } from "next";
import { CaseStudyForm } from "@/components/admin/collection-forms";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";
import { industryOptions, serviceOptionsForCases } from "@/lib/admin/case-study-options";

export const metadata: Metadata = { title: "Add case study" };

export default async function NewCaseStudyPage() {
  await requireStaff();
  return (
    <>
      <PageTitle title="Add case study" back={{ href: "/admin/case-studies", label: "Case studies" }} />
      <CaseStudyForm
        industries={industryOptions}
        services={serviceOptionsForCases}
        caseStudy={{
          id: "",
          title: "",
          slug: "",
          client_name: "",
          industry_slug: "",
          service_slug: "",
          summary: "",
          body_html: "",
          cover_image_url: "",
          cover_image_alt: "",
          is_published: false,
        }}
      />
    </>
  );
}
