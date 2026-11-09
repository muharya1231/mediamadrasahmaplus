create table if not exists public.admin_login_attempts (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null unique,
  identifier_hash text not null check (identifier_hash ~ '^[a-f0-9]{64}$'),
  attempted_at timestamptz not null default now(),
  succeeded boolean not null default false
);

create index if not exists admin_login_attempts_identifier_time_idx
  on public.admin_login_attempts (identifier_hash, attempted_at desc)
  where succeeded = false;

create or replace function public.begin_admin_login_attempt(
  p_identifier_hash text,
  p_max_attempts integer,
  p_window_seconds integer
)
returns table(attempt_id uuid, allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  v_attempts integer;
  v_oldest_attempt timestamptz;
  v_attempt_id uuid;
  v_now timestamptz := clock_timestamp();
begin
  if p_identifier_hash !~ '^[a-f0-9]{64}$'
    or p_max_attempts < 1 or p_max_attempts > 20
    or p_window_seconds < 60 or p_window_seconds > 3600 then
    raise exception using errcode = '22023', message = 'invalid_rate_limit_arguments';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_identifier_hash, 0));

  delete from public.admin_login_attempts a
  where a.identifier_hash = p_identifier_hash
    and a.attempted_at < v_now - interval '7 days';

  select count(*)::integer, min(a.attempted_at)
    into v_attempts, v_oldest_attempt
  from public.admin_login_attempts a
  where a.identifier_hash = p_identifier_hash
    and not a.succeeded
    and a.attempted_at > v_now - make_interval(secs => p_window_seconds);

  if v_attempts >= p_max_attempts then
    return query
      select null::uuid, false,
        greatest(1, ceil(extract(epoch from (v_oldest_attempt + make_interval(secs => p_window_seconds) - v_now)))::integer);
    return;
  end if;

  v_attempt_id := gen_random_uuid();
  insert into public.admin_login_attempts (attempt_id, identifier_hash, attempted_at, succeeded)
  values (v_attempt_id, p_identifier_hash, v_now, false);

  return query select v_attempt_id, true, 0;
end;
$$;

create or replace function public.finish_admin_login_attempt(
  p_attempt_id uuid,
  p_succeeded boolean
)
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  v_identifier_hash text;
begin
  select a.identifier_hash into v_identifier_hash
  from public.admin_login_attempts a
  where a.attempt_id = p_attempt_id
  for update;

  if v_identifier_hash is null then
    raise exception using errcode = 'P0002', message = 'login_attempt_not_found';
  end if;

  if p_succeeded then
    update public.admin_login_attempts
      set succeeded = true
    where identifier_hash = v_identifier_hash
      and not succeeded;
  else
    update public.admin_login_attempts
      set attempted_at = clock_timestamp()
    where attempt_id = p_attempt_id
      and not succeeded;
  end if;
end;
$$;

revoke all on function public.begin_admin_login_attempt(text, integer, integer) from public, anon, authenticated;
revoke all on function public.finish_admin_login_attempt(uuid, boolean) from public, anon, authenticated;
grant execute on function public.begin_admin_login_attempt(text, integer, integer) to service_role;
grant execute on function public.finish_admin_login_attempt(uuid, boolean) to service_role;
