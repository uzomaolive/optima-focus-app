# Your Little World

## Problem Statement

How might we make focused work feel like tending something alive, so people return daily without turning productivity into a game they resent?

## Recommended Direction

Build a focus app where the world is a mirror of real work, not a separate game. Every completed focus session feeds one small, calm room. The plant grows with lifetime focus minutes, leaves respond to weekly consistency, and the stats are visible in the same place. The timer remains the primary action. The world gives it a home.

The first slice is **The Room**: a new World tab with a CSS and SVG room, a five-stage plant, a focus level, and today's stats. The journal, companion, sounds, achievements, destinations, and task intelligence follow one at a time, each attached to the same loop.

The loop: focus, session recorded, world grows, stats update, journal reflection, tomorrow's focus.

## Key Assumptions to Validate

- [ ] A visible growing world makes returning to focus more appealing than a plain timer. Test: use the room for one week and note whether it changes session starts.
- [ ] Stats in the room are enough to make it useful, not just decorative. Test: can you answer "how did today go?" from the room without opening Insights?
- [ ] Slow growth feels rewarding rather than discouraging. Test: stage thresholds against a realistic week of use.
- [ ] A calm room is more sustainable than a game with quests and penalties. Test: no missed-day punishment, and see whether that feels motivating.

## MVP Scope

The Room only:

- New World tab with the app nav.
- Cozy room drawn with SVG, responsive and dark-mode aware.
- Plant with five growth stages based on lifetime focus minutes.
- Flowers based on active days this week.
- Focus level and XP bar.
- Today's focus minutes, sessions, and completed tasks.
- Seven-day activity dots.
- "Start focusing" button that opens the timer.
- Room loads from existing `optima-history`; no new storage key.

## Not Doing

- Daily journal and review prompts. Next feature.
- Companion, sounds, destinations, achievements, heatmap, dashboard trends, task intelligence. Later features.
- 3D, game engine, accounts, backend, or AI-generated content.
- Punitive streaks or plants that die.
- Licensed art or audio.

## Open Questions

- Should the World become the default tab once it has a journal and companion?
- Do growing seasons or room upgrades add value, or is one plant enough?
