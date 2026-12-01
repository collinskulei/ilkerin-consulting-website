// Display labels shared by dashboard pages (safe for client and server).
import { meetingModes, serviceOptions, timeSlots } from "@/lib/leads/schema";

export const leadStatuses = [
  { value: "new", label: "New", tone: "orange" },
  { value: "contacted", label: "Contacted", tone: "blue" },
  { value: "scheduled", label: "Meeting scheduled", tone: "blue" },
  { value: "won", label: "Won", tone: "green" },
  { value: "lost", label: "Closed / lost", tone: "grey" },
  { value: "spam", label: "Spam", tone: "red" },
] as const;

export type LeadStatus = (typeof leadStatuses)[number]["value"];

export const leadTypes = [
  { value: "contact", label: "Contact message" },
  { value: "consultation", label: "Consultation request" },
] as const;

export const statusLabel = (v: string) => leadStatuses.find((s) => s.value === v)?.label ?? v;
export const statusTone = (v: string) => leadStatuses.find((s) => s.value === v)?.tone ?? "grey";
export const typeLabel = (v: string) => leadTypes.find((t) => t.value === v)?.label ?? v;
export const serviceLabel = (v: string | null) => (v ? (serviceOptions.find((s) => s.value === v)?.label ?? v) : null);
export const timeLabel = (v: string | null) => (v ? (timeSlots.find((s) => s.value === v)?.label ?? v) : null);
export const modeLabel = (v: string | null) => (v ? (meetingModes.find((s) => s.value === v)?.label ?? v) : null);

const tz = "Africa/Nairobi";

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: tz }).format(new Date(iso));
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "";
  // Plain dates (YYYY-MM-DD) are calendar days in Nairobi; anchor at noon to avoid off-by-one.
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00+03:00`) : new Date(iso);
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: tz }).format(d);
}

/** "5 minutes ago", "3 days ago"… */
export function timeAgo(iso: string, now = Date.now()) {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

export const entityLabels: Record<string, string> = {
  posts: "Article",
  case_studies: "Case study",
  testimonials: "Testimonial",
  clients: "Client logo",
  team_members: "Team member",
  categories: "Category",
  site_settings: "Site settings",
  leads: "Lead",
  profiles: "User",
};

export const entityHref = (entity: string, id: string | null) => {
  if (!id) return null;
  const base: Record<string, string> = {
    posts: "/admin/posts",
    case_studies: "/admin/case-studies",
    testimonials: "/admin/testimonials",
    clients: "/admin/clients",
    team_members: "/admin/team",
    leads: "/admin/leads",
  };
  if (entity === "site_settings") return "/admin/settings";
  if (entity === "profiles") return "/admin/users";
  return base[entity] ? `${base[entity]}/${id}` : null;
};

/** True when the timestamp is in the future (e.g. a scheduled article). */
export const isFuture = (iso: string | null | undefined) => Boolean(iso && Date.parse(iso) > Date.now());
