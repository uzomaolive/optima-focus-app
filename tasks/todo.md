# Task List: Time Capsule

## Task 1: Capsule storage and readiness

**Description:** Add the type, storage key, load/save validation, and readiness helpers.

**Acceptance criteria:**
- [x] Array shape is validated
- [x] Readiness uses `unlockAt <= now`
- [x] Opened state persists
- [x] Data lives under `optima-time-capsules`

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Reload keeps letters

**Dependencies:** None

**Files likely touched:**
- `src/lib/timeCapsule.ts`

**Estimated scope:** Small

## Task 2: Time Capsule card and panel

**Description:** Add the Journal card, compose form, sealed list, ready open action, opened content, and delete.

**Acceptance criteria:**
- [x] Card shows sealed and ready counts
- [x] Compose offers 7, 30, and 90 days
- [x] Locked content is absent from the DOM
- [x] Ready letters can open
- [x] Opened letters show the message
- [x] Escape, close, and backdrop work

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Screenshot at 390px

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/TimeCapsule.tsx`

**Estimated scope:** Medium

## Task 3: Journal integration and backup

**Description:** Load and save capsules in Journal and include the key in backups.

**Acceptance criteria:**
- [x] Card appears after the daily thought
- [x] Add, open, and delete update the card
- [x] `optima-time-capsules` is exported and validated
- [x] Existing Journal behavior is unchanged

**Verification:**
- [x] `npx tsc --noEmit`
- [x] Export contains the key

**Dependencies:** Tasks 1-2

**Files likely touched:**
- `src/components/Journal.tsx`
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 4: Documentation

**Description:** Update README, Journey roadmap, and Time Capsule spec.

**Acceptance criteria:**
- [x] README explains the feature and key
- [x] Spec matches implementation
- [x] No stale feature claims

**Verification:**
- [x] Markdown review

**Dependencies:** Tasks 1-3

**Files likely touched:**
- `README.md`
- `SPEC-journey-destinations.md`
- `SPEC-time-capsule.md`

**Estimated scope:** Small

## Task 5: Full verification

**Description:** Run TypeScript, lint, the static build, and browser checks for sealed, ready, opened, and deleted letters.

**Acceptance criteria:**
- [x] Sealed letter hides content
- [x] Ready letter opens
- [x] Opened letter persists
- [x] Delete works
- [x] Backup includes the key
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
