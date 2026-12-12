# Task List: The Room

## Task 1: World data and stats

**Description:** Create the World component and derive lifetime minutes, level, stage, today's stats, and week activity from history.

**Acceptance criteria:**
- [x] Reads `optima-history` and `optima-settings`
- [x] Falls back to `pomosCount * focusLength` for old entries
- [x] Computes today, lifetime, sessions, tasks, level, stage, and active days
- [x] No new localStorage key

**Verification:**
- [x] Build passes
- [x] Seed two histories and compare the numbers

**Dependencies:** None

**Files likely touched:**
- `src/components/World.tsx`

**Estimated scope:** Medium

## Task 2: Room and plant

**Description:** Draw the room scene and plant with inline SVG, using theme variables and five plant stages.

**Acceptance criteria:**
- [x] Room has wall, floor, window, desk, book, mug, rug, and shelf
- [x] Plant has five visual stages and flowers
- [x] Window sky reflects day, sunset, or night
- [x] Both themes render correctly

**Verification:**
- [x] Build passes
- [x] Screenshot in light and dark mode

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/World.tsx`
- `src/app/globals.css`

**Estimated scope:** Medium

## Task 3: Stats and action

**Description:** Add Today, Level, This week, and Lifetime cards plus the Start focusing action.

**Acceptance criteria:**
- [x] Today shows minutes, sessions, and tasks
- [x] Level shows the level and XP bar
- [x] Week shows seven dots and active days
- [x] Lifetime shows total hours and sessions
- [x] Start focusing opens Pomodoro

**Verification:**
- [x] Build passes
- [x] Manual check of each value against seeded history

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/World.tsx`

**Estimated scope:** Medium

## Task 4: World tab

**Description:** Add the World tab to the app navigation and render the component.

**Acceptance criteria:**
- [x] World button appears in the top nav
- [x] Active state is clear
- [x] Switching views preserves the timer behavior
- [x] Mobile nav wraps without overflow

**Verification:**
- [x] Build passes
- [x] Mobile and desktop check

**Dependencies:** Tasks 1-3

**Files likely touched:**
- `src/app/page.tsx`

**Estimated scope:** Small

## Task 5: Motion and polish

**Description:** Add gentle plant motion, reduced motion support, and responsive and dark mode checks.

**Acceptance criteria:**
- [x] Plant sways gently
- [x] Reduced motion disables the sway
- [x] No horizontal overflow at 390px
- [x] Room is accessible with a descriptive label

**Verification:**
- [x] Build passes
- [x] Browser checks at 390px and 1280px

**Dependencies:** Task 2

**Files likely touched:**
- `src/components/World.tsx`
- `src/app/globals.css`

**Estimated scope:** Small

## Task 6: Docs and verification

**Description:** Update README and run the complete verification pass.

**Acceptance criteria:**
- [x] README lists Your Little World and The Room
- [x] README explains growth and levels
- [x] Build passes with the Pages base path
- [x] Hydration errors are zero
- [x] Lint does not increase

**Verification:**
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Mobile and desktop browser pass

**Dependencies:** Tasks 1-5

**Files likely touched:**
- `README.md`

**Estimated scope:** Small
