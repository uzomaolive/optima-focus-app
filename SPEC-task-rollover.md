# Spec: Task Rollover

## Objective

Unfinished scheduled tasks should not disappear when their planned day passes. On the next day, move them to today so they stay in the active task list and on today's Calendar.

## Scope

In scope:

- Move incomplete tasks whose `scheduledDate` is before today to today.
- Reset `reminderSent` for moved tasks so a new day can remind again.
- Preserve task order, scheduled time, repeat settings, pomodoro counts, focused time, and start and end fields.
- Run on task load and when the date changes while the app stays open.
- Apply the same rolled-over tasks to Pomodoro, Calendar, World, and Journal.

Out of scope:

- A rollover badge, toast, or history entry.
- Moving future tasks.
- Moving completed tasks.
- A new storage key.
- Changing the original scheduled time.

## Data model

Rollover adds no new fields and no new key. The existing task's `scheduledDate` changes from the past date to today. `reminderSent` is set to false for moved tasks. Completed tasks keep their `completedAt` field from `SPEC-completed-task-cleanup.md`; rollover never changes it.

## Behavior

- Today is the app's UTC date key, matching `scheduledDate`.
- A task moves when:
  - `completed` is not true.
  - `scheduledDate` exists.
  - `scheduledDate` is earlier than today.
- A task stays when:
  - It is completed.
  - It has no scheduled date.
  - Its scheduled date is today or later.
- Moved tasks keep their original `scheduledTime`, order, project, priority, repeat settings, `actPomos`, `startTime`, `endTime`, and `focusedMinutes`.
- The rollover is idempotent. Loading again on the same day changes nothing.
- The shared task loader rolls and saves the result before returning tasks.
- The Pomodoro checks for a date change every minute while mounted, so an app left open overnight rolls tasks after midnight.
- Calendar, World, and Journal receive rolled tasks because they use the shared loader.

## UI

- Moved tasks appear in today's task list and today's Calendar.
- The task card shows today's scheduled date, not the old date.
- There is no separate rollover banner or badge.
- Completed past tasks remain in history and stay out of the active list.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Testing strategy

Headless browser with seeded tasks relative to today:

1. Yesterday incomplete moves to today.
2. Three days ago incomplete moves to today.
3. Today incomplete stays today.
4. Tomorrow incomplete stays tomorrow.
5. Yesterday completed stays yesterday.
6. Unscheduled incomplete stays unscheduled.
7. A moved task with `reminderSent: true` resets it to false.
8. Task order and extra fields are preserved.
9. Reloading again on the same day changes nothing.
10. The visible task list and Calendar show the moved tasks on today.
11. No overflow, hydration errors, or runtime exceptions.

## Boundaries

- Always: use the shared loader, preserve task fields and order, keep the rollover idempotent, update README and spec.
- Ask first: adding a rollover history, a new storage key, or changing the scheduled time.
- Never: move completed tasks, move future tasks, reset progress, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] Incomplete past scheduled tasks move to today.
- [x] Completed, future, and unscheduled tasks do not move.
- [x] Reminder state resets only for moved tasks.
- [x] Order, scheduled time, repeat settings, and focused time are preserved.
- [x] The rollover is idempotent.
- [x] Pomodoro, Calendar, World, and Journal see the moved tasks.
- [x] The app left open across midnight rolls tasks.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. Daily Loop: Morning Setup, Session Recap, Weekly Review.
2. Utility and Portfolio: PWA, calendar time blocks, export formats, share cards.
