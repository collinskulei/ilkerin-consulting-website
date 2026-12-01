import type { Metadata } from "next";
import { ClientForm } from "@/components/admin/collection-forms";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add client" };

export default async function NewClientPage() {
  await requireStaff();
  return (
    <>
      <PageTitle title="Add client" back={{ href: "/admin/clients", label: "Client logos" }} />
      <ClientForm client={{ id: "", name: "", logo_url: "", is_published: true }} />
    </>
  );
}
