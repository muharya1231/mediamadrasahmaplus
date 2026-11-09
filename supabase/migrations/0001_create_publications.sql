create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null check (char_length(description) between 1 and 5000),
  publication_type text not null check (publication_type in ('work', 'magazine_issue')),
  semester text null check (semester is null or char_length(semester) <= 100),
  theme text null check (theme is null or char_length(theme) <= 200),
  original_filename text not null check (char_length(original_filename) between 1 and 200),
  storage_bucket text not null default 'media-pdfs',
  storage_path text not null unique,
  mime_type text not null default 'application/pdf' check (mime_type = 'application/pdf'),
  file_size_bytes bigint not null check (file_size_bytes > 0),
  status text not null check (status in ('draft', 'published')),
  published_at timestamptz null,
  check ((status = 'published') = (published_at is not null)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists publications_status_published_at_idx
  on public.publications (status, published_at desc);

create index if not exists publications_type_status_idx
  on public.publications (publication_type, status);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists publications_set_updated_at on public.publications;
create trigger publications_set_updated_at
before update on public.publications
for each row execute function public.set_updated_at();
