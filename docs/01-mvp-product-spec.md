# RunLeague MVP Product Spec

## 1) Product Goal
- Make users run consistently through monthly accumulation and social competition.
- Show progress in a visual "grass" heatmap similar to GitHub contributions.

## 2) Core Value (MVP)
- Auto and manual activity collection.
- Monthly cumulative distance leaderboard.
- Crew-level and inter-crew ranking.
- Motivation through visual progress and simple streaks.

## 3) Target Users
- Runners who already track workouts with Samsung Health, Nike Run Club, or Garmin.
- Social users who stay motivated via group competition.
- Casual runners who need "small daily wins."

## 4) MVP Scope
- Auth: Email or social login.
- Profile: Nickname, avatar, timezone.
- Crew: Create crew, join crew, member list.
- Activity:
  - Manual distance entry.
  - 1 external provider integration first (recommended: Garmin).
- Dashboard:
  - Today distance.
  - Monthly cumulative distance.
  - Monthly heatmap.
  - Streak days.
- Leaderboard:
  - In-crew member ranking (monthly cumulative km).
  - Crew-vs-crew ranking (monthly cumulative km per crew).
- Notification:
  - Daily reminder if no run yet.
  - Weekly summary.

## 5) Non-MVP (Later)
- Real-time events and seasons.
- Advanced anti-cheat model.
- Route map and pace analytics.
- Team missions and sponsor rewards.

## 6) Success Metrics (First 30 days)
- D7 retention >= 35%
- D30 retention >= 20%
- Weekly active runners >= 50% of signed users
- Average monthly distance per active user >= 40km
- At least 60% users view leaderboard weekly

## 7) Constraints and Risks
- External API access policy differs by provider.
- Health/activity data is sensitive; explicit consent and deletion flow required.
- Timezone consistency must be deterministic for daily/monthly buckets.

## 8) Definition of Done (MVP)
- User can join a crew and log running distance.
- Dashboard shows accurate today/month total.
- Monthly leaderboard updates correctly.
- Heatmap reflects per-day run volume.
- Basic reminders work.
