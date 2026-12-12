# Implementation Plan: Room Decor and Seasons

## Overview

Add decoration slots, unlock rules, a season-aware window, and a decor panel. The room stays the same scene, with theme classes and conditional shelf objects. Everything derives from existing progress.

## Architecture Decisions

- Store only the selected item ids and season under `optima-decor`.
- Derive unlocks from level, active days, and journal count. No separate ownership data.
- Use CSS variables scoped to the room SVG for walls, rugs, and lamps. Light and dark values live in CSS.
- Render shelf objects conditionally in the room SVG.
- Use the real month for auto seasons and a manual override.
- Normalize saved choices against unlocks on render.

## Task List

### Phase 1: Data and room visuals

- [x] Task 1: Add decor types, items, unlock rules, season helpers, and storage.
- [x] Task 2: Add wall, rug, and lamp theme classes and room rendering.
- [x] Task 3: Add shelf variants and seasonal window details.

### Checkpoint: Room

- [x] Build passes
- [x] Each slot changes the room
- [x] Season changes the window

### Phase 2: Panel and integration

- [x] Task 4: Build the decor panel with tabs, lock states, and equip actions.
- [x] Task 5: Add the Decorate action to the World and wire persistence.
- [x] Task 6: Include `optima-decor` in backups.
- [x] Task 7: Update README and run the full verification pass.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Locked items cannot be equipped
- [x] Reload preserves decor
- [x] Hydration errors stay at zero
- [x] Lint does not increase
- [x] Ready for review

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Theme colors clash in dark mode | Medium | Define separate light and dark values per theme |
| Decor overwhelms the room | Medium | One item per slot, same scene layout |
| Unlock state drifts | Low | Derive unlocks, never persist ownership |
| Locked selection after data loss | Low | Normalize to the free item per slot |
| Seasonal particles clutter the window | Low | Three or four small shapes per season |

## Open Questions

None for this slice.
