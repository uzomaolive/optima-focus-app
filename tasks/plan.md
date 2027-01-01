# Implementation Plan: 2027 Digital Planner Stage 2

## Overview

Add the goal cascade and review system to the 2027 Digital Planner: annual, quarterly, monthly, weekly, and daily goals, parent links, start and end dates, measurable targets, progress sources, progress updates, falling-behind health, archive for completed goals, Plan views with period navigation and task lists, reviews from daily to yearly, and dashboard and category updates.

The module map is in `SPEC-planner-capability-map.md`. The full contract is in `SPEC-planner-goal-cascade.md`. This plan covers `planner-goals` version 2, `planner-quarterly`, `planner-monthly`, `planner-weekly`, `planner-daily`, `planner-reviews`, and the `planner-dashboard` extension.

## Architecture Decisions

- Keep the app local-first. Stage 2 adds no backend, authentication, or dependencies.
- Bump `optima-planner` to version 2 and migrate version 1 data in `loadPlannerData`. Version 2 adds the `quarterly` level, goal dates, reason, metric, progress source, updates, archive timestamp, and reviews.
- Split pure planner logic into `src/lib/plannerPeriods.ts` for period math and `src/lib/plannerReviews.ts` for review snapshots and drafts. `src/lib/planner.ts` keeps types, storage, normalization, progress, health, and goal helpers.
- Keep one goal data set and one task store. Goals link through `parentGoalId` and `periodKey`; tasks stay in `optima-tasks` and link through `goalIds`.
- Make progress source explicit: manual, milestones, metric, or children. Completed goals always show 100. Archived completed goals still count in child rollups and historical reviews.
- Make archive available only for completed goals and reversible. Active views exclude archived goals; Archive view and reviews include them.
- Use current-period highlighting only when today is in the planner year. Otherwise default to the first period of the year.
- Keep the Daily Journal and World Weekly Review unchanged. Planner reviews store their own records in `optima-planner` and link to the Journal for daily context.
- Ship in four PR slices in dependency order. Each slice leaves the app building, keeps version 1 data readable, and updates README when behavior changes.

## PR Slices

| PR | Modules | Tasks | Outcome |
|---|---|---|---|
| 1 | planner-goals version 2 | Tasks 1 to 4 | Goals have five levels, dates, metrics, progress sources, updates, health, and archive. Existing views stay working with version 2 data. |
| 2 | planner-quarterly, planner-monthly, planner-weekly, planner-daily | Tasks 5 to 7 | Plan workspace with cadence tabs, period navigation, child links, and task lists for month, week, and today. |
| 3 | planner-reviews | Tasks 8 to 9 | Reviews for daily, weekly, monthly, quarterly, and yearly periods with snapshots, drafts, saved history, and Journal context. |
| 4 | planner-dashboard, docs | Tasks 10 to 12 | Dashboard cascade snapshot, falling-behind alerts, category updates, documentation, and full verification. |

PR 2 to PR 4 are stacked on the previous slice branch until PR 1 merges. Retarget each PR to `main` after its base PR merges. Keep branches short-lived.

## Task List

### Phase 1: Goal model version 2 and lifecycle

- [x] Task 1: Extend planner data model, migration, and period and health helpers
  - Acceptance: `PlannerData` version 2 includes `reviews`; goals include `startDate`, `endDate`, `reason`, `metric`, `progressSource`, `updates`, and `archivedAt`; version 1 goals migrate with notes to updates and deadline to end date; parent links are validated against missing parents, level, year, and cycles; period helpers cover annual through daily with ISO weeks Monday to Sunday; `goalProgress`, `expectedProgress`, `goalHealth`, active and archived filters, and parent and child helpers work; existing callers compile with the new progress signature and field names.
  - Verify: `./node_modules/.bin/tsc --noEmit`; seed version 1 data in localStorage, open Planner, edit one goal, confirm storage is version 2 with goals intact and notes as updates.
  - Files: `src/lib/planner.ts`, `src/lib/plannerPeriods.ts`, compile fixes in `src/components/planner/*` and `src/components/Planner.tsx`.
  - Size: Large, split data model and period helpers into two commits if needed.
  - Depends on: none.

- [x] Task 2: Build goal form version 2
  - Acceptance: goal form supports level, matching period selector, optional parent selector grouped by period and limited to one level above, start and end dates, reason, target label, metric target value and unit, current metric value, progress source with children disabled when no child goals exist, priority, status, and manual progress when source is manual; validation blocks empty title, invalid dates, metric source without positive target, and invalid parent; editing preserves milestones, updates, archive state, and id; opening from Add child prefills next level, parent, and period inside the parent period.
  - Verify: browser create and edit flows for all levels; invalid inputs show inline errors; reload persists.
  - Files: `src/components/planner/GoalFormModal.tsx`, `src/components/Planner.tsx`.
  - Size: Large.
  - Depends on: Task 1.

- [x] Task 3: Update goal card, goal detail, progress updates, child links, and archive
  - Acceptance: goal cards show level and period, falling-behind badge, dates, target, progress source summary, parent context, child count and average progress; goal detail shows parent breadcrumb, child goals with open and add actions, metric current and target values, healthy or falling-behind status with actual and expected progress, milestone behavior, and adaptive progress update form; saving an update appends timestamped history and updates manual progress or metric current value; updates can be deleted without changing progress; completed goals can be archived, archived goals can be restored, and delete confirmation explains child unlink and task link cleanup; deleting clears direct child parent links and task goal ids.
  - Verify: browser create chain, add manual and metric updates, toggle milestones, archive and restore, delete parent with child, reload after each flow.
  - Files: `src/components/planner/GoalCard.tsx`, `src/components/planner/GoalDetailModal.tsx`, `src/components/planner/PlannerGoalsView.tsx`, `src/components/Planner.tsx`.
  - Size: Large.
  - Depends on: Tasks 1 and 2.

- [x] Task 4: Keep Annual view, Categories, and Dashboard compatible with version 2 data
  - Acceptance: existing Annual view lists active annual goals with new fields; progress calculations pass all goals for child rollup; archived goals are excluded from existing lists, summaries, and category counts; categories delete still reassigns goals; Stage 1 dashboard, task, journal, and quick action behavior still works while full cascade dashboard waits for PR 4.
  - Verify: `tsc --noEmit`; `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`; browser smoke on existing planner flows and version 1 migration path.
  - Files: `src/components/planner/PlannerGoalsView.tsx`, `src/components/planner/PlannerCategoriesView.tsx`, `src/components/planner/PlannerDashboard.tsx`, `src/components/Planner.tsx`.
  - Size: Medium.
  - Depends on: Task 3.

### Checkpoint: PR 1

- [x] TypeScript and build pass
- [x] Version 1 planner data migrates without loss
- [x] Goal CRUD works with five levels, dates, metrics, updates, health, and archive
- [x] Existing Pomodoro, Calendar, Journal, and World flows still work

### Phase 2: Plan workspace and period views

- [x] Task 5: Build Plan workspace with cadence tabs, period navigation, filters, and archive view
  - Acceptance: Planner sidebar shows Dashboard, Plan, Reviews, and Categories; Plan has Annual, Quarterly, Monthly, Weekly, and Today tabs; each tab has a period navigator with previous, next, and current period action, date range, and goal count; goal CRUD works per tab with matching level and period defaults; shared search, category and status filters, and sort work; category filter set from Categories persists across tabs; Annual tab has Archive toggle showing archived goals with restore and delete; empty states include Add goal; layout works at 320, 390, and 1280.
  - Verify: browser tab and period navigation, create and edit goals in each tab, archive toggle, mobile overflow check.
  - Files: `src/components/planner/PlannerPlanView.tsx` (new, replaces `PlannerGoalsView.tsx`), `src/components/Planner.tsx`, `src/components/planner/GoalCard.tsx`, remove `src/components/planner/PlannerGoalsView.tsx`.
  - Size: Large.
  - Depends on: Task 4.

- [x] Task 6: Build period task panels and quick task integration
  - Acceptance: Monthly tab shows tasks scheduled in the month grouped by date; Weekly tab shows tasks grouped Monday to Sunday with add task per day; Today tab shows incomplete undated tasks and tasks scheduled for the selected date with completed tasks grouped below; task rows show completion state and linked goal names; quick task modal accepts default date and optional default goal, lists active non-archived goals grouped by level, writes full task records to `optima-tasks` through the existing save helper, and notifies other views; Today has a link to Journal.
  - Verify: add tasks from Monthly, Weekly, and Today; inspect `optima-tasks`; confirm task appears in Pomodoro and Calendar after task-change event; reload persists.
  - Files: `src/components/planner/PlannerPeriodTasks.tsx` (new), `src/components/planner/QuickTaskModal.tsx`, `src/components/planner/PlannerPlanView.tsx`, `src/components/Planner.tsx`.
  - Size: Large.
  - Depends on: Task 5.

- [x] Task 7: Complete cascade navigation and child goal creation in Plan
  - Acceptance: goal cards and detail show parent breadcrumb and child goal summaries; Add child goal prefills next level, parent, and period inside parent period; child goal links open detail; child progress rollup source shows average of direct children including archived completed children; Plan tabs reflect goals created from child actions; creating the full annual to daily German example works end to end.
  - Verify: browser walkthrough of the German goal chain, child progress rollup, parent navigation, and period view updates.
  - Files: `src/components/planner/GoalCard.tsx`, `src/components/planner/GoalDetailModal.tsx`, `src/components/planner/PlannerPlanView.tsx`, `src/components/Planner.tsx`.
  - Size: Medium.
  - Depends on: Tasks 5 and 6.

### Checkpoint: PR 2

- [x] Plan tabs and period navigation work for all five levels
- [x] Goal cascade is visible and editable from year to day
- [x] Monthly, weekly, and today task lists work and stay in sync with `optima-tasks`
- [x] Mobile layouts pass at 320, 390, and 1280

### Phase 3: Reviews

- [x] Task 8: Add review snapshot and auto-draft helpers
  - Acceptance: helpers collect goals whose period lies fully inside the review period, include archived completed goals, collect tasks scheduled in the period, collect goal updates in the period, compute counts and average progress, list falling-behind goals and overdue milestones, return the daily Journal snapshot, and generate draft wins, blockers, and next priorities with caps of five; normalize saved reviews by cadence and period key; no UI divergence from the spec.
  - Verify: `./node_modules/.bin/tsc --noEmit`; browser seeded data checks through the Reviews view in Task 9.
  - Files: `src/lib/plannerReviews.ts`, `src/lib/plannerPeriods.ts` if period helpers need review-specific adjustments.
  - Size: Medium.
  - Depends on: Task 1.

- [x] Task 9: Build Reviews workspace and persistence
  - Acceptance: sidebar Reviews opens cadence tabs Daily, Weekly, Monthly, Quarterly, and Yearly with matching period navigator; live snapshot shows goals, progress, falling-behind goals, updates, and tasks; daily review shows Journal mood and excerpt with Open Journal action; unsaved periods show auto-draft in editable Wins, Blockers, Lessons, Next priorities, and Notes fields; Save creates or updates one review per cadence and period key; saved review loads on return and saved history lists periods newest first; saved indicator shows in navigator; reviews persist on reload; backup export and import restore goals and reviews; mobile layout has no overflow.
  - Verify: browser save and edit reviews for all five cadences, reload, open past review from history, test daily Journal link, back up and restore, check 320, 390, and 1280.
  - Files: `src/components/planner/PlannerReviewsView.tsx` (new), `src/components/Planner.tsx`, `src/app/globals.css` only if a new token is needed.
  - Size: Large.
  - Depends on: Tasks 5, 7, and 8.

### Checkpoint: PR 3

- [x] Reviews for daily, weekly, monthly, quarterly, and yearly periods auto-draft, save, edit, and reload
- [x] Daily review links to Journal and shows the day's entry
- [x] Backup round trip keeps version 2 goals and reviews
- [x] Mobile layouts pass at 320, 390, and 1280

### Phase 4: Dashboard, categories, documentation

- [x] Task 10: Update Dashboard with cascade snapshot and falling-behind alerts
  - Acceptance: goal summary, progress ring, status breakdown, and category bars use active non-archived goals across all levels; active goals show level badges and parent context sorted behind first then nearest end date; deadlines and milestones include all active levels; current quarter, month, week, and today cards show period label, goal count, average progress, and task completion for today, and open matching Plan tab and period; falling-behind section lists active behind goals sorted by gap with actual and expected progress and opens detail; section hidden when empty; today's priorities, upcoming tasks, journal entries, alignment summary, and quick actions keep working.
  - Verify: browser seeded data, forced past end date for behind goal, click-through from period cards and alert rows, archive exclusion, widths 320, 390, 1280.
  - Files: `src/components/planner/PlannerDashboard.tsx`, `src/components/Planner.tsx`.
  - Size: Medium.
  - Depends on: Tasks 5, 7, and 9.

- [x] Task 11: Update Categories for goals across all levels
  - Acceptance: category cards count active non-archived goals across all levels and average their progress; View Goals opens Plan with the category filter set on the current or Annual tab; filter persists while switching tabs; deleting a category moves goals at every level to the fallback category; archived goals are excluded from counts.
  - Verify: browser create goals at multiple levels in one category, open category view, switch tabs, delete category and check reassignment.
  - Files: `src/components/planner/PlannerCategoriesView.tsx`, `src/components/planner/PlannerPlanView.tsx`, `src/components/Planner.tsx`.
  - Size: Small.
  - Depends on: Task 10.

- [x] Task 12: Update documentation and run full verification
  - Acceptance: README documents goal cascade, goal dates and targets, progress sources, progress updates, falling-behind health, archive, Plan tabs, reviews from daily to yearly, and local-first storage; spec, plan, and todo match the implementation; all Stage 2 scenario checks pass.
  - Verify: `./node_modules/.bin/tsc --noEmit`; `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`; `npm run lint` baseline check; full browser checklist including version 1 migration, backup round trip, and existing views.
  - Files: `README.md`, `SPEC-planner-goal-cascade.md`, `tasks/plan.md`, `tasks/todo.md`.
  - Size: Small.
  - Depends on: Tasks 10 and 11.

### Checkpoint: Complete

- [x] All success criteria in `SPEC-planner-goal-cascade.md` met
- [x] All four PRs opened in order
- [ ] All PRs merged after user review
- [x] Existing flows unaffected
- [x] No deploy attempted from a branch

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Version 1 migration drops notes, deadlines, or task links | Lost planning history | Normalize in one tested path; seed real version 1 data; verify version 2 save after a single edit |
| Parent links create cycles or orphan goals | Broken rollups and navigation | Validate parent level, year, and cycles in normalization and form; deletion unlinks children explicitly |
| Child progress recursion loops | App freezes | Prevent cycles on write and normalize saved data; tree depth is capped by five levels |
| ISO week and timezone edge cases | Wrong week range or period key | Use UTC date-only helpers like `dayKey`; verify weeks at year boundaries; keep period keys normalized |
| Task writes overwrite timer updates | Data loss | Read latest `optima-tasks`, write, notify, subscribe to changes as Stage 1 does |
| Archived goals skew active stats or disappear from history | Confusing numbers | Active views exclude archive; reviews and child rollups explicitly include archived completed goals |
| Duplicate reviews or lost edits | Review data issues | One review per cadence and period key; draft only when no saved review; explicit Save and saved indicator |
| Plan workspace becomes cluttered on mobile | Poor usability | Compact sidebar and tabs, wrapping or horizontal scroll, `min-w-0`, test at 320 |
| Stage 2 scope grows into habits or calendar | Delays and bugs | Keep non-goals explicit; leave placeholder modules out of navigation |
| Backup import rejects or loses version 2 data | Data loss | Keep object-based validation, version 1 import normalization, and export/import round trip test |

## Open Questions

- Which free backend (Firebase Spark or Supabase) will be used later for accounts and cross-device sync? No Stage 2 work depends on this.
- Habits, projects, opportunities, full calendar aggregation, and analytics stay in later stages.
- No blocking questions for Stage 2.
