-- FYP Skill Portfolio MVP schema.
--
-- Quest content (tracks, days, tasks, skills) stays static in lib/content.ts;
-- rows here reference it by stable string IDs (e.g. 'data-analyst', 'da-d7-t1').
--
-- Privacy rule: `profiles` is readable by anyone when is_public = true, so it
-- must never hold private data (email, phone, etc.). Email lives in auth.users.

-- ============================================================
-- Shared helpers
-- ============================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- profiles: one row per auth user
-- ============================================================
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text check (char_length(display_name) between 1 and 60),
  headline      text check (char_length(headline) <= 140),
  bio           text check (char_length(bio) <= 600),
  career_track  text check (career_track in
                  ('data-analyst', 'ui-ux-designer', 'digital-marketing', 'product-manager')),
  slug          text unique check (
                  slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'
                  and slug not in ('admin', 'api', 'app', 'p', 'login', 'signup',
                                   'settings', 'portfolio', 'fyp', 'support')
                ),
  is_public     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  -- A profile can only be public once it has a URL.
  constraint public_profile_needs_slug check (not is_public or slug is not null)
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create the profile automatically when someone signs up.
-- display_name comes from signUp({ options: { data: { display_name } } }).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 60), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- task_completions: which quest tasks a user has finished
-- ============================================================
create table public.task_completions (
  user_id       uuid not null references public.profiles (id) on delete cascade,
  task_id       text not null check (task_id ~ '^[a-z]+-d[0-9]+-t[0-9]+$'),
  completed_at  timestamptz not null default now(),
  primary key (user_id, task_id)
);

-- ============================================================
-- submissions: capstone / build work = portfolio entries
-- ============================================================
create table public.submissions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  career_track  text not null check (career_track in
                  ('data-analyst', 'ui-ux-designer', 'digital-marketing', 'product-manager')),
  task_id       text not null check (task_id ~ '^[a-z]+-d[0-9]+-t[0-9]+$'),
  title         text not null check (char_length(title) between 3 and 120),
  problem       text check (char_length(problem) <= 1000),
  approach      text check (char_length(approach) <= 2000),
  outcome       text check (char_length(outcome) <= 1000),
  -- https only: blocks javascript:, data: and plain-http links.
  evidence_url  text not null check (evidence_url ~ '^https://[^\s]+$' and char_length(evidence_url) <= 500),
  skills        text[] not null default '{}' check (cardinality(skills) <= 10),
  is_public     boolean not null default false,
  submitted_at  timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, task_id)
);

create index submissions_user_id_idx on public.submissions (user_id);

create trigger submissions_set_updated_at
  before update on public.submissions
  for each row execute function public.set_updated_at();

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.task_completions enable row level security;
alter table public.submissions enable row level security;

-- profiles ---------------------------------------------------
create policy "profiles: owner can read"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: anyone can read public profiles"
  on public.profiles for select to anon, authenticated
  using (is_public);

-- Fallback for accounts created before the trigger existed.
create policy "profiles: owner can insert own row"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles: owner can update"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- task_completions (never public) ----------------------------
create policy "task_completions: owner can read"
  on public.task_completions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "task_completions: owner can insert"
  on public.task_completions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "task_completions: owner can delete"
  on public.task_completions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- submissions ------------------------------------------------
create policy "submissions: owner can read"
  on public.submissions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "submissions: anyone can read published entries of public profiles"
  on public.submissions for select to anon, authenticated
  using (
    is_public
    and exists (
      select 1 from public.profiles p
      where p.id = submissions.user_id and p.is_public
    )
  );

create policy "submissions: owner can insert"
  on public.submissions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "submissions: owner can update"
  on public.submissions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "submissions: owner can delete"
  on public.submissions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- Table privileges (RLS above still decides which rows)
-- ============================================================
revoke all on public.profiles, public.task_completions, public.submissions from anon, authenticated;

grant select on public.profiles, public.submissions to anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.task_completions to authenticated;
grant select, insert, update, delete on public.submissions to authenticated;
