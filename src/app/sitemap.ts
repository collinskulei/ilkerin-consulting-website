import type { MetadataRoute } from "next";
import { services } from "@/content/site";
import { getActiveCategories, getPublishedPosts } from "@/lib/insights";
import { absoluteUrl } from "@/lib/site-url";

// Public pages only: no admin, styleguide, demo or shop URLs.
const staticPages: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/book-consultation", priority: 0.9, changeFrequency: "yearly" },
  { path: "/insights", priority: 0.8, changeFrequency: "weekly" },
  { path: "/industries", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/team", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([getPublishedPosts(), getActiveCategories()]);

  return [
    ...staticPages.map((p) => ({ url: absoluteUrl(p.path), priority: p.priority, changeFrequency: p.changeFrequency })),
    ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), priority: 0.8, changeFrequency: "monthly" as const })),
    ...categories.map((c) => ({ url: absoluteUrl(`/insights/category/${c.slug}`), priority: 0.5, changeFrequency: "weekly" as const })),
    ...posts.map((p) => ({
      url: absoluteUrl(`/insights/${p.slug}`),
      lastModified: p.publishedAt,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
  ];
}
