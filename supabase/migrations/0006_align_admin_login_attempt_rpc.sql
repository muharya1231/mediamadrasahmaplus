alter table public.admin_login_attempts
  add column if not exists completed_at timestamptz;

alter table public.admin_login_attempts
  drop constraint if exists admin_login_attempts_attempt_id_key;

create unique index if not exists admin_login_attempts_attempt_id_identifier_hash_key
  on public.admin_login_attempts (attempt_id, identifier_hash);

create index if not exists admin_login_attempts_attempted_at_idx
  on public.admin_login_attempts (attempted_at);

create or replace function public.begin_admin_login_attempt(
  p_identifier_hashes text[]
)
returns table(allowed boolean, retry_after_seconds integer, attempt_id uuid)
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  v_hash text;
  v_blocked boolean;
  v_retry_after integer;
  v_attempt_id uuid;
begin
  if p_identifier_hashes is null
     or pg_catalog.cardinality(p_identifier_hashes) not between 1 and 4
     or exists (
       select 1
         from pg_catalog.unnest(p_identifier_hashes) as identifiers(value)
        where value !~ '^[0-9a-f]{64}$'
     ) then
    raise exception using errcode = '22023', message = 'invalid_identifier_hashes';
  end if;

  for v_hash in
    select distinct identifiers.value
      from pg_catalog.unnest(p_identifier_hashes) as identifiers(value)
     order by identifiers.value
  loop
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_hash, 0)
    );
  end loop;

  delete from public.admin_login_attempts
   where attempted_at < pg_catalog.clock_timestamp() - interval '1 day';

  with failures as (
    select identifier_hash, attempted_at
      from public.admin_login_attempts
     where identifier_hash = any(p_identifier_hashes)
       and succeeded = false
       and attempted_at >= pg_catalog.clock_timestamp() - interval '15 minutes'
  ),
  counts as (
    select identifier_hash,
           pg_catalog.count(*) as failure_count,
           (pg_catalog.array_agg(attempted_at order by attempted_at))[5]
             as threshold_attempted_at
      from failures
     group by identifier_hash
  )
  select coalesce(pg_catalog.bool_or(failure_count >= 5), false),
         coalesce(
           greatest(
             1,
             pg_catalog.ceil(
               extract(
                 epoch from (
                   (pg_catalog.max(threshold_attempted_at)
                     filter (where failure_count >= 5))
                   + interval '15 minutes'
                   - pg_catalog.clock_timestamp()
                 )
               )
             )::integer
           ),
           1
         )
    into v_blocked, v_retry_after
    from counts;

  if v_blocked then
    return query select false, v_retry_after, null::uuid;
    return;
  end if;

  v_attempt_id := pg_catalog.gen_random_uuid();
  insert into public.admin_login_attempts (attempt_id, identifier_hash)
  select v_attempt_id, identifiers.value
    from (
      select distinct value
        from pg_catalog.unnest(p_identifier_hashes) as hashes(value)
    ) as identifiers;

  return query select true, 0, v_attempt_id;
end;
$$;

create or replace function public.finish_admin_login_attempt(p_attempt_id uuid, p_succeeded boolean)
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  v_identifier_hashes text[];
  v_hash text;
  v_updated_rows integer;
begin
  select pg_catalog.array_agg(identifier_hash)
    into v_identifier_hashes
    from public.admin_login_attempts
   where attempt_id = p_attempt_id;

  if v_identifier_hashes is null then
    raise exception using errcode = '22023', message = 'login_attempt_not_found';
  end if;

  for v_hash in
    select distinct identifiers.value
      from pg_catalog.unnest(v_identifier_hashes) as identifiers(value)
     order by identifiers.value
  loop
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_hash, 0)
    );
  end loop;

  update public.admin_login_attempts
     set succeeded = p_succeeded,
         completed_at = pg_catalog.clock_timestamp()
   where attempt_id = p_attempt_id
     and completed_at is null;

  get diagnostics v_updated_rows = row_count;

  if v_updated_rows = 0 then
    raise exception using errcode = '22023', message = 'login_attempt_already_finished';
  end if;

  if p_succeeded then
    delete from public.admin_login_attempts
     where identifier_hash = any(v_identifier_hashes)
       and succeeded = false
       and completed_at is not null
       and attempt_id <> p_attempt_id;
  end if;
end;
$$;

revoke all on function public.begin_admin_login_attempt(text[]) from public, anon, authenticated;
revoke all on function public.finish_admin_login_attempt(uuid, boolean) from public, anon, authenticated;
grant execute on function public.begin_admin_login_attempt(text[]) to service_role;
grant execute on function public.finish_admin_login_attempt(uuid, boolean) to service_role;
