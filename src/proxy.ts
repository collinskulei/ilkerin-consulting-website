import type { NextRequest } from "next/server";
import { updateAdminSession } from "@/lib/supabase/proxy-session";

export async function proxy(request: NextRequest) {
  const response = await updateAdminSession(request);
  // Belt and braces with the noindex meta tag: keep the dashboard out of search.
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

// Only the admin dashboard needs a session; public pages stay fully static.
export const config = {
  matcher: ["/admin/:path*"],
};
