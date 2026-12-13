# Implementation Plan: Task Rollover

## Overview

Move incomplete scheduled tasks from past days to today. The shared task loader performs the rollover and saves the result. The Pomodoro also checks the date every minute so a session left open overnight rolls tasks after midnight.

## Architecture decisions

- Use the existing `scheduledDate` field. No new key or field.
- Compare UTC date keys to match how scheduled dates are stored.
- Roll in the shared `loadTasks` path so Pomodoro, Calendar, World, and Journal see the same data.
- Keep the rollover pure and idempotent, then save only when something changed.
- Reset `reminderSent` for moved tasks so a new day can remind again.

## Task list

### Phase 1: Data

- [x] Task 1: Add the pure rollover helper and save rolled tasks in the shared loader
- [x] Task 2: Use the shared loader in Pomodoro and Calendar

### Checkpoint: Data

- [x] TypeScript passes
- [x] Past incomplete tasks move to today
- [x] Completed, future, and unscheduled tasks do not move

### Phase 2: Day Change

- [x] Task 3: Add the minute-by-minute date check in Pomodoro

### Checkpoint: Day Change

- [x] Date change rolls the in-memory task list
- [x] Reload remains idempotent

### Phase 3: Finish

- [x] Task 4: README, focus workflow, and rollover spec updates
- [x] Task 5: Full browser verification and PR

### Checkpoint: Complete

- [x] All success criteria met
- [x] Build and lint pass
- [x] Ready for review

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Completed past tasks move | History becomes active again | Check `completed` before moving |
| Future tasks move | Planning is destroyed | Compare dates, not truthiness |
| Reminder does not fire on the new day | Missed reminder | Reset `reminderSent` only on moved tasks |
| Calendar shows old data | Views disagree | Use the shared loader |
| Rollover runs repeatedly | Date changes unexpectedly | Pure idempotent helper and save only on change |
| UTC and local dates differ | Wrong day boundary | Use the app's existing `dayKey` UTC convention |

## Open questions

None blocking. Assumptions: rollover is silent, scheduled time stays the same, and completed tasks keep their original date.
