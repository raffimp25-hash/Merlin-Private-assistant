-- Pandu â€” initial schema (Phase 1)
-- Extensions live in the `extensions` schema on Supabase.
create extension if not exists vector with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end $$;

-- Immutable wrapper so it can be used inside generated columns / index expressions.
create or replace function public.tags_text(p_tags text[])
returns text language sql immutable parallel safe as $$
  select pg_catalog.array_to_string(coalesce(p_tags, '{}'::text[]), ' ')
$$;

-- ---------------------------------------------------------------------------
-- entries (personal: notes, journals, bookmarks)
-- ---------------------------------------------------------------------------
create table public.entries (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null default 'note' check (kind in ('note', 'journal', 'bookmark')),
  title text not null default '',
  content text not null default '',
  url text,
  tags text[] not null default '{}',
  archived boolean not null default false,
  version integer not null default 1,
  idempotency_key text,
  embedding extensions.vector(768),
  embedding_model text,
  content_hash text,
  search_vector tsvector generated always as (
    pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.simple'::pg_catalog.regconfig, coalesce(title, '')), 'A') ||
    pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.simple'::pg_catalog.regconfig, public.tags_text(tags)), 'B') ||
    pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.simple'::pg_catalog.regconfig, coalesce(content, '')), 'C')
  ) stored,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint entries_user_idempotency_key unique (user_id, idempotency_key)
);

create index entries_user_updated_idx on public.entries (user_id, updated_at desc);
create index entries_user_kind_updated_idx on public.entries (user_id, kind, updated_at desc);
create index entries_search_vector_idx on public.entries using gin (search_vector);
create index entries_tags_idx on public.entries using gin (tags);
create index entries_title_trgm_idx on public.entries using gin ((pg_catalog.lower(coalesce(title, '') || ' ' || public.tags_text(tags))) extensions.gin_trgm_ops);
create index entries_embedding_hnsw_idx on public.entries using hnsw (embedding extensions.vector_cosine_ops);

create trigger entries_set_updated_at before update on public.entries
for each row execute function public.set_updated_at();

alter table public.entries enable row level security;
create policy "entries_select_own" on public.entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "entries_insert_own" on public.entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "entries_update_own" on public.entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "entries_delete_own" on public.entries for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.entries from anon;
grant select, insert, update, delete on public.entries to authenticated;
grant all on public.entries to service_role;

-- ---------------------------------------------------------------------------
-- library_items (curated STEM library â€” global read, service-role write)
-- ---------------------------------------------------------------------------
create table public.library_items (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  slug text not null unique,
  type text not null check (type in ('material', 'formula', 'problem', 'research_idea', 'thesis_ref', 'program', 'admission')),
  category text not null default 'umum',
  title text not null,
  summary text not null default '',
  content text not null default '',
  tags text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  source_url text,
  verified_at timestamptz,
  content_hash text,
  embedding extensions.vector(768),
  embedding_model text,
  is_active boolean not null default true,
  deleted_at timestamptz,
  search_vector tsvector generated always as (
    pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.simple'::pg_catalog.regconfig, coalesce(title, '')), 'A') ||
    pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.simple'::pg_catalog.regconfig, public.tags_text(tags)), 'B') ||
    pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.simple'::pg_catalog.regconfig, coalesce(summary, '') || ' ' || coalesce(content, '')), 'C')
  ) stored,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index library_type_category_idx on public.library_items (type, category);
create index library_active_idx on public.library_items (is_active) where deleted_at is null;
create index library_search_vector_idx on public.library_items using gin (search_vector);
create index library_tags_idx on public.library_items using gin (tags);
create index library_title_trgm_idx on public.library_items using gin ((pg_catalog.lower(coalesce(title, '') || ' ' || public.tags_text(tags))) extensions.gin_trgm_ops);
create index library_embedding_hnsw_idx on public.library_items using hnsw (embedding extensions.vector_cosine_ops);

create trigger library_items_set_updated_at before update on public.library_items
for each row execute function public.set_updated_at();

alter table public.library_items enable row level security;
create policy "library_select_authenticated" on public.library_items for select to authenticated using (true);

revoke all on public.library_items from anon;
revoke insert, update, delete, truncate on public.library_items from authenticated;
grant select on public.library_items to authenticated;
grant all on public.library_items to service_role;

-- ---------------------------------------------------------------------------
-- chat
-- ---------------------------------------------------------------------------
create table public.chat_threads (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Percakapan baru',
  archived boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);
create index chat_threads_user_idx on public.chat_threads (user_id, updated_at desc);

create trigger chat_threads_set_updated_at before update on public.chat_threads
for each row execute function public.set_updated_at();

alter table public.chat_threads enable row level security;
create policy "chat_threads_all_own" on public.chat_threads for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.chat_threads from anon;
grant select, insert, update, delete on public.chat_threads to authenticated;
grant all on public.chat_threads to service_role;

create table public.chat_messages (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  thread_id uuid not null references public.chat_threads(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null default '',
  sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default pg_catalog.now()
);
create index chat_messages_thread_idx on public.chat_messages (thread_id, created_at);
create index chat_messages_user_idx on public.chat_messages (user_id);

alter table public.chat_messages enable row level security;
create policy "chat_messages_all_own" on public.chat_messages for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.chat_messages from anon;
grant select, insert, update, delete on public.chat_messages to authenticated;
grant all on public.chat_messages to service_role;

-- ---------------------------------------------------------------------------
-- quiz
-- ---------------------------------------------------------------------------
create table public.quiz_attempts (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mode text not null default 'tryout' check (mode in ('tryout', 'practice')),
  category text,
  question_ids uuid[] not null default '{}',
  question_snapshots jsonb not null default '[]'::jsonb,
  answers jsonb not null default '{}'::jsonb,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'expired')),
  score integer,
  correct_count integer,
  total_count integer not null default 0,
  results jsonb,
  duration_seconds integer not null default 600,
  started_at timestamptz not null default pg_catalog.now(),
  deadline_at timestamptz not null,
  last_synced_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default pg_catalog.now()
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, started_at desc);

alter table public.quiz_attempts enable row level security;
create policy "quiz_attempts_select_own" on public.quiz_attempts for select to authenticated using ((select auth.uid()) = user_id);
create policy "quiz_attempts_insert_own" on public.quiz_attempts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "quiz_attempts_update_own" on public.quiz_attempts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Column-level grants: question_snapshots (which contain the answer key) and
-- question_ids are never selectable from the client. Use RPCs instead.
revoke all on public.quiz_attempts from anon;
revoke all on public.quiz_attempts from authenticated;
grant select (id, user_id, mode, category, status, score, correct_count, total_count, results, duration_seconds, started_at, deadline_at, submitted_at, created_at)
  on public.quiz_attempts to authenticated;
grant insert (id, user_id, mode, category, question_ids, question_snapshots, answers, status, total_count, duration_seconds, started_at, deadline_at)
  on public.quiz_attempts to authenticated;
grant update (answers, last_synced_at, status, submitted_at, score, correct_count, total_count, results)
  on public.quiz_attempts to authenticated;
grant all on public.quiz_attempts to service_role;

-- ---------------------------------------------------------------------------
-- problem_progress (practice history per problem)
-- ---------------------------------------------------------------------------
create table public.problem_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  problem_id uuid not null references public.library_items(id) on delete cascade,
  status text not null default 'seen' check (status in ('seen', 'correct', 'wrong', 'saved')),
  updated_at timestamptz not null default pg_catalog.now(),
  primary key (user_id, problem_id)
);
create trigger problem_progress_set_updated_at before update on public.problem_progress
for each row execute function public.set_updated_at();

alter table public.problem_progress enable row level security;
create policy "problem_progress_all_own" on public.problem_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.problem_progress from anon;
grant select, insert, update, delete on public.problem_progress to authenticated;
grant all on public.problem_progress to service_role;

-- ---------------------------------------------------------------------------
-- rate_limits (server-managed only; accessed via consume_rate_limit RPC)
-- ---------------------------------------------------------------------------
create table public.rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (user_id, bucket, window_start)
);
alter table public.rate_limits enable row level security;
-- Intentionally no policies: direct access is denied for anon/authenticated.
revoke all on public.rate_limits from anon, authenticated;
grant all on public.rate_limits to service_role;
