# Implementation Plan: Journey and Destinations

## Overview

Add a derived Journey layer to the World: chapters, 16 room goals, 4 Legacy goals, and 8 destination postcards. Show the next three goals at all times. Keep everything derived, with no reset and no new storage key.

## Architecture Decisions

- Goals and destinations are defined in `src/lib/journey.ts`.
- Progress is derived from existing history, level, active days, and journal entries.
- The Journey card sits in the World; the full Journey panel is a dialog with Goals, Destinations, and Chapters tabs.
- Destination art is inline SVG with a small palette per place.
- Decor and Journey active days count lifetime days, so unlocks are permanent.
- No new storage key; no backup changes.

## Task List

### Phase 1: Data and goals

- [x] Task 1: Add chapters, goals, destinations, and progress helpers.
- [x] Task 2: Add the Journey card with chapter, next stop, and three goals.

### Checkpoint: Card

- [x] Build passes
- [x] Card values match seeded history

### Phase 2: Panel and destinations

- [x] Task 3: Build the Journey panel with Goals, Destinations, and Chapters tabs.
- [x] Task 4: Add postcard art, taglines, facts, and lock states.
- [x] Task 5: Wire the World and update lifetime active days.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Crossing 25 hours unlocks Paris and chapter 2
- [x] Legacy goals remain visible
- [x] Hydration errors stay at zero
- [x] Lint stays at 8 problems

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Goal list feels overwhelming | Medium | Card shows three; full list lives in the panel |
| Destinations feel like decoration only | Medium | Each unlocks facts and a visible postcard |
| Progress resets | High | Count lifetime minutes and active days |
| Panel too long on mobile | Medium | Tabs and a scrollable dialog |

## Open Questions

None for this slice.
