# Task List: Task Rollover

## Task 1: Add the pure rollover helper and save rolled tasks in the shared loader

**Description:** Add a date-aware helper that moves incomplete past tasks to today and use it in `loadTasks`.

**Acceptance criteria:**
- [x] Incomplete tasks with `scheduledDate < today` move to today
- [x] Completed, future, and unscheduled tasks do not move
- [x] `reminderSent` resets only on moved tasks
- [x] Order and all other fields are preserved
- [x] Loader saves only when something changed
- [x] Helper is idempotent

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Seeded dates produce expected task dates

**Dependencies:** None

**Files likely touched:**
- `src/lib/focusData.ts`

**Estimated scope:** Small

## Task 2: Use the shared loader in Pomodoro and Calendar

**Description:** Replace the local task loaders with the shared rolled-over loader so both views see the same tasks.

**Acceptance criteria:**
- [x] Pomodoro loads rolled tasks
- [x] Calendar loads rolled tasks
- [x] World and Journal continue to use the shared loader
- [x] Task type fields are preserved

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Pomodoro and Calendar show moved tasks on today

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`
- `src/components/Calendar.tsx`

**Estimated scope:** Small

## Task 3: Add the minute-by-minute date check in Pomodoro

**Description:** Detect a day change while the app stays open and roll the in-memory task list.

**Acceptance criteria:**
- [x] A date change triggers rollover
- [x] No rollover occurs on the same day
- [x] The task save effect persists the change
- [x] Interval is cleaned up on unmount

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Same-day reload is idempotent

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 4: Documentation

**Description:** Add the rollover spec, README notes, and focus workflow updates.

**Acceptance criteria:**
- [x] README explains rollover
- [x] Focus workflow spec references the behavior
- [x] Rollover spec matches implementation

**Verification:**
- [x] Markdown review

**Dependencies:** Tasks 1-3

**Files likely touched:**
- `README.md`
- `SPEC-focus-workflow.md`
- `SPEC-task-rollover.md`

**Estimated scope:** Small

## Task 5: Full verification

**Description:** Run TypeScript, lint, the static build, and browser checks with seeded past, today, future, completed, and unscheduled tasks.

**Acceptance criteria:**
- [x] Yesterday and older incomplete tasks move to today
- [x] Today, tomorrow, completed, and unscheduled tasks stay put
- [x] Reminder state resets on moved tasks
- [x] Order and fields are preserved
- [x] Second load is idempotent
- [x] Pomodoro and Calendar show today's moved tasks
- [x] No overflow, hydration errors, or runtime exceptions
- [x] Lint does not increase

**Verification:**
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Full browser pass

**Dependencies:** Tasks 1-4

**Files likely touched:**
- None

**Estimated scope:** Small
