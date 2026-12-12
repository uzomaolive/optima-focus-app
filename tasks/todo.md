# Task List: Daily Journal

## Task 1: Shared history helpers

**Description:** Extract focus minute, date, and formatting helpers into `src/lib/focusData.ts` and use them in the World.

**Acceptance criteria:**
- [x] History and settings load in one place
- [x] Focus minutes handle session and pomosCount fallback
- [x] World behavior is unchanged
- [x] No new dependency

**Verification:**
- [x] Build passes
- [x] World stats still match seeded history

**Dependencies:** None

**Files likely touched:**
- `src/lib/focusData.ts`
- `src/components/World.tsx`

**Estimated scope:** Small

## Task 2: Journal entry and autosave

**Description:** Build the Journal component with the three prompts, free note, mood, daily thought, and save-on-change.

**Acceptance criteria:**
- [x] One entry per date in `optima-journal`
- [x] Text and mood save without a save button
- [x] Empty entries are removed
- [x] Saved state is visible and announced
- [x] Daily thought is stable per date

**Verification:**
- [x] Build passes
- [x] Type, reload, and confirm persistence

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Journal.tsx`

**Estimated scope:** Medium

## Task 3: Stats and past entries

**Description:** Add the selected day's stats snapshot, date picker, Today action, and past entries list.

**Acceptance criteria:**
- [x] Stats match the selected day's history
- [x] Past entries open in the editor
- [x] Empty dates can be opened and written
- [x] Mobile list becomes a horizontal row

**Verification:**
- [x] Build passes
- [x] Seed two days and switch between them

**Dependencies:** Task 1, Task 2

**Files likely touched:**
- `src/components/Journal.tsx`

**Estimated scope:** Medium

## Task 4: Journal tab

**Description:** Add the Journal tab to the navigation and render the component.

**Acceptance criteria:**
- [x] Journal button appears in the nav
- [x] Four tabs fit on mobile in a two-by-two grid
- [x] Desktop nav stays on one row

**Verification:**
- [x] Build passes
- [x] 390 px and desktop check

**Dependencies:** Task 2

**Files likely touched:**
- `src/app/page.tsx`

**Estimated scope:** Small

## Task 5: World journal action

**Description:** Add a "Write today's entry" action to the World.

**Acceptance criteria:**
- [x] Action opens the Journal tab
- [x] Button sits beside Start focusing without crowding mobile

**Verification:**
- [x] Build passes
- [x] Click through from World to Journal

**Dependencies:** Task 4

**Files likely touched:**
- `src/components/World.tsx`
- `src/app/page.tsx`

**Estimated scope:** Small

## Task 6: Backup support

**Description:** Add the journal key to export and import.

**Acceptance criteria:**
- [x] Export includes `optima-journal`
- [x] Import restores entries and reloads
- [x] Invalid files still change nothing

**Verification:**
- [x] Build passes
- [x] Export, clear, import, verify an entry

**Dependencies:** Task 2

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 7: Docs and verification

**Description:** Update README and run the full verification pass.

**Acceptance criteria:**
- [x] README lists the Daily Journal
- [x] Data section mentions the journal key
- [x] Build passes with the Pages base path
- [x] Hydration errors are zero
- [x] Lint does not increase

**Verification:**
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Mobile and desktop browser pass

**Dependencies:** Tasks 1-6

**Files likely touched:**
- `README.md`

**Estimated scope:** Small
