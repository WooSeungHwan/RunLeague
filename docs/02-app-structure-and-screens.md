# RunLeague App Structure and Screens

## 1) Navigation (Bottom Tabs)
- Home
- Leaderboard
- Crew
- Profile

## 2) Screen List

### Home
- Components:
  - "Today km" card
  - "This month km" card
  - Monthly heatmap (calendar style)
  - Streak widget
  - Quick add run button
- Actions:
  - Add manual run
  - Sync provider data

### Leaderboard
- Tabs:
  - My Crew
  - Crew Battle
- My Crew:
  - Rank, user name, monthly km, streak
- Crew Battle:
  - Crew rank, crew total km, member count

### Crew
- Current crew summary
- Member list
- Invite code or join request
- Recent crew activities feed (basic)

### Profile
- Account settings
- Connected providers
- Timezone and unit settings
- Privacy controls and data deletion request

## 3) UX Notes
- Default unit: km
- Heatmap color legend always visible (0, light, mid, deep, max)
- Top 3 in leaderboard has special badge color
- Empty state should push first action:
  - "Connect provider"
  - "Add first run"

## 4) Suggested Folder Structure (React Native Example)
- `src/screens/`
- `src/components/`
- `src/features/auth/`
- `src/features/activity/`
- `src/features/leaderboard/`
- `src/features/crew/`
- `src/services/api/`
- `src/services/providers/`
- `src/utils/date/`
- `src/theme/`

## 5) v1 User Flow
1. Sign up
2. Create or join crew
3. Connect provider (or manual entry)
4. Record run
5. Check home heatmap and rank
6. Return daily through reminder
