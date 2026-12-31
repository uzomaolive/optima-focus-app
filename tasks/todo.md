# Task List: 2027 Digital Planner Stage 1

## Task 1: Planner data foundation

**Description:** Add planner types, default categories, load/save normalization, goal progress helpers, and ID generation.

**Acceptance criteria:**
- [x] `PlannerData` validates and normalizes categories, goals, milestones, and notes
- [x] Default 12 categories exist
- [x] Goal progress uses milestones when present, otherwise manual progress, and 100 for completed status
- [x] Corrupt data falls back safely
- [x] Data lives under `optima-planner`

**Verification:**
- [x] `./node_modules/.bin/tsc --noEmit`
- [x] ESLint on `src/lib/planner.ts`

**Dependencies:** None

**Files likely touched:**
- `src/lib/planner.ts`

**Estimated scope:** Medium

## Task 2: Backup and design tokens

**Description:** Add `optima-planner` to backup export/import and planner purple accent tokens.

**Acceptance criteria:**
- [x] Export includes `optima-planner`
- [x] Import validates planner data as an object
- [x] Purple accent variables work in light and dark themes

**Verification:**
- [x] TypeScript
- [x] Build

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`
- `src/app/globals.css`

**Estimated scope:** Small

## Task 3: Planner shell

**Description:** Add Planner to main navigation and build the planner shell with desktop sidebar, mobile tabs, state, and task sync.

**Acceptance criteria:**
- [x] Main nav includes Planner
- [x] Shell switches Dashboard, Annual Goals, Categories
- [x] Planner data loads and saves
- [x] Existing tasks reload on task-change events
- [x] No unbuilt module links

**Verification:**
- [x] Browser navigation
- [x] No overflow at 320/390/1280

**Dependencies:** Tasks 1-2

**Files likely touched:**
- `src/app/page.tsx`
- `src/components/Planner.tsx`

**Estimated scope:** Medium

## Task 4: Annual goals and categories views

**Description:** Build reusable goal cards, goals view with search/filter/sort, and category cards with average progress.

**Acceptance criteria:**
- [x] Goal cards show category, status, priority, deadline, progress, milestones, alignment
- [x] Search, category filter, status filter, and sort work
- [x] Category cards show goal count and average progress
- [x] Category view opens filtered goals

**Verification:**
- [x] Browser checks

**Dependencies:** Task 3

**Files likely touched:**
- `src/components/planner/PlannerGoalsView.tsx`
- `src/components/planner/PlannerCategoriesView.tsx`
- `src/components/planner/GoalCard.tsx`

**Estimated scope:** Medium

## Task 5: Goal and category CRUD modals

**Description:** Add goal form, goal detail with milestones, notes and linked tasks, and category form with delete reassignment.

**Acceptance criteria:**
- [x] Create, edit, delete goals with confirmation
- [x] Milestones add/toggle/delete and drive progress
- [x] Notes add/delete
- [x] Existing tasks can be linked and unlinked
- [x] Categories create/edit/delete with reassignment
- [x] Reload preserves all changes

**Verification:**
- [x] Browser CRUD flow
- [x] localStorage checks

**Dependencies:** Task 4

**Files likely touched:**
- `src/components/planner/GoalFormModal.tsx`
- `src/components/planner/GoalDetailModal.tsx`
- `src/components/planner/CategoryFormModal.tsx`

**Estimated scope:** Large, split modals

## Checkpoint: Goals and categories

- [x] Goal and category CRUD works
- [x] Reload keeps data
- [x] Task alignment persists

## Task 6: Dashboard and quick actions

**Description:** Build dashboard with real goal, task and journal data, plus quick task modal and navigation actions.

**Acceptance criteria:**
- [x] Welcome and current date
- [x] Goal summary and progress ring
- [x] Status and category progress bars
- [x] Active goals and deadlines
- [x] Today's priorities and upcoming tasks from `optima-tasks`
- [x] Recent journal entries from `optima-journal`
- [x] Quick add task with optional goal link
- [x] Goal alignment summary
- [x] Quick actions open Add goal, Add task, Journal, Calendar, Pomodoro

**Verification:**
- [x] Browser dashboard with seeded data
- [x] Task appears in local task store

**Dependencies:** Task 5

**Files likely touched:**
- `src/components/planner/PlannerDashboard.tsx`
- `src/components/planner/QuickTaskModal.tsx`

**Estimated scope:** Medium

## Task 7: Documentation and verification

**Description:** Update README, finish plan/todo, and run browser checks.

**Acceptance criteria:**
- [x] README documents planner and local-first boundary
- [x] Spec/plan/todo match implementation
- [x] Browser checks pass at 320/390/1280
- [x] No hydration or console errors
- [x] Existing flows still work

**Verification:**
- [x] TypeScript
- [x] Build
- [x] Browser script

**Dependencies:** Task 6

**Files likely touched:**
- `README.md`
- `tasks/plan.md`
- `tasks/todo.md`

**Estimated scope:** Small

## Checkpoint: Complete

- [x] All Stage 1 success criteria met
- [x] PR opened for review
- [x] No merge or deploy
