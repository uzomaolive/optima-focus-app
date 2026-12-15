# Spec: Calendar Task Sync

## Objective

A task added in the Pomodoro section should show up on the Calendar, and changes in either view should stay in sync. Tasks without a date should not disappear from Calendar.

## Scope

In scope:

- Default the Pomodoro Add Task date to today. The user can still clear it.
- Show undated tasks on today's Calendar with an Unscheduled label.
- Sync tasks added, edited, completed, deleted, rolled over, or logged in Pomodoro and Calendar.
- Keep the Journal's tomorrow task action from overwriting newer task data.
- Keep Pomodoro and Calendar from overwriting each other with stale state.
- Set `completedAt` when Calendar completes a task and clear it on the next recurring copy.

Out of scope:

- Cross-device sync.
- Moving undated tasks to a date automatically.
- A new storage key.
- Reworking Calendar's history recording for task completion.
- Drag and drop between Calendar days.

## Data model

Tasks stay in `optima-tasks`. No new key or field is introduced for sync. The existing `completedAt` field is now also set by Calendar when a task is completed.

The shared event remains `optima:tasks-changed`. Cross-tab `storage` events for `optima-tasks` use the same reload path.

## Behavior

- Opening Add Task in Pomodoro sets the date field to today's UTC day key.
- Clearing the date still creates an unscheduled task.
- Calendar shows a task on a date when:
  - `scheduledDate` equals the selected date, or
  - the task has no `scheduledDate` and the selected date is today.
- Undated tasks in today's Calendar sidebar show an Unscheduled label.
- Saving tasks in Pomodoro or Calendar:
  - Compares the serialized list with `optima-tasks`.
  - Skips the write and event when the list already matches.
  - Writes and sends `optima:tasks-changed` only when the list changed.
- Pomodoro, Calendar, and Journal subscribe to `optima:tasks-changed` and storage events for `optima-tasks`.
  - Each reloads from `loadTasks`.
  - Each skips a state update when the serialized list is unchanged.
- The subscription returns its cleanup function, so listeners are removed when a view unmounts.
- Journal's Add to tomorrow's tasks reads the latest saved task list before adding, then writes and notifies.
- Calendar completion sets `completedAt` to the current timestamp. Unticking clears it. A recurring next copy clears it.
- Existing tasks without a date stay without a date. They simply appear on today's Calendar.

## UI

- Pomodoro's Add Task date field starts on today's date.
- Calendar's right sidebar task card shows an **Unscheduled** badge for undated tasks shown on today.
- Calendar's complete button has the same Mark task complete and Mark task incomplete labels as Pomodoro.

## Testing

- Open Add Task in Pomodoro and confirm the date defaults to today.
- Add a dated Pomodoro task, open Calendar, and confirm it appears on today.
- While Calendar is open, write an external task to `optima-tasks`, dispatch `optima:tasks-changed`, and confirm Calendar reloads.
- Add a Calendar task and confirm the external task and Pomodoro task remain in storage.
- Return to Pomodoro and confirm tasks added in Calendar and the external update are visible.
- Clear the date in Pomodoro, add an undated task, and confirm Calendar shows it on today with the Unscheduled badge.
- Complete a task in Calendar and confirm `completedAt` is stored and the task appears in Pomodoro's completed group for today.
- Confirm the task-change event count stays small and does not loop.
- Check 320 px, 390 px, and 1280 px layouts for horizontal overflow.
- Confirm no hydration or console errors.
