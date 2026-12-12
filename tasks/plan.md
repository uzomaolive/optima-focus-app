# Implementation Plan: Daily Journal

## Overview

Add a Journal tab with one entry per day, three reflection prompts, a free note, mood, a daily thought, a day stats snapshot, past entries, autosave, and backup support. The World gets a direct link into today's entry.

## Architecture Decisions

- Store entries in `optima-journal` as an array keyed by date.
- Keep one entry per date. Empty entries are removed.
- Save on change. The entry is small, so a debounce is unnecessary.
- Extract shared history helpers so the World and Journal compute focus minutes the same way.
- The Journal tab mounts on demand and reads localStorage in a lazy initializer, like the World.
- No new dependencies.

## Task List

### Phase 1: Shared data and Journal core

- [x] Task 1: Extract shared history and formatting helpers, then update the World to use them.
- [x] Task 2: Build the Journal data layer, entry form, mood, autosave, and daily thought.
- [x] Task 3: Add the day stats snapshot and past entries list with date navigation.

### Checkpoint: Journal

- [x] Build passes
- [x] Entry saves and reloads
- [x] Empty entries are removed

### Phase 2: Integration and backup

- [x] Task 4: Add the Journal tab to the navigation.
- [x] Task 5: Add the World journal action.
- [x] Task 6: Include journal data in export and import.
- [x] Task 7: Update README and run the full verification pass.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Export and import round trip includes the journal
- [x] Hydration errors stay at zero
- [x] Lint does not increase
- [x] Ready for review

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Journal feels like homework | Medium | Short prompts, autosave, no required fields |
| Empty entries clutter history | Low | Remove entries with no text and no mood |
| Duplicate history logic drifts | Medium | Shared helpers used by World and Journal |
| Backup misses journal data | High | Add the key to the backup list and verify a round trip |
| Four tabs crowd mobile | Medium | Two-by-two nav grid on small screens |

## Open Questions

None for this slice.
