import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { SavedNotice } from "@/components/admin/notice";
import { PageTitle } from "@/components/admin/page-title";
import { SortableList } from "@/components/admin/sortable-list";
import { ButtonLink } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Client logos" };

export default async function ClientsPage({ searchParams }: PageProps<"/admin/clients">) {
  await requireStaff();
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("clients").select("id, name, logo_url, is_published").order("sort_order").order("created_at");

  return (
    <>
      <SavedNotice params={params} />
      <PageTitle
        title="Client logos"
        description="Logos in the “Trusted by” strip on the home page, in the order shown."
        actions={
          <ButtonLink href="/admin/clients/new" size="sm">
            <Plus aria-hidden className="size-4" /> Add client
          </ButtonLink>
        }
      />
      <SortableList
        table="clients"
        editBase="/admin/clients"
        empty="No client logos yet."
        items={(data ?? []).map((c) => ({
          id: c.id,
          title: c.name,
          published: c.is_published,
          thumb: (
            <span className="flex h-11 w-24 items-center justify-center rounded border border-line bg-white p-1">
              {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
              <img src={c.logo_url} alt="" className="max-h-full max-w-full object-contain" />
            </span>
          ),
        }))}
      />
    </>
  );
}
