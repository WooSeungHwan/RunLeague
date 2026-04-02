-- Maintain daily_stats and monthly_stats when activities change.
-- Uses profile timezone for local_date bucketing (default Asia/Seoul).

create or replace function public.bump_daily (
  p_user uuid,
  p_date date,
  p_delta_km numeric,
  p_delta_count integer
)
  returns void
  language plpgsql
  security definer
  set search_path = public
as $$
declare
  cur_km numeric;
  cur_cnt integer;
begin
  select total_distance_km, run_count
    into cur_km, cur_cnt
  from public.daily_stats
  where user_id = p_user
    and local_date = p_date;

  if not found then
    if p_delta_km = 0 and p_delta_count = 0 then
      return;
    end if;
    insert into public.daily_stats (user_id, local_date, total_distance_km, run_count, updated_at)
    values (p_user, p_date, greatest (0, p_delta_km), greatest (0, p_delta_count), now());
    return;
  end if;

  cur_km := cur_km + p_delta_km;
  cur_cnt := cur_cnt + p_delta_count;

  if cur_km <= 0 or cur_cnt <= 0 then
    delete from public.daily_stats
    where user_id = p_user
      and local_date = p_date;
  else
    update public.daily_stats
    set
      total_distance_km = cur_km,
      run_count = cur_cnt,
      updated_at = now()
    where user_id = p_user
      and local_date = p_date;
  end if;
end;
$$;

create or replace function public.bump_monthly (
  p_user uuid,
  p_ym text,
  p_delta_km numeric,
  p_delta_count integer
)
  returns void
  language plpgsql
  security definer
  set search_path = public
as $$
declare
  cur_km numeric;
  cur_cnt integer;
begin
  select total_distance_km, run_count
    into cur_km, cur_cnt
  from public.monthly_stats
  where user_id = p_user
    and year_month = p_ym;

  if not found then
    if p_delta_km = 0 and p_delta_count = 0 then
      return;
    end if;
    insert into public.monthly_stats (user_id, year_month, total_distance_km, run_count, longest_streak_days, updated_at)
    values (p_user, p_ym, greatest (0, p_delta_km), greatest (0, p_delta_count), 0, now());
    return;
  end if;

  cur_km := cur_km + p_delta_km;
  cur_cnt := cur_cnt + p_delta_count;

  if cur_km <= 0 or cur_cnt <= 0 then
    delete from public.monthly_stats
    where user_id = p_user
      and year_month = p_ym;
  else
    update public.monthly_stats
    set
      total_distance_km = cur_km,
      run_count = cur_cnt,
      updated_at = now()
    where user_id = p_user
      and year_month = p_ym;
  end if;
end;
$$;

create or replace function public.reconcile_activity_stats ()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
as $$
declare
  tz text;
  uid uuid;
  old_d date;
  new_d date;
  old_km numeric;
  new_km numeric;
begin
  uid := coalesce (new.user_id, old.user_id);
  select p.timezone into tz
  from public.profiles p
  where p.id = uid;

  tz := coalesce (tz, 'Asia/Seoul');

  if tg_op = 'INSERT' then
    new_d := (new.started_at at time zone tz)::date;
    new_km := new.distance_km;
    perform public.bump_daily (uid, new_d, new_km, 1);
    perform public.bump_monthly (uid, to_char (new_d, 'YYYY-MM'), new_km, 1);
    return new;
  elsif tg_op = 'DELETE' then
    old_d := (old.started_at at time zone tz)::date;
    old_km := old.distance_km;
    perform public.bump_daily (uid, old_d, -old_km, -1);
    perform public.bump_monthly (uid, to_char (old_d, 'YYYY-MM'), -old_km, -1);
    return old;
  elsif tg_op = 'UPDATE' then
    old_d := (old.started_at at time zone tz)::date;
    new_d := (new.started_at at time zone tz)::date;
    old_km := old.distance_km;
    new_km := new.distance_km;
    if old_d = new_d and old_km = new_km then
      return new;
    end if;
    perform public.bump_daily (uid, old_d, -old_km, -1);
    perform public.bump_monthly (uid, to_char (old_d, 'YYYY-MM'), -old_km, -1);
    perform public.bump_daily (uid, new_d, new_km, 1);
    perform public.bump_monthly (uid, to_char (new_d, 'YYYY-MM'), new_km, 1);
    return new;
  end if;

  return null;
end;
$$;

drop trigger if exists on_activity_changed on public.activities;

create trigger on_activity_changed
  after insert or update or delete on public.activities
  for each row
  execute function public.reconcile_activity_stats ();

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
    coalesce(
      new.raw_user_meta_data ->> 'nickname',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      '러너'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
