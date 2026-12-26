-- AI skill pack usage, for the daily limits in POST /api/skills/generate.
--
-- One row per model call that produced a result (a pack, or a topic the
-- model declined). No content is stored: not the skill typed, not the pack.
-- Packs live on the learner's device (localStorage).
--
-- Access:
--   * No table policies: the table cannot be read or written directly.
--   * record_ai_generation() inserts a row for the caller only, stamped with
--     the server time, so nobody can backdate rows or write for someone else.
--   * ai_generation_usage() returns two counts for today (Asia/Jakarta): the
--     caller's own and the whole app's (an aggregate, no user ids).
--   * Rows cannot be updated or deleted by users, so a limit cannot be reset.
--
-- Apply on staging first, then run supabase/tests/ai_generations_check.sql.

create table if not exists public.ai_generations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('skill_pack')),
  result      text not null check (result in ('generated', 'not_learnable')),
  created_at  timestamptz not null default now()
);

create index if not exists ai_generations_user_created_idx on public.ai_generations (user_id, created_at desc);
create index if not exists ai_generations_created_idx on public.ai_generations (created_at desc);

alter table public.ai_generations enable row level security;
revoke all on public.ai_generations from anon, authenticated;

create or replace function public.record_ai_generation(p_kind text, p_result text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  insert into public.ai_generations (user_id, kind, result)
  values (auth.uid(), p_kind, p_result);
end;
$$;

create or replace function public.ai_generation_usage()
returns table (user_today integer, all_today integer)
language sql
stable
security definer
set search_path = public
as $$
  with today as (
    select (date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta') as since
  )
  select
    (select count(*)::int from public.ai_generations g, today
      where g.user_id = auth.uid() and g.created_at >= today.since),
    (select count(*)::int from public.ai_generations g, today
      where g.created_at >= today.since);
$$;

revoke all on function public.record_ai_generation(text, text) from public, anon;
revoke all on function public.ai_generation_usage() from public, anon;
grant execute on function public.record_ai_generation(text, text) to authenticated;
grant execute on function public.ai_generation_usage() to authenticated;
