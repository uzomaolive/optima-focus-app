# Capability Map: 2027 Digital Planner

## Architecture Context

The current app is a static Next.js export with client components and localStorage. There is no database, Supabase project, authentication, or server. All existing features are local-first. The planner must fit that architecture and must not break existing views.

Stage 2 continues that boundary. Goals and reviews live in `optima-planner` version 2, tasks stay in `optima-tasks`, and the Daily Journal and World Weekly Review stay unchanged.

## Modules

| Module id | Responsibility | Depends on |
|---|---|---|
| planner-core | Planner shell, navigation, data store, backup key, year 2027 | none |
| planner-goals | Goals at annual, quarterly, monthly, weekly, and daily levels; parent links and period keys; start and end dates; measurable targets, milestones, descriptions, reasons, priorities, progress sources, progress updates, falling-behind health, archive for completed goals, and task alignment | planner-core |
| planner-dashboard | Year and current-period overview: goal summary, cascade snapshot, falling-behind alerts, deadlines, tasks, journal entries, quick actions | planner-core, planner-goals, planner-quarterly, planner-monthly, planner-weekly, planner-daily |
| planner-quarterly | Four quarterly plans, quarterly goals under annual goals, monthly rollups and targets, quarter navigation | planner-goals |
| planner-monthly | Twelve monthly plans, monthly goals under quarterly goals, monthly targets and dated task list, goal cascade | planner-goals, planner-quarterly |
| planner-weekly | Weekly plan for Monday to Sunday, weekly goals under monthly goals, tasks grouped by day, add task for a day, goal cascade | planner-goals, planner-monthly |
| planner-daily | Daily plan, daily goals under weekly goals, today's priorities and tasks, link to the Daily Journal | planner-goals, planner-weekly |
| planner-habits | Custom habits, frequencies, check-ins, streaks, heatmaps | planner-core |
| planner-opportunities | Opportunity pipeline, deadlines, statuses, next actions | planner-core |
| planner-projects | Projects, milestones, linked tasks, linked goals, status | planner-goals |
| planner-notes | Notes beyond the daily journal, search and filters | planner-core |
| planner-calendar | Annual, monthly, weekly, and daily calendar aggregation | planner-goals, planner-daily, planner-projects |
| planner-analytics | Progress reports, category trends, month and quarter comparisons | planner-goals, planner-habits, planner-daily |
| planner-reviews | Daily, weekly, monthly, quarterly, and yearly reviews with live period snapshots, auto-drafted editable prompts, saved history, and next-period priorities | planner-goals, planner-quarterly, planner-monthly, planner-weekly, planner-daily |
| planner-sync | Accounts, cross-device persistence, Supabase or Firebase adapter | planner-core, planner-goals |

## Build Order

1. **Stage 1 (complete):** planner-core, planner-goals baseline, planner-dashboard baseline. Annual goals, categories, milestones, notes, goal alignment, and Dashboard.
2. **Stage 2:** planner-goals version 2, planner-quarterly, planner-monthly, planner-weekly, planner-daily, planner-reviews, and planner-dashboard extension. Goal cascade, period views, task panels, reviews from daily to yearly, falling-behind alerts, and archive.
3. **Stage 3:** planner-habits, planner-projects, planner-calendar. Habit tracking, project planning, and full calendar aggregation.
4. **Stage 4:** planner-opportunities, planner-notes, planner-analytics.
5. **Stage 5:** planner-sync after a backend project, credentials, and authentication choice are available.

Stage 2 ships as separate PRs in dependency order: goal model and goal UI, Plan workspace with cadence views, reviews, then dashboard and category integration. Every PR leaves the app working and old planner data readable.

## Recommended Priorities

### Goal cascading

Goals store a `level` (`annual`, `quarterly`, `monthly`, `weekly`, `daily`), an optional `parentGoalId`, and a `periodKey`. Annual goals exist in Stage 1. Stage 2 adds quarterly goals and makes the full chain editable: annual to quarterly to monthly to weekly to daily. Daily tasks stay in `optima-tasks` and link to goals through `goalIds`.

Goal detail and Plan views show parent links and child goals so daily work rolls into the year without duplicate goal records.

### Goal lifecycle and health

Stage 2 extends goals with start and end dates, a reason, measurable targets with target value, current value, and unit, progress sources, timestamped progress updates, falling-behind health, and archive for completed goals. Archived goals leave active lists and summaries but stay visible in the Archive view and in historical reviews.

### Reviews at every cadence

Reviews exist for daily, weekly, monthly, quarterly, and yearly periods. Each review shows a live snapshot of goals, tasks, progress updates, and falling-behind goals for the period, plus auto-drafted editable wins, blockers, lessons, next-period priorities, and notes. Daily reviews also show the day's Journal entry and link back to the Journal. Reviews save under `optima-planner` and join backups.

### Goal alignment indicator

Tasks keep an optional `goalIds` field and can link to goals at any level. Planner views show linked tasks and allow linking or unlinking existing tasks from goal detail. Stage 1 shipped this baseline. Stage 2 adds quick task creation from weekly and daily views with an optional goal link at the matching level.

## Blocked

- **planner-sync:** no Supabase project, database, authentication, or server exists. The app has no credentials and the user has no paid budget. A free Firebase Spark or Supabase project must be chosen and configured before accounts and cross-device sync can be built.
- Stage 2 remains local-first and stores planner data under `optima-planner`. Backups include it.

## Constraints

- No new dependencies in Stages 1 and 2.
- No fake authentication.
- No static placeholder buttons for unbuilt modules.
- Only implemented sections appear in the planner navigation.
- Existing task, focus, calendar, journal, timer, and backup behavior must remain intact.
- Tasks stay in `optima-tasks`. Stage 2 must not create a second task store.
- The Daily Journal and World Weekly Review stay intact. Planner reviews complement them.
