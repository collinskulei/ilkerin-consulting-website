"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export type MediaFolder = "insights" | "team" | "clients" | "case-studies";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const ACCEPT_ATTR = ACCEPTED.join(",");
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_EDGE = 2000;

/**
 * Large photos (e.g. straight from a phone) are scaled down to 2000px and
 * converted to WebP in the browser, so uploads are fast and stay under 5 MB.
 */
async function shrink(file: File): Promise<Blob> {
  if (file.size < 600_000 && file.type !== "image/png") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1_500_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
    // Keep the original if conversion made it bigger (e.g. small logos).
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Uploads an image to the public `media` bucket and returns its public URL. */
export async function uploadImage(file: File, folder: MediaFolder): Promise<{ url: string } | { error: string }> {
  if (!ACCEPTED.includes(file.type)) return { error: "Use a JPG, PNG, WebP or AVIF image." };

  const blob = await shrink(file);
  if (blob.size > MAX_BYTES) return { error: "That image is larger than 5 MB. Use a smaller one." };

  const ext = blob.type === "image/webp" ? "webp" : (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;

  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.storage
    .from("media")
    .upload(path, blob, { contentType: blob.type || file.type, cacheControl: "31536000", upsert: false });
  if (error) {
    return { error: error.message.includes("row-level security") ? "You don't have permission to upload." : "Upload failed. Please try again." };
  }
  return { url: supabase.storage.from("media").getPublicUrl(path).data.publicUrl };
}
