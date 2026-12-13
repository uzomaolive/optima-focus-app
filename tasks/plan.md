# Implementation Plan: Task Focus Time

## Overview

Record focused minutes when a task is marked complete. Prior linked session minutes are summed from history, and the current focus session's elapsed minutes are added when the task is completed mid-session. The total is stored on the task and completed task record, then shown on the task card and in Insights.

## Architecture decisions

- Store `focusedMinutes` inside existing task and history records. No new storage key.
- Derive prior time from session records where the task was linked.
- Use the timer's remaining focus time for the current partial session, not wall-clock time.
- Keep session minutes and lifetime focus totals unchanged.
- Leave the field undefined when there is no focus time.

## Task list

### Phase 1: Data

- [x] Task 1: Add focusedMinutes fields and the completion calculation
- [x] Task 2: Reset focusedMinutes on recurring task copies

### Checkpoint: Data

- [x] TypeScript passes
- [x] Seeded 25 prior minutes plus 10 current minutes records 35
- [x] No focused time is recorded for a task with no linked sessions

### Phase 2: UI

- [x] Task 3: Show focused time on the completed task card
- [x] Task 4: Show focused time in the Insights completed task list

### Checkpoint: UI

- [x] Task card and Insights match the stored value
- [x] Old records without the field render unchanged

### Phase 3: Finish

- [x] Task 5: README and focus workflow spec updates
- [x] Task 6: Full browser verification and PR

### Checkpoint: Complete

- [x] All success criteria met
- [x] Build and lint pass
- [x] Ready for review

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Paused time counted as focus time | Task time too high | Use timer remaining seconds, not wall clock |
| Prior sessions double counted | Task time too high | Sum session minutes once by task id |
| Parallel tasks overlap | Totals exceed session time | Document the shared focus block model |
| Recurring task inherits time | New task starts with old total | Explicitly clear `focusedMinutes` |
| Old records break UI | Insights errors | Treat the field as optional |

## Open questions

None blocking. Assumptions: whole-minute rounding, read-only focused time, no per-task timer.
