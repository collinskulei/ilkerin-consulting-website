"use client";

import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { ACCEPT_ATTR, uploadImage, type MediaFolder } from "@/lib/admin/upload";
import { cn } from "@/lib/cn";

/**
 * Image picker that uploads straight to Supabase Storage and keeps the public
 * URL in a hidden input, so the surrounding form saves it like any other field.
 */
export function ImageUpload({
  name,
  label,
  folder,
  defaultValue,
  hint,
  shape = "wide",
  error,
}: {
  name: string;
  label: string;
  folder: MediaFolder;
  defaultValue?: string | null;
  hint?: string;
  shape?: "wide" | "square" | "logo";
  error?: string;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const shownError = message ?? error;

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setMessage(null);
    const result = await uploadImage(file, folder);
    setBusy(false);
    if ("error" in result) setMessage(result.error);
    else setUrl(result.url);
  }

  const box = {
    wide: "aspect-[16/8] w-full",
    square: "aspect-square w-40",
    logo: "h-24 w-56",
  }[shape];

  return (
    <div className="space-y-1.5">
      <p id={`${id}-label`} className="text-sm font-semibold text-ink">
        {label} <span className="font-normal text-muted">(optional)</span>
      </p>
      <input type="hidden" name={name} value={url} />
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-lg border border-dashed bg-surface-alt",
          shownError ? "border-red-600" : "border-line",
          box,
        )}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview of an arbitrary upload
          <img src={url} alt="" className={cn("h-full w-full", shape === "logo" ? "object-contain p-2" : "object-cover")} />
        ) : (
          <ImagePlus aria-hidden className="size-8 text-muted" />
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Loader2 aria-hidden className="size-6 text-brand-dark motion-safe:animate-spin" />
            <span className="sr-only">Uploading…</span>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <label
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-ink/25 px-3 text-sm font-semibold text-ink hover:border-ink",
            "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand",
            busy && "pointer-events-none opacity-50",
          )}
        >
          <ImagePlus aria-hidden className="size-4" />
          {url ? "Replace image" : "Choose image"}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT_ATTR}
            onChange={onChange}
            className="sr-only"
            aria-describedby={`${id}-hint`}
            aria-labelledby={`${id}-label`}
            disabled={busy}
          />
        </label>
        {url && (
          <button
            type="button"
            onClick={() => setUrl("")}
            className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold text-muted hover:text-red-800"
          >
            <Trash2 aria-hidden className="size-4" /> Remove
          </button>
        )}
      </div>
      <p id={`${id}-hint`} className={cn("text-sm", shownError ? "text-red-700" : "text-muted")} role={shownError ? "alert" : undefined}>
        {shownError ?? hint ?? "JPG, PNG or WebP. Large photos are resized automatically."}
      </p>
    </div>
  );
}
