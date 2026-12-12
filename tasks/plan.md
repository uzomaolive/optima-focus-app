# Implementation Plan: Virtual Study Companion

## Overview

Add Momo, a small study companion, to the room and the timer view. Share the active timer mode through an ephemeral state so the room reacts live without lifting timer state into a global store.

## Architecture Decisions

- Use a small `optima-timer-state` key plus a window event for live updates.
- Keep the key out of backups. It describes the current moment, not history.
- Build the avatar as inline SVG with state-specific eyes, arms, and props.
- Use separate avatar and room variants so the timer view stays compact and the room character sits naturally at the desk.
- Use one shared `CompanionState` type.
- Keep the companion fixed as Momo for this slice. Customization comes later.

## Task List

### Phase 1: Shared state and avatar

- [x] Task 1: Add the timer state helper and publish from the Pomodoro.
- [x] Task 2: Build the companion avatar with four states and the timer strip.

### Checkpoint: Timer

- [x] Build passes
- [x] Starting, pausing, and breaking change the companion state
- [x] Celebration appears after a completed session

### Phase 2: Room and integration

- [x] Task 3: Add the seated room companion to the World and listen for timer state.
- [x] Task 4: Add motion, reduced motion handling, and accessibility labels.
- [x] Task 5: Update README and run the full verification pass.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Reload never shows a stale studying state
- [x] Hydration errors stay at zero
- [x] Lint does not increase
- [x] Ready for review

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Stale timer state after reload | Medium | Publish inactive state on mount and treat the key as ephemeral |
| Avatar unreadable at small sizes | Medium | Large head, simple shapes, high contrast |
| Room character overlaps desk items | Medium | Place behind the desk and redraw the desk top in front |
| Celebration gets stuck | Low | Clear the timer and reset on the next start |
| Motion feels busy | Low | Slow bob and reduced motion support |

## Open Questions

None for this slice. Customization can follow after the core companion ships.
