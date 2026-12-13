# Task List: Session Recap

## Task 1: Add SessionRecap state

**Description:** Add the ephemeral recap type and state.

**Acceptance criteria:**
- [x] Contains id, minutes, task titles, and ended time
- [x] Initial state is null
- [x] No storage key

**Verification:**
- [x] `npx tsc --noEmit`

**Dependencies:** None

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 2: Set and clear the recap

**Description:** Set the recap on focus completion and clear it when a new session starts or it is dismissed.

**Acceptance criteria:**
- [x] Natural, hidden-tab, and restored active focus completion sets it
- [x] Skipped sessions do not set it
- [x] Break completion does not set it
- [x] Starting any session clears it
- [x] Dismiss clears it

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Browser check of completion and start

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 3: Recap card

**Description:** Add the animated card with minutes, tasks, encouragement, and dismiss.

**Acceptance criteria:**
- [x] Sparkle icon and Session recap label
- [x] Focused minutes and task titles
- [x] Unlinked focus copy when no task
- [x] Dismiss button has an accessible label
- [x] Accent-soft styling matches the timer
- [x] Card sits above the quick check-in and mode tabs

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Screenshot at 390px

**Dependencies:** Tasks 1-2

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 4: Documentation

**Description:** Add the Session Recap spec and README notes, and update the Journey roadmap.

**Acceptance criteria:**
- [x] README explains the recap
- [x] Journey roadmap marks Session Recap done
- [x] Spec matches the implementation

**Verification:**
- [x] Markdown review

**Dependencies:** Tasks 1-3

**Files likely touched:**
- `README.md`
- `SPEC-journey-destinations.md`
- `SPEC-session-recap.md`

**Estimated scope:** Small

## Task 5: Full verification

**Description:** Run TypeScript, lint, the static build, and browser checks for recap and check-in combinations.

**Acceptance criteria:**
- [x] Task completion shows recap and hides check-in
- [x] Task-free completion shows both
- [x] Dismiss works
- [x] New sessions clear the recap
- [x] Skip and break completion show none
- [x] Reload loses the recap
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
