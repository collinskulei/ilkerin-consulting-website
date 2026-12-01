import type { Metadata } from "next";
import { TestimonialForm } from "@/components/admin/collection-forms";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add testimonial" };

export default async function NewTestimonialPage() {
  await requireStaff();
  return (
    <>
      <PageTitle title="Add testimonial" back={{ href: "/admin/testimonials", label: "Testimonials" }} />
      <TestimonialForm testimonial={{ id: "", quote: "", name: "", role: "", company: "", is_published: true }} />
    </>
  );
}
