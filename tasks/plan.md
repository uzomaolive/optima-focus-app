# Implementation Plan: Dashboard and Heatmap

## Overview

Add an analytical dashboard inside the World page, plus a journal action that creates tomorrow's task. The dashboard reads existing history, tasks, and settings. No new storage.

## Architecture Decisions

- Keep the World tab as the hub. The dashboard is a section, not a new tab.
- Use plain SVG and CSS for charts. No chart library.
- Build the heatmap with a CSS grid inside a horizontal scroll container.
- Split session minutes across linked task projects evenly. Unlinked sessions count as unassigned.
- Add a shared `loadTasks` helper so the Journal and Dashboard read tasks the same way.
- Use the journal prompt as the task title and tomorrow's date as the schedule.

## Task List

### Phase 1: Data and dashboard

- [x] Task 1: Add task loading and the seven-day trend, insight cards, and project breakdown.
- [x] Task 2: Build the year heatmap with labels, legend, and summary.

### Checkpoint: Dashboard

- [x] Build passes
- [x] Seeded history matches every number

### Phase 2: Journal bridge and integration

- [x] Task 3: Add the journal action that creates tomorrow's task with duplicate protection.
- [x] Task 4: Add the dashboard to the World page and polish responsive behavior.
- [x] Task 5: Update README and run the full verification pass.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Journal task appears in the Calendar for tomorrow
- [x] Heatmap covers a year and scrolls on mobile
- [x] Hydration errors stay at zero
- [x] Lint does not increase
- [x] Ready for review

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Heatmap too small on mobile | Medium | Horizontal scroll with readable cells |
| Project double counting | Medium | Split session minutes across unique projects |
| Old sessions lack task ids or start times | Low | Show unassigned or skip from best-time analysis |
| Journal creates duplicate tasks | Medium | Check title and date before writing |
| Dashboard feels like a second app | Medium | Keep it inside the World page under the room |

## Open Questions

None for this slice.
