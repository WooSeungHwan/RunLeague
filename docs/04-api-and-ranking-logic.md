# RunLeague MVP API and Ranking Logic

## 1) API (Draft)

### Auth / User
- `POST /auth/signup`
- `POST /auth/login`
- `GET /me`
- `PATCH /me`

### Crew
- `POST /crews`
- `POST /crews/{crewId}/join`
- `GET /crews/{crewId}`
- `GET /crews/{crewId}/members`

### Activity
- `POST /activities/manual`
- `POST /providers/{provider}/sync`
- `GET /activities?from=YYYY-MM-DD&to=YYYY-MM-DD`

### Stats
- `GET /stats/today`
- `GET /stats/monthly?month=YYYY-MM`
- `GET /stats/heatmap?month=YYYY-MM`

### Leaderboard
- `GET /leaderboard/crew/{crewId}?month=YYYY-MM`
- `GET /leaderboard/crews?month=YYYY-MM`

## 2) Ranking Rules

### In-Crew User Ranking
- Target: all users in one crew.
- Score: sum of `distance_km` in selected month.
- Tie-breaker order:
  1. Higher monthly distance
  2. More active days in month
  3. Earlier time reaching final score
  4. Stable fallback: user_id ascending

### Crew-vs-Crew Ranking
- Target: all crews.
- Crew score:
  - Option A (simple): sum of all member monthly distance.
  - Option B (fair to size): average monthly distance per active member.
- For MVP, start with Option A and show member count to reduce confusion.

## 3) Aggregation Logic

### Daily bucket
- Convert activity `started_at` to user timezone.
- Use local date as bucket key.
- Update `daily_stats`.

### Monthly bucket
- Convert to user timezone first, then `YYYY-MM`.
- Update `monthly_stats`.

### Recalculation triggers
- New activity created
- Activity edited/deleted
- Provider sync completes

## 4) Duplicate and Integrity Controls
- Unique key: `(source, external_activity_id)` for provider data.
- Manual entries set `external_activity_id = null`.
- Reject impossible values:
  - `distance_km` < 0
  - Extreme pace outliers (optional warning, not hard reject in MVP)

## 5) Pseudocode (Monthly update)

```ts
function applyActivity(activity, userTz) {
  const localDate = toLocalDate(activity.startedAt, userTz); // YYYY-MM-DD
  const yearMonth = localDate.slice(0, 7); // YYYY-MM

  upsertDailyStats(activity.userId, localDate, activity.distanceKm);
  upsertMonthlyStats(activity.userId, yearMonth, activity.distanceKm);
}
```

## 6) Monthly Leaderboard Query Example (SQL)

```sql
select
  cm.crew_id,
  ms.user_id,
  ms.total_distance_km,
  rank() over (
    partition by cm.crew_id
    order by ms.total_distance_km desc, ms.run_count desc, ms.user_id asc
  ) as crew_rank
from crew_members cm
join monthly_stats ms on ms.user_id = cm.user_id
where ms.year_month = $1
  and cm.crew_id = $2;
```
