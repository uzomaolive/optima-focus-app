# Task List: Achievement Cabinet

## Task 1: Achievement definitions, stats, evaluation, and seen storage

**Description:** Add the achievement model, 21 definitions, derived stats, progress evaluation, formatting helpers, and seen-id storage.

**Acceptance criteria:**
- [x] 21 badges cover six categories
- [x] Stats derive lifetime minutes, sessions, active days, longest streak, journal entries, completed tasks, destinations, decor unlocks, and longest session
- [x] Evaluation returns value, progress, and unlocked
- [x] Next badge is First Step when empty, then the locked badge with the highest progress
- [x] Seen ids load and save under `optima-achievements`

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Seeded stats produce expected earned ids

**Dependencies:** None

**Files likely touched:**
- `src/lib/achievements.ts`

**Estimated scope:** Medium

## Task 2: Backup and import support for seen ids

**Description:** Include the seen key in exports and validate it on import.

**Acceptance criteria:**
- [x] `optima-achievements` is exported
- [x] Import rejects non-object achievement data
- [x] Existing backups without the key still import

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Export contains the key
- [x] Import with and without the key works

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 3: Achievement card and cabinet panel

**Description:** Add the World card preview and the modal cabinet with filters, next badge, progress, tiers, and new tags.

**Acceptance criteria:**
- [x] Card shows earned count, new count, shelf preview, and open button
- [x] Panel shows all badges and category filters
- [x] Locked badges show progress
- [x] Unlocked badges show tier and Earned label
- [x] New tags appear for unseen earned badges
- [x] Escape, backdrop, and close button work

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Empty and seeded browser states render

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/AchievementCabinet.tsx`

**Estimated scope:** Medium

## Task 4: World integration and new-badge acknowledgment

**Description:** Compute achievements in the World, render the card after the room, open the panel, and mark earned badges seen on close.

**Acceptance criteria:**
- [x] Card appears after the room scene
- [x] New count compares earned ids with seen ids
- [x] Closing the panel saves all earned ids as seen
- [x] Reopening shows no new tags
- [x] No existing World card or stat changes

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Seen key updates on close

**Dependencies:** Tasks 1-3

**Files likely touched:**
- `src/components/World.tsx`

**Estimated scope:** Small

## Task 5: Documentation

**Description:** Update README and specs for the cabinet, badge list, seen key, and backup behavior.

**Acceptance criteria:**
- [x] README lists the cabinet and the data key
- [x] Achievement spec matches the implementation
- [x] Next features point to the Daily Loop

**Verification:**
- [x] Markdown review
- [x] No broken references

**Dependencies:** Tasks 1-4

**Files likely touched:**
- `README.md`
- `SPEC-achievement-cabinet.md`

**Estimated scope:** Small

## Task 6: Full verification

**Description:** Run TypeScript, lint, the static build, and browser checks with empty and seeded data.

**Acceptance criteria:**
- [x] Empty state: 0 of 21, next badge First Step
- [x] Seeded 30-day history: correct earned count and progress
- [x] New count and seen state work
- [x] Category filters work
- [x] No overflow at 320px, 390px, or 1280px
- [x] No hydration errors or runtime exceptions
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
