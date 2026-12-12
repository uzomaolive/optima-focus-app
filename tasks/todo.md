# Task List: Virtual Study Companion

## Task 1: Shared timer state

**Description:** Add an ephemeral timer state helper and publish from the Pomodoro.

**Acceptance criteria:**
- [x] State stores active and mode
- [x] Pomodoro publishes on start, pause, mode change, and mount
- [x] World can load and subscribe
- [x] Key is not included in backups

**Verification:**
- [x] Build passes
- [x] Inspect `optima-timer-state` while starting and pausing

**Dependencies:** None

**Files likely touched:**
- `src/lib/timerState.ts`
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 2: Avatar and timer strip

**Description:** Build Momo with idle, studying, break, and celebrating states and add the timer strip.

**Acceptance criteria:**
- [x] Avatar renders at 48 px clearly
- [x] State text matches the state
- [x] Celebration shows for five seconds after a focus session
- [x] Avatar has an accessible label

**Verification:**
- [x] Build passes
- [x] Screenshot each state

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Companion.tsx`
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 3: Room companion

**Description:** Add seated Momo to the room and wire the World to the shared timer state.

**Acceptance criteria:**
- [x] Momo sits at the desk in the room
- [x] State changes live when the timer changes
- [x] Reload shows idle, never stale studying
- [x] Room label mentions Momo

**Verification:**
- [x] Build passes
- [x] Start and pause while switching views

**Dependencies:** Task 1, Task 2

**Files likely touched:**
- `src/components/World.tsx`
- `src/components/Companion.tsx`

**Estimated scope:** Medium

## Task 4: Motion and accessibility

**Description:** Add the gentle bob, reduced motion handling, and labels.

**Acceptance criteria:**
- [x] Momo bobs slowly
- [x] Reduced motion disables the bob
- [x] Labels describe the state
- [x] No overflow at 390 px

**Verification:**
- [x] Build passes
- [x] Mobile and desktop screenshots

**Dependencies:** Task 2, Task 3

**Files likely touched:**
- `src/app/globals.css`
- `src/components/Companion.tsx`

**Estimated scope:** Small

## Task 5: Docs and verification

**Description:** Update README and run the full verification pass.

**Acceptance criteria:**
- [x] README lists the companion
- [x] README explains the four states
- [x] Build passes with the Pages base path
- [x] Hydration errors are zero
- [x] Lint does not increase

**Verification:**
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Full browser pass

**Dependencies:** Tasks 1-4

**Files likely touched:**
- `README.md`

**Estimated scope:** Small
