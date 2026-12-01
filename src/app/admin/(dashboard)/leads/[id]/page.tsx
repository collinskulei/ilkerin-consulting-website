import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, Phone, Trash2 } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { LeadForm } from "@/components/admin/lead-form";
import { Badge, PageTitle, Panel } from "@/components/admin/page-title";
import { buttonClasses } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/auth";
import {
  formatDate,
  formatDateTime,
  modeLabel,
  serviceLabel,
  statusLabel,
  statusTone,
  timeLabel,
  typeLabel,
} from "@/lib/admin/labels";
import { telHref } from "@/lib/site-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteLead } from "../actions";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  const user = await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createSupabaseServerClient();
  const [{ data: lead }, { data: staff }] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).maybeSingle(),
    supabase.from("profiles").select("id, full_name, email, is_active").order("full_name"),
  ]);
  if (!lead) notFound();

  const staffOptions = (staff ?? [])
    .filter((p) => p.is_active || p.id === lead.assigned_to)
    .map((p) => ({ id: p.id, name: p.full_name || p.email || "Team member" }));

  const isConsultation = lead.type === "consultation";
  const subject = encodeURIComponent(
    isConsultation ? "Your consultation request with Ilkerin Consulting" : "Re: your message to Ilkerin Consulting",
  );

  const details: [string, React.ReactNode][] = [
    ["Email", <a key="e" href={`mailto:${lead.email}`} className="text-brand-dark hover:underline">{lead.email}</a>],
    ["Phone", lead.phone ? <a key="p" href={telHref(lead.phone)} className="text-brand-dark hover:underline">{lead.phone}</a> : null],
    ["Organisation", lead.company],
    ["Job title", lead.job_title],
    ["Service", serviceLabel(lead.service_interest)],
    ["Preferred date", lead.preferred_date ? formatDate(lead.preferred_date) : null],
    ["Preferred time", timeLabel(lead.preferred_time)],
    ["Meeting type", modeLabel(lead.meeting_mode)],
  ];

  const tracking: [string, string | null][] = [
    ["Sent from page", lead.source_page],
    ["Came from", lead.referrer],
    ["Campaign", [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(" / ") || null],
    ["Consent to be contacted", lead.consent ? "Yes" : "No"],
  ];

  return (
    <>
      <PageTitle
        back={{ href: "/admin/leads", label: "All leads" }}
        title={lead.name}
        description={
          <>
            {typeLabel(lead.type)} · received {formatDateTime(lead.created_at)}
          </>
        }
        actions={
          <>
            <a href={`mailto:${lead.email}?subject=${subject}`} className={buttonClasses("primary", "sm")}>
              <Mail aria-hidden className="size-4" /> Reply by email
            </a>
            {lead.phone && (
              <a href={telHref(lead.phone)} className={buttonClasses("outline", "sm")}>
                <Phone aria-hidden className="size-4" /> Call
              </a>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Panel>
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-lg font-semibold">Details</h2>
              <Badge tone={statusTone(lead.status)}>{statusLabel(lead.status)}</Badge>
            </div>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
              {details
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-sm text-muted">{k}</dt>
                    <dd className="break-words text-ink">{v}</dd>
                  </div>
                ))}
            </dl>
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">Message</h2>
            {lead.message ? (
              <p className="whitespace-pre-wrap break-words text-ink">{lead.message}</p>
            ) : (
              <p className="text-muted">No message.</p>
            )}
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">Where it came from</h2>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
              {tracking
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted">{k}</dt>
                    <dd className="break-all text-ink">{v}</dd>
                  </div>
                ))}
            </dl>
          </Panel>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Panel>
            <h2 className="mb-4 text-lg font-semibold">Follow-up</h2>
            <LeadForm lead={lead} staff={staffOptions} />
            <p className="mt-4 text-xs text-muted">Last updated {formatDateTime(lead.updated_at)}</p>
          </Panel>

          {user.role === "admin" && (
            <form action={deleteLead} className="text-right">
              <input type="hidden" name="id" value={lead.id} />
              <ConfirmSubmit message={`Delete the lead from ${lead.name} permanently? This can't be undone.`}>
                <Trash2 aria-hidden className="size-4" /> Delete lead
              </ConfirmSubmit>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
