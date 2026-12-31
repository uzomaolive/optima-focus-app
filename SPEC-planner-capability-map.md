# Capability Map: 2027 Digital Planner

## Architecture Context

The current app is a static Next.js export with client components and localStorage. There is no database, Supabase project, authentication, or server. All existing features are local-first. The planner must fit that architecture and must not break existing views.

## Modules

| Module id | Responsibility | Depends on |
|---|---|---|
| planner-core | Planner shell, navigation, data store, backup key, year 2027 | none |
| planner-goals | Annual goals, categories, milestones, notes, priority, status, progress, cascading fields, task alignment | planner-core |
| planner-dashboard | Year overview, goal summary, deadlines, existing tasks, recent journal entries, quick actions | planner-core, planner-goals |
| planner-monthly | Twelve monthly plans, monthly targets, monthly calendar, goal cascade | planner-goals |
| planner-weekly | Weekly plan, Monday to Sunday tasks, link tasks to goals, automatic weekly review | planner-goals, planner-daily |
| planner-daily | Daily plan, priorities, time blocks, daily habits, daily reflection | planner-goals, planner-core |
| planner-habits | Custom habits, frequencies, check-ins, streaks, heatmaps | planner-core |
| planner-opportunities | Opportunity pipeline, deadlines, statuses, next actions | planner-core |
| planner-projects | Projects, milestones, linked tasks, linked goals, status | planner-goals |
| planner-notes | Notes and journal beyond the daily journal, search and filters | planner-core |
| planner-calendar | Annual, monthly, weekly, and daily calendar aggregation | planner-goals, planner-daily, planner-projects |
| planner-analytics | Progress reports, category trends, month and quarter comparisons | planner-goals, planner-habits, planner-daily |
| planner-reviews | Monthly and year-end reviews; automatic weekly review generation | planner-goals, planner-daily, planner-weekly |
| planner-sync | Accounts, cross-device persistence, Supabase or Firebase adapter | planner-core, planner-goals |

## Build Order

1. **Stage 1:** planner-core, planner-goals, planner-dashboard. Annual goals, categories, milestones, notes, goal alignment baseline, and Dashboard.
2. **Stage 2:** planner-monthly, planner-weekly, automatic weekly review, monthly and weekly goal cascading.
3. **Stage 3:** planner-daily, planner-habits, planner-calendar, planner-projects. Daily goal alignment at task creation.
4. **Stage 4:** planner-opportunities, planner-notes, planner-analytics, planner-reviews.
5. **Stage 5:** planner-sync after a backend project, credentials, and authentication choice are available.

## Recommended Priorities

### Goal cascading

Goals store a `level` (`annual`, `monthly`, `weekly`, `daily`), optional `parentGoalId`, and optional `periodKey`. Annual goals exist in Stage 1. Monthly, weekly, and daily views will create child goals that point upward, so daily work can roll into the year without duplicate goal records.

### Automatic weekly review

The weekly module will generate a review from the week's tasks, goals, habits, and goal alignment, with prompts for accomplishments, progress, blockers, lessons, and next-week priorities. The existing World Weekly Review stays intact.

### Goal alignment indicator

Tasks gain an optional `goalIds` field. The planner can add a task with a linked goal, link or unlink existing tasks from a goal, and show how many linked tasks are open or complete. Stage 1 ships this baseline. Daily task creation will use the same field.

## Blocked

- **planner-sync:** no Supabase project, database, authentication, or server exists. The app has no credentials and the user has no paid budget. A free Firebase Spark or Supabase project must be chosen and configured before accounts and cross-device sync can be built.
- Stage 1 remains local-first and stores planner data under `optima-planner`. Backups include it.

## Constraints

- No new dependencies in Stage 1.
- No fake authentication.
- No static placeholder buttons for unbuilt modules.
- Only implemented sections appear in the planner navigation.
- Existing task, focus, calendar, journal, timer, and backup behavior must remain intact.
