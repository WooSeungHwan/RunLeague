# RunLeague Heatmap Rules and Development Plan

## 1) Heatmap Color Rules (GitHub-like)

### Distance to intensity mapping
- Level 0: 0.00 km -> `#ebedf0`
- Level 1: 0.01-2.99 km -> `#c6e48b`
- Level 2: 3.00-5.99 km -> `#7bc96f`
- Level 3: 6.00-9.99 km -> `#239a3b`
- Level 4: >=10.00 km -> `#196127`

### Display logic
- One cell per local date.
- Tooltip: date, total km, run count.
- Month switcher for past history.

## 2) Streak Rules
- Streak increments if daily total > 0 km.
- Streak resets if one full day has 0 km.
- Show:
  - Current streak
  - Best streak in month

## 3) Motivation UX
- If user runs today:
  - Show "Great, you added color today."
- If 2 consecutive no-run days:
  - Show "Small run keeps streak alive."
- On new personal monthly best:
  - Show celebratory badge animation.

## 4) Development Plan (Week 1)

### Day 1
- Set up project (mobile + backend)
- Auth + user profile table

### Day 2
- Crew/crew_members APIs
- Basic crew UI

### Day 3
- Manual activity input
- Daily/monthly stats update job

### Day 4
- Home dashboard cards
- Heatmap component with static color rules

### Day 5
- Crew and crew-vs-crew leaderboard APIs + UI

### Day 6
- Provider sync skeleton endpoint (single provider)
- Notification basics

### Day 7
- QA and test flight with 5-10 users
- Fix critical onboarding issues

## 5) QA Checklist
- Same activity is not imported twice.
- Timezone changes do not break monthly totals.
- Leaderboard rank is stable under ties.
- Heatmap values match daily_stats exactly.
- User data deletion removes related records.
