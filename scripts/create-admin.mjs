#!/usr/bin/env node
// Creates the first dashboard admin (or promotes an existing user) and prints a
// one-time link to set their password. Works before email sending is set up.
//
// Usage (PowerShell):
//   $env:SUPABASE_URL="https://<ref>.supabase.co"; $env:SUPABASE_SECRET_KEY="sb_secret_..."
//   node scripts/create-admin.mjs owner@example.com "Full Name" https://ilkerinconsulting.com
//
// The last argument is the site the link should open (defaults to NEXT_PUBLIC_SITE_URL
// or http://localhost:3000). Keep the secret key in your shell only; never commit it.
import { createClient } from "@supabase/supabase-js";

const [email, fullName = "", siteArg] = process.argv.slice(2);
const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const site = (siteArg ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

if (!email || !url || !key) {
  console.error("Usage: node scripts/create-admin.mjs <email> [\"Full Name\"] [site URL]\nNeeds SUPABASE_URL and SUPABASE_SECRET_KEY in the environment.");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const normalised = email.trim().toLowerCase();

const { data: existing } = await supabase.from("profiles").select("id").eq("email", normalised).maybeSingle();

let linkData;
if (existing) {
  console.log("User exists: promoting to admin and creating a password reset link.");
  ({ data: linkData } = await supabase.auth.admin.generateLink({ type: "recovery", email: normalised }));
} else {
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "invite",
    email: normalised,
    options: { data: { full_name: fullName } },
  });
  if (error) {
    console.error("Could not create the user:", error.message);
    process.exit(1);
  }
  linkData = data;
}

const userId = existing?.id ?? linkData?.user?.id;
const { error: roleError } = await supabase
  .from("profiles")
  .update({ role: "admin", is_active: true, ...(fullName ? { full_name: fullName } : {}) })
  .eq("id", userId);
if (roleError) {
  console.error("Could not set the admin role:", roleError.message);
  process.exit(1);
}

const params = new URLSearchParams({
  token_hash: linkData.properties.hashed_token,
  type: existing ? "recovery" : "invite",
  next: "/admin/set-password",
});
console.log(`\n${normalised} is now an admin.\nOpen this link within 1 hour to set the password (it works once):\n\n${site}/admin/auth/confirm?${params}\n`);
