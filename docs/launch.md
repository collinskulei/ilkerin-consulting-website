# Launch runbook: moving ilkerinconsulting.com to the new site

This moves the website from WordPress (Truehost cPanel) to Vercel **without touching email**.
Allow about 30 minutes on launch day, plus a short email step 1–2 days before.

Check progress at any point with:

```sh
npm run check:launch                                             # the live domain
npm run check:launch -- https://ilkerin-consulting-website-1.vercel.app   # dry run on Vercel
```

## Why email needs a step first

Email for `@ilkerinconsulting.com` is received and sent by the same Truehost server that runs
WordPress (`102.212.246.83`), and the DNS currently points email at the website's address:

| Record | Today | Problem after the website moves |
|---|---|---|
| MX | `ilkerinconsulting.com` | Incoming email would go to Vercel and be lost |
| `mail` | alias (CNAME) of `ilkerinconsulting.com` | Mail apps using `mail.ilkerinconsulting.com` would stop connecting |
| SPF | `v=spf1 +a +mx include:_spf.truehostcloud.com ~all` | `+a` and `+mx` would name Vercel, not the mail server; with the strict DMARC policy (`p=quarantine`, `aspf=s`), the firm's own email would land in spam |

DNS is managed at Truehost (nameservers `ns1.cloudoon.com` etc.), in cPanel → **Zone Editor**.
Records are cached for up to 4 hours (TTL 14400).

## 1–2 days before: email and TTL (no visible change)

1. **Back up WordPress:** cPanel → Backup → *Download a Full Account Backup*, or a plugin such as
   UpdraftPlus. Keep a copy off the server (Zoho WorkDrive or Google Drive).
2. In **Zone Editor**:
   - Replace the `mail` CNAME with an **A record**: `mail` → `102.212.246.83`.
   - Change the **MX** record to priority `0`, destination `mail.ilkerinconsulting.com`.
   - Change the **SPF** TXT record to:
     `v=spf1 ip4:102.212.246.83 +mx include:_spf.truehostcloud.com ~all`
   - Lower the TTL of the `@` A record and the `www` record to `300` (5 minutes).
   - Leave `webmail`, `cpanel`, `autodiscover`, `autoconfig`, `ftp` and `_dmarc` as they are.
3. Recommended: cPanel → **Email Deliverability** → enable **DKIM** for the domain (no DKIM key is published today).
4. Make sure everyone's mail app uses `mail.ilkerinconsulting.com` as the incoming and outgoing
   server, not `ilkerinconsulting.com`. Webmail (`webmail.ilkerinconsulting.com`) is unaffected.
5. Wait 4 hours, then run `npm run check:launch`. All **Email DNS** checks must pass.
   Send a test email to and from an `@ilkerinconsulting.com` address (including from Gmail) and
   check it arrives and isn't in spam.

## Before launch day: production setup

- **Vercel → Settings → Environment Variables (Production):**
  - `NEXT_PUBLIC_SITE_URL` = `https://ilkerinconsulting.com` (already correct: the dry run passes).
  - `SUPABASE_SECRET_KEY` (or the integration's `SUPABASE_SERVICE_ROLE_KEY`).
  - `RESEND_API_KEY`, `LEADS_FROM_EMAIL`, `LEADS_NOTIFY_EMAIL`.
  - Optional: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `LEADS_IP_SALT`.
- **Resend:** verify the domain. Resend's records (`send.` and `resend._domainkey`) go on
  subdomains, so they don't conflict with the Truehost email records.
- **Supabase → Authentication:**
  - Turn off "Allow new users to sign up".
  - Minimum password length 10; leaked-password protection on if the plan has it.
  - URL Configuration: Site URL `https://ilkerinconsulting.com`; Redirect URLs
    `https://ilkerinconsulting.com/admin/auth/confirm` and `https://*.vercel.app/admin/auth/confirm`.
- **First admin:** until launch, the domain still shows WordPress, so open the link on the Vercel address:
  `node scripts/create-admin.mjs you@ilkerinconsulting.com "Your Name" https://ilkerin-consulting-website-1.vercel.app`
  (see the README). Invite other staff from the dashboard after launch, so their links open on the real domain.
- **Content:** final copy approved, team placeholders replaced, privacy policy reviewed.

## Launch day

1. **Vercel → Settings → Domains:** add `ilkerinconsulting.com` and `www.ilkerinconsulting.com`.
   Set `www` to **redirect (308) to `ilkerinconsulting.com`**. The bare domain is the main
   address; every canonical URL, the sitemap and the feed use it.
2. **Zone Editor** at Truehost, using the values Vercel shows on the Domains page (usually):
   - `@` A record: `102.212.246.83` → Vercel's IP (e.g. `76.76.21.21`).
   - `www`: CNAME `ilkerinconsulting.com` → Vercel's CNAME (e.g. `cname.vercel-dns.com`).
   - Change **nothing else**.
3. Wait for Vercel to show both domains as valid and issue certificates (usually minutes).
4. Run `npm run check:launch`. Every check should pass.
5. Manual checks:
   - Send a contact form and book a consultation: both arrive in the dashboard and by email.
   - Log in to `/admin`, request a password reset, and check the link opens on `ilkerinconsulting.com`.
   - Send and receive an email on an `@ilkerinconsulting.com` address.

**Rollback:** set the `@` A record back to `102.212.246.83` and `www` back to a CNAME of
`ilkerinconsulting.com`. With a 5-minute TTL, WordPress is back within minutes. Email is unaffected either way.

## After launch

- **Google Search Console:** add the domain property (a TXT record in Zone Editor), submit
  `https://ilkerinconsulting.com/sitemap.xml`, and use URL Inspection on the home page and an article.
  **Bing Webmaster Tools:** import from Search Console.
- **Google Business Profile:** check that the website link is `https://ilkerinconsulting.com`.
- **Vercel:** turn on Web Analytics and Speed Insights; then check Lighthouse on
  [PageSpeed Insights](https://pagespeed.web.dev/).
- **For 14 days:**
  - Check Search Console → Pages for 404s.
  - Check Vercel → Logs for errors.
  - Check the dashboard → Leads, so no enquiry goes unanswered.
- Raise the DNS TTLs back to `14400`.

## The old hosting

**Don't cancel the Truehost plan while it still hosts the firm's email.** Once launch has been
stable for 14 days:

1. Keep the WordPress backup (step 1) in at least two places.
2. Delete the WordPress files and database in cPanel, so the old site can't be hacked and used to
   send spam from the mail server.
3. Either keep Truehost as an email-only plan, or move email to another provider (Zoho Mail,
   Google Workspace or Microsoft 365) as a separate project. Moving email means new MX, SPF and
   DKIM records and migrating the mailboxes.
