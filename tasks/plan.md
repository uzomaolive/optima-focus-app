# Implementation Plan: Distraction Tracker

## Overview

Record pauses, early stops, and time away from the tab during focus sessions. Ask for an optional reason, then surface the patterns in the dashboard and journal. Data stays local under `optima-interruptions`.

## Architecture Decisions

- Store events in a new `optima-interruptions` key, included in backups.
- Keep the tracker inside the Pomodoro component, which owns session timing.
- Use an inline check-in card, not a modal, so it never blocks the timer.
- Track reasons as a fixed set of five options with an optional null value.
- Use the browser visibility API only. Internal app tabs are not interruptions.
- Use a 15 second threshold for tab-hidden events to avoid noise.
- Add the lib helpers so the Pomodoro, Dashboard, and Journal share one event shape.

## Task List

### Phase 1: Data and timer tracking

- [x] Task 1: Add the interruption types, storage helpers, and backup key.
- [x] Task 2: Record pause and skip events, add the check-in card, and save reasons.
- [x] Task 3: Record tab-hidden events after 15 seconds.

### Checkpoint: Timer

- [x] Build passes
- [x] Pause, skip, and tab-hidden events save
- [x] Reasons persist
- [x] Breaks record nothing

### Phase 2: Insights and integration

- [x] Task 4: Add the interruptions card to the dashboard.
- [x] Task 5: Add the Interruptions pill to the Journal day stats.
- [x] Task 6: Update README and run the full verification pass.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Export and import include interruption data
- [x] Hydration errors stay at zero
- [x] Lint does not increase
- [x] Ready for review

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Tab-hidden tracking feels noisy | Medium | 15 second threshold and local-only data |
| Reason prompt becomes intrusive | Medium | Inline card, easy skip, no blocking overlay |
| Events double count | Medium | Record once per pause or return, not per tick |
| Break sessions create noise | Low | Only record when mode is focus |
| Cross-view stale data | Low | World and Journal load fresh on mount |

## Open Questions

None for this slice.
