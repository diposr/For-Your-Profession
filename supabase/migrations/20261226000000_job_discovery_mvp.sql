-- FYP job-based learning MVP: entitlements, campus cohorts, analytics events.
--
-- NOT applied to any environment yet. Apply to a staging project first and
-- run supabase/tests/job_discovery_mvp_check.sql before production.
--
-- Security model
--   * entitlements / cohort_members: a user can only read their own rows.
--     Nobody can insert or update them from the browser. Grants happen through
--     admin-only functions (grant_entitlement, revoke_entitlement) run from
--     the SQL editor / service role, or through join_cohort(code), which
--     validates the code server-side.
--   * cohorts: readable only by their members (name, dates). Codes are never
--     listable; treat them as secrets (≥ 10 random characters recommended).
--   * analytics_events: insert-only for anon/authenticated; no one can read
--     them through the API. user_id defaults to auth.uid() and RLS rejects
--     rows that claim another user. Props are size-capped.
--   * Every entitlement change is written to entitlement_audit by trigger.
--
-- No payments: entitlements.source 'purchase' is reserved for a future
-- payment provider; nothing in the app creates it.

-- ============================================================
-- cohorts: a campus / partner group with an invite code
-- ============================================================
create table public.cohorts (
  id                uuid primary key default gen_random_uuid(),
  code              text not null unique check (code ~ '^[A-Z0-9-]{6,24}$'),
  name              text not null check (char_length(name) between 2 and 80),
  institution_name  text check (char_length(institution_name) <= 120),
  starts_at         timestamptz not null default now(),
  ends_at           timestamptz not null,
  access_days       integer not null default 30 check (access_days between 1 and 365),
  max_members       integer not null default 200 check (max_members between 1 and 10000),
  active            boolean not null default true,
  created_at        timestamptz not null default now(),
  constraint cohort_dates check (ends_at > starts_at)
);

create table public.cohort_members (
  cohort_id   uuid not null references public.cohorts (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (cohort_id, user_id)
);
create index cohort_members_user_idx on public.cohort_members (user_id);

-- ============================================================
-- entitlements: what a user has access to beyond the free tier
-- ============================================================
create table public.entitlements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  type        text not null check (type in ('job_ready_pack', 'campus_access')),
  starts_at   timestamptz not null default now(),
  expires_at  timestamptz,
  status      text not null default 'active' check (status in ('active', 'expired', 'revoked')),
  source      text not null check (source in ('beta_grant', 'campus', 'purchase', 'manual')),
  cohort_id   uuid references public.cohorts (id) on delete set null,
  note        text check (char_length(note) <= 200),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint entitlement_window check (expires_at is null or expires_at > starts_at),
  constraint campus_needs_cohort check (type <> 'campus_access' or source <> 'campus' or cohort_id is not null)
);
create index entitlements_user_idx on public.entitlements (user_id, status);

create trigger entitlements_set_updated_at
  before update on public.entitlements
  for each row execute function public.set_updated_at();

-- Audit trail: one row per insert / status or window change.
create table public.entitlement_audit (
  id              bigint generated always as identity primary key,
  entitlement_id  uuid not null,
  user_id         uuid not null,
  action          text not null check (action in ('granted', 'updated', 'revoked', 'deleted')),
  old_status      text,
  new_status      text,
  old_expires_at  timestamptz,
  new_expires_at  timestamptz,
  actor           text not null default coalesce(auth.uid()::text, current_user),
  at              timestamptz not null default now()
);

create or replace function public.audit_entitlement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.entitlement_audit (entitlement_id, user_id, action, new_status, new_expires_at)
    values (new.id, new.user_id, 'granted', new.status, new.expires_at);
    return new;
  elsif tg_op = 'UPDATE' then
    if new.status is distinct from old.status or new.expires_at is distinct from old.expires_at then
      insert into public.entitlement_audit (entitlement_id, user_id, action, old_status, new_status, old_expires_at, new_expires_at)
      values (new.id, new.user_id, case when new.status = 'revoked' then 'revoked' else 'updated' end,
              old.status, new.status, old.expires_at, new.expires_at);
    end if;
    return new;
  else
    insert into public.entitlement_audit (entitlement_id, user_id, action, old_status, old_expires_at)
    values (old.id, old.user_id, 'deleted', old.status, old.expires_at);
    return old;
  end if;
end;
$$;

create trigger entitlements_audit
  after insert or update or delete on public.entitlements
  for each row execute function public.audit_entitlement();

-- ============================================================
-- Admin-only grant / revoke (SQL editor or service role; not callable from the app)
-- ============================================================
create or replace function public.grant_entitlement(
  p_user_id uuid,
  p_type text,
  p_days integer,
  p_source text default 'beta_grant',
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_days is null or p_days < 1 or p_days > 365 then
    raise exception 'p_days must be between 1 and 365';
  end if;
  insert into public.entitlements (user_id, type, expires_at, source, note)
  values (p_user_id, p_type, now() + make_interval(days => p_days), p_source, p_note)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.revoke_entitlement(p_entitlement_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.entitlements set status = 'revoked' where id = p_entitlement_id;
$$;

revoke all on function public.grant_entitlement(uuid, text, integer, text, text) from public, anon, authenticated;
revoke all on function public.revoke_entitlement(uuid) from public, anon, authenticated;
revoke all on function public.audit_entitlement() from public, anon, authenticated;
grant execute on function public.grant_entitlement(uuid, text, integer, text, text) to service_role;
grant execute on function public.revoke_entitlement(uuid) to service_role;

-- ============================================================
-- join_cohort(code): the only way a user joins a cohort from the app
-- ============================================================
create or replace function public.join_cohort(p_code text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_cohort public.cohorts%rowtype;
  v_members integer;
  v_expires timestamptz;
  v_existing public.entitlements%rowtype;
begin
  if v_user is null then
    return json_build_object('ok', false, 'error', 'not_signed_in');
  end if;
  if v_code !~ '^[A-Z0-9-]{6,24}$' then
    return json_build_object('ok', false, 'error', 'invalid_code');
  end if;

  select * into v_cohort from public.cohorts where code = v_code;
  -- Same answer for "no such code" and "inactive", so codes cannot be probed.
  if not found or not v_cohort.active or now() < v_cohort.starts_at or now() >= v_cohort.ends_at then
    return json_build_object('ok', false, 'error', 'invalid_code');
  end if;

  if exists (select 1 from public.cohort_members where cohort_id = v_cohort.id and user_id = v_user) then
    select * into v_existing from public.entitlements
      where user_id = v_user and cohort_id = v_cohort.id and type = 'campus_access'
      order by created_at desc limit 1;
    return json_build_object('ok', true, 'already_member', true, 'cohort_id', v_cohort.id,
                             'cohort_name', v_cohort.name, 'expires_at', v_existing.expires_at);
  end if;

  -- Serialize joins per cohort so max_members holds under concurrency.
  perform 1 from public.cohorts where id = v_cohort.id for update;
  select count(*) into v_members from public.cohort_members where cohort_id = v_cohort.id;
  if v_members >= v_cohort.max_members then
    return json_build_object('ok', false, 'error', 'cohort_full');
  end if;

  insert into public.cohort_members (cohort_id, user_id) values (v_cohort.id, v_user)
    on conflict do nothing;
  if not found then
    -- A second, simultaneous join by the same user: the first one granted access.
    return json_build_object('ok', true, 'already_member', true, 'cohort_id', v_cohort.id,
                             'cohort_name', v_cohort.name, 'expires_at', null);
  end if;
  v_expires := least(v_cohort.ends_at, now() + make_interval(days => v_cohort.access_days));
  insert into public.entitlements (user_id, type, expires_at, source, cohort_id)
  values (v_user, 'campus_access', v_expires, 'campus', v_cohort.id);

  return json_build_object('ok', true, 'already_member', false, 'cohort_id', v_cohort.id,
                           'cohort_name', v_cohort.name, 'expires_at', v_expires);
end;
$$;

revoke all on function public.join_cohort(text) from public, anon;
grant execute on function public.join_cohort(text) to authenticated;

-- ============================================================
-- analytics_events: insert-only product events (see lib/analytics.ts)
-- ============================================================
create table public.analytics_events (
  id          bigint generated always as identity primary key,
  name        text not null check (name in (
                'landing_viewed', 'signup_completed', 'referral_received',
                'job_goal_created', 'onboarding_completed', 'feed_activated', 'first_lesson_completed',
                'skill_searched', 'skill_feed_generated',
                'lesson_started', 'lesson_completed', 'quiz_submitted', 'work_challenge_started', 'work_challenge_completed',
                'job_card_viewed', 'job_saved', 'apply_clicked',
                'job_ready_pack_viewed', 'pricing_option_selected', 'checkout_started', 'purchase_completed',
                'campus_invitation_used', 'cohort_joined', 'cohort_activated',
                'user_returned')),
  anon_id     uuid not null,
  user_id     uuid default auth.uid() references auth.users (id) on delete set null,
  props       jsonb not null default '{}'::jsonb
                check (jsonb_typeof(props) = 'object' and pg_column_size(props) <= 2048),
  client_at   timestamptz,
  created_at  timestamptz not null default now()
);
create index analytics_events_name_time_idx on public.analytics_events (name, created_at);
create index analytics_events_anon_idx on public.analytics_events (anon_id, created_at);
create index analytics_events_user_idx on public.analytics_events (user_id, created_at) where user_id is not null;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.cohorts enable row level security;
alter table public.cohort_members enable row level security;
alter table public.entitlements enable row level security;
alter table public.entitlement_audit enable row level security;
alter table public.analytics_events enable row level security;

create policy "cohorts: members can read their cohort"
  on public.cohorts for select to authenticated
  using (exists (select 1 from public.cohort_members m where m.cohort_id = cohorts.id and m.user_id = (select auth.uid())));

create policy "cohort_members: owner can read"
  on public.cohort_members for select to authenticated
  using (user_id = (select auth.uid()));

create policy "entitlements: owner can read"
  on public.entitlements for select to authenticated
  using (user_id = (select auth.uid()));

-- entitlement_audit: no policies, so no API access at all.

create policy "analytics_events: anyone can insert own events"
  on public.analytics_events for insert to anon, authenticated
  with check (user_id is not distinct from (select auth.uid()));

revoke all on public.cohorts, public.cohort_members, public.entitlements,
              public.entitlement_audit, public.analytics_events from anon, authenticated;
grant select (id, name, institution_name, starts_at, ends_at) on public.cohorts to authenticated;
grant select on public.cohort_members to authenticated;
-- note and updated_at are for admins only.
grant select (id, user_id, type, starts_at, expires_at, status, source, cohort_id, created_at) on public.entitlements to authenticated;
grant insert (name, anon_id, props, client_at) on public.analytics_events to anon, authenticated;
