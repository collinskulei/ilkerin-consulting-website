-- Deleting a user who once saved site settings failed, because
-- site_settings.updated_by referenced auth.users without an ON DELETE rule.
alter table public.site_settings
  drop constraint if exists site_settings_updated_by_fkey,
  add constraint site_settings_updated_by_fkey
    foreign key (updated_by) references auth.users (id) on delete set null;
