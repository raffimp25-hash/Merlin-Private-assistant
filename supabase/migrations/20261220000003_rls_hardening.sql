-- Pandu — RLS hardening: chat_messages must belong to a thread owned by the same user.
-- The previous policy only checked chat_messages.user_id, which allowed user B to
-- insert a message into user A's thread (with B's own user_id) by knowing the thread UUID.

drop policy if exists "chat_messages_all_own" on public.chat_messages;

create policy "chat_messages_all_own" on public.chat_messages
  for all to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.chat_threads t
      where t.id = thread_id and t.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.chat_threads t
      where t.id = thread_id and t.user_id = (select auth.uid())
    )
  );

notify pgrst, 'reload schema';
