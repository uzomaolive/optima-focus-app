# Implementation Plan: Time Capsule

## Overview

Add sealed letters to the Journal. Letters are stored locally under one key, use 7, 30, or 90 day delays, hide their message until ready, and remain readable after opening.

## Architecture decisions

- Use one array key, `optima-time-capsules`.
- Compute readiness from `unlockAt` at render time.
- Do not render locked message content in the DOM.
- Keep compose and list inside one modal.
- Keep the card in the Journal right column.
- Include the key in backups and import validation.

## Task list

### Phase 1: Data

- [x] Task 1: Add capsule storage and readiness helpers

### Checkpoint: Data

- [x] TypeScript passes
- [x] Sealed and ready states are correct
- [x] Reload keeps letters

### Phase 2: UI

- [x] Task 2: Add Time Capsule card and panel
- [x] Task 3: Integrate into Journal and backups

### Checkpoint: UI

- [x] Compose, seal, open, and delete work
- [x] Locked messages are not in the DOM
- [x] Card shows counts

### Phase 3: Finish

- [x] Task 4: README, Journey roadmap, and spec updates
- [x] Task 5: Full browser verification and PR

### Checkpoint: Complete

- [x] All success criteria met
- [x] Build and lint pass
- [x] Ready for review

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Locked message leaks in DOM | Privacy break | Render content only when opened |
| Timezone changes date early | Wrong unlock | Use absolute ISO timestamps |
| Duplicate or invalid data | Broken list | Validate and filter storage |
| Panel cramped | Hard to compose | Single column and scrollable |
| Backup misses letters | Data loss | Add the key to backup validation |

## Open questions

None blocking. Assumptions: title is optional, no notifications, and opened letters stay in the list.
