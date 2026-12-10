insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('order-exports', 'order-exports', false, 52428800, array['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admins read shared order export" on storage.objects;
create policy "admins read shared order export"
on storage.objects for select to authenticated
using (bucket_id = 'order-exports' and (select public.is_admin()));

drop policy if exists "admins delete shared order export" on storage.objects;
create policy "admins delete shared order export"
on storage.objects for delete to authenticated
using (bucket_id = 'order-exports' and (select public.is_admin()));