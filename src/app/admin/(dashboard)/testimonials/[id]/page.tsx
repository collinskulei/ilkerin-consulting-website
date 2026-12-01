import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestimonialForm } from "@/components/admin/collection-forms";
import { DeleteItem } from "@/components/admin/delete-item";
import { isUuid } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit testimonial" };

export default async function EditTestimonialPage({ params }: PageProps<"/admin/testimonials/[id]">) {
  await requireStaff();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: t } = await supabase.from("testimonials").select("*").eq("id", id).maybeSingle();
  if (!t) notFound();

  return (
    <>
      <PageTitle title="Edit testimonial" description={[t.name, t.company].filter(Boolean).join(", ")} back={{ href: "/admin/testimonials", label: "Testimonials" }} />
      <TestimonialForm
        testimonial={{ id: t.id, quote: t.quote, name: t.name, role: t.role ?? "", company: t.company ?? "", is_published: t.is_published }}
      />
      <DeleteItem table="testimonials" id={t.id} label={`the testimonial from ${t.name}`} />
    </>
  );
}
