# Task List: Focus Workflow

## Task 1: Steady timer with blinking colon

**Description:** Remove the per-second digit animation and blink only the colon while running.

**Acceptance criteria:**
- [x] Digits do not fade on each tick
- [x] Colon blinks once per second only while running
- [x] Reduced motion disables the blink
- [x] Settings still edit focus, short break, and long break minutes

**Verification:**
- [x] Build passes
- [x] Visual check in both themes

**Dependencies:** None

**Files likely touched:**
- `src/components/Pomodoro.tsx`
- `src/app/globals.css`

**Estimated scope:** Small

## Task 2: Parallel Focus linking

**Description:** Replace the single active task with a list of linked tasks and add link controls.

**Acceptance criteria:**
- [x] Task rows have a link control that toggles session membership
- [x] Linked tasks are highlighted
- [x] Linking is disabled while the timer runs and a hint explains why
- [x] The timer card shows the linked task count and primary title

**Verification:**
- [x] Build passes
- [x] Link two tasks, verify highlight and card text

**Dependencies:** None

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 3: Completion credit and skip behavior

**Description:** Credit every linked task on completion, count one daily session, and stop skips from crediting.

**Acceptance criteria:**
- [x] Completing a session adds one pomodoro to each linked task
- [x] Daily count increases by one
- [x] Skipping changes mode without credit or history
- [x] Completing or deleting a task unlinks it

**Verification:**
- [x] Build passes
- [x] Complete a short session with two linked tasks and inspect localStorage

**Dependencies:** Task 2

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 4: Drag reorder

**Description:** Add Framer Motion Reorder with a grip affordance and persist order.

**Acceptance criteria:**
- [x] Dragging reorders tasks
- [x] Order survives reload
- [x] Reordering a filtered list preserves hidden task positions
- [x] Works with touch

**Verification:**
- [x] Build passes
- [x] Drag in a mobile viewport and reload

**Dependencies:** Task 2

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 5: Session records

**Description:** Record completed focus sessions in history and render them in Insights.

**Acceptance criteria:**
- [x] `SessionRecord` stores id, start, end, minutes, mode, task ids, and titles
- [x] Completed sessions append to the day
- [x] Insights shows sessions with time range, duration, and titles
- [x] Old history without sessions renders

**Verification:**
- [x] Build passes
- [x] Complete a session and inspect Insights and localStorage

**Dependencies:** Task 3

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 6: Export and import

**Description:** Add JSON backup and restore in Insights.

**Acceptance criteria:**
- [x] Export downloads a JSON file with tasks, settings, history, templates, goals, and dark mode
- [x] Import validates the payload and asks for confirmation
- [x] Import writes data and reloads
- [x] Invalid files show an error and change nothing

**Verification:**
- [x] Build passes
- [x] Export, clear storage, import, verify data restored

**Dependencies:** Task 5

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 7: Docs and full verification

**Description:** Update README and run the complete verification pass.

**Acceptance criteria:**
- [x] README lists Parallel Focus, drag, and records
- [x] README says timer minutes are edited in settings
- [x] Build passes with the Pages base path
- [x] All acceptance criteria checked
- [x] No new lint findings

**Verification:**
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Mobile and desktop browser pass

**Dependencies:** Tasks 1-6

**Files likely touched:**
- `README.md`

**Estimated scope:** Small
