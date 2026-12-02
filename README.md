# Ilkerin Consulting website

Next.js 16 (App Router, Cache Components) on **Vercel**, with **Supabase** for the database, auth and storage.
Plan and progress: [milestone.md](milestone.md).

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in Supabase URL + publishable key
npm run dev                   # http://localhost:3000
```

The site runs without Supabase: it falls back to the contact details in `src/lib/site-settings.ts`.

## Connect Supabase (one-time)

1. Create a Supabase project and note its region (this project: **eu-west-1, Ireland**). Pick the nearest Vercel function region (`dub1`).
2. Link and push the schema:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push --remote --include-seed   # --remote = the linked online project
   npm run db:types
   ```
3. In Supabase → Authentication → Sign In / Providers, turn **off** "Allow new users to sign up". Admins are invited, not self-registered.

## Connect Vercel (one-time)

1. Push this repo to GitHub, then import it in Vercel. The framework (Next.js) is detected automatically.
2. Vercel → Project → Integrations → add **Supabase** and link the project. Env vars are synced to Production, Preview and Development.
3. Add `NEXT_PUBLIC_SITE_URL` (for example `https://ilkerinconsulting.com`).
4. Settings → Functions → Region: **dub1** (closest to the Supabase project).

## Admin dashboard (one-time setup)

The dashboard lives at `/admin` (email and password login, invite-only).

1. **Server key.** Vercel needs `SUPABASE_SECRET_KEY` (Supabase → Project Settings → API Keys → secret key; the
   Supabase integration may already have set `SUPABASE_SERVICE_ROLE_KEY`, which also works). It is used only on the
   server, for invites, deactivating users and password-reset links.
2. **Supabase → Authentication:**
   - Sign In / Providers: turn **off** "Allow new users to sign up".
   - Providers → Email: minimum password length **10**; turn on leaked-password protection if your plan includes it.
   - URL Configuration: Site URL = `https://ilkerinconsulting.com`; add `https://ilkerinconsulting.com/admin/auth/confirm`
     and `https://*.vercel.app/admin/auth/confirm` to Redirect URLs (used only when Resend isn't set up yet).
3. **First admin.** Run once with the secret key in your shell (never in a file):
   ```powershell
   $env:SUPABASE_URL="https://<ref>.supabase.co"; $env:SUPABASE_SECRET_KEY="sb_secret_..."
   node scripts/create-admin.mjs you@ilkerinconsulting.com "Your Name" https://<your-site>
   ```
   Open the printed link within an hour to set your password. Invite everyone else from **Dashboard → Users**.
4. **Email.** Invites and password resets are sent through Resend (same settings as the lead emails). Until Resend is set
   up, the Users page shows a one-time link to copy and send yourself.

Every save in the dashboard refreshes the affected public pages straight away (cache tags), and every change is
recorded in the activity log (database triggers).

## Going live

Follow [docs/launch.md](docs/launch.md). Email for the domain lives on the old Truehost server, and its DNS must be changed **before** the website is pointed at Vercel.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run check` | Lint + type-check (also runs in CI) |
| `npm run db:push` | Apply `supabase/migrations` to the linked project |
| `npm run db:types` | Regenerate `src/types/supabase.ts` |
| `node scripts/create-admin.mjs` | Create or promote a dashboard admin and print a set-password link |
| `node scripts/import-wordpress.mjs` | Re-import the WordPress articles (needs the secret key) |
| `npm run check:launch` | DNS, email and website checks for the domain move ([docs/launch.md](docs/launch.md)) |

## Layout

```
src/app/(site)/       public website
src/app/admin/        dashboard: (auth) login/reset pages, (dashboard) protected sections
src/lib/admin/        dashboard auth (data access layer), form helpers, cache refresh, labels
src/lib/supabase/     public (cookie-less, cacheable), server, browser, proxy-session clients
src/lib/site-settings.ts  cached site settings (cache tag: site-settings)
src/proxy.ts          refreshes the admin session on /admin/* only
supabase/migrations/  database schema (RLS on every table)
public/brand/         logos from the current site
```
