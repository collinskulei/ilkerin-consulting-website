-- M1: base schema — admin profiles + site settings.
-- Later milestones add leads (M4), content tables (M5) and dashboard tables (M6).

-- ---------------------------------------------------------------------------
-- Roles & profiles
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('admin', 'editor');

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        public.app_role not null default 'editor',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'Dashboard users. Public sign-up is disabled; users are invited.';

-- Create a profile automatically when an auth user is created (invite or manual).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Role helpers used by RLS policies (security definer avoids recursive RLS on profiles).
create or replace function public.current_role_is(required public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active
      and p.role = any (required)
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$ select public.current_role_is(array['admin']::public.app_role[]) $$;

create or replace function public.is_staff()
returns boolean
language sql
stable
as $$ select public.current_role_is(array['admin', 'editor']::public.app_role[]) $$;

-- updated_at maintenance
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users read own profile; staff read all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or public.is_staff());

create policy "Admins update profiles"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Site settings (single row) — contact details, socials, hero copy
-- ---------------------------------------------------------------------------
create table public.site_settings (
  id            smallint primary key default 1 check (id = 1),
  company_name  text not null default 'Ilkerin Consulting',
  tagline       text,
  primary_phone text,
  phones        text[] not null default '{}',
  primary_email text,
  emails        text[] not null default '{}',
  address       text,
  map_url       text,
  social_links  jsonb not null default '{}'::jsonb,
  hero_title    text,
  hero_subtitle text,
  updated_at    timestamptz not null default now(),
  updated_by    uuid references auth.users (id)
);

create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

create policy "Anyone can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Admins update site settings"
  on public.site_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
