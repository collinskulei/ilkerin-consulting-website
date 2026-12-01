import type { Metadata } from "next";
import Link from "next/link";
import { Download, Mail, Phone } from "lucide-react";
import { Badge, EmptyState, PageTitle } from "@/components/admin/page-title";
import { buttonClasses } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { requireStaff } from "@/lib/admin/auth";
import { filtersToSearch, leadsQuery, parseLeadFilters } from "@/lib/admin/leads-query";
import {
  formatDate,
  formatDateTime,
  leadStatuses,
  leadTypes,
  serviceLabel,
  statusLabel,
  statusTone,
  timeAgo,
  typeLabel,
} from "@/lib/admin/labels";
import { serviceOptions } from "@/lib/leads/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Leads" };

const PAGE_SIZE = 50;

type LeadRow = {
  id: string;
  type: string;
  status: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interest: string | null;
  preferred_date: string | null;
  created_at: string;
  assigned_to: string | null;
};

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  await requireStaff();
  const params = await searchParams;
  const filters = parseLeadFilters(params);
  const page = Math.max(1, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1);

  const supabase = await createSupabaseServerClient();
  const [{ data, count, error }, { data: staff }] = await Promise.all([
    leadsQuery(
      supabase,
      filters,
      "id, type, status, name, email, phone, company, service_interest, preferred_date, created_at, assigned_to",
    ).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
    supabase.from("profiles").select("id, full_name, email"),
  ]);
  const staffName = new Map((staff ?? []).map((p) => [p.id, p.full_name || p.email || "Team member"]));

  const leads = (data ?? []) as unknown as LeadRow[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <PageTitle
        title="Leads"
        description="Messages and consultation requests from the website."
        actions={
          <a href={`/admin/leads/export${filtersToSearch(filters)}`} className={buttonClasses("outline", "sm")}>
            <Download aria-hidden className="size-4" /> Export CSV
          </a>
        }
      />

      <form method="get" className="mb-6 grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6" role="search" aria-label="Filter leads">
        <div className="sm:col-span-2">
          <label htmlFor="q" className="mb-1 block text-xs font-semibold text-muted">
            Search
          </label>
          <Input id="q" name="q" type="search" defaultValue={filters.q} placeholder="Name, email, company or phone" className="py-2" />
        </div>
        <div>
          <label htmlFor="type" className="mb-1 block text-xs font-semibold text-muted">
            Type
          </label>
          <Select id="type" name="type" defaultValue={filters.type} className="py-2">
            <option value="">All types</option>
            {leadTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="status" className="mb-1 block text-xs font-semibold text-muted">
            Status
          </label>
          <Select id="status" name="status" defaultValue={filters.status} className="py-2">
            <option value="">All except spam</option>
            <option value="open">Open (new, contacted, scheduled)</option>
            {leadStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
            <option value="all">All, including spam</option>
          </Select>
        </div>
        <div>
          <label htmlFor="service" className="mb-1 block text-xs font-semibold text-muted">
            Service
          </label>
          <Select id="service" name="service" defaultValue={filters.service} className="py-2">
            <option value="">All services</option>
            {serviceOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="from" className="mb-1 block text-xs font-semibold text-muted">
              From
            </label>
            <Input id="from" name="from" type="date" defaultValue={filters.from} className="px-2 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="to" className="mb-1 block text-xs font-semibold text-muted">
              To
            </label>
            <Input id="to" name="to" type="date" defaultValue={filters.to} className="px-2 py-2 text-sm" />
          </div>
        </div>
        <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-6">
          <button type="submit" className={buttonClasses("secondary", "sm")}>
            Apply filters
          </button>
          {filtered && (
            <Link href="/admin/leads" className="text-sm font-semibold text-brand-dark hover:underline">
              Clear
            </Link>
          )}
          <p className="ml-auto text-sm text-muted" aria-live="polite">
            {total} {total === 1 ? "lead" : "leads"}
          </p>
        </div>
      </form>

      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-700/30 bg-red-50 p-3 text-sm text-red-800">
          Could not load leads. Refresh the page to try again.
        </p>
      )}

      {leads.length === 0 ? (
        <EmptyState>{filtered ? "No leads match these filters." : "No leads yet. Website enquiries will appear here."}</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="hidden border-b border-line bg-surface-alt text-xs uppercase tracking-wide text-muted md:table-header-group">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Name</th>
                <th scope="col" className="px-4 py-3 font-semibold">Type and service</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {leads.map((lead) => (
                <tr key={lead.id} className="relative block hover:bg-surface-alt md:table-row">
                  <td className="block px-4 pt-3 md:table-cell md:py-3">
                    <Link href={`/admin/leads/${lead.id}`} className="font-semibold text-ink after:absolute after:inset-0 hover:text-brand-dark">
                      {lead.name}
                    </Link>
                    <span className="block text-muted">{lead.company ?? lead.email}</span>
                    <span className="mt-1 flex gap-3 text-xs text-muted md:hidden">
                      <span className="inline-flex items-center gap-1"><Mail aria-hidden className="size-3.5" />{lead.email}</span>
                      {lead.phone && <span className="inline-flex items-center gap-1"><Phone aria-hidden className="size-3.5" />{lead.phone}</span>}
                    </span>
                  </td>
                  <td className="block px-4 md:table-cell md:py-3">
                    <span className="text-ink">{typeLabel(lead.type)}</span>
                    <span className="block text-muted">
                      {serviceLabel(lead.service_interest) ?? "No service chosen"}
                      {lead.preferred_date ? ` · wants ${formatDate(lead.preferred_date)}` : ""}
                    </span>
                  </td>
                  <td className="block px-4 pt-2 md:table-cell md:py-3">
                    <Badge tone={statusTone(lead.status)}>{statusLabel(lead.status)}</Badge>
                    {lead.assigned_to && staffName.has(lead.assigned_to) && (
                      <span className="mt-1 block text-xs text-muted">{staffName.get(lead.assigned_to)}</span>
                    )}
                  </td>
                  <td className="block px-4 pt-1 pb-3 text-muted md:table-cell md:py-3">
                    <time dateTime={lead.created_at} title={formatDateTime(lead.created_at)}>
                      {timeAgo(lead.created_at)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link href={`/admin/leads${filtersToSearch(filters, { page: String(page - 1) })}`} className="font-semibold text-brand-dark hover:underline">
              ← Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={`/admin/leads${filtersToSearch(filters, { page: String(page + 1) })}`} className="font-semibold text-brand-dark hover:underline">
              Older →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
