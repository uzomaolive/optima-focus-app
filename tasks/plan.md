# Implementation Plan: The Room

## Overview

Add the first Your Little World slice as a new World tab: an SVG room, a five-stage plant tied to lifetime focus minutes, a focus level, and today's stats. It reads existing history and adds no new storage.

## Architecture Decisions

- Keep the room in a new `World` component, loaded when the tab is opened.
- Read `optima-history` and `optima-settings` from localStorage after mount.
- Derive all values from history. No separate world save file, so export and import keep working.
- Draw the room and plant with inline SVG, using CSS variables for light and dark themes.
- Keep the Pomodoro view untouched. The World tab is additive.

## Task List

### Phase 1: Data and room

- [x] Task 1: Build the World component with history loading and derived stats.
- [x] Task 2: Draw the room scene and plant stages with SVG and theme variables.
- [x] Task 3: Add the stats cards, level bar, week dots, and Start focusing action.

### Checkpoint: Room

- [x] Build passes
- [x] Empty state and seeded history both render correctly

### Phase 2: Integration and polish

- [x] Task 4: Add the World tab to the app navigation.
- [x] Task 5: Add plant motion, reduced motion handling, responsive checks, and dark mode checks.
- [x] Task 6: Update README and run the verification pass.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Hydration errors stay at zero
- [x] Stats match seeded history
- [x] Lint does not increase
- [x] Ready for review

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Growth feels too slow | Medium | Early stages are reachable in one to five sessions |
| Room becomes decoration | High | Real stats and clear progress copy sit beside the plant |
| SVG looks broken on mobile | Medium | Single responsive viewBox, no absolute layout |
| Dark mode colors clash | Medium | Dedicated room variables for both themes |
| Data changes while tab is open | Low | The room reloads on mount, which is enough for v1 |

## Open Questions

None for this slice. The World tab stays secondary to the timer for now.
