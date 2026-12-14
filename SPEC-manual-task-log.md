# Spec: Log a Past Task

## Objective

Sometimes work happens without the timer. Let people record what they finished later, with the date, start time, and finish time. The log should count as focus time and mark the task done.

## Scope

In scope:

- A **Log past** action in the Tasks header on the Pomodoro view.
- Log an existing incomplete task or a new task title.
- Choose a date, start time, and finish time.
- Calculate focused minutes from the start and finish times.
- Mark the task complete with the logged finish as `completedAt`.
- Store the completed task and a manual session in history on the chosen date.
- Count the logged minutes in focus stats, daily totals, and Insights.
- Create the next copy of a recurring task.
- Tag the session as manual in Insights.

Out of scope:

- Editing the timer after the fact.
- Overnight logs where the finish time is before the start time.
- Logging a task that is already completed.
- Changing the timer or session rules.
- A new storage key.

## Data model

Extend the existing `SessionRecord` shape:

```ts
type SessionRecord = {
  // existing fields
  manual?: boolean;
};
```

The manual flag is stored inside `optima-history`. No new key is introduced.

The completed task keeps using the existing `Task` fields: `completed`, `completedAt`, `startTime`, `endTime`, `focusedMinutes`, and `actPomos`.

## Behavior

- The Log past button opens a form with:
  - Task select, defaulting to New task.
  - Task name when New task is selected.
  - Date.
  - Start time.
  - Finish time.
- The task select lists incomplete tasks only.
- A new task is created as completed, with `scheduledDate` set to the chosen date and `scheduledTime` set to the start time.
- An existing task is marked complete. Its scheduled date stays as it was.
- `completedAt` uses the logged finish date and time.
- `startTime` and `endTime` use the entered times.
- Focused minutes are the finish time minus the start time.
- If the task already has linked focus sessions, the new minutes are added to its focused total.
- The task's completed count increases by one. A new task starts at one.
- The history entry for the chosen date gets:
  - One completed task record.
  - One manual session with the entered time range and minutes.
  - One additional pomodoro count.
- The manual session counts in Insights, the dashboard, heatmap, weekly review, and achievements.
- Insights shows a Manual tag on the session.
- A recurring task creates its next copy, using the existing recurrence rules and duplicate check.
- A log for an earlier day does not appear in today's main Pomodoro list. It remains in Schedule, Calendar, and Insights.
- A log for today appears in today's completed group.

## Validation

- Task name is required for a new task.
- Date is required and cannot be after the app's current date.
- Start and finish times are required.
- Finish must be after start on the same date.
- Errors show inside the form and do not close it.

## UI

- The Tasks header has a Log past button with a clock icon.
- The button is disabled while a timer is running so a selected task cannot change under an active session. Pausing the timer enables it.
- The modal title is **Log a past task** and includes the line **For work that happened without the timer.**
- The form shows a focused-time preview.
- The note explains that the task is marked complete and a manual session is added to Insights.
- Cancel closes without saving.
- The modal scrolls on short screens.

## Testing

- Open the form and confirm existing tasks are selectable and New task reveals the name field.
- Submit a finish time before the start time and confirm the error, with nothing saved.
- Log a new task for yesterday. Confirm the task is completed, hidden from today's main list, and has the right history entry and manual session.
- Log an existing task for today. Confirm it is visible in today's completed group with the right focused minutes and times.
- Log a recurring task. Confirm the next copy is incomplete and scheduled for the next recurrence.
- Open Insights and confirm the Manual tags and session minutes.
- Check the modal at 320 px and 390 px. It may scroll, but the page must not overflow sideways.
- Confirm no hydration or console errors.
