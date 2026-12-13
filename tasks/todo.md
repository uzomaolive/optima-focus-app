# Task List: Weekly Review

## Task 1: Week helpers and weekly stats

**Description:** Add Monday to Sunday range helpers and derive focus, sessions, tasks, active days, interruptions, top project, best day, and previous week minutes.

**Acceptance criteria:**
- [x] Week starts Monday and ends Sunday
- [x] Stats use existing history, tasks, and interruptions
- [x] Session minutes split across linked task projects
- [x] Previous week minutes are available
- [x] Invalid dates are ignored

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Seeded week matches expected stats

**Dependencies:** None

**Files likely touched:**
- `src/lib/weeklyReview.ts`

**Estimated scope:** Medium

## Task 2: Review storage

**Description:** Load, save, and upsert weekly reviews by week start.

**Acceptance criteria:**
- [x] Array shape is validated
- [x] Saving the same week replaces the entry
- [x] New weeks append
- [x] Data is stored under `optima-weekly-reviews`

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Reload keeps the review

**Dependencies:** Task 1

**Files likely touched:**
- `src/lib/weeklyReview.ts`

**Estimated scope:** Small

## Task 3: Weekly Review card and panel

**Description:** Add the World card and reflection modal with stats and four fields.

**Acceptance criteria:**
- [x] Card shows week range and stats
- [x] Panel shows the stats grid
- [x] Four fields save
- [x] Saved card shows summary and Edit
- [x] Escape, close, and backdrop work

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Browser check at 390px

**Dependencies:** Tasks 1-2

**Files likely touched:**
- `src/components/WeeklyReview.tsx`

**Estimated scope:** Medium

## Task 4: World integration and backup

**Description:** Compute weekly stats in the World, render the card, and include reviews in backups.

**Acceptance criteria:**
- [x] Card appears after week stats and before Journey
- [x] Save updates the card immediately
- [x] Current week review loads on mount
- [x] `optima-weekly-reviews` is exported and validated on import

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Export contains the key

**Dependencies:** Tasks 1-3

**Files likely touched:**
- `src/components/World.tsx`
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 5: Documentation

**Description:** Update README, Journey roadmap, and Weekly Review spec.

**Acceptance criteria:**
- [x] README explains the review
- [x] Daily Loop roadmap marks Weekly Review done
- [x] Spec matches implementation

**Verification:**
- [x] Markdown review

**Dependencies:** Tasks 1-4

**Files likely touched:**
- `README.md`
- `SPEC-journey-destinations.md`
- `SPEC-weekly-review.md`

**Estimated scope:** Small

## Task 6: Full verification

**Description:** Run TypeScript, lint, the static build, and browser checks with seeded weeks.

**Acceptance criteria:**
- [x] Card stats and comparison match seeds
- [x] Save, reload, and edit work
- [x] No duplicate week entries
- [x] Backup includes reviews
- [x] No overflow, hydration errors, or runtime exceptions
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
