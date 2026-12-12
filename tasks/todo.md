# Task List: Dashboard and Heatmap

## Task 1: Seven-day trend and insights

**Description:** Build the dashboard cards: seven-day bar chart, best focus time, average session, and project breakdown.

**Acceptance criteria:**
- [x] Seven bars match the last seven days
- [x] Best focus hour comes from session start times
- [x] Average session uses total minutes and sessions
- [x] Project bars split session minutes across linked task projects
- [x] Empty states appear when there is no data

**Verification:**
- [x] Build passes
- [x] Seed history and compare every value

**Dependencies:** None

**Files likely touched:**
- `src/components/Dashboard.tsx`
- `src/lib/focusData.ts`

**Estimated scope:** Medium

## Task 2: Year heatmap

**Description:** Add a GitHub-style heatmap for the last 365 days with month labels, intensity, legend, and summary.

**Acceptance criteria:**
- [x] 365 days render with correct date keys
- [x] Intensity scales with focus minutes
- [x] Month labels appear
- [x] Cells scroll horizontally on mobile
- [x] A text summary gives active days and total hours

**Verification:**
- [x] Build passes
- [x] Seed known days and check cell labels

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Dashboard.tsx`

**Estimated scope:** Medium

## Task 3: Journal to tomorrow's task

**Description:** Add a button in the Journal that creates tomorrow's task from the focus prompt.

**Acceptance criteria:**
- [x] Button disabled when the prompt is empty
- [x] Creates a full task for tomorrow
- [x] Avoids duplicate title and date
- [x] Button shows Added for tomorrow after creation
- [x] New task appears in the Calendar for tomorrow

**Verification:**
- [x] Build passes
- [x] Create a task and inspect `optima-tasks`

**Dependencies:** None

**Files likely touched:**
- `src/components/Journal.tsx`
- `src/lib/focusData.ts`

**Estimated scope:** Small

## Task 4: World integration

**Description:** Add the dashboard section to the World page and check responsive layout.

**Acceptance criteria:**
- [x] Dashboard appears below the room and summary cards
- [x] No horizontal overflow at 390px
- [x] Heatmap scrolls inside its own card
- [x] Desktop layout stays readable

**Verification:**
- [x] Build passes
- [x] Mobile and desktop screenshots

**Dependencies:** Tasks 1, 2

**Files likely touched:**
- `src/components/World.tsx`

**Estimated scope:** Small

## Task 5: Docs and verification

**Description:** Update README and run the full verification pass.

**Acceptance criteria:**
- [x] README lists the dashboard and heatmap
- [x] README explains the journal-to-task action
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
