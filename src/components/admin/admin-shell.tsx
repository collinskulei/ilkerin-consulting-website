"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import {
  Briefcase,
  Building2,
  ExternalLink,
  FileText,
  History,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Quote,
  Settings,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { signOut } from "@/app/admin/(auth)/actions";
import { cn } from "@/lib/cn";

type ShellUser = { fullName: string; email: string | null; role: "admin" | "editor" };

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Inbox, badge: "leads" as const },
  { href: "/admin/posts", label: "Insights", icon: FileText },
  { href: "/admin/team", label: "Team", icon: Users },
  { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { href: "/admin/clients", label: "Client logos", icon: Building2 },
  { href: "/admin/case-studies", label: "Case studies", icon: Briefcase },
  { href: "/admin/activity", label: "Activity log", icon: History },
  { href: "/admin/settings", label: "Site settings", icon: Settings, adminOnly: true },
  { href: "/admin/users", label: "Users", icon: UserCog, adminOnly: true },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({
  pathname,
  user,
  newLeads,
  onNavigate,
}: {
  pathname: string | null;
  user: ShellUser;
  newLeads: number;
  onNavigate?: () => void;
}) {
  return (
    <ul className="space-y-0.5">
      {nav
        .filter((item) => !item.adminOnly || user.role === "admin")
        .map(({ href, label, icon: Icon, badge }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold motion-safe:transition-colors",
                  active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon aria-hidden className={cn("size-4.5", active && "text-brand-light")} />
                <span className="flex-1">{label}</span>
                {badge === "leads" && newLeads > 0 && (
                  <span className="rounded-full bg-brand-dark px-2 py-0.5 text-xs text-white">
                    {newLeads}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
    </ul>
  );
}

function ActiveNavList(props: Omit<Parameters<typeof NavList>[0], "pathname">) {
  const pathname = usePathname();
  return <NavList pathname={pathname} {...props} />;
}

function SidebarContent({ user, newLeads, onNavigate }: { user: ShellUser; newLeads: number; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-4">
        <Suspense fallback={<NavList pathname={null} user={user} newLeads={newLeads} />}>
          <ActiveNavList user={user} newLeads={newLeads} onNavigate={onNavigate} />
        </Suspense>
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="mt-4 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-white/70 hover:bg-white/5 hover:text-white"
        >
          <ExternalLink aria-hidden className="size-4.5" />
          View website
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </nav>
      <div className="border-t border-white/10 p-3">
        <p className="truncate px-3 text-sm font-semibold text-white">{user.fullName}</p>
        <p className="truncate px-3 text-xs text-white/60">
          {user.email} · {user.role === "admin" ? "Admin" : "Editor"}
        </p>
        <div className="mt-2 flex gap-1">
          <Link
            href="/admin/account"
            onClick={onNavigate}
            className="flex flex-1 items-center gap-2 rounded-md px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"
          >
            <KeyRound aria-hidden className="size-4" /> Account
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"
            >
              <LogOut aria-hidden className="size-4" /> Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <Link href="/admin" className="flex items-center gap-2">
      <Image src="/brand/logo-white.png" alt="Ilkerin Consulting" width={120} height={51} className="h-8 w-auto" />
      <span className="sr-only">Dashboard home</span>
    </Link>
  );
}

export function AdminShell({ user, newLeads, children }: { user: ShellUser; newLeads: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex min-h-dvh flex-1">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 bg-ink lg:block">
        <div className="sticky top-0 flex h-dvh flex-col">
          <div className="flex h-16 items-center px-6">
            <Logo />
          </div>
          <SidebarContent user={user} newLeads={newLeads} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ink px-4 lg:hidden">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="admin-mobile-nav"
            className="rounded-md p-2 text-white hover:bg-white/10"
          >
            <Menu aria-hidden className="size-5" />
            <span className="sr-only">Open menu</span>
          </button>
        </header>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden" id="admin-mobile-nav">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-black/50"
              onClick={() => setOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-ink">
              <div className="flex h-14 items-center justify-between px-4">
                <Logo />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-md p-2 text-white hover:bg-white/10"
                  autoFocus
                >
                  <X aria-hidden className="size-5" />
                  <span className="sr-only">Close menu</span>
                </button>
              </div>
              <SidebarContent user={user} newLeads={newLeads} onNavigate={() => setOpen(false)} />
            </div>
          </div>
        )}

        <main id="admin-main" className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
