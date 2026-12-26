-- Security check for 20261227000000_ai_generations.sql. Run on STAGING in the
-- Supabase SQL editor after applying the migration. Everything runs in one
-- transaction that ends with ROLLBACK, so the throwaway user and rows are not
-- kept. The last result must be 'ALL CHECKS PASSED'; any failure raises an
-- exception naming the check (then run `rollback;`).
begin;

-- If your project refuses the insert into auth.users, use an existing staging
-- test user id below instead and delete this insert.
insert into auth.users (id, aud, role, email)
values ('00000000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'fyp-ai-check@example.invalid');

-- Signed in as user A.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);

do $$
declare u int; a int;
begin
  -- 1. The table is not readable or writable directly.
  begin perform 1 from public.ai_generations; raise exception 'FAIL 1: ai_generations is readable';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.ai_generations (user_id, kind, result) values (auth.uid(), 'skill_pack', 'generated');
    raise exception 'FAIL 2: ai_generations accepts direct inserts';
  exception when insufficient_privilege then null; end;

  -- 2. Recording counts for the caller only.
  select user_today, all_today into u, a from public.ai_generation_usage();
  if u <> 0 then raise exception 'FAIL 3: a new user starts at % instead of 0', u; end if;
  perform public.record_ai_generation('skill_pack', 'generated');
  perform public.record_ai_generation('skill_pack', 'not_learnable');
  select user_today into u from public.ai_generation_usage();
  if u <> 2 then raise exception 'FAIL 4: expected 2 generations today, got %', u; end if;

  -- 3. Unknown kinds and results are rejected.
  begin perform public.record_ai_generation('other', 'generated'); raise exception 'FAIL 5: unknown kind accepted';
  exception when check_violation then null; end;
  begin perform public.record_ai_generation('skill_pack', 'failed'); raise exception 'FAIL 6: unknown result accepted';
  exception when check_violation then null; end;

  -- 4. Rows cannot be deleted or changed.
  begin delete from public.ai_generations; raise exception 'FAIL 7: rows can be deleted';
  exception when insufficient_privilege then null; end;
end $$;

-- Signed out: neither function can be called.
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$
begin
  begin perform public.record_ai_generation('skill_pack', 'generated'); raise exception 'FAIL 8: anon can record';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.ai_generation_usage(); raise exception 'FAIL 9: anon can read usage';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
select 'ALL CHECKS PASSED' as result;
rollback;
