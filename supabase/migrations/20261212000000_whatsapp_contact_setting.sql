create table if not exists public.whatsapp_settings (
  singleton boolean primary key default true check (singleton),
  phone_number text not null default '',
  is_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint whatsapp_settings_phone_format check (
    phone_number = '' or phone_number ~ '^[1-9][0-9]{7,14}$'
  ),
  constraint whatsapp_settings_enabled_phone check (
    not is_enabled or phone_number ~ '^[1-9][0-9]{7,14}$'
  )
);

insert into public.whatsapp_settings (singleton, phone_number, is_enabled)
values (true, '', false)
on conflict (singleton) do nothing;

alter table public.whatsapp_settings enable row level security;

drop policy if exists "read enabled WhatsApp contact or admin setting" on public.whatsapp_settings;
create policy "read enabled WhatsApp contact or admin setting"
on public.whatsapp_settings for select to anon, authenticated
using (is_enabled or (select public.is_admin()));

drop policy if exists "admins update WhatsApp contact" on public.whatsapp_settings;
create policy "admins update WhatsApp contact"
on public.whatsapp_settings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

revoke all on public.whatsapp_settings from anon, authenticated;
grant select on public.whatsapp_settings to anon, authenticated;
grant update on public.whatsapp_settings to authenticated;

drop trigger if exists whatsapp_settings_set_updated_at on public.whatsapp_settings;
create trigger whatsapp_settings_set_updated_at
before update on public.whatsapp_settings
for each row execute function public.set_updated_at();