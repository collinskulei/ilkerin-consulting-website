import { Trash2 } from "lucide-react";
import { deleteItem } from "@/app/admin/(dashboard)/content-actions";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";

export function DeleteItem({
  table,
  id,
  label,
}: {
  table: "team_members" | "testimonials" | "clients" | "case_studies";
  id: string;
  label: string;
}) {
  return (
    <form action={deleteItem} className="mt-10 border-t border-line pt-6">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <ConfirmSubmit message={`Delete ${label} permanently? This can't be undone.`}>
        <Trash2 aria-hidden className="size-4" /> Delete
      </ConfirmSubmit>
    </form>
  );
}
