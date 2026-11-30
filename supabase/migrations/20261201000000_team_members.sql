-- M3: team members for the /team page (managed from the dashboard in M6).

create table public.team_members (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  role            text not null,
  bio             text,
  photo_url       text,
  email           text,
  linkedin_url    text,
  sort_order      integer not null default 0,
  is_published    boolean not null default true,
  -- true for the placeholder rows below; replace them with real people in the dashboard
  is_placeholder  boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index team_members_sort_idx on public.team_members (sort_order, name);

create trigger team_members_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

alter table public.team_members enable row level security;

create policy "Public reads published team members"
  on public.team_members for select
  to anon, authenticated
  using (is_published or public.is_staff());

create policy "Staff insert team members"
  on public.team_members for insert
  to authenticated
  with check (public.is_staff());

create policy "Staff update team members"
  on public.team_members for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "Staff delete team members"
  on public.team_members for delete
  to authenticated
  using (public.is_staff());

-- Placeholder team until real bios and photos are supplied.
-- Kept in the migration (not seed.sql) so they appear in production automatically.
insert into public.team_members (name, role, bio, sort_order, is_placeholder) values
  ('Team Member Name', 'Managing Partner',
   'Placeholder bio. Leads client engagements across tax, compliance and corporate finance for financial institutions.', 10, true),
  ('Team Member Name', 'Head of Tax and Compliance',
   'Placeholder bio. Advises banks and digital lenders on tax, AML/CTF and regulatory reporting.', 20, true),
  ('Team Member Name', 'Head of Corporate Finance',
   'Placeholder bio. Supports licensing, capital raising, due diligence and financial modelling.', 30, true),
  ('Team Member Name', 'Head of Technology and Data',
   'Placeholder bio. Runs ICT audits, cybersecurity assurance and data governance projects.', 40, true),
  ('Team Member Name', 'Lead, People Development',
   'Placeholder bio. Designs board, governance and workplace wellness programmes.', 50, true),
  ('Team Member Name', 'Senior Consultant',
   'Placeholder bio. Delivers compliance reviews and training for financial-sector clients.', 60, true);
