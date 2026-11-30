import type { NextRequest } from "next/server";
import { updateAdminSession } from "@/lib/supabase/proxy-session";

export async function proxy(request: NextRequest) {
  return updateAdminSession(request);
}

// Only the admin dashboard needs a session; public pages stay fully static.
export const config = {
  matcher: ["/admin/:path*"],
};
