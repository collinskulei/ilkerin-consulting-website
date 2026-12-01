import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff } from "lucide-react";
import { moveItem, togglePublished } from "@/app/admin/(dashboard)/content-actions";
import { Badge, EmptyState } from "@/components/admin/page-title";

export type SortableItem = {
  id: string;
  title: string;
  subtitle?: string | null;
  published: boolean;
  thumb?: ReactNode;
  note?: string;
};

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-md text-muted hover:bg-surface-alt hover:text-ink disabled:pointer-events-none disabled:opacity-30";

/**
 * List of content items with move up/down and show/hide controls.
 * Each control is a tiny form posting to a Server Action, so it works without JavaScript.
 */
export function SortableList({
  table,
  items,
  editBase,
  empty,
  publishedLabel = "Shown",
  hiddenLabel = "Hidden",
}: {
  table: "team_members" | "testimonials" | "clients" | "case_studies";
  items: SortableItem[];
  editBase: string;
  empty: ReactNode;
  publishedLabel?: string;
  hiddenLabel?: string;
}) {
  if (items.length === 0) return <EmptyState>{empty}</EmptyState>;

  return (
    <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {items.map((item, i) => (
        <li key={item.id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
          <div className="flex flex-col">
            <form action={moveItem}>
              <input type="hidden" name="table" value={table} />
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="direction" value="up" />
              <button type="submit" className={iconButton} disabled={i === 0} aria-label={`Move ${item.title} up`}>
                <ArrowUp aria-hidden className="size-4" />
              </button>
            </form>
            <form action={moveItem}>
              <input type="hidden" name="table" value={table} />
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="direction" value="down" />
              <button type="submit" className={iconButton} disabled={i === items.length - 1} aria-label={`Move ${item.title} down`}>
                <ArrowDown aria-hidden className="size-4" />
              </button>
            </form>
          </div>

          {item.thumb && <div className="hidden shrink-0 sm:block">{item.thumb}</div>}

          <div className="min-w-0 flex-1">
            <Link href={`${editBase}/${item.id}`} className="font-semibold text-ink hover:text-brand-dark">
              {item.title}
            </Link>
            {item.subtitle && <p className="line-clamp-2 text-sm text-muted">{item.subtitle}</p>}
            <div className="mt-1 flex flex-wrap gap-1.5">
              {item.published ? <Badge tone="green">{publishedLabel}</Badge> : <Badge>{hiddenLabel}</Badge>}
              {item.note && <Badge tone="orange">{item.note}</Badge>}
            </div>
          </div>

          <form action={togglePublished}>
            <input type="hidden" name="table" value={table} />
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="publish" value={item.published ? "false" : "true"} />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-sm font-semibold text-ink hover:border-ink"
            >
              {item.published ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
              <span className="hidden sm:inline">{item.published ? "Hide" : "Show"}</span>
              <span className="sr-only sm:hidden">{item.published ? `Hide ${item.title}` : `Show ${item.title}`}</span>
            </button>
          </form>
        </li>
      ))}
    </ol>
  );
}
