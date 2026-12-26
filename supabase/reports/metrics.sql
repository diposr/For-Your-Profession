-- FYP product metrics, read straight from public.analytics_events.
--
-- Run in the Supabase SQL editor (admin). Read-only: SELECT statements only.
-- Definitions are in docs/BUSINESS-METRICS.md. Every number these queries
-- return is measured from real events; nothing here is an estimate.
--
-- Limits to keep in mind when reading the results:
--   * anon_id is one browser, not one person. A person on two devices counts
--     twice; clearing browser data starts a new anon_id.
--   * Demo mode (?demo=1) sends no events. Local mode (no Supabase) cannot
--     store them either.
--   * Events start on the day the migration is applied; there is no history
--     before that.
--   * checkout_started and purchase_completed are reserved: the app has no
--     checkout, so they stay at zero.
--
-- Change the window in each "params" CTE (default: last 30 days).

-- ============================================================
-- 1. Event volume: events and unique browsers per event
-- ============================================================
with params as (select now() - interval '30 days' as since)
select name,
       count(*)                as events,
       count(distinct anon_id) as browsers,
       count(distinct user_id) as signed_in_users
from public.analytics_events, params
where created_at >= params.since
group by name
order by events desc;

-- ============================================================
-- 2. Activation funnel (unique browsers reaching each step)
-- ============================================================
with params as (select now() - interval '30 days' as since),
steps(step, name) as (
  values (1, 'landing_viewed'), (2, 'job_goal_created'), (3, 'onboarding_completed'),
         (4, 'feed_activated'), (5, 'first_lesson_completed'), (6, 'job_card_viewed'),
         (7, 'work_challenge_completed'), (8, 'apply_clicked')
),
reached as (
  select s.step, s.name, count(distinct e.anon_id) as browsers
  from steps s
  left join public.analytics_events e on e.name = s.name and e.created_at >= (select since from params)
  group by s.step, s.name
)
select step, name, browsers,
       round(100.0 * browsers / nullif(first_value(browsers) over (order by step), 0), 1) as pct_of_landing,
       round(100.0 * browsers / nullif(lag(browsers) over (order by step), 0), 1)         as pct_of_previous
from reached
order by step;

-- ============================================================
-- 3. Acquisition: landings and signups by channel / campaign
-- ============================================================
with params as (select now() - interval '30 days' as since)
select coalesce(props->>'channel', '(langsung)')  as channel,
       coalesce(props->>'campaign', '-')          as campaign,
       count(distinct anon_id) filter (where name = 'landing_viewed')    as landing_browsers,
       count(distinct anon_id) filter (where name = 'signup_completed')  as signups,
       count(distinct anon_id) filter (where name = 'referral_received') as referral_landings
from public.analytics_events, params
where created_at >= params.since
group by 1, 2
order by landing_browsers desc;

-- ============================================================
-- 4. Retention D1 / D7 by first-visit day (per browser)
--    D1 = any event on the next calendar day; D7 = any event 7 days later.
--    Days are in Asia/Jakarta time.
-- ============================================================
with days as (
  select anon_id, (created_at at time zone 'Asia/Jakarta')::date as day
  from public.analytics_events
  group by 1, 2
),
first_day as (
  select anon_id, min(day) as d0 from days group by anon_id
)
select f.d0 as first_visit_day,
       count(*) as new_browsers,
       count(*) filter (where exists (select 1 from days d where d.anon_id = f.anon_id and d.day = f.d0 + 1)) as returned_d1,
       count(*) filter (where exists (select 1 from days d where d.anon_id = f.anon_id and d.day = f.d0 + 7)) as returned_d7,
       (current_date - f.d0) >= 7 as d7_complete
from first_day f
where f.d0 >= current_date - 60
group by f.d0
order by f.d0 desc;

-- ============================================================
-- 5. Weekly active browsers and apply clicks per active browser
--    "Active" = at least one learning or job event that week.
-- ============================================================
select date_trunc('week', created_at at time zone 'Asia/Jakarta')::date as week,
       count(distinct anon_id) filter (where name in ('lesson_started', 'lesson_completed', 'quiz_submitted',
                                                       'work_challenge_started', 'job_card_viewed')) as active_browsers,
       count(*) filter (where name = 'apply_clicked') as apply_clicks,
       round(count(*) filter (where name = 'apply_clicked')::numeric
             / nullif(count(distinct anon_id) filter (where name in ('lesson_started', 'lesson_completed', 'quiz_submitted',
                                                                       'work_challenge_started', 'job_card_viewed')), 0), 2) as apply_per_active
from public.analytics_events
where created_at >= now() - interval '12 weeks'
group by 1
order by 1 desc;

-- ============================================================
-- 6. Learning depth
-- ============================================================
with params as (select now() - interval '30 days' as since)
select count(distinct anon_id) filter (where name = 'lesson_started')            as started_a_lesson,
       count(distinct anon_id) filter (where name = 'lesson_completed')          as finished_a_lesson,
       count(*) filter (where name = 'lesson_completed')                         as lessons_finished,
       count(*) filter (where name = 'quiz_submitted' and props->>'result' = 'correct') as quiz_correct,
       count(*) filter (where name = 'quiz_submitted')                           as quiz_submitted,
       count(distinct anon_id) filter (where name = 'work_challenge_started')    as challenge_started,
       count(distinct anon_id) filter (where name = 'work_challenge_completed')  as challenge_completed
from public.analytics_events, params
where created_at >= params.since;

-- ============================================================
-- 7. Job Ready Pack interest (a stated preference, not a purchase)
-- ============================================================
with params as (select now() - interval '30 days' as since),
latest as (
  -- One answer per browser: the last option they picked.
  select distinct on (anon_id) anon_id, props->>'price_option' as price_option
  from public.analytics_events, params
  where name = 'pricing_option_selected' and created_at >= params.since
  order by anon_id, created_at desc
)
select (select count(distinct anon_id) from public.analytics_events, params
         where name = 'job_ready_pack_viewed' and created_at >= params.since) as viewed_pack,
       price_option,
       count(*) as browsers
from latest
group by price_option
order by price_option;

-- ============================================================
-- 8. Campus cohorts (B2B2C)
-- ============================================================
select c.name,
       c.institution_name,
       c.active,
       c.starts_at::date,
       c.ends_at::date,
       c.max_members,
       count(m.user_id) as members,
       (select count(distinct e.user_id) from public.analytics_events e
         where e.name = 'cohort_activated' and e.props->>'cohort_id' = c.id::text) as activated_members,
       (select count(distinct e.user_id) from public.analytics_events e
         where e.name in ('lesson_completed', 'work_challenge_completed', 'apply_clicked')
           and e.props->>'cohort_id' = c.id::text
           and e.created_at >= now() - interval '7 days') as active_last_7d
from public.cohorts c
left join public.cohort_members m on m.cohort_id = c.id
group by c.id
order by c.starts_at desc;

-- ============================================================
-- 9. Export: last 30 days of events without user ids (for a spreadsheet)
--    Use "Download CSV" in the SQL editor. anon_id is kept for counting
--    browsers; user_id is left out on purpose.
-- ============================================================
select created_at, name, anon_id, props
from public.analytics_events
where created_at >= now() - interval '30 days'
order by created_at;

-- ============================================================
-- 10. Skill search outcomes (search screen → AI / curated Feed)
--     The typed skill is never stored; `role` is the FYP track it matched.
-- ============================================================
with params as (select now() - interval '30 days' as since)
select coalesce(props->>'result', '-')   as result,
       coalesce(props->>'role', '(di luar jalur FYP)') as role,
       count(*)                          as events,
       count(distinct anon_id)           as browsers
from public.analytics_events, params
where name = 'skill_feed_generated' and created_at >= params.since
group by 1, 2
order by events desc;
