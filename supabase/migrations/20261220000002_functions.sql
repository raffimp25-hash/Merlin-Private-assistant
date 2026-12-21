-- Pandu — RPC functions (Phase 1)

-- ---------------------------------------------------------------------------
-- Hybrid search: RRF over FTS ('simple', weighted) + word_similarity + cosine.
-- SECURITY INVOKER so RLS applies; entries are additionally filtered by
-- auth.uid(), library items by is_active/deleted_at.
-- ---------------------------------------------------------------------------
create or replace function public.hybrid_search(
  p_query text,
  p_embedding extensions.vector(768) default null,
  p_scope text default 'all',
  p_kind text default null,
  p_type text default null,
  p_tags text[] default null,
  p_limit integer default 20,
  p_embedding_model text default null
)
returns table (
  id uuid,
  source text,
  kind text,
  slug text,
  title text,
  snippet text,
  tags text[],
  category text,
  type text,
  metadata jsonb,
  score double precision,
  updated_at timestamptz,
  source_url text
)
language sql
stable
security invoker
set search_path = ''
as $$
with params as (
  select
    nullif(pg_catalog.btrim(coalesce(p_query, '')), '') as q,
    case when p_embedding is not null and extensions.vector_dims(p_embedding) = 768 then p_embedding else null end as emb,
    least(greatest(coalesce(p_limit, 20), 1), 100) as lim,
    nullif(pg_catalog.btrim(coalesce(p_embedding_model, '')), '') as emodel,
    nullif(
      pg_catalog.replace(
        pg_catalog.websearch_to_tsquery('pg_catalog.simple'::pg_catalog.regconfig, coalesce(p_query, ''))::text,
        ' & ', ' | '
      ),
      ''
    )::pg_catalog.tsquery as tsq,
    coalesce(p_scope, 'all') in ('personal', 'all') as want_personal,
    coalesce(p_scope, 'all') in ('library', 'all') as want_library,
    (p_tags is not null and pg_catalog.array_length(p_tags, 1) > 0) as has_tags
),
ent as (
  select e.id, e.kind, e.title, e.content, e.tags, e.updated_at, e.search_vector, e.embedding, e.embedding_model
  from public.entries e cross join params p
  where p.want_personal and p.q is not null
    and e.user_id = (select auth.uid())
    and e.archived = false
    and (p_kind is null or e.kind = p_kind)
    and (not p.has_tags or e.tags && p_tags)
),
lib as (
  select l.id, l.slug, l.type, l.category, l.title, l.summary, l.content, l.tags, l.metadata, l.source_url, l.updated_at, l.search_vector, l.embedding, l.embedding_model
  from public.library_items l cross join params p
  where p.want_library and p.q is not null
    and l.is_active = true and l.deleted_at is null
    and (p_type is null or l.type = p_type)
    and (not p.has_tags or l.tags && p_tags)
),
branches as (
  select 'e'::text as src, e.id, (1.0 / (60 + row_number() over (order by pg_catalog.ts_rank_cd(e.search_vector, p.tsq, 32) desc)))::double precision as w
  from ent e cross join params p
  where p.tsq is not null and e.search_vector @@ p.tsq
  union all
  select 'e'::text, s.id, (0.8 / (60 + row_number() over (order by s.sim desc)))::double precision
  from (
    select e.id, extensions.word_similarity(p.q, pg_catalog.lower(coalesce(e.title, '') || ' ' || public.tags_text(e.tags)))::double precision as sim
    from ent e cross join params p
  ) s
  cross join params p
  where s.sim >= 0.25
  union all
  select 'e'::text, v.id, (1.0 / (60 + row_number() over (order by v.dist asc)))::double precision
  from (
    select e.id, (e.embedding operator(extensions.<=>) p.emb)::double precision as dist
    from ent e cross join params p
    where p.emb is not null and p.emodel is not null and e.embedding is not null and e.embedding_model = p.emodel
  ) v
  union all
  select 'l'::text, l.id, (1.0 / (60 + row_number() over (order by pg_catalog.ts_rank_cd(l.search_vector, p.tsq, 32) desc)))::double precision
  from lib l cross join params p
  where p.tsq is not null and l.search_vector @@ p.tsq
  union all
  select 'l'::text, s.id, (0.8 / (60 + row_number() over (order by s.sim desc)))::double precision
  from (
    select l.id, extensions.word_similarity(p.q, pg_catalog.lower(coalesce(l.title, '') || ' ' || public.tags_text(l.tags)))::double precision as sim
    from lib l cross join params p
  ) s
  cross join params p
  where s.sim >= 0.25
  union all
  select 'l'::text, v.id, (1.0 / (60 + row_number() over (order by v.dist asc)))::double precision
  from (
    select l.id, (l.embedding operator(extensions.<=>) p.emb)::double precision as dist
    from lib l cross join params p
    where p.emb is not null and p.emodel is not null and l.embedding is not null and l.embedding_model = p.emodel
  ) v
),
fused as (
  select b.src, b.id, pg_catalog.sum(b.w) as score
  from branches b
  group by b.src, b.id
),
ranked as (
  select f.src, f.id, f.score, row_number() over (partition by f.src order by f.score desc) as rn
  from fused f
)
select
  e.id,
  'personal'::text as source,
  e.kind,
  null::text as slug,
  coalesce(nullif(e.title, ''), pg_catalog.left(pg_catalog.regexp_replace(e.content, '\s+', ' ', 'g'), 80)) as title,
  pg_catalog.left(pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(e.title, '') || ' ' || e.content), '\s+', ' ', 'g'), 200) as snippet,
  e.tags,
  null::text as category,
  null::text as type,
  '{}'::jsonb as metadata,
  r.score::double precision,
  e.updated_at,
  null::text as source_url
from ranked r
join ent e on e.id = r.id
cross join params p
where r.src = 'e' and r.rn <= p.lim
union all
select
  l.id,
  'library'::text,
  l.type as kind,
  l.slug,
  l.title,
  pg_catalog.left(pg_catalog.regexp_replace(coalesce(nullif(l.summary, ''), l.content), '\s+', ' ', 'g'), 200),
  l.tags,
  l.category,
  l.type,
  l.metadata,
  r.score::double precision,
  l.updated_at,
  l.source_url
from ranked r
join lib l on l.id = r.id
cross join params p
where r.src = 'l' and r.rn <= p.lim
order by score desc
limit (select lim from params);
$$;

revoke all on function public.hybrid_search(text, extensions.vector, text, text, text, text[], integer, text) from public, anon;
grant execute on function public.hybrid_search(text, extensions.vector, text, text, text, text[], integer, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Rate limiting — the single documented SECURITY DEFINER exception.
-- No user_id parameter: identity is taken from auth.uid() internally.
-- ---------------------------------------------------------------------------
create or replace function public.consume_rate_limit(p_bucket text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_ws timestamptz;
  v_count integer;
begin
  if v_uid is null then
    return false;
  end if;
  if p_bucket is null or pg_catalog.length(p_bucket) = 0 or p_limit is null or p_limit < 1 or p_window_seconds is null or p_window_seconds < 1 then
    return false;
  end if;
  v_ws := pg_catalog.to_timestamp(
    (pg_catalog.floor(extract(epoch from pg_catalog.now()) / p_window_seconds) * p_window_seconds)::double precision
  );
  delete from public.rate_limits rl
  where rl.user_id = v_uid and rl.window_start < pg_catalog.now() - interval '1 day';
  insert into public.rate_limits as rl (user_id, bucket, window_start, count)
  values (v_uid, p_bucket, v_ws, 1)
  on conflict (user_id, bucket, window_start) do update set count = rl.count + 1
  returning rl.count into v_count;
  return v_count <= p_limit;
end $$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon;
grant execute on function public.consume_rate_limit(text, integer, integer) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Quiz
-- ---------------------------------------------------------------------------
create or replace function public._quiz_grade(p_snapshots jsonb, p_answers jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_item jsonb;
  v_given integer;
  v_ans integer;
  v_correct integer := 0;
  v_total integer := 0;
  v_results jsonb := '[]'::jsonb;
  v_ok boolean;
  v_answers jsonb := case when p_answers is not null and pg_catalog.jsonb_typeof(p_answers) = 'object' then p_answers else '{}'::jsonb end;
begin
  if p_snapshots is null or pg_catalog.jsonb_typeof(p_snapshots) <> 'array' then
    return jsonb_build_object('correct_count', 0, 'total_count', 0, 'results', '[]'::jsonb);
  end if;
  for v_item in select value from pg_catalog.jsonb_array_elements(p_snapshots) loop
    v_total := v_total + 1;
    v_ans := nullif(v_item ->> 'answer', '')::integer;
    begin
      v_given := nullif(v_answers ->> (v_item ->> 'id'), '')::integer;
    exception when others then
      v_given := null;
    end;
    v_ok := v_given is not null and v_given = v_ans;
    if v_ok then
      v_correct := v_correct + 1;
    end if;
    v_results := v_results || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object('id', v_item ->> 'id', 'correct', v_ok, 'your_answer', v_given, 'answer', v_ans)
    );
  end loop;
  return pg_catalog.jsonb_build_object('correct_count', v_correct, 'total_count', v_total, 'results', v_results);
end $$;

create or replace function public.start_quiz_attempt(
  p_mode text default 'tryout',
  p_category text default null,
  p_topic text default null,
  p_count integer default 10,
  p_duration_seconds integer default 600
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_count integer := least(greatest(coalesce(p_count, 10), 1), 50);
  v_mode text := case when p_mode = 'practice' then 'practice' else 'tryout' end;
  v_items jsonb;
  v_ids uuid[];
  v_id uuid := pg_catalog.gen_random_uuid();
  v_total integer;
  v_deadline timestamptz;
  v_starts timestamptz := pg_catalog.now();
  v_dur integer;
  v_questions jsonb;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  select coalesce(pg_catalog.jsonb_agg(x.obj order by x.ord), '[]'::jsonb)
  into v_items
  from (
    select
      pg_catalog.jsonb_build_object(
        'id', l.id,
        'question', l.metadata ->> 'question',
        'options', l.metadata -> 'options',
        'answer', (l.metadata ->> 'answer')::integer,
        'explanation', coalesce(l.metadata ->> 'explanation', ''),
        'topic', coalesce(l.metadata ->> 'topic', l.category),
        'difficulty', coalesce(l.metadata ->> 'difficulty', 'sedang')
      ) as obj,
      row_number() over () as ord
    from (
      select li.*
      from public.library_items li
      where li.type = 'problem'
        and li.is_active = true
        and li.deleted_at is null
        and (p_category is null or p_category = '' or li.category = p_category)
        and (p_topic is null or p_topic = '' or li.metadata ->> 'topic' = p_topic)
        and li.metadata ? 'options'
        and li.metadata ? 'answer'
      order by pg_catalog.random()
      limit v_count
    ) l
  ) x;

  v_total := pg_catalog.jsonb_array_length(v_items);
  if v_total = 0 then
    return pg_catalog.jsonb_build_object('error', 'NO_PROBLEMS');
  end if;

  select pg_catalog.array_agg((e.value ->> 'id')::uuid) into v_ids from pg_catalog.jsonb_array_elements(v_items) e;
  v_dur := case when v_mode = 'practice' then 0 else greatest(coalesce(p_duration_seconds, 600), 60) end;
  v_deadline := case when v_mode = 'practice' then v_starts + interval '7 days' else v_starts + pg_catalog.make_interval(secs => v_dur) end;

  insert into public.quiz_attempts (id, user_id, mode, category, question_ids, question_snapshots, answers, status, total_count, duration_seconds, started_at, deadline_at)
  values (v_id, v_uid, v_mode, nullif(p_category, ''), v_ids, v_items, '{}'::jsonb, 'in_progress', v_total, v_dur, v_starts, v_deadline);

  if v_mode = 'tryout' then
    select coalesce(pg_catalog.jsonb_agg(e.value - 'answer' - 'explanation'), '[]'::jsonb) into v_questions from pg_catalog.jsonb_array_elements(v_items) e;
  else
    v_questions := v_items;
  end if;

  return pg_catalog.jsonb_build_object(
    'attempt', pg_catalog.jsonb_build_object('id', v_id, 'mode', v_mode, 'category', nullif(p_category, ''), 'status', 'in_progress', 'started_at', v_starts, 'deadline_at', v_deadline, 'duration_seconds', v_dur, 'total_count', v_total),
    'questions', v_questions,
    'answers', '{}'::jsonb,
    'server_now', pg_catalog.now()
  );
end $$;

create or replace function public._finalize_quiz(p_attempt_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_row public.quiz_attempts%rowtype;
  v_grade jsonb;
begin
  for v_row in
    select * from public.quiz_attempts a
    where a.id = p_attempt_id and a.user_id = auth.uid() and a.status = 'in_progress'
      and a.mode = 'tryout' and pg_catalog.now() > a.deadline_at + interval '10 seconds'
    for update
  loop
    v_grade := public._quiz_grade(v_row.question_snapshots, v_row.answers);
    update public.quiz_attempts
    set status = 'expired',
        submitted_at = pg_catalog.now(),
        correct_count = (v_grade ->> 'correct_count')::integer,
        total_count = (v_grade ->> 'total_count')::integer,
        score = case when (v_grade ->> 'total_count')::integer > 0
          then pg_catalog.round(((v_grade ->> 'correct_count')::numeric * 100.0) / (v_grade ->> 'total_count')::numeric)::integer
          else 0 end,
        results = v_grade -> 'results'
    where id = v_row.id;
  end loop;
end $$;

create or replace function public.sync_quiz_answers(p_attempt_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_status text;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_answers is null or pg_catalog.jsonb_typeof(p_answers) <> 'object' then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'INVALID', 'server_now', pg_catalog.now());
  end if;
  update public.quiz_attempts
  set answers = p_answers, last_synced_at = pg_catalog.now()
  where id = p_attempt_id and user_id = v_uid and status = 'in_progress'
    and pg_catalog.now() <= deadline_at + interval '10 seconds'
  returning status into v_status;
  if v_status is null then
    perform public._finalize_quiz(p_attempt_id);
    select a.status into v_status from public.quiz_attempts a where a.id = p_attempt_id and a.user_id = v_uid;
  end if;
  return pg_catalog.jsonb_build_object('ok', v_status = 'in_progress', 'status', coalesce(v_status, 'missing'), 'server_now', pg_catalog.now());
end $$;

create or replace function public.get_quiz_attempt(p_attempt_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.quiz_attempts%rowtype;
  v_grade jsonb;
  v_questions jsonb;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  perform public._finalize_quiz(p_attempt_id);
  select * into v_row from public.quiz_attempts a where a.id = p_attempt_id and a.user_id = v_uid;
  if not found then
    return pg_catalog.jsonb_build_object('error', 'NOT_FOUND');
  end if;
  v_grade := public._quiz_grade(v_row.question_snapshots, v_row.answers);
  if v_row.status = 'in_progress' and v_row.mode = 'tryout' then
    select coalesce(pg_catalog.jsonb_agg(e.value - 'answer' - 'explanation'), '[]'::jsonb)
    into v_questions from pg_catalog.jsonb_array_elements(v_row.question_snapshots) e;
  else
    v_questions := v_row.question_snapshots;
  end if;
  return pg_catalog.jsonb_build_object(
    'attempt', pg_catalog.jsonb_build_object(
      'id', v_row.id, 'mode', v_row.mode, 'category', v_row.category, 'status', v_row.status,
      'score', v_row.score, 'correct_count', v_row.correct_count, 'total_count', v_row.total_count,
      'started_at', v_row.started_at, 'deadline_at', v_row.deadline_at, 'submitted_at', v_row.submitted_at,
      'duration_seconds', v_row.duration_seconds
    ),
    'questions', v_questions,
    'answers', coalesce(v_row.answers, '{}'::jsonb),
    'results', case when v_row.status = 'in_progress' then null else v_grade -> 'results' end,
    'server_now', pg_catalog.now()
  );
end $$;

create or replace function public.submit_quiz_attempt(p_attempt_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.quiz_attempts%rowtype;
  v_ans jsonb;
  v_grade jsonb;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  select * into v_row from public.quiz_attempts a
  where a.id = p_attempt_id and a.user_id = v_uid
  for update;
  if not found then
    return pg_catalog.jsonb_build_object('error', 'NOT_FOUND');
  end if;
  if v_row.status = 'in_progress' and (v_row.mode = 'practice' or pg_catalog.now() <= v_row.deadline_at + interval '10 seconds') then
    v_ans := case when p_answers is not null and pg_catalog.jsonb_typeof(p_answers) = 'object' then p_answers else coalesce(v_row.answers, '{}'::jsonb) end;
    v_grade := public._quiz_grade(v_row.question_snapshots, v_ans);
    update public.quiz_attempts
    set answers = v_ans,
        status = 'submitted',
        submitted_at = pg_catalog.now(),
        last_synced_at = pg_catalog.now(),
        correct_count = (v_grade ->> 'correct_count')::integer,
        total_count = (v_grade ->> 'total_count')::integer,
        score = case when (v_grade ->> 'total_count')::integer > 0
          then pg_catalog.round(((v_grade ->> 'correct_count')::numeric * 100.0) / (v_grade ->> 'total_count')::numeric)::integer
          else 0 end,
        results = v_grade -> 'results'
    where id = p_attempt_id and user_id = v_uid and status = 'in_progress';
  else
    perform public._finalize_quiz(p_attempt_id);
  end if;
  return public.get_quiz_attempt(p_attempt_id);
end $$;

create or replace function public.list_quiz_attempts()
returns table (
  id uuid, mode text, category text, status text, score integer, correct_count integer,
  total_count integer, started_at timestamptz, submitted_at timestamptz, deadline_at timestamptz
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  r record;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  for r in select a.id from public.quiz_attempts a where a.user_id = v_uid and a.status = 'in_progress' loop
    perform public._finalize_quiz(r.id);
  end loop;
  return query
    select a.id, a.mode, a.category, a.status, a.score, a.correct_count, a.total_count, a.started_at, a.submitted_at, a.deadline_at
    from public.quiz_attempts a
    where a.user_id = v_uid
    order by a.started_at desc
    limit 100;
end $$;

-- Lightweight health probe for the cron keep-alive (PostgREST + Postgres).
create or replace function public.health_ping()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'ok', true,
    'now', pg_catalog.now(),
    'library_active', (select pg_catalog.count(*) from public.library_items li where li.is_active = true and li.deleted_at is null)
  )
$$;

revoke all on function public._quiz_grade(jsonb, jsonb) from public, anon;
revoke all on function public.start_quiz_attempt(text, text, text, integer, integer) from public, anon;
revoke all on function public._finalize_quiz(uuid) from public, anon;
revoke all on function public.sync_quiz_answers(uuid, jsonb) from public, anon;
revoke all on function public.get_quiz_attempt(uuid) from public, anon;
revoke all on function public.submit_quiz_attempt(uuid, jsonb) from public, anon;
revoke all on function public.list_quiz_attempts() from public, anon;
grant execute on function public._quiz_grade(jsonb, jsonb) to authenticated, service_role;
grant execute on function public.start_quiz_attempt(text, text, text, integer, integer) to authenticated, service_role;
grant execute on function public._finalize_quiz(uuid) to authenticated, service_role;
grant execute on function public.sync_quiz_answers(uuid, jsonb) to authenticated, service_role;
grant execute on function public.get_quiz_attempt(uuid) to authenticated, service_role;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated, service_role;
grant execute on function public.list_quiz_attempts() to authenticated, service_role;

revoke all on function public.health_ping() from public;
grant execute on function public.health_ping() to anon, authenticated, service_role;

notify pgrst, 'reload schema';
