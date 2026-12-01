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

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run check` | Lint + type-check (also runs in CI) |
| `npm run db:push` | Apply `supabase/migrations` to the linked project |
| `npm run db:types` | Regenerate `src/types/supabase.ts` |

## Layout

```
src/app/              routes (public site; /admin dashboard comes in M6)
src/lib/supabase/     public (cookie-less, cacheable), server, browser, proxy-session clients
src/lib/site-settings.ts  cached site settings (cache tag: site-settings)
src/proxy.ts          refreshes the admin session on /admin/* only
supabase/migrations/  database schema (RLS on every table)
public/brand/         logos from the current site
```
