# Task List: Distraction Tracker

## Task 1: Interruption data layer

**Description:** Add interruption types, reason options, storage helpers, and the backup key.

**Acceptance criteria:**
- [x] `optima-interruptions` loads and saves safely
- [x] Invalid data falls back to an empty array
- [x] Export and import include the key
- [x] Reasons have stable labels

**Verification:**
- [x] Build passes
- [x] Save and reload an event

**Dependencies:** None

**Files likely touched:**
- `src/lib/interruptions.ts`
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 2: Pause, skip, and check-in

**Description:** Record pause and skip events and show the inline reason card.

**Acceptance criteria:**
- [x] Pause during focus records an event
- [x] Skip records an event
- [x] Reason chips update the event
- [x] Skip dismisses without a reason
- [x] Starting again dismisses the card
- [x] Breaks record nothing

**Verification:**
- [x] Build passes
- [x] Inspect `optima-interruptions` after pause, reason, and skip

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Medium

## Task 3: Tab-hidden tracking

**Description:** Record time away from the browser tab during a focus session.

**Acceptance criteria:**
- [x] Hidden for less than 15 seconds records nothing
- [x] Hidden for 15 seconds or more records a tab-hidden event
- [x] Duration is stored
- [x] Internal app tab switches record nothing
- [x] Breaks record nothing

**Verification:**
- [x] Build passes
- [x] Simulate visibility changes and inspect storage

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 4: Dashboard card

**Description:** Add the interruptions card to the dashboard.

**Acceptance criteria:**
- [x] Today count is correct
- [x] Top cause uses the last seven days
- [x] Average focus before first interruption is correct
- [x] Longest stretch is correct
- [x] Empty state is clear

**Verification:**
- [x] Build passes
- [x] Seed events and compare values

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Dashboard.tsx`
- `src/components/World.tsx`

**Estimated scope:** Medium

## Task 5: Journal stats

**Description:** Add the Interruptions pill to the Journal day stats.

**Acceptance criteria:**
- [x] Count matches the selected day
- [x] Grid fits on mobile
- [x] Other stats still show

**Verification:**
- [x] Build passes
- [x] Mobile check

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Journal.tsx`

**Estimated scope:** Small

## Task 6: Docs and verification

**Description:** Update README and run the full verification pass.

**Acceptance criteria:**
- [x] README lists the distraction tracker
- [x] README mentions the new data key
- [x] Build passes with the Pages base path
- [x] Hydration errors are zero
- [x] Lint does not increase

**Verification:**
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Full browser pass

**Dependencies:** Tasks 1-5

**Files likely touched:**
- `README.md`

**Estimated scope:** Small
