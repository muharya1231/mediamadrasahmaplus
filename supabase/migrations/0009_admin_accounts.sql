create table if not exists public.admin_accounts (
  id uuid primary key default gen_random_uuid(),
  username_hash text not null
    check (username_hash like '$argon2id$%' and char_length(username_hash) <= 512),
  username_lookup_hash text not null unique
    check (username_lookup_hash ~ '^[a-f0-9]{64}$'),
  username_encrypted text not null
    check (char_length(username_encrypted) <= 2048),
  password_hash text not null
    check (password_hash like '$argon2id$%' and char_length(password_hash) <= 512),
  is_active boolean not null default true,
  session_version integer not null default 1 check (session_version > 0),
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists admin_accounts_created_at_idx
  on public.admin_accounts (created_at desc);

create or replace function public.bump_admin_account_session_version()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = pg_catalog.clock_timestamp();
  if new.is_active is distinct from old.is_active
     or new.password_hash is distinct from old.password_hash then
    new.session_version = old.session_version + 1;
  else
    new.session_version = old.session_version;
  end if;
  return new;
end;
$$;

drop trigger if exists admin_accounts_bump_session_version on public.admin_accounts;
create trigger admin_accounts_bump_session_version
before update on public.admin_accounts
for each row execute function public.bump_admin_account_session_version();

alter table public.admin_accounts enable row level security;

revoke all on table public.admin_accounts from public, anon, authenticated, service_role;
grant select, insert, update on table public.admin_accounts to service_role;
revoke all on function public.bump_admin_account_session_version()
  from public, anon, authenticated, service_role;
