import type { Metadata } from "next";

// Every dashboard page reads the login session, so none of it can be part of a
// prerendered static shell. Opt the whole /admin tree out of that validation.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard · Ilkerin Consulting" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-full flex-1 flex-col bg-surface-alt">{children}</div>;
}
