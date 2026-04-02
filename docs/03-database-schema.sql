-- RunLeague MVP database schema (PostgreSQL)

create table if not exists users (
  id uuid primary key,
  email text unique not null,
  nickname text not null,
  avatar_url text,
  timezone text not null default 'Asia/Seoul',
  created_at timestamptz not null default now()
);

create table if not exists crews (
  id uuid primary key,
  name text not null,
  description text,
  created_by uuid not null references users(id),
  created_at timestamptz not null default now()
);

create table if not exists crew_members (
  crew_id uuid not null references crews(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  role text not null default 'member', -- member | admin
  joined_at timestamptz not null default now(),
  primary key (crew_id, user_id)
);

create table if not exists connected_providers (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  provider text not null, -- samsung_health | nike | garmin
  external_user_id text,
  access_token_encrypted text,
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, provider)
);

create table if not exists activities (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  source text not null, -- manual | samsung_health | nike | garmin
  external_activity_id text,
  activity_type text not null default 'run',
  started_at timestamptz not null,
  ended_at timestamptz,
  distance_km numeric(7,2) not null check (distance_km >= 0),
  duration_sec integer check (duration_sec is null or duration_sec >= 0),
  avg_pace_sec integer check (avg_pace_sec is null or avg_pace_sec >= 0),
  created_at timestamptz not null default now(),
  unique (source, external_activity_id)
);

-- Cached daily aggregates per user
create table if not exists daily_stats (
  user_id uuid not null references users(id) on delete cascade,
  local_date date not null,
  total_distance_km numeric(7,2) not null default 0,
  run_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

-- Cached monthly aggregates per user
create table if not exists monthly_stats (
  user_id uuid not null references users(id) on delete cascade,
  year_month char(7) not null, -- YYYY-MM
  total_distance_km numeric(8,2) not null default 0,
  run_count integer not null default 0,
  longest_streak_days integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, year_month)
);

-- Materialized leaderboard snapshot (optional for performance)
create table if not exists leaderboard_snapshots (
  id uuid primary key,
  year_month char(7) not null,
  scope text not null, -- crew_members | crews
  scope_id uuid not null, -- crew id when scope=crew_members or crews
  subject_id uuid not null, -- user id or crew id
  distance_km numeric(8,2) not null,
  rank integer not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activities_user_started_at on activities(user_id, started_at);
create index if not exists idx_daily_stats_date on daily_stats(local_date);
create index if not exists idx_monthly_stats_ym on monthly_stats(year_month);
