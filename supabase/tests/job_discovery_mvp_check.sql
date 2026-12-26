-- Security check for supabase/migrations/20261226000000_job_discovery_mvp.sql
--
-- Run in the SQL editor of a STAGING project, right after applying the
-- migration. Do not run it on production.
--
-- Everything runs inside one transaction that ends with ROLLBACK: the two
-- throwaway users, the cohorts, entitlements and events created here are not
-- kept. Each check raises an exception when it fails, so the run stops at the
-- first failure (then run `rollback;`). The last row says
-- "ALL CHECKS PASSED" only when every check passed.
--
-- If your project refuses the insert into auth.users, replace the two ids
-- below with two existing staging test users and delete that insert.

begin;

insert into auth.users (id, aud, role, email)
values
  ('00000000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'fyp-check-a@example.invalid'),
  ('00000000-0000-4000-8000-0000000000b2', 'authenticated', 'authenticated', 'fyp-check-b@example.invalid');

insert into public.cohorts (code, name, ends_at, access_days, max_members)
values ('FYPCHECK-OPEN', 'Cek kohort', now() + interval '60 days', 30, 1);
insert into public.cohorts (code, name, ends_at, active)
values ('FYPCHECK-OFF', 'Cek kohort nonaktif', now() + interval '60 days', false);

-- ============================================================
-- 1. User A (authenticated)
-- ============================================================
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);
set local role authenticated;

do $$
declare
  r json;
begin
  r := public.join_cohort(' fypcheck-open ');
  if not coalesce((r->>'ok')::boolean, false) then raise exception 'FAIL 1.1: A could not join an open cohort: %', r; end if;
  if (r->>'expires_at')::timestamptz > now() + interval '31 days' then raise exception 'FAIL 1.2: access longer than access_days: %', r; end if;

  r := public.join_cohort('FYPCHECK-OPEN');
  if not coalesce((r->>'already_member')::boolean, false) then raise exception 'FAIL 1.3: second join not reported as already_member: %', r; end if;

  r := public.join_cohort('FYPCHECK-OFF');
  if r->>'error' is distinct from 'invalid_code' then raise exception 'FAIL 1.4: inactive cohort not rejected as invalid_code: %', r; end if;
  r := public.join_cohort('NO-SUCH-CODE');
  if r->>'error' is distinct from 'invalid_code' then raise exception 'FAIL 1.5: unknown code not rejected as invalid_code: %', r; end if;
  r := public.join_cohort('x; drop table');
  if r->>'error' is distinct from 'invalid_code' then raise exception 'FAIL 1.6: malformed code not rejected: %', r; end if;

  if (select count(*) from public.entitlements) <> 1 then raise exception 'FAIL 1.7: A should see exactly one entitlement (campus)'; end if;
  if (select count(*) from public.cohort_members) <> 1 then raise exception 'FAIL 1.8: A should see only their own membership'; end if;
  if (select count(*) from public.cohorts) <> 1 then raise exception 'FAIL 1.9: A should see only the cohort they joined'; end if;
end $$;

-- Things A must not be able to do (each must fail with insufficient_privilege).
do $$
begin
  begin perform code from public.cohorts; raise exception 'FAIL 1.10: cohort codes are readable';
  exception when insufficient_privilege then null; end;

  begin perform note from public.entitlements; raise exception 'FAIL 1.11: admin notes are readable';
  exception when insufficient_privilege then null; end;

  begin
    insert into public.entitlements (user_id, type, source, expires_at)
    values ('00000000-0000-4000-8000-0000000000a1', 'job_ready_pack', 'purchase', now() + interval '14 days');
    raise exception 'FAIL 1.12: a user can grant themselves a pack';
  exception when insufficient_privilege then null; end;

  begin update public.entitlements set expires_at = now() + interval '365 days'; raise exception 'FAIL 1.13: a user can extend access';
  exception when insufficient_privilege then null; end;

  begin delete from public.entitlements; raise exception 'FAIL 1.14: a user can delete entitlements';
  exception when insufficient_privilege then null; end;

  begin
    perform public.grant_entitlement('00000000-0000-4000-8000-0000000000a1', 'job_ready_pack', 14);
    raise exception 'FAIL 1.15: grant_entitlement is callable by users';
  exception when insufficient_privilege then null; end;

  begin perform 1 from public.entitlement_audit; raise exception 'FAIL 1.16: audit log is readable';
  exception when insufficient_privilege then null; end;

  begin perform 1 from public.analytics_events; raise exception 'FAIL 1.17: analytics events are readable';
  exception when insufficient_privilege then null; end;

  begin
    insert into public.analytics_events (name, anon_id, user_id)
    values ('landing_viewed', gen_random_uuid(), '00000000-0000-4000-8000-0000000000b2');
    raise exception 'FAIL 1.18: an event can claim another user';
  exception when insufficient_privilege then null; end;
end $$;

-- What A may do with events.
do $$
begin
  insert into public.analytics_events (name, anon_id, props) values ('feed_activated', gen_random_uuid(), '{"role":"data-analyst"}');

  begin
    insert into public.analytics_events (name, anon_id) values ('made_up_event', gen_random_uuid());
    raise exception 'FAIL 1.19: unknown event names are accepted';
  exception when check_violation then null; end;

  begin
    insert into public.analytics_events (name, anon_id, props)
    values ('landing_viewed', gen_random_uuid(), jsonb_build_object('x', repeat('a', 5000)));
    raise exception 'FAIL 1.20: oversized props are accepted';
  exception when check_violation then null; end;
end $$;

-- ============================================================
-- 2. User B (authenticated): cohort full, sees nothing of A
-- ============================================================
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}', true);
set local role authenticated;

do $$
declare
  r json;
begin
  r := public.join_cohort('FYPCHECK-OPEN');
  if r->>'error' is distinct from 'cohort_full' then raise exception 'FAIL 2.1: max_members not enforced: %', r; end if;
  if (select count(*) from public.entitlements) <> 0 then raise exception 'FAIL 2.2: B sees entitlements that are not theirs'; end if;
  if (select count(*) from public.cohort_members) <> 0 then raise exception 'FAIL 2.3: B sees memberships that are not theirs'; end if;
  if (select count(*) from public.cohorts) <> 0 then raise exception 'FAIL 2.4: B sees a cohort they did not join'; end if;
end $$;

-- ============================================================
-- 3. Anonymous visitor
-- ============================================================
reset role;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;

do $$
begin
  insert into public.analytics_events (name, anon_id) values ('landing_viewed', gen_random_uuid());

  begin perform public.join_cohort('FYPCHECK-OPEN'); raise exception 'FAIL 3.1: anon can call join_cohort';
  exception when insufficient_privilege then null; end;

  begin perform 1 from public.entitlements; raise exception 'FAIL 3.2: anon can read entitlements';
  exception when insufficient_privilege then null; end;

  begin perform 1 from public.cohorts; raise exception 'FAIL 3.3: anon can read cohorts';
  exception when insufficient_privilege then null; end;
end $$;

-- ============================================================
-- 4. Admin (SQL editor role): grants, revokes, audit trail
-- ============================================================
reset role;
select set_config('request.jwt.claims', '', true);

do $$
declare
  v_id uuid;
begin
  v_id := public.grant_entitlement('00000000-0000-4000-8000-0000000000b2', 'job_ready_pack', 14, 'beta_grant', 'fyp check');
  if not exists (select 1 from public.entitlement_audit where entitlement_id = v_id and action = 'granted') then
    raise exception 'FAIL 4.1: grant not audited';
  end if;
  if (select expires_at from public.entitlements where id = v_id) > now() + interval '14 days 1 minute' then
    raise exception 'FAIL 4.2: grant window longer than requested';
  end if;

  perform public.revoke_entitlement(v_id);
  if (select status from public.entitlements where id = v_id) <> 'revoked' then raise exception 'FAIL 4.3: revoke did not change status'; end if;
  if not exists (select 1 from public.entitlement_audit where entitlement_id = v_id and action = 'revoked') then
    raise exception 'FAIL 4.4: revoke not audited';
  end if;

  begin
    perform public.grant_entitlement('00000000-0000-4000-8000-0000000000b2', 'job_ready_pack', 0);
    raise exception 'FAIL 4.5: zero-day grant accepted';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;

  if (select count(*) from public.analytics_events where user_id = '00000000-0000-4000-8000-0000000000a1') <> 1 then
    raise exception 'FAIL 4.6: the signed-in event was not linked to its user';
  end if;
  if not exists (select 1 from public.analytics_events where name = 'landing_viewed' and user_id is null) then
    raise exception 'FAIL 4.7: anonymous event missing';
  end if;
end $$;

select 'ALL CHECKS PASSED' as result;

rollback;
