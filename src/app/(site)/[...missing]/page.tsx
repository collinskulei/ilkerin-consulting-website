import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

// Sends unknown URLs to (site)/not-found.tsx so 404s keep the header and footer.
export default function CatchAll() {
  notFound();
}
