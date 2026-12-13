# Task List: Task Focus Time

## Task 1: Add focusedMinutes fields and the completion calculation

**Description:** Add the optional field to tasks and completed task records, calculate prior and current focus minutes, and save the total when a task is completed.

**Acceptance criteria:**
- [x] Task and completed task types accept `focusedMinutes`
- [x] Prior minutes sum linked session minutes
- [x] Current minutes use the focus timer's elapsed time
- [x] Completion saves the total above zero
- [x] Task is removed from the active session as before

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Seeded 25 plus 10 records 35

**Dependencies:** None

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 2: Reset focusedMinutes on recurring task copies

**Description:** A recurring task's next instance must not inherit the completed instance's focused time.

**Acceptance criteria:**
- [x] New recurring instance has no `focusedMinutes`
- [x] Existing recurrence behavior is unchanged

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Completing a recurring task creates a fresh copy

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 3: Show focused time on the completed task card

**Description:** Show a readable focused-time line for completed tasks that have the value.

**Acceptance criteria:**
- [x] Completed task with 35 minutes shows "35 min focused"
- [x] Tasks without the value show no line
- [x] Completion control has an accessible label

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Browser check at 390px

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 4: Show focused time in the Insights completed task list

**Description:** Add the total focused time beside the pomodoro count in each completed task row.

**Acceptance criteria:**
- [x] Completed task with 35 minutes shows the total in Insights
- [x] Old records without the field render unchanged
- [x] Start and end time editing still works

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Browser check of Insights

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 5: Documentation

**Description:** Add the task time spec, README notes, and a reference from the focus workflow spec.

**Acceptance criteria:**
- [x] README explains focused task time
- [x] Focus workflow spec references the behavior
- [x] Task time spec matches the implementation

**Verification:**
- [x] Markdown review

**Dependencies:** Tasks 1-4

**Files likely touched:**
- `README.md`
- `SPEC-focus-workflow.md`
- `SPEC-task-time.md`

**Estimated scope:** Small

## Task 6: Full verification

**Description:** Run TypeScript, lint, the static build, and browser checks with seeded prior and current focus time.

**Acceptance criteria:**
- [x] 25 prior plus 10 current records 35
- [x] Task card and Insights show 35
- [x] No focused time when there is no linked focus
- [x] No overflow, hydration errors, or runtime exceptions
- [x] Lint does not increase

**Verification:**
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Full browser pass

**Dependencies:** Tasks 1-5

**Files likely touched:**
- None

**Estimated scope:** Small
