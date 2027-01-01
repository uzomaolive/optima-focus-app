# Spec: Planner Goal Cascade, Period Views, and Reviews

Map: `SPEC-planner-capability-map.md`

Modules: `planner-goals` (version 2), `planner-quarterly`, `planner-monthly`, `planner-weekly`, `planner-daily`, `planner-reviews`, `planner-dashboard` (extended)

Stage: 2

## Objective

Make the 2027 Digital Planner actionable from the yearly goal down to today's tasks. The user builds one chain:

- Annual goal: become proficient in German in 2027.
- Quarterly goal: reach A2 German proficiency by the end of Q1.
- Monthly target: complete January's A1 lessons.
- Weekly target: study German five days this week.
- Daily work: learn 20 new words, finish one grammar lesson, practise speaking for 15 minutes.

Stage 2 gives the planner:

- Goals at five levels with parent links and period keys.
- Goal start and end dates, reasons, measurable targets, progress sources, timestamped progress updates, falling-behind health, and archive for completed goals.
- A Plan workspace with Annual, Quarterly, Monthly, Weekly, and Today tabs, period navigation, and task lists for monthly, weekly, and daily planning.
- Reviews for daily, weekly, monthly, quarterly, and yearly periods with live snapshots and editable auto-drafted prompts.
- Dashboard and category updates that surface current-period progress and goals that are falling behind.

Stage 2 keeps the app local-first and does not add habits, projects, opportunities, analytics, calendar aggregation, or sync.

## Assumptions

1. The app stays local-first. Stage 2 adds no dependencies, backend, or authentication.
2. The planner is configured for 2027 in the UI. Period helpers accept a year so future years do not need a migration.
3. Goal levels are `annual`, `quarterly`, `monthly`, `weekly`, and `daily`. Period keys are `2027`, `2027-Q1`, `2027-01`, `2027-W01`, and `2027-01-15`. Weeks run Monday to Sunday and use ISO week numbering. All date values are `YYYY-MM-DD` strings handled in UTC, matching existing `dayKey` and `formatPlannerDate`.
4. A lower-level goal may point to one parent goal one level above in the same planner year. Parent links are optional, so standalone quarterly, monthly, weekly, and daily goals work. Parent links never create cycles.
5. Existing Stage 1 data in `optima-planner` migrates to version 2 without losing goals, categories, milestones, notes, task links, or progress.
6. Tasks stay in `optima-tasks`. Planner views read and write the same task records and notify `subscribeTasksChanged`. Stage 2 does not change task completion, rollover, or repeat behavior.
7. Priorities stay low, medium, and high per goal.
8. Archive is available only for completed goals. Archived goals leave active lists, dashboard summaries, categories, and cascade views. They still count in historical reviews and in child-goal progress rollups. Archive is reversible.
9. A goal chooses one progress source: manual, milestones, metric, or child goals. Existing goals default to milestones when milestones exist, otherwise manual.
10. A goal is falling behind when it is active and progress is at least 15 percentage points below expected time progress, or its end date has passed below 100 percent. Paused, completed, and archived goals are excluded.
11. The Daily Journal and World Weekly Review stay intact. Planner reviews complement them. Daily reviews show the day's Journal entry and link back to the Journal.
12. Sidebar navigation stays short: Dashboard, Plan, Reviews, Categories. Plan contains the five cadence tabs. Archive is a toggle in the Annual tab.

## Tech Stack

- Next.js 16.1.7 app router, static export.
- React 19.2.3 with TypeScript strict mode.
- Tailwind CSS v4 and existing CSS tokens.
- Framer Motion for modal and progress motion where it already exists.
- Lucide React icons.
- localStorage persistence under `optima-planner` version 2 and existing `optima-tasks`.
- Existing task store, history, journal, and backup system.

## Commands

```bash
# Development
npm run dev

# Type check
./node_modules/.bin/tsc --noEmit

# Lint
npm run lint

# Static production build with the GitHub Pages base path
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build

# Serve the exported app for manual checks
python3 -m http.server 4173 --bind 127.0.0.1 --directory out
```

## Project Structure

```text
src/lib/planner.ts                      Planner types, defaults, storage, normalization, migration, progress, health, goal helpers
src/lib/plannerPeriods.ts               Period keys, ranges, labels, navigation, containment, parent suggestions
src/lib/plannerReviews.ts               Review normalization helpers, period snapshots, auto-draft generation
src/components/Planner.tsx              Shell, nav, state, handlers, view routing, modals
src/components/planner/PlannerPlanView.tsx      Plan workspace with cadence tabs, period navigator, filters, archive toggle
src/components/planner/PlannerPeriodTasks.tsx   Monthly dated task list, weekly day groups, today's task list
src/components/planner/PlannerReviewsView.tsx   Reviews workspace with cadence tabs, snapshot, form, history
src/components/planner/PlannerDashboard.tsx     Extended dashboard with cascade snapshot and falling-behind alerts
src/components/planner/PlannerCategoriesView.tsx Category counts across active goal levels
src/components/planner/GoalCard.tsx             Goal card with level, period, health, dates, rollups
src/components/planner/GoalFormModal.tsx        Goal form with level, period, parent, dates, metric, progress source
src/components/planner/GoalDetailModal.tsx      Goal detail with children, progress updates, archive, metrics
src/components/planner/QuickTaskModal.tsx       Quick task with default date and optional goal link
src/components/planner/PlannerGoalsView.tsx     Replaced by PlannerPlanView.tsx
src/app/page.tsx                        Existing Planner navigation and callbacks
src/app/globals.css                     Existing planner tokens; change only if a new token is needed
README.md                               Planner documentation
SPEC-planner-capability-map.md          Updated module map
SPEC-planner-goal-cascade.md            This spec
tasks/plan.md                           Stage 2 implementation plan
tasks/todo.md                           Stage 2 task checklist
```

## Code Style

- Full TypeScript types for stored records and helper inputs.
- Pure helpers in `src/lib` for period math, progress, health, snapshots, and drafts.
- Components update state through handlers in `Planner.tsx`; planner data saves through the existing save effect.
- Task writes read the latest `optima-tasks`, save, and notify other views.
- No static placeholder buttons.
- No `console.log`.
- Comments explain why, not what.
- Tailwind classes use existing surface, border, and planner accent tokens.
- Planner accents use `--planner-accent`. Health warnings use amber or rose surfaces with text labels, never color alone.

Example:

```ts
export const goalProgress = (goal: PlannerGoal, goals: PlannerGoal[]): number => {
  if (goal.status === 'completed') return 100;
  if (goal.progressSource === 'metric' && goal.metric.targetValue && goal.metric.targetValue > 0) {
    return clampPercent((goal.metric.currentValue / goal.metric.targetValue) * 100);
  }
  if (goal.progressSource === 'milestones' && goal.milestones.length > 0) {
    const done = goal.milestones.filter((milestone) => milestone.completed).length;
    return Math.round((done / goal.milestones.length) * 100);
  }
  if (goal.progressSource === 'children') {
    const children = goals.filter((item) => item.parentGoalId === goal.id);
    if (children.length === 0) return 0;
    return clampPercent(
      children.reduce((total, child) => total + goalProgress(child, goals), 0) / children.length,
    );
  }
  return clampPercent(goal.progress);
};
```

## Data Model

### `optima-planner`

```ts
type PlannerData = {
  version: 2;
  year: number; // 2027 by default
  categories: PlannerCategory[];
  goals: PlannerGoal[];
  reviews: PlannerReview[];
};
```

### Goal types

```ts
type GoalLevel = 'annual' | 'quarterly' | 'monthly' | 'weekly' | 'daily';
type GoalStatus = 'not-started' | 'in-progress' | 'paused' | 'completed';
type GoalPriority = 'low' | 'medium' | 'high';
type GoalProgressSource = 'manual' | 'milestones' | 'metric' | 'children';

type GoalMilestone = {
  id: string;
  title: string;
  dueDate?: string;
  completed: boolean;
};

type GoalUpdate = {
  id: string;
  body: string;
  createdAt: string;
  progress?: number; // progress percentage snapshot after the update
  value?: number; // metric current value snapshot when the source is metric
};

type GoalMetric = {
  targetValue: number | null;
  currentValue: number;
  unit: string;
};

type PlannerGoal = {
  id: string;
  year: number;
  level: GoalLevel;
  parentGoalId: string | null;
  periodKey: string;
  title: string;
  description: string;
  reason: string;
  categoryId: string;
  target: string;
  startDate: string;
  endDate: string;
  metric: GoalMetric;
  progressSource: GoalProgressSource;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
  milestones: GoalMilestone[];
  updates: GoalUpdate[];
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
```

Field rules:

- `label` text stays in `target` as the readable target.
- `startDate` and `endDate` default to the period range. `endDate` must be on or after `startDate`.
- `metric.targetValue` must be greater than 0 when `progressSource` is `metric`. `metric.currentValue` is 0 or greater. Progress clamps at 100.
- `updates` replaces Stage 1 `notes`. Old notes migrate to updates with no progress snapshot.
- `archivedAt` is null unless the goal was completed and archived.
- `progress` remains the manual value and the fallback when a source has no data.

### Review types

```ts
type ReviewCadence = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

type PlannerReview = {
  id: string;
  cadence: ReviewCadence;
  periodKey: string;
  periodStart: string;
  periodEnd: string;
  wins: string;
  blockers: string;
  lessons: string;
  nextPriorities: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};
```

### Normalization and migration

`loadPlannerData` accepts version 1 and version 2 data and always returns version 2.

Version 1 goal migration:

- Preserve id, year, level, parentGoalId, categoryId, title, description, target, priority, status, progress, milestones, createdAt, and updatedAt.
- Map `notes` to `updates` with id, body, and createdAt. Do not add progress snapshots.
- Map `deadline` to `endDate` when it is a valid date, otherwise use the period end or December 31 of the goal year.
- Set `startDate` to January 1 of the goal year.
- Set `reason` to an empty string.
- Set `metric` to `{ targetValue: null, currentValue: 0, unit: '' }`.
- Set `progressSource` to `milestones` when milestones exist, otherwise `manual`.
- Set `archivedAt` to null.
- Set `periodKey` from the existing valid key or derive it from level and end date. Annual goals use the year.

Normalization rules for version 2:

- Drop goals without a title or duplicate id.
- Validate category, level, status, priority, dates, period key, and metric numbers.
- Derive a valid `periodKey` from level and `endDate` when missing or invalid.
- Downgrade `progressSource` to `manual` when metric has no valid target or when milestones is empty.
- Clear `parentGoalId` when the parent is missing, archived, in another year, not exactly one level above, or would create a cycle.
- Keep archived goals and normalize their `archivedAt` timestamp. Clear `archivedAt` if status is not completed.
- Normalize reviews by cadence, valid period key, date range, text fields, and timestamps. Drop invalid entries and duplicates by cadence plus period key.
- Missing or corrupt data falls back to default planner data with no reviews.

### Period model

| Level | Key example | Range |
|---|---|---|
| annual | `2027` | January 1 to December 31 |
| quarterly | `2027-Q1` | January 1 to March 31, and matching calendar quarters |
| monthly | `2027-01` | First day to last day of the calendar month |
| weekly | `2027-W01` | ISO week Monday to Sunday |
| daily | `2027-01-15` | That single date |

`src/lib/plannerPeriods.ts` owns:

- `periodKeyFor(level, date)`, `periodRange(level, periodKey)`, and `periodLabel(level, periodKey)`.
- `periodKeysForYear(level, year)` in chronological order.
- `shiftPeriod(level, periodKey, amount)` for previous and next navigation.
- `nextPeriodKey(level, periodKey)` for review next-priority suggestions.
- `periodContainsDate(level, periodKey, date)` and period overlap checks.
- `defaultPeriodKey(level, year, today)`: the period containing today when today is in the planner year, otherwise the first period of the year.
- `suggestedParent(goalLevel, periodKey, goals)`: first non-archived goal one level above whose period overlaps the child period.

Formatting and date math use UTC date-only values, matching `dayKey` and `formatPlannerDate`.

### Progress and health rules

`goalProgress(goal, goals)`:

1. Completed status returns 100.
2. `metric` returns `currentValue / targetValue` clamped to 0 to 100 and rounded.
3. `milestones` returns completed milestones divided by total milestones.
4. `children` returns the average progress of all direct child goals, including archived completed children. With no children it returns 0.
5. Otherwise it returns manual `progress` clamped to 0 to 100.

`expectedProgress(goal, today)`:

- Before `startDate`: 0.
- After `endDate`: 100.
- Between dates: elapsed whole days divided by total whole days, rounded, clamped to 0 to 100.
- If the dates are equal, returns 0 on that date and 100 after it, so a single-day goal is not marked behind at the start of its day.

`goalHealth(goal, goals, today)` returns `done`, `inactive`, `on-track`, or `behind`:

- `done` when status is completed.
- `inactive` when status is paused or the goal is archived.
- `behind` when progress is below 100 and either today is after `endDate` or `expectedProgress - progress >= 15`.
- `on-track` otherwise.

Goal detail shows expected versus actual progress when behind. Cards show a text badge with an icon, not color alone.

### Archive rules

- Archive action appears only when a goal is completed. It sets `archivedAt`.
- Restore clears `archivedAt`.
- Archived goals are hidden from Plan tabs, Dashboard summaries, falling-behind alerts, category counts, parent selectors, and child goal lists in active views.
- Archived completed goals are included in reviews and child-goal progress rollups.
- Deleting an archived goal follows the normal delete confirmation and removes task links.

## Planner Shell and Navigation

- The Planner top-level navigation item stays as it is.
- Planner sidebar contains Dashboard, Plan, Reviews, and Categories.
- Plan is a workspace with tabs: Annual, Quarterly, Monthly, Weekly, Today.
- Plan view state keeps the selected tab, level, period key, filters, and archive toggle.
- Reviews is a workspace with tabs: Daily, Weekly, Monthly, Quarterly, Yearly.
- On mobile, sidebar items become a compact grid and cadence tabs scroll horizontally or wrap without overflow.
- Only implemented sections appear in navigation.
- Counts: Plan shows active non-archived goal count; Categories shows category count; Reviews shows saved review count.

## Plan Workspace

Shared behavior for all tabs:

- Period header with period label, date range, and goal count.
- Period navigator with previous, next, and a jump to the current period when available.
- Add goal action that opens the goal form with the active level and period prefilled.
- Goal cards show category color and name, title, level and period, health badge when behind, status, priority, start and end dates, target label, progress bar, progress source summary, parent breadcrumb when linked, child goal count and average when children exist, milestone count, and linked task alignment.
- Search by title, description, reason, target, or updates. Filter by category and status. Sort by end date, priority, progress, or title.
- Category filter can be set from the Categories view and persists while switching tabs.
- Empty state includes an Add goal button for the active level and period.
- Archived goals never appear in the normal list. Annual tab has an Archive toggle.

Cadence tabs:

### Annual

- Shows annual goals for the planner year.
- Archive toggle replaces the goal list with archived goals for the year, showing title, category, completion date, and Restore and Delete actions. Opening a card shows detail with Restore available.
- Category banner appears when opened from Categories.

### Quarterly

- Shows Q1 to Q4 navigation and quarterly goals for the selected quarter.
- Goal cards show linked monthly children and their average progress.
- Period header can summarize monthly goals in the quarter.
- Add goal defaults to level quarterly, period selected quarter.

### Monthly

- Shows month navigation and monthly goals for the selected month.
- Goal cards show linked weekly children and their average progress.
- Dated task list shows tasks from `optima-tasks` whose `scheduledDate` falls in the month, grouped by date, with completion state and linked goal names.
- Add task opens the quick task modal with a date in the selected month, defaulting to today when today is in the month, otherwise the first day of the month.

### Weekly

- Shows ISO week navigation, label, and Monday to Sunday date range.
- Shows weekly goals for the selected week.
- Day groups for Monday to Sunday show tasks scheduled that day from `optima-tasks`, with completion state and linked goal names.
- Each day has an add task action that opens the quick task modal with that date.
- Add goal defaults to level weekly and the selected week.

### Today

- Shows day navigation and daily goals for the selected date.
- Shows today's tasks: incomplete undated tasks and tasks scheduled for the selected date, with completed tasks grouped below. Each task shows its linked goal names.
- Add task defaults to the selected date. Add goal defaults to level daily and the selected date.
- Link opens the Daily Journal.

Quick task modal:

- Keeps title, date, and optional goal link.
- Accepts a default date and optional default goal id.
- Lists active non-archived goals grouped by level, showing parent period context.
- Writes a full task record to `optima-tasks` through `savePlannerTasks` and notifies existing views.

## Goal Form

Create and edit share one modal with these fields:

- Title, required.
- Description.
- Reason or motivation.
- Category, required.
- Level: annual, quarterly, monthly, weekly, daily.
- Period: year, quarter, month, week, or day selector that matches the level and planner year.
- Parent goal: optional selector grouped by parent period, limited to non-archived goals one level above in the same year. Editing excludes the goal itself and its descendants.
- Target label.
- Metric target value, current value, and unit.
- Progress source: manual, milestones, metric, children. Children is disabled with a short hint when the goal has no child goals yet.
- Start date and end date, defaulting to the period range. Period changes update default dates that the user has not manually edited.
- Priority.
- Status.
- Manual progress slider, shown when the progress source is manual.

Validation:

- Title, category, valid level, valid period, valid start and end dates, and end date on or after start date.
- Metric source requires a target value greater than 0 and a current value of 0 or greater.
- Parent must be valid for the level and year and must not create a cycle.
- Inline error message, matching Stage 1.
- Saving preserves existing milestones, updates, archivedAt, createdAt, and id. New goals get `parentGoalId`, `startDate`, `endDate`, `reason`, `metric`, `progressSource`, `updates`, and `archivedAt` defaults.

Opening Add goal from a goal detail child action prefills the next level, the parent goal, and a period inside the parent period when possible.

## Goal Detail

The detail modal shows:

- Title, level and period badge, category, priority, status, start and end dates, target label, description, and reason.
- Parent breadcrumb with open action when linked.
- Health warning with actual versus expected progress when falling behind.
- Progress bar, percentage, and progress source label. Metric goals show current value, target value, and unit.
- Child goals list with progress bars, health badges, and open actions. Add child goal opens the form with the next level and parent prefilled.
- Milestones: add with title and optional due date, toggle complete, delete. Milestone progress updates when the source is milestones.
- Progress updates: add form adapts to the progress source. Manual accepts an optional new percentage. Metric accepts an optional new current value. Milestones and children accept a note. A note or value is required. Saving appends a timestamped update with progress and value snapshots, updates manual progress or metric current value when provided, and refreshes the goal. Updates list newest first and can be deleted without changing current progress.
- Linked tasks: link and unlink existing tasks, keeping Stage 1 behavior.
- Actions: Edit, Archive when completed, Restore when archived, and Delete with confirmation.
- Delete confirmation mentions that child goals stay and become unlinked, task links are removed, and the goal is removed from reviews. Deleting clears `parentGoalId` on direct children.

## Reviews Workspace

Structure:

- Cadence tabs: Daily, Weekly, Monthly, Quarterly, Yearly.
- Period navigator matching the cadence, with previous, next, and current period actions.
- Saved indicator for the selected period. Saved reviews list for the active cadence, newest period first, with period label and last updated date. Clicking an item opens that period.
- Review layout shows a live period snapshot and the editable review form.

### Period snapshot

Snapshots are computed live from current planner data, tasks, and journal data:

- Goals: goals whose own period range lies fully inside the review period range. Archived completed goals are included and marked archived. Show goal count, completed count, average progress using `goalProgress`, falling-behind goals, and the latest progress updates created in the period.
- Tasks: tasks from `optima-tasks` with `scheduledDate` inside the review period. Show completed count, open count, and the task list with linked goal names.
- Daily review only: the `optima-journal` entry for the date, showing morning mood, evening mood, and the same short excerpt logic used by `loadRecentJournalPreviews`. Open Journal action switches to the Journal view.

### Auto-draft and saved fields

When no saved review exists for the selected cadence and period, fields start from an auto-draft generated from the snapshot:

- Wins: completed goals and completed tasks in the period, one per line, capped at five.
- Blockers: falling-behind goals with actual and expected progress, plus overdue milestones for goals in the period, capped at five.
- Lessons: empty.
- Next priorities: incomplete goals from the period and goals in the next period at the same level, capped at five.
- Notes: empty.

Fields are editable. Save creates or updates the review with cadence, period key, period start and end, text fields, and timestamps. Saved reviews load instead of the draft when returning to the period. Edits save only on Save. Snapshot sections always stay live even when a saved review exists.

## Dashboard

Stage 1 sections stay, with these updates:

- Goal summary, average progress, progress ring, status breakdown, and category progress use active non-archived goals across all levels. With Stage 1 annual-only data the numbers match the old behavior.
- Active goal list shows level badges and parent context, sorted with falling-behind goals first and then nearest end date.
- Upcoming deadlines and milestones include active goals across levels.
- New current-period cascade snapshot shows current quarter, current month, current week, and today. Each card shows period label, active goal count for that level and period, average progress, and opens the matching Plan tab and period. Today also shows completed versus total tasks for the day. Period selection uses the current date when it is in the planner year, otherwise the first period of the year.
- New falling-behind section lists active goals with `behind` health across levels, sorted by the largest gap between expected and actual progress. Each row shows level, period, actual and expected progress, and opens goal detail. The section is hidden when no goals are behind.
- Archived goals are excluded from all dashboard goal summaries and alerts.
- Today's priorities, upcoming tasks, recent journal entries, goal alignment summary, and quick actions keep their Stage 1 behavior.

## Categories

- Category cards count active non-archived goals across all levels and average their progress.
- View Goals opens Plan with the category filter set, preserving the current Plan tab or defaulting to Annual.
- Deleting a category moves goals at every level to the fallback category and keeps the confirmation message.

## Persistence and Backups

- Planner data saves to `optima-planner` with `version: 2`.
- Version 1 data loads and migrates in memory, then saves back as version 2 on the next planner change.
- `optima-planner` stays in `BACKUP_KEYS` and its import validation stays object-based, so version 1 backups import and normalize on load and version 2 backups round-trip with goals and reviews.
- Corrupt or missing data falls back to defaults.
- Tasks stay in `optima-tasks` with optional `goalIds`. No second task store is added.
- No Supabase, auth, or backend is added in Stage 2.

## Accessibility

- Buttons have text or accessible labels.
- Cadence tabs and nav items expose the active state with `aria-current` or `aria-selected` and support keyboard focus.
- Modals use `role="dialog"`, `aria-modal`, labels, close buttons, and scroll on short screens.
- Form fields have labels. Validation errors use `role="alert"`.
- Progress bars have text percentages and accessible names.
- Falling-behind badges include visible text and an icon, not color alone.
- Period navigators have accessible names with the current period.
- Focus states use visible rings.

## Testing Strategy

No test runner exists in this repo, matching Stage 1. Each PR verifies:

- `./node_modules/.bin/tsc --noEmit` passes.
- `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build` passes.
- `npm run lint` does not add errors in new or modified files. The existing `react-hooks/set-state-in-effect` error in `src/app/page.tsx` remains out of scope.
- Browser checks at 320 px, 390 px, and 1280 px in light and dark themes with no overflow, hydration errors, or console errors.

Scenario checks across Stage 2:

1. Seed Stage 1 planner data in localStorage and reload: goals, categories, milestones, notes, progress, and task links survive; notes appear as updates; storage saves version 2 after an edit.
2. Create the German goal chain from annual to daily with parents and periods. Verify period keys, parent breadcrumbs, child lists, and progress sources manual, milestones, metric, and children.
3. Edit start and end dates and verify validation. Seed a past end date and verify falling-behind badges and dashboard alerts. Pause or complete the goal and verify the badge clears.
4. Add a manual and a metric progress update and verify progress, metric current value, update snapshots, history order, and reload persistence.
5. Archive a completed goal and verify it leaves Plan, Dashboard, and Categories, appears in the Archive toggle, can be restored, and still counts in reviews and child rollups.
6. Add tasks from Monthly, Weekly, and Today views. Verify dates, goal links in `optima-tasks`, task change notifications, and appearance in Pomodoro and Calendar.
7. Generate and save reviews for all five cadences. Verify auto-drafts, editing, reload persistence, saved history, next-period priorities, daily Journal snapshot and link, and review counts.
8. Export a backup, clear data, import the backup, and verify goals, reviews, and the Archive state restore.
9. Open Pomodoro, Calendar, Journal, World, and existing planner flows to confirm no regressions.

## Boundaries

- Always: inspect existing code, preserve existing features and task events, migrate version 1 planner data, keep backups working, update README and spec artifacts, verify mobile and desktop.
- Ask first: adding dependencies, adding a backend or auth provider, changing task completion or rollover semantics, adding modules outside Stage 2.
- Never: fake login, store secrets, add placeholder buttons for unbuilt modules, duplicate the task store, replace the Daily Journal or World Weekly Review, deploy unmerged work.

## Success Criteria

- Existing version 1 planner data loads without loss and saves as version 2.
- User can create, edit, and delete annual, quarterly, monthly, weekly, and daily goals and link them in a parent chain.
- Goal form supports start and end dates, reason, measurable target value with unit, progress source, priority, and status.
- Goal progress works for manual, milestones, metric, and child rollup sources.
- Progress updates append with timestamps and can update manual progress or metric current value.
- Falling-behind goals show on cards, goal detail, and dashboard, and clear when completed, paused, or archived.
- Completed goals can be archived, restored, and deleted from the Archive view.
- Plan tabs navigate periods and show goals for the selected level and period, with tasks in monthly, weekly, and today views.
- Adding a task from Plan writes to `optima-tasks` with the chosen date and optional goal link.
- Reviews for daily, weekly, monthly, quarterly, and yearly periods generate live snapshots and editable drafts, save and reload, and include daily Journal context.
- Dashboard shows current-period cascade snapshots and falling-behind alerts, and excludes archived goals from active summaries.
- Backup export and import include version 2 planner data and reviews.
- Existing Pomodoro, Calendar, Journal, World, timer, and Stage 1 planner flows still build and work.

## Open Questions

- Authentication and cross-device sync remain open until the user chooses and configures a free backend.
- Habits, projects, opportunities, full calendar aggregation, and analytics remain in later stages.
- No blocking questions for Stage 2.
