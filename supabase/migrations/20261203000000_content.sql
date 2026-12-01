-- M5: Insights (blog), case studies, testimonials, client logos, media storage.
-- Public reads published rows; staff (admin/editor) manage everything in M6.

create type public.publish_status as enum ('draft', 'published');

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null,
  description text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Posts
-- ---------------------------------------------------------------------------
create table public.posts (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null check (char_length(title) between 3 and 200),
  excerpt          text check (char_length(excerpt) <= 400),
  body_html        text not null default '',
  cover_image_url  text,
  cover_image_alt  text,
  author_id        uuid references public.team_members (id) on delete set null,
  status           public.publish_status not null default 'draft',
  published_at     timestamptz,
  seo_title        text check (char_length(seo_title) <= 70),
  seo_description  text check (char_length(seo_description) <= 170),
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint published_needs_date check (status = 'draft' or published_at is not null)
);

create index posts_published_idx on public.posts (status, published_at desc);

create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

create table public.post_categories (
  post_id     uuid not null references public.posts (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (post_id, category_id)
);

create index post_categories_category_idx on public.post_categories (category_id);

-- ---------------------------------------------------------------------------
-- Case studies
-- ---------------------------------------------------------------------------
create table public.case_studies (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null,
  client_name      text,           -- may be anonymised, e.g. "A tier-2 bank"
  industry_slug    text,           -- matches industries in src/content/site.ts
  service_slug     text,           -- matches services in src/content/site.ts
  summary          text check (char_length(summary) <= 400),
  body_html        text not null default '',
  cover_image_url  text,
  cover_image_alt  text,
  status           public.publish_status not null default 'draft',
  published_at     timestamptz,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint case_published_needs_date check (status = 'draft' or published_at is not null)
);

create trigger case_studies_updated_at before update on public.case_studies
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Testimonials and client logos
-- ---------------------------------------------------------------------------
create table public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  quote        text not null check (char_length(quote) between 10 and 1000),
  name         text not null,
  role         text,
  company      text,
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

create table public.clients (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  logo_url     text not null,      -- /clients/x.jpg (bundled) or a Supabase Storage URL
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.categories      enable row level security;
alter table public.posts           enable row level security;
alter table public.post_categories enable row level security;
alter table public.case_studies    enable row level security;
alter table public.testimonials    enable row level security;
alter table public.clients         enable row level security;

create policy "Public reads categories" on public.categories
  for select to anon, authenticated using (true);
create policy "Staff manage categories" on public.categories
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public reads published posts" on public.posts
  for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or public.is_staff());
create policy "Staff manage posts" on public.posts
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public reads categories of visible posts" on public.post_categories
  for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id
                 and ((p.status = 'published' and p.published_at <= now()) or public.is_staff())));
create policy "Staff manage post categories" on public.post_categories
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public reads published case studies" on public.case_studies
  for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or public.is_staff());
create policy "Staff manage case studies" on public.case_studies
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public reads published testimonials" on public.testimonials
  for select to anon, authenticated using (is_published or public.is_staff());
create policy "Staff manage testimonials" on public.testimonials
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Public reads published clients" on public.clients
  for select to anon, authenticated using (is_published or public.is_staff());
create policy "Staff manage clients" on public.clients
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Storage: public "media" bucket (cover images, team photos, logos)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'])
on conflict (id) do nothing;

create policy "Public reads media" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');
create policy "Staff upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_staff());
create policy "Staff update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_staff());
create policy "Staff delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_staff());

-- ---------------------------------------------------------------------------
-- Initial content (from the current website)
-- ---------------------------------------------------------------------------
insert into public.categories (slug, name, sort_order) values
  ('tax-and-compliance', 'Tax and Compliance', 10),
  ('digital-credit-providers', 'Digital Credit Providers', 20),
  ('technology-and-data', 'Technology and Data', 30);

insert into public.testimonials (quote, name, company, sort_order) values
  ('The Ilkerin team provided exceptional support during our recent regulatory compliance review. Their deep knowledge of the financial sector and personalized approach made the process seamless. We''re confident in our compliance strategy and appreciate the ongoing support they provide.',
   'Kevin Omondi', 'Watu Credit Limited', 10),
  ('Partnering with Ilkerin for our data governance needs was one of the best decisions we made. Their team guided us through every step, ensuring compliance and enhancing our data security. We now have a robust data management framework that aligns perfectly with our operational goals.',
   'Mary Njeri', 'Aventus Technologies Limited', 20),
  ('Ilkerin''s expertise in corporate finance advisory has been instrumental in our growth. Their strategic insights and meticulous approach helped us secure the right funding and streamline our operations. We''re now better positioned to scale our business and achieve our long-term goals.',
   'John Mwangi', 'Fincorp Credit Limited', 30);

insert into public.clients (name, logo_url, sort_order) values
  ('Watu', '/clients/watu.jpg', 10),
  ('NSSF', '/clients/nssf.jpg', 20),
  ('Public Service Superannuation Fund', '/clients/pssf.png', 30),
  ('United Nations Joint Staff Pension Fund', '/clients/unjspf.jpg', 40),
  ('Agricultural Finance Corporation', '/clients/afc.jpg', 50),
  ('Fincorp Credit', '/clients/fincorp-credit.jpg', 60),
  ('Aventus Technologies', '/clients/aventus.jpg', 70),
  ('Bamba', '/clients/bamba.jpg', 80),
  ('Oye', '/clients/oye.jpg', 90),
  ('OYA Micro-Credit Kenya', '/clients/oya-microcredit.png', 100),
  ('Girls First Finance', '/clients/girls-first-finance.jpg', 110),
  ('Digivante Africa', '/clients/digivante-africa.jpg', 120),
  ('Afrinet Global', '/clients/afrinet-global.jpg', 130),
  ('Liaison Group', '/clients/liaison-group.jpg', 140),
  ('Wintara', '/clients/wintara.jpg', 150),
  ('County Government of Kajiado', '/clients/kajiado-county.png', 160),
  ('Kenya Utalii College', '/clients/kenya-utalii-college.jpg', 170),
  ('Lonza', '/clients/lonza.jpg', 180),
  ('GLAD', '/clients/glad.jpg', 190),
  ('MO', '/clients/mo.jpg', 200);
