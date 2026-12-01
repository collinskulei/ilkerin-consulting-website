import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientForm } from "@/components/admin/collection-forms";
import { DeleteItem } from "@/components/admin/delete-item";
import { isUuid } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit client" };

export default async function EditClientPage({ params }: PageProps<"/admin/clients/[id]">) {
  await requireStaff();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: c } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();

  return (
    <>
      <PageTitle title={c.name} back={{ href: "/admin/clients", label: "Client logos" }} />
      <ClientForm client={{ id: c.id, name: c.name, logo_url: c.logo_url, is_published: c.is_published }} />
      <DeleteItem table="clients" id={c.id} label={`the ${c.name} logo`} />
    </>
  );
}
