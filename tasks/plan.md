# Implementation Plan: Achievement Cabinet

## Overview

Add a derived badge collection to the World. The cabinet card previews the collection, and a panel shows 21 badges, progress, the next badge, category filters, and a one-time new-badge signal. No progress data is duplicated; only seen badge ids are stored.

## Architecture decisions

- Achievements are computed from existing history, journal, decor, and journey data. No achievement progress is persisted.
- A single `optima-achievements` key stores seen ids for the new-badge signal. It is included in backups.
- The cabinet card lives in the World after the room scene. The panel follows the decor and journey modal pattern.
- Free decor items count toward the room badges, so the starting room collection is 4 of 16.
- When no badges are earned, the next badge is First Step. After that, it is the locked badge with the highest progress ratio.
- No new dependencies. Icons come from the existing lucide set.

## Task list

### Phase 1: Data

- [x] Task 1: Achievement definitions, stats, evaluation, and seen storage
- [x] Task 2: Backup and import support for the seen key

### Checkpoint: Data

- [x] TypeScript passes
- [x] Seen state round-trips through export and import
- [x] Badge values match seeded history

### Phase 2: UI

- [x] Task 3: Achievement card and cabinet panel
- [x] Task 4: World integration and new-badge acknowledgment

### Checkpoint: UI

- [x] Card and panel render with empty and seeded data
- [x] Category filters, next badge, and progress work
- [x] Mobile and desktop layouts have no overflow

### Phase 3: Finish

- [x] Task 5: README and spec updates
- [x] Task 6: Full browser verification and PR

### Checkpoint: Complete

- [x] All success criteria met
- [x] Build and lint pass
- [x] Ready for review

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Derived counts disagree with existing stats | Badges look wrong | Build one stats helper and test against seeded history |
| Free decor counted differently | Room badge progress starts wrong | Use the existing `isUnlocked` rules and count free items |
| New count shows every earned badge on first visit | User sees a large number | This is intentional for the first reveal; closing marks seen |
| Panel grid is cramped on mobile | Hard to read | Single column on small screens, two columns from `sm` |
| Backup import accepts malformed seen data | New count breaks | Validate object shape and sanitize ids |

## Open questions

None blocking. Assumptions: 21 badges, seen state marked on panel close, no toast or sound, no achievement dates.
