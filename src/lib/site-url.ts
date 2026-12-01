/** Canonical public URL of the site (no trailing slash). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ilkerinconsulting.com").replace(/\/$/, "");

export const absoluteUrl = (path: string) => `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
