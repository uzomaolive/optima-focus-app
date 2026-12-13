# Implementation Plan: Weekly Review

## Overview

Add a Monday to Sunday review to the World. Derive the week's stats from existing data, save one review per week under `optima-weekly-reviews`, and show a card plus a reflection panel.

## Architecture decisions

- Monday to Sunday UTC, matching the app's date keys.
- Stats are derived, not stored.
- Reviews are stored as a small array keyed by `weekStart`.
- Split session minutes across linked task projects for the top project.
- Put the card in the World after the stats and before Journey.
- Reuse the existing modal pattern.
- Include the review key in backups and import validation.

## Task list

### Phase 1: Data

- [x] Task 1: Add week range and weekly stats helpers
- [x] Task 2: Add weekly review load, save, and upsert helpers

### Checkpoint: Data

- [x] TypeScript passes
- [x] Seeded stats match the week
- [x] Saving the same week replaces, not duplicates

### Phase 2: UI

- [x] Task 3: Add the Weekly Review card and panel
- [x] Task 4: Integrate into World and backups

### Checkpoint: UI

- [x] Card shows week stats
- [x] Panel saves and edits
- [x] Reload keeps the review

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
| Wrong week boundary | Stats look off | Monday UTC helper with tests |
| Duplicate reviews | Card shows stale data | Upsert by weekStart |
| Project split double counts | Top project wrong | Split each session's minutes across its linked projects |
| Panel cramped on mobile | Hard to reflect | Single column, scrollable panel |
| Backup misses reviews | Data loss | Add the key to backup and import validation |

## Open questions

None blocking. Assumptions: only the current week is editable, previous week stats are read-only, and priorities are one multiline field.
