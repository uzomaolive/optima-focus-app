# Task List: 2027 Digital Planner Stage 2

Stage 2 is delivered in four PRs. PR 2 to PR 4 are stacked on the previous slice branch until PR 1 merges. Retarget each PR to `main` after its base PR merges. Keep branches short-lived.

## PR 1: Goal model version 2

### Task 1: Planner data model, migration, and helpers

**Description:** Extend planner data to version 2, migrate version 1 records, add period utilities, and add progress, health, archive, parent, and child helpers.

**Acceptance criteria:**
- [x] `PlannerData` version 2 stores categories, goals, and reviews
- [x] `GoalLevel` includes `annual`, `quarterly`, `monthly`, `weekly`, and `daily`
- [x] Goals store `startDate`, `endDate`, `reason`, `metric`, `progressSource`, `updates`, and `archivedAt`
- [x] Version 1 notes migrate to updates without progress snapshots
- [x] Version 1 deadline migrates to end date
- [x] Version 1 goals without a start date receive January 1 of their goal year
- [x] Invalid parent links are cleared for missing parent, wrong level, wrong year, or cycle
- [x] Invalid metric and empty milestone sources fall back to manual
- [x] `src/lib/plannerPeriods.ts` provides period keys, ranges, labels, year lists, shifting, next period, date containment, overlap, default period, and suggested parent
- [x] ISO weeks run Monday to Sunday
- [x] `goalProgress` supports manual, milestones, metric, and children sources
- [x] Child rollup includes direct children and archived completed children
- [x] `expectedProgress` and `goalHealth` follow the spec threshold of 15 percentage points and overdue end date
- [x] Active and archived filter helpers and parent and child helpers exist
- [x] Existing callers compile with the new fields and progress signature

**Verification:**
- [x] `./node_modules/.bin/tsc --noEmit`
- [x] Seed version 1 data in localStorage, open Planner, edit a goal, and inspect saved version 2 data

**Dependencies:** None

**Files likely touched:**
- `src/lib/planner.ts`
- `src/lib/plannerPeriods.ts`
- Compile fixes in planner components and `src/components/Planner.tsx`

**Estimated scope:** Large, split into two commits if needed

### Task 2: Goal form version 2

**Description:** Add level, period, parent, date, reason, metric, progress source, priority, and status fields to the goal modal with validation.

**Acceptance criteria:**
- [x] Goal form supports five levels and matching period selectors
- [x] Parent selector groups goals by period and lists only non-archived goals one level above in the same year
- [x] Editing excludes the goal itself and its descendants from parent options
- [x] Start and end dates default to period range and update when period changes unless manually edited
- [x] Reason field saves and loads
- [x] Metric fields save target value, current value, and unit
- [x] Progress source offers manual, milestones, metric, and children
- [x] Children source is disabled with a hint when the goal has no child goals
- [x] Manual progress slider appears only when source is manual
- [x] Validation blocks empty title, missing category, invalid period, end date before start date, metric source without positive target, negative metric current value, and invalid parent
- [x] Editing preserves milestones, updates, archive state, and id
- [x] Add child action prefills next level, parent, and a period inside the parent period

**Verification:**
- [x] Browser create and edit flows for all five levels
- [x] Invalid form inputs show inline errors
- [x] Reload keeps saved fields

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/planner/GoalFormModal.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Large

### Task 3: Goal card, goal detail, progress updates, children, and archive

**Description:** Show version 2 goal data, child links, progress updates, health, archive, and restore actions.

**Acceptance criteria:**
- [x] Goal cards show level and period, falling-behind badge, dates, target, progress source summary, parent context, child count, and child average progress
- [x] Goal detail shows title, level and period, category, priority, status, dates, reason, description, and target label
- [x] Goal detail shows parent breadcrumb with open action
- [x] Goal detail lists child goals with progress, health, and open actions
- [x] Add child action works from goal detail
- [x] Metric goals show current value, target value, and unit
- [x] Behind goals show actual and expected progress with text and icon
- [x] Milestones add, toggle complete, and delete as in Stage 1
- [x] Progress update form adapts to manual, metric, milestones, and children sources
- [x] Saving an update appends history with timestamp, body, progress snapshot, and metric value snapshot when relevant
- [x] Manual update changes manual progress; metric update changes current value
- [x] Updates list newest first and delete does not change current progress
- [x] Completed goals can be archived and archived goals can be restored
- [x] Archive action is unavailable for non-completed goals
- [x] Delete clears direct child parent links and task goal ids
- [x] Delete confirmation explains child unlink and task link cleanup

**Verification:**
- [x] Browser create goal chain, add manual and metric updates, toggle milestones, archive and restore, delete a parent with a child
- [x] Reload preserves updates, archive state, and unlinked children

**Dependencies:** Tasks 1 and 2

**Files likely touched:**
- `src/components/planner/GoalCard.tsx`
- `src/components/planner/GoalDetailModal.tsx`
- `src/components/planner/PlannerGoalsView.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Large

### Task 4: Keep Annual view, Categories, and Dashboard compatible

**Description:** Adjust existing planner views to version 2 data while full Plan and Dashboard upgrades land in later PRs.

**Acceptance criteria:**
- [x] Annual view lists active annual goals with new fields
- [x] Progress calls pass all goals for child rollup
- [x] Archived goals are excluded from existing lists, summaries, and category counts
- [x] Category delete still reassigns goals
- [x] Existing dashboard, task, journal, quick action, and alignment behavior still works

**Verification:**
- [x] `./node_modules/.bin/tsc --noEmit`
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Browser smoke on planner and existing app views

**Dependencies:** Task 3

**Files likely touched:**
- `src/components/planner/PlannerGoalsView.tsx`
- `src/components/planner/PlannerCategoriesView.tsx`
- `src/components/planner/PlannerDashboard.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Medium

### Checkpoint: PR 1

- [x] TypeScript and build pass
- [x] Version 1 data migrates without loss
- [x] Goal CRUD works with five levels, dates, metrics, updates, health, and archive
- [x] Existing Pomodoro, Calendar, Journal, and World flows still work
- [x] PR 1 opened for review

## PR 2: Plan workspace and period views

### Task 5: Plan workspace shell, cadence tabs, period navigation, filters, and archive view

**Description:** Replace the annual-only goals view with a Plan workspace covering five cadences and periods.

**Acceptance criteria:**
- [x] Planner sidebar shows Dashboard, Plan, Reviews, and Categories
- [x] Plan has Annual, Quarterly, Monthly, Weekly, and Today tabs
- [x] Each tab has previous, next, and current period actions, period label, date range, and goal count
- [x] Add goal uses the active level and period by default
- [x] Search, category filter, status filter, and sort work across tabs
- [x] Category filter set from Categories persists across tabs
- [x] Annual tab has Archive toggle with restore and delete actions
- [x] Archived goals never appear in normal lists
- [x] Empty state has Add goal action
- [x] Layout works at 320, 390, and 1280
- [x] No placeholder navigation items for unbuilt modules

**Verification:**
- [x] Browser tab and period navigation
- [x] Create and edit goals in each tab
- [x] Archive toggle shows and restores archived goals
- [x] Mobile overflow check

**Dependencies:** Task 4

**Files likely touched:**
- `src/components/planner/PlannerPlanView.tsx`
- `src/components/Planner.tsx`
- `src/components/planner/GoalCard.tsx`
- Remove `src/components/planner/PlannerGoalsView.tsx`

**Estimated scope:** Large

### Task 6: Period task panels and quick task integration

**Description:** Show tasks for month, week, and today and allow adding tasks with date and optional goal link.

**Acceptance criteria:**
- [x] Monthly tab shows tasks scheduled in the month grouped by date
- [x] Weekly tab shows tasks grouped Monday to Sunday with add task action per day
- [x] Today tab shows incomplete undated tasks and tasks scheduled for the selected date, with completed tasks grouped below
- [x] Task rows show completion state and linked goal names
- [x] Quick task modal accepts default date and optional default goal id
- [x] Quick task modal lists active non-archived goals grouped by level
- [x] Saving writes a full task record to `optima-tasks` and notifies other views
- [x] Today tab has a link to Journal
- [x] No second task store is added

**Verification:**
- [x] Add tasks from Monthly, Weekly, and Today
- [x] Inspect `optima-tasks`
- [x] Confirm new task appears in Pomodoro and Calendar after task-change event
- [x] Reload persists tasks and links

**Dependencies:** Task 5

**Files likely touched:**
- `src/components/planner/PlannerPeriodTasks.tsx`
- `src/components/planner/QuickTaskModal.tsx`
- `src/components/planner/PlannerPlanView.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Large

### Task 7: Cascade navigation and child goal creation in Plan

**Description:** Complete parent and child navigation and child goal creation across Plan views.

**Acceptance criteria:**
- [x] Goal cards and detail show parent breadcrumb and child summaries
- [x] Add child goal prefills next level, parent, and period inside parent period
- [x] Child goal links open detail
- [x] Child progress source averages direct children including archived completed children
- [x] Goals created from child actions appear in the correct Plan tab and period
- [x] Annual to daily German goal example works end to end

**Verification:**
- [x] Browser walkthrough of the German goal chain
- [x] Child rollup progress updates when child progress changes
- [x] Parent navigation opens linked goals

**Dependencies:** Tasks 5 and 6

**Files likely touched:**
- `src/components/planner/GoalCard.tsx`
- `src/components/planner/GoalDetailModal.tsx`
- `src/components/planner/PlannerPlanView.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Medium

### Checkpoint: PR 2

- [x] Plan tabs and period navigation work for all five levels
- [x] Goal cascade is visible and editable from year to day
- [x] Monthly, weekly, and today task lists work and stay in sync with `optima-tasks`
- [x] Mobile layouts pass at 320, 390, and 1280
- [x] PR 2 opened for review

## PR 3: Reviews

### Task 8: Review snapshot and auto-draft helpers

**Description:** Add pure helpers for review snapshots, daily Journal context, and auto-draft generation.

**Acceptance criteria:**
- [x] Review goals include goals whose period lies fully inside the review period
- [x] Archived completed goals are included and marked archived
- [x] Tasks in review period use `scheduledDate` within range
- [x] Goal updates in period use update creation date within range
- [x] Snapshot returns goal count, completed count, average progress, falling-behind goals, overdue milestones, and latest updates
- [x] Daily snapshot returns journal mood and excerpt when the entry exists
- [x] Draft wins list completed goals and tasks capped at five
- [x] Draft blockers list falling-behind goals with actual and expected progress and overdue milestones capped at five
- [x] Draft lessons field is empty
- [x] Draft next priorities list incomplete goals from period and goals from next period at same level capped at five
- [x] Saved reviews normalize by cadence, valid period key, dates, text, timestamps, and unique cadence plus period key

**Verification:**
- [x] `./node_modules/.bin/tsc --noEmit`
- [x] Browser seeded data checks through Reviews view in Task 9

**Dependencies:** Task 1

**Files likely touched:**
- `src/lib/plannerReviews.ts`
- `src/lib/plannerPeriods.ts` only if review helpers need adjustments

**Estimated scope:** Medium

### Task 9: Reviews workspace and persistence

**Description:** Build the Reviews workspace with five cadences, live snapshots, editable auto-drafts, saved history, and Journal link.

**Acceptance criteria:**
- [x] Planner sidebar includes Reviews
- [x] Reviews has Daily, Weekly, Monthly, Quarterly, and Yearly tabs
- [x] Each tab has matching period navigation with previous, next, and current period actions
- [x] Live snapshot shows goals, progress, falling-behind goals, updates, and tasks
- [x] Daily review shows Journal morning mood, evening mood, excerpt, and Open Journal action
- [x] Unsaved period shows auto-draft in editable Wins, Blockers, Lessons, Next priorities, and Notes fields
- [x] Saved review loads instead of draft when returning to period
- [x] Save creates or updates one review per cadence and period key
- [x] Saved indicator appears in period navigator
- [x] Saved review history lists periods newest first and opens selected period
- [x] Reload preserves saved reviews
- [x] Backup export and import restore goals and reviews
- [x] Layout works at 320, 390, and 1280

**Verification:**
- [x] Browser save and edit reviews for all five cadences
- [x] Reload and open a past review from history
- [x] Test daily Journal snapshot and link
- [x] Export backup, clear data, import backup, verify reviews and goals
- [x] Mobile overflow check

**Dependencies:** Tasks 5, 7, and 8

**Files likely touched:**
- `src/components/planner/PlannerReviewsView.tsx`
- `src/components/Planner.tsx`
- `src/app/globals.css` only if a new token is needed

**Estimated scope:** Large

### Checkpoint: PR 3

- [x] Reviews for all five cadences auto-draft, save, edit, and reload
- [x] Daily review links to Journal and shows the day's entry
- [x] Backup round trip keeps version 2 goals and reviews
- [x] Mobile layouts pass at 320, 390, and 1280
- [x] PR 3 opened for review

## PR 4: Dashboard, categories, documentation

### Task 10: Dashboard cascade snapshot and falling-behind alerts

**Description:** Update dashboard summaries and add current-period cascade cards and falling-behind section.

**Acceptance criteria:**
- [x] Goal summary, progress ring, status breakdown, and category bars use active non-archived goals across all levels
- [x] Active goal list shows level badges and parent context
- [x] Active goal list sorts falling-behind goals first then nearest end date
- [x] Deadlines and milestones include active goals across levels
- [x] Current quarter, month, week, and today cards show period label, goal count, average progress, and today's task completion
- [x] Period cards open matching Plan tab and period
- [x] Falling-behind section lists active behind goals sorted by gap with actual and expected progress
- [x] Falling-behind rows open goal detail
- [x] Falling-behind section is hidden when no goals are behind
- [x] Archived goals are excluded from active dashboard summaries and alerts
- [x] Today's priorities, upcoming tasks, journal entries, alignment summary, and quick actions still work

**Verification:**
- [x] Browser checks with seeded data across levels
- [x] Force a past end date to confirm falling-behind alert and clearing when completed or paused
- [x] Period card click-through opens correct Plan tab and period
- [x] Mobile layouts pass at 320, 390, and 1280

**Dependencies:** Tasks 5, 7, and 9

**Files likely touched:**
- `src/components/planner/PlannerDashboard.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Medium

### Task 11: Categories across goal levels

**Description:** Update category counts, view goals action, and delete reassignment for all goal levels.

**Acceptance criteria:**
- [x] Category cards count active non-archived goals across all levels
- [x] Category cards average progress across those goals
- [x] View Goals opens Plan with category filter set on current or Annual tab
- [x] Category filter persists while switching Plan tabs
- [x] Deleting category moves goals at every level to fallback category
- [x] Archived goals excluded from counts

**Verification:**
- [x] Browser create goals at multiple levels in one category
- [x] Open category view and switch Plan tabs
- [x] Delete category and check reassignment

**Dependencies:** Task 10

**Files likely touched:**
- `src/components/planner/PlannerCategoriesView.tsx`
- `src/components/planner/PlannerPlanView.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Small

### Task 12: Documentation and full verification

**Description:** Update README and spec artifacts and run the complete verification checklist.

**Acceptance criteria:**
- [x] README documents goal cascade, dates, targets, progress sources, updates, health, archive, Plan tabs, reviews from daily to yearly, and local-first storage
- [x] Spec, plan, and todo match implementation
- [x] Version 1 migration check passes
- [x] Goal chain scenario passes from annual to today
- [x] Progress source and progress update scenarios pass
- [x] Falling-behind and archive scenarios pass
- [x] Task creation and sync scenarios pass
- [x] All five review cadences pass
- [x] Backup round trip passes
- [x] Existing app views have no regressions
- [x] Layout passes at 320, 390, and 1280 in light and dark themes
- [x] No new lint errors in new or modified files

**Verification:**
- [x] `./node_modules/.bin/tsc --noEmit`
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] `npm run lint` baseline comparison
- [x] Full browser checklist

**Dependencies:** Tasks 10 and 11

**Files likely touched:**
- `README.md`
- `SPEC-planner-goal-cascade.md`
- `tasks/plan.md`
- `tasks/todo.md`

**Estimated scope:** Small

### Checkpoint: Complete

- [x] All success criteria in `SPEC-planner-goal-cascade.md` met
- [x] All four PRs opened in order
- [ ] All PRs merged after user review
- [x] Existing flows unaffected
- [x] No deploy attempted from a branch
