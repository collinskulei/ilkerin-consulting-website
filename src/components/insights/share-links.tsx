import { Mail, MessageCircle } from "lucide-react";

type ShareLinksProps = { url: string; title: string };

/** Plain share links (no third-party scripts or tracking). */
export function ShareLinks({ url, title }: ShareLinksProps) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "X", href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: <MessageCircle aria-hidden className="size-4" /> },
    { label: "Email", href: `mailto:?subject=${t}&body=${u}`, icon: <Mail aria-hidden className="size-4" />, sameTab: true },
  ];
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">Share this article</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              {...(l.sameTab ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink hover:border-brand-dark hover:text-brand-dark"
            >
              {l.icon}
              {l.label}
              {!l.sameTab && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
