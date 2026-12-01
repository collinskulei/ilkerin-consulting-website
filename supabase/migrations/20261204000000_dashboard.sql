-- M6: admin dashboard support.
--   * profiles.email (so the dashboard can show and assign users without the admin API)
--   * a guard so the last active admin can't be demoted or deactivated
--   * activity_log, written by triggers so every change is recorded no matter
--     which screen (or script) made it

-- ---------------------------------------------------------------------------
-- profiles.email
-- ---------------------------------------------------------------------------
alter table public.profiles add column email text;

update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), new.email), new.email);
  return new;
end;
$$;

-- Keep the copy in sync if a user's email changes in Auth.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- ---------------------------------------------------------------------------
-- Never leave the dashboard without an active admin
-- ---------------------------------------------------------------------------
create or replace function public.protect_last_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'admin' and old.is_active
     and (new.role <> 'admin' or not new.is_active)
     and not exists (
       select 1 from public.profiles
       where id <> old.id and role = 'admin' and is_active
     )
  then
    raise exception 'last_admin' using errcode = 'P0001',
      hint = 'Make another user an admin first.';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_last_admin
  before update on public.profiles
  for each row execute function public.protect_last_admin();

-- ---------------------------------------------------------------------------
-- Activity log
-- ---------------------------------------------------------------------------
create table public.activity_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references auth.users (id) on delete set null,
  actor_name  text,                 -- kept so the log still reads well if the user is deleted
  action      text not null check (action in ('created', 'updated', 'deleted')),
  entity      text not null,        -- table name, e.g. 'posts'
  entity_id   text,
  label       text,                 -- human label, e.g. the post title
  changes     text[] not null default '{}', -- names of the columns that changed
  created_at  timestamptz not null default now()
);

create index activity_log_created_idx on public.activity_log (created_at desc);
create index activity_log_entity_idx on public.activity_log (entity, entity_id);

alter table public.activity_log enable row level security;

-- Read-only for staff; rows are only ever written by the trigger below.
create policy "Staff read activity" on public.activity_log
  for select to authenticated
  using (public.is_staff());

create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor   uuid := auth.uid();
  rec     jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  changed text[] := '{}';
  k       text;
begin
  if tg_op = 'UPDATE' then
    for k in select jsonb_object_keys(rec) loop
      if k not in ('updated_at', 'updated_by')
         and (to_jsonb(old) -> k) is distinct from (rec -> k) then
        changed := changed || k;
      end if;
    end loop;
    if cardinality(changed) = 0 then
      return new;  -- nothing meaningful changed
    end if;
  end if;

  insert into public.activity_log (actor_id, actor_name, action, entity, entity_id, label, changes)
  values (
    actor,
    coalesce(
      (select coalesce(p.full_name, p.email) from public.profiles p where p.id = actor),
      'System'
    ),
    case tg_op when 'INSERT' then 'created' when 'UPDATE' then 'updated' else 'deleted' end,
    tg_table_name,
    rec ->> 'id',
    left(coalesce(rec ->> 'title', rec ->> 'name', rec ->> 'full_name', rec ->> 'company_name', rec ->> 'email'), 200),
    changed
  );

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger posts_activity        after insert or update or delete on public.posts
  for each row execute function public.log_activity();
create trigger case_studies_activity after insert or update or delete on public.case_studies
  for each row execute function public.log_activity();
create trigger testimonials_activity after insert or update or delete on public.testimonials
  for each row execute function public.log_activity();
create trigger clients_activity      after insert or update or delete on public.clients
  for each row execute function public.log_activity();
create trigger team_members_activity after insert or update or delete on public.team_members
  for each row execute function public.log_activity();
create trigger categories_activity   after insert or update or delete on public.categories
  for each row execute function public.log_activity();
create trigger site_settings_activity after update on public.site_settings
  for each row execute function public.log_activity();
-- Leads: log staff changes (status, assignee, notes), not every public submission.
create trigger leads_activity        after update or delete on public.leads
  for each row execute function public.log_activity();
create trigger profiles_activity     after update on public.profiles
  for each row execute function public.log_activity();
