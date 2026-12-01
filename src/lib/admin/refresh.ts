import "server-only";
import { updateTag } from "next/cache";
import { CATEGORIES_TAG, POSTS_TAG, postTag } from "@/lib/insights";
import { CLIENTS_TAG, TESTIMONIALS_TAG } from "@/lib/showcase";
import { SITE_SETTINGS_TAG } from "@/lib/site-settings";
import { TEAM_TAG } from "@/lib/team";

/**
 * Expire the public-site cache for what was just edited, so the change is
 * live on the next page load (no redeploy, no stale copy). Server Actions only.
 */
export const refreshPublic = {
  posts(...slugs: (string | null | undefined)[]) {
    updateTag(POSTS_TAG);
    updateTag(CATEGORIES_TAG);
    for (const slug of new Set(slugs)) if (slug) updateTag(postTag(slug));
  },
  // Team members appear as article authors, so posts refresh too.
  team() {
    updateTag(TEAM_TAG);
    updateTag(POSTS_TAG);
  },
  testimonials: () => updateTag(TESTIMONIALS_TAG),
  clients: () => updateTag(CLIENTS_TAG),
  settings: () => updateTag(SITE_SETTINGS_TAG),
};
