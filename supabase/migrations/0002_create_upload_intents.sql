create table if not exists public.upload_intents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null check (char_length(description) between 1 and 5000),
  publication_type text not null check (publication_type in ('work', 'magazine_issue')),
  semester text null check (semester is null or char_length(semester) <= 100),
  theme text null check (theme is null or char_length(theme) <= 200),
  original_filename text not null check (char_length(original_filename) between 1 and 200),
  storage_bucket text not null default 'media-pdfs',
  storage_path text not null unique,
  mime_type text not null default 'application/pdf' check (mime_type = 'application/pdf'),
  file_size_bytes bigint not null check (file_size_bytes > 0),
  desired_status text not null check (desired_status in ('draft', 'published')),
  status text not null check (status in ('pending', 'completed', 'failed', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz null
);

create index if not exists upload_intents_status_expiry_idx
  on public.upload_intents (status, expires_at);

create unique index if not exists upload_intents_pending_slug_idx
  on public.upload_intents (slug)
  where status = 'pending';
