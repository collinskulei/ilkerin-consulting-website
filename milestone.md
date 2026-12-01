# Ilkerin Consulting: Website Rebuild Milestones

Rebuilding **ilkerinconsulting.com** from WordPress to a Node.js (Next.js) site on **Vercel**, with **Supabase** for data, auth and file storage.

> **How to use this file:** when a milestone is done, tick its boxes, set its status in the tracker to ✅ with the date, and add a line to the [Changelog](#changelog). If scope changes, edit the milestone here first, then build.

---

## Progress tracker

| #  | Milestone                                   | Status        | Completed |
|----|---------------------------------------------|---------------|-----------|
| M0 | Discovery and decisions                     | ✅ Done        | 2026-11-30 |
| M1 | Project setup and deployment pipeline       | ✅ Done        | 2026-11-30 |
| M2 | Design system and layout                    | ✅ Done        | 2026-12-01 |
| M3 | Core pages (static content)                 | ✅ Done        | 2026-12-01 |
| M4 | Supabase backend: leads and contact form    | 🟡 Merged; waiting on Resend setup for emails | –         |
| M5 | Insights (blog) and case studies on Supabase | 🟡 In review (PR preview) | –         |
| M6 | Admin dashboard (email + password login)    | ⬜ Not started | –         |
| M7 | SEO, performance and accessibility          | ⬜ Not started | –         |
| M8 | Content migration, redirects and QA         | ⬜ Not started | –         |
| M9 | Launch (DNS cutover) and decommission WP    | ⬜ Not started | –         |
| M10 | Post-launch improvements                   | ⬜ Not started | –         |

Legend: ⬜ Not started · 🟡 In progress · ✅ Done · ⛔ Blocked

---

## Decisions (agreed 30 Nov 2026)

| Topic | Decision |
|---|---|
| Brand name | **Ilkerin Consulting**, written this way everywhere (not "ILKERIN", "Consultants" or "Ilkerin" alone) |
| Contact details | Use the ones already on the website (listed below) |
| Logo and branding | Use the existing logo files and colours from the website (see Brand guide) |
| Consultation booking | **Our own form**, stored in Supabase (no Calendly or Cal.com) |
| Team page | **Yes**, at `/team` |
| Access | The owner has access to DNS, Vercel and Supabase |
| Admin | **Admin dashboard with email and password login** (Supabase Auth) |

**Contact details (from the current site):**
- Phones: +254 722 311 578 (main, used in header and footer), +254 181 625 428, +254 714 172 460, +254 752 588 674. All `tel:` links in `+254…` format.
- Emails: info@ilkerinconsulting.com (main), info@iacentre.co.ke, labanmolonko@iacentre.co.ke, kamathilimukii@iacentre.co.ke
- Address: I&A Centre, Regent Court, Block B, Argwings Kodhek Road, P.O Box 13542-00100, Nairobi, Kenya
- The main phone and email go in the header, footer and structured data. The full list goes on `/contact`. All contact details are editable from the admin dashboard (site settings).

---

## Brand guide (taken from the live site)

**Logo:** a charcoal "ilkerin" wordmark in a geometric sans, with an orange leaf/flame stroke over the "i" and "CONSULTING" in widely spaced orange capitals.

| File (from `/wp-content/uploads/2024/07/`) | Use |
|---|---|
| `logo-word.png` (998×299): charcoal wordmark with orange accent | Header on light backgrounds, admin login |
| `logo-wt.png` (1333×562): white wordmark with orange "CONSULTING" | Footer and dark sections |
| `ilkerin-transparent-03.png` (1548×786) | Open Graph image and favicon source |

Copy them into `public/brand/`. Commission or trace an SVG version later (nice to have).

**Colours:**

| Token | Hex | Source / use |
|---|---|---|
| `brand` (primary) | `#F15A29` | Main accent on the current site (59 uses) and the logo orange. Buttons, links, highlights. |
| `brand-hover` | `#FF6716` | Hover and active orange, also used on the current site |
| `ink` | `#23282B` (approx., check against the logo) | Logo charcoal. Headings and dark sections. |
| `text` | `#333333` | Body text |
| `muted` | `#777777` | Secondary text |
| `line` | `#CCCCCC` | Borders |
| `surface` | `#FFFFFF` / `#F7F7F7` | Backgrounds |
| `accent-gold` | `#F6BB06` | Small highlights only, such as testimonial stars |

The orange `#F15A29` on white passes WCAG AA only for large text (about 3.4:1). For small orange text or links on white, use a darker shade such as `#C9431A`, or underline the link. White text on orange buttons needs bold, 16px or larger text.

**Fonts:** the current site uses **Open Sans** for body text, with **Cabin 600** and Roboto in some headings. The new site will use **Open Sans** for body text and **Poppins** (600/700) for headings, because it matches the geometric logo lettering. All loaded through `next/font`.

**Client logos for a "trusted by" strip** (already uploaded on the site): AFC, NSSF, PSSF, Liaison, OYE, OYA Microcredit, Aventus, Bamba, Fincorp, Watu, UNJSPF, Utalii, Afrinet Global, Digivante, GFK, KJD, Wintara.

**Tone:** confident, formal and corporate, written for regulated financial institutions.

---

## Current site audit (30 Nov 2026)

**Stack today:** WordPress 7.1.5 with the Salient theme (v16.2.2) and WPBakery Page Builder. Plugins: Contact Form 7, WP Mail SMTP, Akismet, Testimonial Widgets / Trustindex (Google reviews), and a WooCommerce install with no store in use. Current meta description: "Unlock growth and ensure regulatory compliance with Ilkerin Consulting. Trusted corporate finance, technology, and tax advisors for Africa's financial sector."

**Business:** a Nairobi consultancy serving the digital financial services sector (banks, microfinance banks, digital credit providers, pension funds, investment firms and regulators). Its values are Integrity, Innovation, Teamwork and Eco-friendliness.

**Services (4 groups):**
- **Tax and Compliance:** AML/CTF; ESG IFRS S1 and S2; risk planning and mitigation; regulatory reporting; tax compliance for financial services; new laws and regulations.
- **People Development:** pension scheme governance; board evaluations and training; tax and financial reporting training; ICT, cybersecurity and data protection training; green finance training for CEOs; team building and workplace mental wellness. The homepage also mentions conflict resolution and mediation, which the services page does not.
- **Corporate Finance Advisory:** licensing support; capital raising; strategic planning; deal structuring; ESG policy frameworks; due diligence; financial modelling and feasibility studies.
- **Technology and Data:** ICT system audits; cybersecurity assurance; financial systems QA; data governance; process automation; digital platform and product design.

**Current pages:**

| URL | Content | Plan |
|---|---|---|
| `/` | Hero, services overview, industries, testimonials, CTA | Rebuild |
| `/about-us/` | Mission, values (about 300 words, no team) | Rebuild at `/about` and expand |
| `/our-capabilities/` | 4 service groups | Rebuild at `/services` plus one page per group |
| `/contacts/` | Form (name, email, subject, message), phones, emails, address | Rebuild at `/contact` |
| `/blog/` + 3 posts (2024) | Kenya DFS tax, data protection, pricing | Migrate to `/insights` |
| `/portfolio/corporate-finance-advisory/` | Copy of a service blurb | Drop, or turn into a real case study |
| `/category/*` (3) | Blog categories | Migrate as tags or categories |
| `/sample-page/`, `/corporate-3-news/`, `/corporate-3-landing/` | Theme demo leftovers | Drop (redirect to `/`) |
| `/shop/`, `/cart/`, `/checkout/`, `/my-account/` | Unused WooCommerce pages | Drop (redirect to `/`) |

**Problems to fix in the rebuild:**
- The main CTA, "Book a free consultation", links to `/contact-us`, which returns **404**.
- Contact details don't match. The contacts page lists 4 phone numbers and emails on `iacentre.co.ke`; the footer lists 1 phone number and `info@ilkerinconsulting.com`. The footer `tel:` link has no `+`.
- The brand name is written four ways: "ILKERIN Consulting", "Ilkerin Consulting", "ILKERIN Consultants" and "Ilkerin".
- No blog posts since Aug 2024. One slug has a typo (`pricing-for-digital-financila-products`). Posts are credited to "admin".
- The form's submit button has no label (it shows as "Δ"), and "Your message" is marked optional.
- No team page, no social links, no booking flow, and only one thin portfolio item.
- Heading levels are inconsistent (H4 used for page sections), demo and WooCommerce pages are in the sitemap, and the `#about` and `#services` anchors may be dead.
- The WordPress tagline is still "Premium consulting".

---

## Target architecture

| Concern | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Made by Vercel, so the platform supports it best. Gives static generation, ISR, Server Actions and route handlers. |
| Styling | Tailwind CSS + a small component library (e.g. shadcn/ui) | Fast to build, consistent, small CSS bundle |
| Hosting | **Vercel** | Preview deploy for every PR, edge CDN, image optimisation, Analytics and Speed Insights |
| Database | **Supabase Postgres** | Stores leads, posts, case studies, testimonials and newsletter subscribers |
| Auth | **Supabase Auth, email and password** | Admin dashboard only. The public site needs no login. Public sign-up is turned off; admins are invited. |
| Files | **Supabase Storage** | Blog images, case-study PDFs, team photos |
| Supabase client | `@supabase/ssr` | Works with server components, middleware and cookies |
| Email | Resend (or Supabase Edge Function + SMTP) | Emails the team about each new lead and confirms receipt to the sender |
| Spam protection | Cloudflare Turnstile + honeypot + rate limit | Takes over Akismet's job |
| Analytics | Vercel Web Analytics (+ optional GA4) | Cookieless by default |

**Vercel and Supabase settings:**
- Connect the two with the **Supabase Vercel integration**, which syncs environment variables to Production, Preview and Development.
- Put the Vercel function region and the Supabase project region close together. The project is in Supabase `eu-west-1` (Ireland), so use Vercel `dub1` (Dublin).
- Make marketing pages fully static. Render blog and case-study pages with **ISR** and on-demand revalidation (`revalidateTag`) so an admin publish shows up straight away.
- Write forms as **Server Actions** that use the anon key, with Row Level Security set to insert only. Keep the `service_role` key server-side, and use it only in admin route handlers.
- Use `next/image` with Supabase Storage added as a remote pattern, and `next/font` for self-hosted fonts.
- Keep redirects in `next.config` (or `vercel.json`) so they are versioned with the code.
- Use a separate Supabase project, or a Supabase branch, for Preview so test leads don't mix with real ones.

**Planned sitemap:**
```
/                      Home
/about                 About, mission, values
/team                  Team members (managed from the dashboard)
/services              All service groups
/services/[slug]       tax-compliance | people-development | corporate-finance | technology-data
/industries            Banks & MFBs, DCPs, pensions & investment, regulators
/insights              Blog index (+ /insights/category/[slug])
/insights/[slug]       Article
/case-studies          (once there is real content)
/contact               Contact form, map, details
/book-consultation     Free consultation request form (our own)
/privacy               Privacy policy (needed under Kenya's Data Protection Act 2019)
/admin/login           Email + password login
/admin/*               Protected dashboard (see M6)
```

**Planned Supabase tables** (RLS on for all of them):
- `leads`: id, type (`contact` or `consultation`), name, email, phone, company, job_title, service_interest, preferred_date, preferred_time, meeting_mode (in person, video or phone), message, source_page, utm_*, status (new, contacted, scheduled, won, lost), assigned_to, notes, created_at. Anyone can insert; only admins can select or update.
- `team_members`: id, name, role, bio, photo_url, email, linkedin_url, sort_order, is_published.
- `site_settings`: one row holding contact phones, emails, address, social links, and homepage hero text, editable from the dashboard.
- `clients`: logo strip (name, logo_url, sort_order, is_published).
- `audit_log`: who changed what in the dashboard, and when.
- `posts`: id, slug, title, excerpt, body (MDX or rich text), cover_image, category_id, author_id, status (draft/published), published_at, seo_title, seo_description. Anyone can read published posts.
- `categories`, `authors` (team members), `case_studies`, `testimonials`, `newsletter_subscribers`.
- `profiles`: maps `auth.users` to a full name and a role (`admin` or `editor`). Admins manage everything, including users and settings; editors manage content only.

---

## M0: Discovery and decisions ✅
- [x] Audit the live site (pages, services, tech, problems). See above.
- [x] Brand name: **Ilkerin Consulting**.
- [x] Contact details: keep the ones on the current website.
- [x] Logo, colours and fonts taken from the current website (see Brand guide).
- [x] Consultation booking: our own form.
- [x] Team page: yes.
- [x] Blog editor: in the admin dashboard, stored in Supabase.
- [x] Admin: dashboard with email and password login.
- [x] Owner has access to DNS, Vercel and Supabase.

**Still needed from the owner (does not block M1):**
- Team bios and photos. **Placeholders are used for now** (placeholder names, roles, bios and avatar images, clearly marked in the dashboard) and are swapped for real content through the dashboard when ready.
- A full WordPress backup (database and `wp-content/uploads`) before the DNS cutover in M9.

## M1: Project setup and deployment pipeline ✅
Verified 2026-11-30: https://ilkerin-consulting-website-1.vercel.app shows "Data source: Supabase ✓". The two owner items below are small settings that are carried over and don't block M2.

- [x] Next.js 16.4 (App Router, Cache Components, Turbopack), TypeScript, ESLint, Tailwind v4; Node `>=22` in `engines`.
- [x] Supabase clients: cookie-less public client (works inside `'use cache'`), cookie-aware server client, browser client, and `src/proxy.ts` that refreshes the session on `/admin/*` only.
- [x] First migration `supabase/migrations/20261130000000_init.sql`: `profiles` (admin/editor roles, auto-created on invite), `site_settings` (single row), role helper functions, RLS on everything. `supabase/seed.sql` loads the current contact details.
- [x] "Hello Ilkerin" page reads `site_settings` through a cached function (`cacheTag('site-settings')`), with a fallback to the website's details when Supabase isn't connected.
- [x] Brand tokens, Open Sans and Poppins, and logos in `public/brand/` (started early from M2).
- [x] `.env.example` documented (and not ignored by git); `README.md` with setup steps.
- [x] CI workflow (`.github/workflows/ci.yml`): lint, type-check and build on PRs and on `main`.
- [x] Local check: lint, type-check and production build pass; `/` is prerendered as static (revalidates daily or on tag).
- [x] GitHub repo: **https://github.com/tuqueconsulting1/ilkerin-consulting-website-1** (public). Transferred from collinskulei on 2026-11-30 so the repo, the Vercel GitHub app and the Vercel project share one owner; collinskulei keeps Write access. Never commit secrets; keys live only in Vercel and Supabase.
- [x] Supabase project **`znrvpkyfbjhgxndpymmr`** (new account, eu-west-1). Replaced the deleted project `topvdomgrjnksohcoivr` on 2026-12-01; both migrations and the seed applied with `supabase db push --remote --include-seed`, and access rules checked with the public key. Types in `src/types/supabase.ts`.
- [ ] **Owner:** protect the `main` branch (optional while working solo).
- [x] Supabase project created; init migration applied; seed loaded through the SQL Editor (the GitHub integration does not run seeds).
- [x] Vercel project (Tuque account) deploys from `main`: **https://ilkerin-consulting-website-1.vercel.app**. Supabase env vars present.
- [ ] **Owner:** turn off public sign-up in Supabase Auth (needed before M6).
- [ ] **Owner:** set `NEXT_PUBLIC_SITE_URL` and function region `dub1` in Vercel; point the Vercel env vars at the new project and redeploy.
- [ ] Generate `src/types/supabase.ts` once linked (`npm run db:types`).

**Done when:** a "Hello Ilkerin" page is live on a `*.vercel.app` URL and reads one row from Supabase.

## M2: Design system and layout ✅
- [x] Brand tokens in the Tailwind theme (`src/app/globals.css`), with contrast checked: white text sits on `brand-dark` #C9431A (4.88:1) because white on #F15A29 is only 3.37:1. The brand orange stays for accents, icons and borders; `brand-light` #FF6716 is for orange text on dark (5.11:1).
- [x] Open Sans (body) and Poppins (headings) loaded with `next/font`.
- [x] Logos in `public/brand/`; favicon and Apple icon generated from the logo's "i" and leaf (`scripts/generate-icons.mjs`).
- [x] Header: contact bar (tablet and up), sticky main bar with colour logo, desktop nav with a Services dropdown (opens on hover or keyboard focus), consultation button, and a mobile menu (Escape closes it, `aria-expanded`, active-page highlighting).
- [x] Footer with white logo, Services, Company and Contact columns (from `site_settings`), copyright and privacy link.
- [x] CTA band (consultation button and click-to-call).
- [x] Components: Container, Section (white, alt, ink), Button and ButtonLink (5 variants, 3 sizes), Card, ServiceCard, TestimonialCard, form Field, Input, Select and Textarea (labels, required and optional markers, hint and error text).
- [x] Accessibility basics: skip-to-content link, visible focus outline, base styles in `@layer base` so utilities override them.
- [x] Motion: colour and opacity transitions only, all `motion-safe`; smooth scrolling only when reduced motion is off.
- [x] Shared content in `src/content/site.ts` (services, industries, nav); public pages in the `(site)` route group so the admin dashboard can have its own layout.
- [x] Interim homepage built from the components, plus a hidden `/styleguide` page (noindex) for review.
- [x] Checked locally in Chrome at 390px (phone), 820px (tablet) and 1440px (desktop): no horizontal scroll, mobile menu and dropdown work. Nav links to pages built in M3 return 404 until then.
- [x] Owner reviewed the Vercel preview; PR #1 merged on 2026-12-01.

**Done when:** the layout and components look right on mobile, tablet and desktop in a preview deploy.

## M3: Core pages (static content) ✅
- [x] Home: hero with a "What we do" panel, the 4 service groups, industries with taglines, our approach and values, client logo grid (20 logos from the current site), 3 testimonials (Watu, Aventus, Fincorp), CTA. The temporary "Data source" badge is removed.
- [x] About: who we are, approach, mission, values (with icons), who we work with, client logos.
- [x] Team page (`/team`): reads `team_members` (new migration `20261201000000_team_members.sql` with RLS and 6 **placeholder** members marked `is_placeholder`). Cards show initials until photos are uploaded. Falls back to the same placeholders if the table is unreachable.
- [x] Services index plus 4 service detail pages (`/services/[slug]`, prerendered with `generateStaticParams`): description, everything offered, "who this is for", other services.
- [x] Industries page with relevant services for each sector.
- [x] Contact page: all phones and emails, address, Google Map pinned to I & A Centre, directions link from the old site, consultation box. The form is added in M4.
- [x] Interim `/book-consultation` page (how it works, call or email); the booking form replaces it in M4.
- [x] Interim `/insights` page linking to the 3 existing articles; replaced by Supabase-backed posts in M5.
- [x] Privacy policy page (**draft under Kenya's Data Protection Act 2019, needs legal review before launch**).
- [x] Custom 404 with header and footer, "Page not found" title and `noindex`. Under Cache Components the first visit to an unknown service URL can stream with status 200 (still `noindex`); later visits return 404.
- [x] Per-page titles, meta descriptions and canonical URLs.
- [x] Copy reused from the current site. **New draft copy for review:** value descriptions, card summaries, page intros, "How it works" steps, privacy policy.
- [x] Checked in Chrome at 390px and 1440px: every page returns 200 with one H1, no horizontal scroll, no broken images, no failed requests.
- [x] Team migration applied to the new Supabase project (2026-12-01).
- [x] Owner reviewed; PR #2 merged on 2026-12-01. (Draft copy and the privacy policy still need a final read before launch, tracked in M8.)

**Done when:** every public page in the planned sitemap exists with final or near-final copy.

## M4: Supabase backend: leads and contact form 🟡
- [x] Migration `20261202000000_leads.sql`: `leads` table (contact and consultation, status, attribution, notes, assigned_to), applied to Supabase. **No public access to the table at all.** The public path is the `submit_lead()` database function, which re-checks consent and dates, rate-limits (5 per IP hash per 10 minutes) and inserts. Staff read and update through RLS; only admins delete.
- [x] Contact form on `/contact` as a Server Action (`useActionState`), validated with Zod 4. Fields: name, email, phone, organisation, service, message, consent. Labelled submit button, pending state.
- [x] Consultation form on `/book-consultation`: name, work email, phone, organisation, job title, service, preferred date (from tomorrow, Nairobi time), preferred time slot, meeting mode (video, phone, in person), notes, consent. Saved as `type = 'consultation'`.
- [x] Spam protection: honeypot field, 3-second timing trap (bots get a fake success), per-IP rate limit in the database (salted IP hash, never the raw IP). Cloudflare Turnstile is built in and switches on when its keys are set.
- [x] Emails: team notification (reply-to is the visitor) and visitor confirmation through Resend, sent with `after()` so the visitor isn't kept waiting. Skipped cleanly (lead still saved) until `RESEND_API_KEY` and `LEADS_FROM_EMAIL` are set.
- [x] UTM, source page and referrer captured with every lead.
- [x] Accessibility: errors listed in a focused summary with links to each field, inline messages tied to each field with `aria-describedby`, `aria-invalid`, values kept after an error, success message announced.
- [x] Consent checkbox linking to the privacy policy (Data Protection Act 2019).
- [x] Every "Book a free consultation" button points to `/book-consultation`.
- [x] Tested end to end against the real database: validation messages, valid contact and consultation submissions stored with UTM and page, honeypot dropped, public key cannot read or insert directly, rate limit and consent enforced. Test rows deleted.
- [ ] **Owner:** set up Resend: create an account, verify the `ilkerinconsulting.com` domain (DNS records), then add `RESEND_API_KEY`, `LEADS_FROM_EMAIL` (e.g. `Ilkerin Consulting <website@ilkerinconsulting.com>`) and `LEADS_NOTIFY_EMAIL` in Vercel.
- [ ] Optional, owner: Cloudflare Turnstile keys (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) and `LEADS_IP_SALT` in Vercel.
- [ ] Optional (moved to M10): newsletter signup with double opt-in.

**Done when:** a test submission from the preview site appears in Supabase and both emails arrive.

## M5: Insights (blog) and case studies on Supabase 🟡
- [x] Migration `20261203000000_content.sql` (applied): `categories`, `posts` (draft/published, SEO fields, author = team member), `post_categories` (a post can sit in several categories), `case_studies`, `testimonials`, `clients`. RLS: the public reads only published rows whose publish date has passed; staff manage everything.
- [x] Public `media` storage bucket (5 MB limit, images only); only staff can upload, change or delete.
- [x] Testimonials and the 20 client logos moved into the database (seeded), so they can be edited in the dashboard. The site falls back to the copies in code if the database is unreachable.
- [x] WordPress import (`scripts/import-wordpress.mjs`, re-runnable): 3 articles with featured images converted to WebP in Storage. Fixed during import: the `financila` slug typo, "ILKERIN" changed to "Ilkerin Consulting", the data-governance article re-filed under Technology and Data, and fake headings and lists (bold paragraphs, one-item lists, "•" lines) turned into real H2/H3/H4 headings and lists.
- [x] `/insights`: featured latest article plus grid, category filter chips. `/insights/category/[slug]` for each category. `/insights/[slug]`: header with categories, date, reading time and author (placeholder team members are never shown as authors), cover image, sanitised body, share links (LinkedIn, X, WhatsApp, email; no tracking scripts), related articles, CTA.
- [x] Article JSON-LD and Open Graph tags; canonical URLs.
- [x] All article and category pages prerendered with `generateStaticParams`; data cached with tags (`posts`, `post:<slug>`, `categories`, `testimonials`, `clients`) so the dashboard can refresh pages instantly on save (wired up in M6). Hourly refresh as a fallback.
- [x] Article HTML sanitised on render (allow-list of tags; external links open in a new tab with `noopener`).
- [x] Old WordPress URLs redirect permanently (moved up from M8): dated post URLs, the misspelt pricing slug, `/blog`, `/category/*`, `/about-us`, `/our-capabilities`, `/contacts`, `/contact-us`, `/portfolio/*`, and the demo/shop pages.
- [x] Checked in Chrome at 390px and 1440px: all Insights pages 200 with one H1, valid Article JSON-LD, no horizontal scroll, no broken images, no failed requests; every old URL lands on the right new page.
- [ ] Pagination: not needed yet (3 articles); add when there are more than about 12.
- [ ] Case study pages: tables are ready; `/case-studies` pages will be added once there is real content (M10).
- [ ] "Publishing a new post makes it visible within seconds" is tested in M6, when the dashboard can publish.

**Done when:** the 3 existing posts render from Supabase, and publishing a new post makes it visible within seconds.

## M6: Admin dashboard (email + password login) ⬜
**Login and security**
- [ ] `/admin/login` page in the Ilkerin branding: email and password (Supabase Auth `signInWithPassword`).
- [ ] "Forgot password" flow (reset email, then a `/admin/reset-password` page) and a change-password page in the dashboard.
- [ ] Public sign-up turned off in Supabase. New admins are invited from the dashboard (Admin role only).
- [ ] Every `/admin/*` route protected by middleware that refreshes the session, plus a server-side role check (`profiles.role`) on every action.
- [ ] Minimum password length of 10, Supabase leaked-password protection on, rate limit on login attempts.
- [ ] Optional: two-factor login with an authenticator app (Supabase MFA, TOTP).
- [ ] Admin routes set to `noindex` and excluded from the sitemap.

**Dashboard sections**
- [ ] **Overview:** new leads this week and month, consultation requests waiting for a reply, latest submissions, published post count.
- [ ] **Leads and consultations:** table with search and filters (type, status, service, date); detail view; change status, assign to a team member, add notes; export CSV.
- [ ] **Insights (blog):** list, create and edit posts (rich-text editor), draft, preview, publish or unpublish, cover image upload, category, author, SEO title and description.
- [ ] **Team:** add, edit, reorder, publish or hide team members; photo upload.
- [ ] **Testimonials, case studies and client logos:** add, edit, reorder, publish or hide.
- [ ] **Site settings:** phones, emails, address, social links, homepage hero text.
- [ ] **Users (Admin role only):** invite, change role, deactivate.
- [ ] **Activity log:** who changed what and when.
- [ ] Saving content revalidates the affected public pages straight away.
- [ ] Works on mobile, so leads can be checked from a phone.

**Done when:** a non-technical staff member can log in with email and password, publish a post, update the team page and handle a consultation request without developer help.

## M7: SEO, performance and accessibility ⬜
- [ ] Per-page `metadata` (titles in normal case, not ALL CAPS) and unique meta descriptions.
- [ ] Generated `sitemap.ts` and `robots.ts`; demo, shop and admin pages excluded.
- [ ] JSON-LD: Organization / ProfessionalService (Nairobi address, phone), Breadcrumbs, Article.
- [ ] Open Graph and Twitter images (generated with `next/og`).
- [ ] Correct heading hierarchy (one H1, then H2 and H3 in order).
- [ ] Lighthouse score of 95 or more for Performance, SEO, Accessibility and Best Practices on mobile.
- [ ] WCAG 2.1 AA: contrast, focus states, labelled form controls, alt text.
- [ ] Vercel Analytics and Speed Insights turned on.

**Done when:** Lighthouse and accessibility checks pass on the preview build.

## M8: Content migration, redirects and QA ⬜
- [x] Export the 3 posts and their images from the WP REST API into Supabase. Fix the `financila` slug typo and refile the data-compliance post under the right category. (Done in M5.)
- [ ] Re-check figures in the old posts before republishing (for example excise duty rates).
- [x] Permanent redirect map (done in M5, in `next.config.ts`). Most old URLs take two hops because Next.js strips the trailing slash first; both are permanent. Could be reduced to one hop later.
  - `/about-us/` → `/about`
  - `/our-capabilities/` → `/services`
  - `/contacts/`, `/contact-us` → `/contact`
  - `/blog/` → `/insights`
  - `/2024/08/02/navigating-taxes-for-digital-credit-providers/` → `/insights/navigating-taxes-for-digital-credit-providers`
  - `/2024/08/02/data-compliance-and-governance/` → `/insights/data-compliance-and-governance`
  - `/2024/06/23/pricing-for-digital-financila-products/` → `/insights/pricing-for-digital-financial-products`
  - `/category/:slug/` → `/insights/category/:slug`
  - `/portfolio/:slug/` → `/case-studies` (or `/services/corporate-finance`)
  - `/sample-page/`, `/corporate-3-*`, `/shop/`, `/cart/`, `/checkout/`, `/my-account/`, `/home` → `/`
- [ ] Link checker run with no broken links.
- [ ] Cross-browser and device testing; form tested from start to finish.
- [ ] Stakeholders approve the copy.

**Done when:** every old URL resolves (directly or through a redirect) and the stakeholders have signed off.

## M9: Launch (DNS cutover) and decommission WP ⬜
- [ ] Lower DNS TTL 24–48 hours before cutover.
- [ ] Add `ilkerinconsulting.com` and `www` in Vercel and pick one canonical host (redirect the other).
- [ ] Keep MX, SPF, DKIM and DMARC email records unchanged, and confirm that email still works after cutover.
- [ ] Switch Supabase and email services to production keys; set Auth site URL and redirect URLs (password reset, invites) to the production domain.
- [ ] Create the first Admin account(s) in production and test login and password reset.
- [ ] Take a full WordPress backup before cutover.
- [ ] Submit the new sitemap in Google Search Console and Bing Webmaster Tools.
- [ ] Watch 404s and form submissions for 2 weeks.
- [ ] Archive the WordPress backup, then cancel the old hosting.

**Done when:** the production domain serves the Next.js site, email still works and nothing regresses for 14 days.

## M10: Post-launch improvements ⬜
- [ ] Regular publishing schedule for Insights.
- [ ] Real case studies (anonymised if needed).
- [ ] Gated downloads (guides and checklists) that capture leads in Supabase.
- [ ] Newsletter sends.
- [ ] CRM sync for leads (for example Zoho CRM) through a Supabase webhook.
- [ ] Optional Swahili version.

---

## Changelog
| Date | Milestone | Note |
|---|---|---|
| 2026-11-30 | M0 | Audited the live WordPress site and wrote the rebuild plan. |
| 2026-11-30 | M0 ✅ | Decisions agreed: brand name "Ilkerin Consulting", keep the site's contact details and branding, our own consultation form, a team page, and an admin dashboard with email and password login. Brand guide taken from the live site (orange #F15A29, charcoal wordmark, Open Sans and Poppins). |
| 2026-11-30 | M1 🟡 | Project scaffolded (Next.js 16.4, Supabase SSR, Tailwind v4), first DB migration and seed, cached site-settings read, CI workflow, README. Build passes locally. Team content will use placeholders. Waiting on GitHub, Vercel and Supabase linking. |
| 2026-11-30 | M1 ✅ | Repo transferred to tuqueconsulting1 (public), Vercel deploying from `main`, Supabase migration and seed applied. Live page reads site settings from Supabase. |
| 2026-12-01 | M2 ✅ | Design system, header, footer and components merged (PR #1). |
| 2026-12-01 | M3 🟡 | All core pages built with copy from the current site, client logos, testimonials and a placeholder team. In review (PR #2). |
| 2026-12-01 | Infra | Supabase moved to a new account and project (`znrvpkyfbjhgxndpymmr`, eu-west-1); migrations and seed re-applied; Vercel reconnected. |
| 2026-12-01 | M3 ✅ | PR #2 merged. |
| 2026-12-01 | M4 🟡 | Contact and consultation forms saving to Supabase with spam protection and emails (pending Resend setup). In review (PR #3). |
| 2026-12-01 | M4 merged | PR #3 merged. Done once Resend is set up and a test email arrives. |
| 2026-12-01 | M5 🟡 | Insights on Supabase: 3 WordPress articles imported and cleaned, category pages, article pages with JSON-LD and share links; testimonials and client logos moved to the database; old URLs redirected. In review (PR #4). |
