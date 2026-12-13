# Implementation Plan: Morning Setup

## Overview

Add a daily planning card above the Pomodoro timer. It stores a short intention and up to three task ids under `optima-morning`, shows a compact summary after saving, and starts a focus session with those tasks in one action.

## Architecture decisions

- Use one small local key for today's plan. No backend.
- Only today's UTC day key is active.
- Keep the plan tasks as ids and resolve them against current tasks.
- Add a shared start-session helper that accepts explicit task ids, so Morning Setup can start with the plan without racing React state.
- Hide the card whenever the timer is active.
- Include the key in existing backup and import handling.

## Task list

### Phase 1: Data and start helper

- [x] Task 1: Add morning plan load and save helpers
- [x] Task 2: Refactor timer start to accept explicit task ids

### Checkpoint: Data

- [x] TypeScript passes
- [x] A plan with two tasks starts a linked session
- [x] Existing timer start and resume still work

### Phase 2: UI

- [x] Task 3: Add the Morning Setup edit and summary card
- [x] Task 4: Integrate the card into Pomodoro and backup handling

### Checkpoint: UI

- [x] Card renders above the timer
- [x] Plan saves and reloads
- [x] Card hidden while the timer runs

### Phase 3: Task list polish

- [x] Task 5: Group completed tasks at the bottom of the main list
- [x] Task 6: README and spec updates
- [x] Task 7: Full browser verification and PR

### Checkpoint: Complete

- [x] All success criteria met
- [x] Build and lint pass
- [x] Ready for review

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Starting with stale task state | Wrong tasks linked | Pass task ids explicitly to the start helper |
| Plan from yesterday appears | Confusing daily card | Check the plan date against today |
| Completed plan tasks remain | Broken chips | Filter against current incomplete tasks |
| Card distracts during a session | Timer UX regression | Render only when no timer is active |
| More than three tasks selected | Scope creep | Disable additional chips at three |
| Completed tasks mix into the active list | Clutter | Render incomplete first and completed last |
| Backup misses the plan | Data loss on transfer | Add the key to backup and import validation |

## Open questions

None blocking. Assumptions: intention is optional, no tasks are required to start, and the card stays above the timer after setup.
