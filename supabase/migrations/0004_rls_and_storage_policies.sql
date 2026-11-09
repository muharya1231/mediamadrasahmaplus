alter table public.publications enable row level security;
alter table public.upload_intents enable row level security;
alter table public.admin_login_attempts enable row level security;

drop policy if exists publications_read_published on public.publications;
create policy publications_read_published
  on public.publications
  for select
  to anon, authenticated
  using (status = 'published');

revoke all on table public.publications from anon, authenticated;
grant select (
  id,
  title,
  slug,
  description,
  publication_type,
  semester,
  theme,
  status,
  published_at,
  created_at,
  updated_at
) on table public.publications to anon, authenticated;

revoke all on table public.upload_intents from anon, authenticated;
revoke all on table public.admin_login_attempts from anon, authenticated;
grant all on table public.publications to service_role;
grant all on table public.upload_intents to service_role;
grant all on table public.admin_login_attempts to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media-pdfs', 'media-pdfs', false, 52428800, array['application/pdf'])
on conflict (id) do update
set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
