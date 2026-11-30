import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/container";

type Crumb = { href: string; label: string };

type PageHeaderProps = {
  title: ReactNode;
  intro?: ReactNode;
  /** Parent pages, e.g. [{ href: "/services", label: "Services" }]. Home is added automatically. */
  breadcrumbs?: Crumb[];
  children?: ReactNode;
};

/** Top of every inner page: breadcrumbs, H1 and intro. */
export function PageHeader({ title, intro, breadcrumbs = [], children }: PageHeaderProps) {
  const crumbs = [{ href: "/", label: "Home" }, ...breadcrumbs];
  return (
    <section className="border-b border-line bg-surface-alt">
      <Container className="py-12 sm:py-16 lg:py-20">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <Link href={c.href} className="hover:text-brand-dark">
                  {c.label}
                </Link>
                <ChevronRight aria-hidden className="size-3.5" />
              </li>
            ))}
            <li aria-current="page" className="font-medium text-ink">
              {title}
            </li>
          </ol>
        </nav>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl">{intro}</p>}
        {children}
      </Container>
    </section>
  );
}
