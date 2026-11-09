insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media-pdfs', 'media-pdfs', false, 104857600, array['application/pdf'])
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
