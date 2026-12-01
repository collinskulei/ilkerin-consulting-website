import { industries, services } from "@/content/site";

export const industryOptions = industries.map((i) => ({ value: i.slug, label: i.name }));
export const serviceOptionsForCases = services.map((s) => ({ value: s.slug, label: s.title }));
