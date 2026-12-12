# Task List: Journey and Destinations

## Task 1: Journey data

**Description:** Add chapters, 16 room goals, 4 Legacy goals, 8 destinations, and progress helpers.

**Acceptance criteria:**
- [x] Goals cover plant stages, decor, active days, and journal entries
- [x] Destinations unlock by lifetime hours
- [x] Progress and completion are derived
- [x] No new storage key

**Verification:**
- [x] Build passes
- [x] Seeded stats produce the expected next goals

**Dependencies:** None

**Files likely touched:**
- `src/lib/journey.ts`

**Estimated scope:** Medium

## Task 2: Journey card

**Description:** Add the World card with chapter, next destination, progress, and three goals.

**Acceptance criteria:**
- [x] Shows the current chapter
- [x] Shows the next destination and remaining time
- [x] Shows three incomplete goals with progress
- [x] Opens the full panel

**Verification:**
- [x] Build passes
- [x] Card values match seeded history

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Journey.tsx`
- `src/components/World.tsx`

**Estimated scope:** Medium

## Task 3: Journey panel

**Description:** Add Goals, Destinations, and Chapters tabs.

**Acceptance criteria:**
- [x] Goals tab shows completed and incomplete goals
- [x] Destinations tab shows all eight postcards
- [x] Chapters tab shows six chapters
- [x] Escape and close button work

**Verification:**
- [x] Build passes
- [x] Mobile and desktop checks

**Dependencies:** Task 2

**Files likely touched:**
- `src/components/Journey.tsx`

**Estimated scope:** Medium

## Task 4: Postcard art and facts

**Description:** Add simple SVG scenes, taglines, and three facts per destination.

**Acceptance criteria:**
- [x] Eight distinct scenes
- [x] Locked cards show remaining time
- [x] Unlocked cards show facts
- [x] Art renders on mobile and desktop

**Verification:**
- [x] Build passes
- [x] Screenshot check

**Dependencies:** Task 3

**Files likely touched:**
- `src/components/Journey.tsx`
- `src/lib/journey.ts`

**Estimated scope:** Medium

## Task 5: Lifetime active days and docs

**Description:** Count lifetime active days for decor and Journey unlocks, update README and spec.

**Acceptance criteria:**
- [x] Lamp unlocks do not expire
- [x] Journey active-day goals keep progress
- [x] README describes the Journey
- [x] Spec is updated

**Verification:**
- [x] Build passes
- [x] Full browser pass

**Dependencies:** Tasks 1-4

**Files likely touched:**
- `src/lib/decor.ts`
- `README.md`
- `SPEC-room-decor.md`

**Estimated scope:** Small

## Task 6: Verification

**Description:** Verify card, panel, unlock progression, and responsive layout.

**Acceptance criteria:**
- [x] 4h 10m shows Chapter 1, Paris 20h 50m away, and three goals
- [x] 30h 50m shows Chapter 2, Paris unlocked, Tokyo 19h 10m away
- [x] Eight destination cards render
- [x] No overflow
- [x] Hydration errors 0
- [x] Lint stays at 8 problems

**Verification:**
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Full browser pass

**Dependencies:** Tasks 1-5

**Files likely touched:**
- `README.md`

**Estimated scope:** Small
