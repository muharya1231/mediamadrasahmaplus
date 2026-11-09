alter table public.publications
  add column if not exists editorial_stage text not null default 'review';

update public.publications
set editorial_stage = case
  when status = 'published' then 'published'
  else 'review'
end;

alter table public.publications
  drop constraint if exists publications_editorial_stage_check;

alter table public.publications
  add constraint publications_editorial_stage_check
  check (editorial_stage in ('review', 'editing', 'published'));

alter table public.publications
  drop constraint if exists publications_editorial_status_check;

alter table public.publications
  add constraint publications_editorial_status_check
  check ((status = 'published') = (editorial_stage = 'published'));

create or replace function public.public_editorial_stage_counts()
returns table (stage text, publication_count bigint)
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
  select editorial_stage, count(*)
  from public.publications
  group by editorial_stage
$$;

revoke all on function public.public_editorial_stage_counts() from public, anon, authenticated;
grant execute on function public.public_editorial_stage_counts() to service_role;

create or replace function public.complete_upload_intent(p_intent_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  v_intent public.upload_intents%rowtype;
  v_publication public.publications%rowtype;
begin
  select * into v_intent
  from public.upload_intents
  where id = p_intent_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'upload_intent_not_found';
  end if;
  if v_intent.status <> 'pending' then
    raise exception using errcode = 'P0001', message = 'intent_not_pending';
  end if;
  if v_intent.expires_at <= now() then
    raise exception using errcode = 'P0001', message = 'intent_expired';
  end if;

  insert into public.publications (
    title,
    slug,
    description,
    publication_type,
    semester,
    theme,
    original_filename,
    storage_bucket,
    storage_path,
    mime_type,
    file_size_bytes,
    status,
    published_at,
    editorial_stage
  )
  values (
    v_intent.title,
    v_intent.slug,
    v_intent.description,
    v_intent.publication_type,
    v_intent.semester,
    v_intent.theme,
    v_intent.original_filename,
    v_intent.storage_bucket,
    v_intent.storage_path,
    'application/pdf',
    v_intent.file_size_bytes,
    v_intent.desired_status,
    case when v_intent.desired_status = 'published' then now() else null end,
    case when v_intent.desired_status = 'published' then 'published' else 'review' end
  )
  returning * into v_publication;

  update public.upload_intents
    set status = 'completed', completed_at = now()
  where id = v_intent.id;

  return jsonb_build_object('publication', to_jsonb(v_publication));
end;
$$;

revoke all on function public.complete_upload_intent(uuid) from public, anon, authenticated;
grant execute on function public.complete_upload_intent(uuid) to service_role;
