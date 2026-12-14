# Spec: Completed Task Cleanup

## Objective

The main Pomodoro task list should show work for today, not yesterday. When the day changes, completed tasks from earlier days leave that list. They are not deleted.

## Scope

In scope:

- Record when a task is completed.
- Show completed tasks in the main list only on the day they were completed.
- Remove previous-day completed tasks from the main list on load and after a date change while the app stays open.
- Keep the task record, focus history, Schedule view, and Calendar view intact.
- Preserve existing incomplete task order and drag behavior.

Out of scope:

- Deleting completed tasks from storage.
- Hiding completed tasks from Schedule, Calendar, or Insights.
- Backfilling completion dates for tasks completed before this change.
- Changing the task rollover rules for incomplete tasks.

## Data model

Add an optional field to `Task`:

```ts
completedAt?: string; // ISO timestamp
```

The field is set when a task is marked complete and cleared when it is marked incomplete. It is stored inside the existing `optima-tasks` key. No new storage key is introduced.

## Behavior

- A completed task shows in the main task list when `completedAt` starts with today's UTC date key.
- A completed task without `completedAt` does not show in the main list. Existing users may have old completed tasks without the field, and the list should not carry them forward.
- Incomplete tasks keep their existing date filters and order.
- The completed group stays below incomplete tasks.
- On a date change, the Pomodoro forces a render even when no incomplete task needs to roll over. This clears previous-day completed tasks from the list.
- A manual past-task log sets `completedAt` to the logged finish time, so it follows the same day filter.
- A recurring task's next copy starts with `completedAt` cleared.
- Unticking and reticking a task creates a new completion timestamp.

## Accessibility

- The existing complete and incomplete button labels stay the same.
- The completed label and dimmed style stay the same.

## Testing

- Seed one task completed yesterday, one completed today, one incomplete, and one completed task with no timestamp.
- Confirm the main list shows only the task completed today and the incomplete task.
- Confirm the completed task still appears in Schedule and the task remains in `optima-tasks`.
- Complete an open task and confirm `completedAt` is stored.
- Reload and confirm the task stays in today's completed group.
- Check 320 px and 390 px widths for overflow.
- Confirm no hydration or console errors.
