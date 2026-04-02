-- RunLeague initial schema for Supabase (PostgreSQL)
-- Profiles are keyed by auth.users.id

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  avatar_url text,
  timezone text not null default 'Asia/Seoul',
  created_at timestamptz not null default now()
);

create table if not exists public.crews (
  id uuid primary key default gen_random_uuid (),
  name text not null,
  description text,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create table if not exists public.crew_members (
  crew_id uuid not null references public.crews (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (crew_id, user_id)
);

create table if not exists public.connected_providers (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null,
  external_user_id text,
  access_token_encrypted text,
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, provider)
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null,
  external_activity_id text,
  activity_type text not null default 'run',
  started_at timestamptz not null,
  ended_at timestamptz,
  distance_km numeric(7, 2) not null check (distance_km >= 0),
  duration_sec integer check (duration_sec is null or duration_sec >= 0),
  avg_pace_sec integer check (avg_pace_sec is null or avg_pace_sec >= 0),
  created_at timestamptz not null default now()
);

create unique index if not exists activities_unique_external
  on public.activities (source, external_activity_id)
  where external_activity_id is not null;

create table if not exists public.daily_stats (
  user_id uuid not null references public.profiles (id) on delete cascade,
  local_date date not null,
  total_distance_km numeric(7, 2) not null default 0,
  run_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

create table if not exists public.monthly_stats (
  user_id uuid not null references public.profiles (id) on delete cascade,
  year_month char(7) not null,
  total_distance_km numeric(8, 2) not null default 0,
  run_count integer not null default 0,
  longest_streak_days integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, year_month)
);

create table if not exists public.leaderboard_snapshots (
  id uuid primary key default gen_random_uuid (),
  year_month char(7) not null,
  scope text not null,
  scope_id uuid not null,
  subject_id uuid not null,
  distance_km numeric(8, 2) not null,
  rank integer not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activities_user_started_at on public.activities (user_id, started_at);
create index if not exists idx_daily_stats_date on public.daily_stats (local_date);
create index if not exists idx_monthly_stats_ym on public.monthly_stats (year_month);

alter table public.profiles enable row level security;
alter table public.crews enable row level security;
alter table public.crew_members enable row level security;
alter table public.connected_providers enable row level security;
alter table public.activities enable row level security;
alter table public.daily_stats enable row level security;
alter table public.monthly_stats enable row level security;
alter table public.leaderboard_snapshots enable row level security;

create policy "profiles_select_authenticated" on public.profiles for select to authenticated using (true);

create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (auth.uid () = id);

create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid () = id) with check (auth.uid () = id);

create policy "profiles_delete_own" on public.profiles for delete to authenticated using (auth.uid () = id);

create policy "crews_select_authenticated" on public.crews for select to authenticated using (true);

create policy "crews_insert_authenticated" on public.crews for insert to authenticated with check (auth.uid () = created_by);

create policy "crew_members_select_authenticated" on public.crew_members for select to authenticated using (true);

create policy "crew_members_insert_own" on public.crew_members for insert to authenticated with check (auth.uid () = user_id);

create policy "connected_providers_own" on public.connected_providers for all to authenticated using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "activities_own" on public.activities for all to authenticated using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "daily_stats_own" on public.daily_stats for all to authenticated using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "monthly_stats_own" on public.monthly_stats for all to authenticated using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "leaderboard_snapshots_read" on public.leaderboard_snapshots for select to authenticated using (true);

create or replace function public.handle_new_user ()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
as $$
begin
  insert into public.profiles (id, nickname)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '러너')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user ();
