-- M4: leads from the contact and free-consultation forms.
-- The public never touches the table directly: forms call submit_lead(),
-- which re-validates, rate-limits and inserts. Staff read/update via RLS.

create type public.lead_type as enum ('contact', 'consultation');
create type public.lead_status as enum ('new', 'contacted', 'scheduled', 'won', 'lost', 'spam');
create type public.meeting_mode as enum ('in_person', 'video', 'phone');

create table public.leads (
  id               uuid primary key default gen_random_uuid(),
  type             public.lead_type not null,
  status           public.lead_status not null default 'new',

  name             text not null check (char_length(name) between 2 and 120),
  email            text not null check (char_length(email) between 5 and 254 and email like '%_@_%._%'),
  phone            text check (char_length(phone) <= 40),
  company          text check (char_length(company) <= 160),
  job_title        text check (char_length(job_title) <= 120),
  service_interest text check (char_length(service_interest) <= 60),
  message          text check (char_length(message) <= 5000),

  -- consultation requests
  preferred_date   date,
  preferred_time   text check (preferred_time in ('morning', 'afternoon', 'late_afternoon')),
  meeting_mode     public.meeting_mode,

  consent          boolean not null default false,

  -- attribution
  source_page      text check (char_length(source_page) <= 300),
  referrer         text check (char_length(referrer) <= 500),
  utm_source       text check (char_length(utm_source) <= 120),
  utm_medium       text check (char_length(utm_medium) <= 120),
  utm_campaign     text check (char_length(utm_campaign) <= 120),
  utm_term         text check (char_length(utm_term) <= 120),
  utm_content      text check (char_length(utm_content) <= 120),

  -- abuse control (salted hash, never the raw IP)
  ip_hash          text check (char_length(ip_hash) <= 128),
  user_agent       text check (char_length(user_agent) <= 400),

  -- dashboard (M6)
  assigned_to      uuid references auth.users (id) on delete set null,
  notes            text,

  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index leads_created_idx on public.leads (created_at desc);
create index leads_status_idx on public.leads (status, created_at desc);
create index leads_ip_recent_idx on public.leads (ip_hash, created_at desc);

create trigger leads_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

alter table public.leads enable row level security;

-- No anon policies at all: the only public path is submit_lead().
create policy "Staff read leads"
  on public.leads for select
  to authenticated
  using (public.is_staff());

create policy "Staff update leads"
  on public.leads for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "Admins delete leads"
  on public.leads for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- submit_lead: the single public entry point
-- ---------------------------------------------------------------------------
create or replace function public.submit_lead(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_type   public.lead_type := (payload ->> 'type')::public.lead_type;
  v_ip     text := nullif(payload ->> 'ip_hash', '');
  v_recent integer;
  v_id     uuid;
begin
  -- Rate limit: max 5 submissions per IP hash in 10 minutes.
  if v_ip is not null then
    select count(*) into v_recent
    from public.leads
    where ip_hash = v_ip and created_at > now() - interval '10 minutes';
    if v_recent >= 5 then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
  end if;

  if coalesce((payload ->> 'consent')::boolean, false) is not true then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;

  if v_type = 'consultation' and (payload ->> 'preferred_date') is not null
     and (payload ->> 'preferred_date')::date < (now() at time zone 'Africa/Nairobi')::date then
    raise exception 'date_in_past' using errcode = 'P0001';
  end if;

  insert into public.leads (
    type, name, email, phone, company, job_title, service_interest, message,
    preferred_date, preferred_time, meeting_mode, consent,
    source_page, referrer, utm_source, utm_medium, utm_campaign, utm_term, utm_content,
    ip_hash, user_agent
  ) values (
    v_type,
    btrim(payload ->> 'name'),
    lower(btrim(payload ->> 'email')),
    nullif(btrim(payload ->> 'phone'), ''),
    nullif(btrim(payload ->> 'company'), ''),
    nullif(btrim(payload ->> 'job_title'), ''),
    nullif(payload ->> 'service_interest', ''),
    nullif(btrim(payload ->> 'message'), ''),
    nullif(payload ->> 'preferred_date', '')::date,
    nullif(payload ->> 'preferred_time', ''),
    nullif(payload ->> 'meeting_mode', '')::public.meeting_mode,
    true,
    left(payload ->> 'source_page', 300),
    left(payload ->> 'referrer', 500),
    left(payload ->> 'utm_source', 120),
    left(payload ->> 'utm_medium', 120),
    left(payload ->> 'utm_campaign', 120),
    left(payload ->> 'utm_term', 120),
    left(payload ->> 'utm_content', 120),
    v_ip,
    left(payload ->> 'user_agent', 400)
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_lead(jsonb) from public;
grant execute on function public.submit_lead(jsonb) to anon, authenticated;
