import type { ReactNode } from "react";
import { Briefcase, Cpu, ShieldCheck, Users } from "lucide-react";

/** One icon per service group (keyed by service slug). */
export const serviceIcons: Record<string, ReactNode> = {
  "tax-compliance": <ShieldCheck aria-hidden />,
  "people-development": <Users aria-hidden />,
  "corporate-finance": <Briefcase aria-hidden />,
  "technology-data": <Cpu aria-hidden />,
};
