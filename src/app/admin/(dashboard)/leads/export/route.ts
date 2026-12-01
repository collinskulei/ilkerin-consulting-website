import { NextResponse, type NextRequest } from "next/server";
import { getStaffUser } from "@/lib/admin/auth";
import { leadsQuery, parseLeadFilters } from "@/lib/admin/leads-query";
import { modeLabel, serviceLabel, statusLabel, timeLabel, typeLabel } from "@/lib/admin/labels";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_ROWS = 5000;

/** CSV cell: quoted, and protected against spreadsheet formula injection. */
function cell(value: unknown) {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

type Row = Record<string, string | boolean | null>;

export async function GET(request: NextRequest) {
  const user = await getStaffUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const filters = parseLeadFilters(Object.fromEntries(request.nextUrl.searchParams));
  const supabase = await createSupabaseServerClient();
  const { data, error } = await leadsQuery(
    supabase,
    filters,
    "created_at, type, status, name, email, phone, company, job_title, service_interest, message, preferred_date, preferred_time, meeting_mode, notes, source_page, utm_source, utm_medium, utm_campaign",
  ).limit(MAX_ROWS);
  if (error) return NextResponse.json({ error: "Could not export leads" }, { status: 500 });

  const columns: [string, (r: Row) => unknown][] = [
    ["Received (Nairobi time)", (r) => new Date(String(r.created_at)).toLocaleString("en-GB", { timeZone: "Africa/Nairobi" })],
    ["Type", (r) => typeLabel(String(r.type))],
    ["Status", (r) => statusLabel(String(r.status))],
    ["Name", (r) => r.name],
    ["Email", (r) => r.email],
    ["Phone", (r) => r.phone],
    ["Organisation", (r) => r.company],
    ["Job title", (r) => r.job_title],
    ["Service", (r) => serviceLabel(r.service_interest as string | null)],
    ["Message", (r) => r.message],
    ["Preferred date", (r) => r.preferred_date],
    ["Preferred time", (r) => timeLabel(r.preferred_time as string | null)],
    ["Meeting type", (r) => modeLabel(r.meeting_mode as string | null)],
    ["Internal notes", (r) => r.notes],
    ["Page", (r) => r.source_page],
    ["UTM source", (r) => r.utm_source],
    ["UTM medium", (r) => r.utm_medium],
    ["UTM campaign", (r) => r.utm_campaign],
  ];

  const rows = (data ?? []) as unknown as Row[];
  const csv = [
    columns.map(([h]) => cell(h)).join(","),
    ...rows.map((r) => columns.map(([, get]) => cell(get(r))).join(",")),
  ].join("\r\n");

  const date = new Date().toISOString().slice(0, 10);
  // BOM so Excel opens UTF-8 (names with accents) correctly.
  return new NextResponse(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ilkerin-leads-${date}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
