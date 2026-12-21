-- Pandu — quiz RPC fixes
--
-- Quiz attempts keep `question_snapshots` and `answers` unreadable for `authenticated`
-- (question_snapshots holds the answer key) via column-level grants. The quiz RPCs,
-- however, must read those columns to grade and to hide the key while an attempt is
-- in progress. Running them as SECURITY INVOKER made `get_quiz_attempt` (SELECT *)
-- and the sync/submit flow fail with 42501 "permission denied for table quiz_attempts".
--
-- Run them as SECURITY DEFINER with a pinned `search_path` (already set in the function
-- bodies). Every entry point still derives the actor from `auth.uid()` and filters all
-- reads/writes by `user_id = auth.uid()`, and EXECUTE stays limited to authenticated
-- and service_role (anon revoked in the previous migration).
-- The internal helpers `_quiz_grade` and `_finalize_quiz` are no longer callable
-- directly by authenticated clients.

alter function public.start_quiz_attempt(text, text, text, integer, integer) security definer;
alter function public._finalize_quiz(uuid) security definer;
alter function public.sync_quiz_answers(uuid, jsonb) security definer;
alter function public.get_quiz_attempt(uuid) security definer;
alter function public.submit_quiz_attempt(uuid, jsonb) security definer;
alter function public.list_quiz_attempts() security definer;

revoke all on function public._finalize_quiz(uuid) from public, anon, authenticated;
revoke all on function public._quiz_grade(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public._finalize_quiz(uuid) to service_role;
grant execute on function public._quiz_grade(jsonb, jsonb) to service_role;

notify pgrst, 'reload schema';
