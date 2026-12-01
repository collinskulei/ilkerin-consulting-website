import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { SavedNotice } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { SortableList } from "@/components/admin/sortable-list";
import { ButtonLink } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage({ searchParams }: PageProps<"/admin/testimonials">) {
  await requireStaff();
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("testimonials")
    .select("id, quote, name, role, company, is_published")
    .order("sort_order")
    .order("created_at");

  return (
    <>
      <SavedNotice params={params} />
      <PageTitle
        title="Testimonials"
        description="Client quotes on the home page, in the order shown."
        actions={
          <ButtonLink href="/admin/testimonials/new" size="sm">
            <Plus aria-hidden className="size-4" /> Add testimonial
          </ButtonLink>
        }
      />
      <SortableList
        table="testimonials"
        editBase="/admin/testimonials"
        empty="No testimonials yet."
        items={(data ?? []).map((t) => ({
          id: t.id,
          title: [t.name, t.company].filter(Boolean).join(", "),
          subtitle: `“${t.quote}”`,
          published: t.is_published,
        }))}
      />
    </>
  );
}
