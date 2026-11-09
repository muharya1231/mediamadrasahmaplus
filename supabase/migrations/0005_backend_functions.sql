create or replace function public.admin_list_publications(
  p_search text,
  p_status text,
  p_type text,
  p_limit integer,
  p_offset integer
)
returns jsonb
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  v_result jsonb;
  v_total bigint;
begin
  if p_status not in ('all', 'draft', 'published')
    or p_type not in ('all', 'work', 'magazine_issue')
    or p_limit < 1 or p_limit > 100
    or p_offset < 0 or p_offset > 10000000
    or (p_search is not null and char_length(p_search) > 100) then
    raise exception using errcode = '22023', message = 'invalid_publication_query';
  end if;

  with filtered as materialized (
    select p.*
    from public.publications p
    where (p_status = 'all' or p.status = p_status)
      and (p_type = 'all' or p.publication_type = p_type)
      and (
        nullif(trim(p_search), '') is null
        or position(lower(trim(p_search)) in lower(p.title)) > 0
        or position(lower(trim(p_search)) in lower(p.slug)) > 0
      )
  ),
  page as (
    select f.*
    from filtered f
    order by f.created_at desc, f.id desc
    limit p_limit offset p_offset
  )
  select
    coalesce(
      (select jsonb_agg(to_jsonb(p) order by p.created_at desc, p.id desc) from page p),
      '[]'::jsonb
    ),
    (select count(*) from filtered)
  into v_result, v_total;

  return jsonb_build_object('items', v_result, 'total', v_total);
end;
$$;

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
    published_at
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
    case when v_intent.desired_status = 'published' then now() else null end
  )
  returning * into v_publication;

  update public.upload_intents
    set status = 'completed', completed_at = now()
  where id = v_intent.id;

  return jsonb_build_object('publication', to_jsonb(v_publication));
end;
$$;

revoke all on function public.admin_list_publications(text, text, text, integer, integer) from public, anon, authenticated;
revoke all on function public.complete_upload_intent(uuid) from public, anon, authenticated;
grant execute on function public.admin_list_publications(text, text, text, integer, integer) to service_role;
grant execute on function public.complete_upload_intent(uuid) to service_role;
