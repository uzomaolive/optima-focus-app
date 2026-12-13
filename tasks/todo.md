# Task List: Morning Setup and Completed Task Grouping

## Task 1: Morning plan helpers

**Description:** Add load and save helpers for today's morning plan.

**Acceptance criteria:**
- [x] Plan shape is date, intention, task ids, saved timestamp
- [x] Only today's plan loads
- [x] Invalid or stale data is ignored
- [x] Save writes `optima-morning`

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Reload returns today's plan

**Dependencies:** None

**Files likely touched:**
- `src/lib/morning.ts`

**Estimated scope:** Small

## Task 2: Start timer with explicit task ids

**Description:** Refactor the start path so Morning Setup can start a focus session with chosen tasks without waiting for React state.

**Acceptance criteria:**
- [x] Start helper accepts mode, seconds, and task ids
- [x] Active session stores the chosen task ids and titles
- [x] Phone reminder uses the chosen task titles
- [x] Normal start and resume still work

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Browser check of normal start and plan start

**Dependencies:** None

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 3: Morning Setup card

**Description:** Add edit and summary modes for intention and up to three tasks.

**Acceptance criteria:**
- [x] Card shows edit mode with no plan
- [x] Intention is limited to 120 characters
- [x] Up to three incomplete tasks can be selected
- [x] Save shows a summary
- [x] Edit returns to the form
- [x] Start focus starts the timer with the selected tasks

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Mobile browser check

**Dependencies:** Tasks 1-2

**Files likely touched:**
- `src/components/MorningSetup.tsx`

**Estimated scope:** Medium

## Task 4: Pomodoro integration and backup

**Description:** Load and save the plan in Pomodoro, render the card above the timer when idle, and include the key in backups.

**Acceptance criteria:**
- [x] Card appears above the timer when no session is running
- [x] Card is hidden while focus or break is running
- [x] Plan survives reload
- [x] `optima-morning` is exported and validated on import
- [x] Stale task ids are filtered

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Export contains the key

**Dependencies:** Tasks 1-3

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 5: Group completed tasks

**Description:** Render incomplete tasks first and completed tasks together at the bottom of the main task list.

**Acceptance criteria:**
- [x] Completed tasks are contiguous at the bottom
- [x] Completed tasks show a Completed label
- [x] Incomplete drag order is preserved
- [x] Completed tasks stay below incomplete tasks
- [x] Unticking returns a task to the incomplete group

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Browser check with mixed tasks

**Dependencies:** None

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 6: Documentation

**Description:** Update the README and Morning Setup spec for the new daily card and completed-task grouping.

**Acceptance criteria:**
- [x] README explains Morning Setup and the task grouping
- [x] Spec matches the implementation
- [x] Data key is documented

**Verification:**
- [x] Markdown review

**Dependencies:** Tasks 1-5

**Files likely touched:**
- `README.md`
- `SPEC-morning-setup.md`

**Estimated scope:** Small

## Task 7: Full verification

**Description:** Run TypeScript, lint, the static build, and browser checks for the plan, start, reload, stale date, and completed grouping.

**Acceptance criteria:**
- [x] Plan saves and reloads
- [x] Start focus links the plan tasks
- [x] Yesterday's plan is ignored
- [x] More than three tasks cannot be selected
- [x] Completed tasks sit at the bottom with a label
- [x] No overflow, hydration errors, or runtime exceptions
- [x] Lint does not increase

**Verification:**
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Full browser pass

**Dependencies:** Tasks 1-6

**Files likely touched:**
- None

**Estimated scope:** Small
