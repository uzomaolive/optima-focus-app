# Spec: Task Focus Time

## Objective

Record how much focused time a task took when it is marked complete, including time from earlier sessions and the partial current session. Show the total on the completed task and in Insights so the time is not lost when a task finishes before its estimated pomodoros.

## Scope

In scope:

- Add an optional `focusedMinutes` value to tasks and completed task history entries.
- Compute prior focus time from session records where the task was linked.
- Add the elapsed time of the current focus session when the task is completed mid-session.
- Show the total on the completed task card and in the Insights completed task list.
- Keep old tasks and history valid when the field is missing.

Out of scope:

- Per-task timers.
- Splitting one focus block between parallel tasks.
- Changing session minute accounting or lifetime focus totals.
- Editing the recorded focused time in Insights.
- A new storage key.

## Data model

```ts
interface Task {
  // existing fields
  focusedMinutes?: number;
}

interface CompletedTaskRecord {
  // existing fields
  focusedMinutes?: number;
}
```

The values live inside the existing `optima-tasks` and `optima-history` data. Exports and imports already include both keys.

## Calculation

Prior minutes:

- Sum `minutes` from every history session whose `taskIds` includes the task id.
- Legacy sessions without task ids contribute nothing.

Current minutes:

- Only when the timer mode is focus and the task is linked to the current session.
- `max(0, round(settings.focus - timeLeft / 60))`.
- Pauses do not add wall-clock time. The timer's remaining focus time is the source.
- A break session adds nothing. The completed focus session is already in history.

Total:

- `prior + current`, rounded to whole minutes.
- Store the value on the task and on the completed task history entry when it is above zero.
- If the task has no focused time, leave it undefined and hide the UI line.

## Behavior

- Ticking a selected task done during an active or paused focus session records the elapsed focus minutes, removes the task from the active session, and adds it to the day's completed tasks.
- Ticking a task done after the focus session uses prior session minutes.
- A task completed with no linked sessions has no focused time.
- Completing a task does not change the session's minutes or the lifetime focus total.
- A recurring task's next instance starts with no `focusedMinutes`.
- Old completed tasks without the field render exactly as before.
- With Parallel Focus, a focus block can count toward more than one linked task because the block was shared. This is the same shared-time model the timer already uses.

## UI

Task card:

- Completed tasks with `focusedMinutes` show a line such as "35 min focused" beside the start and end times.
- The completion control gets an accessible label.

Insights:

- Each completed task row shows the total focused time next to its pomodoro count.
- The time is read-only. The start and end fields stay editable as before.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Testing strategy

Headless browser with seeded data:

1. Seed a prior 25 minute session linked to Cooking and a task with one completed pomodoro.
2. Start a new 25 minute focus session, advance the clock 10 minutes, and mark Cooking done.
3. Expect `focusedMinutes` 35 on the task and on today's completed task record.
4. Expect "35 min focused" on the task card and in Insights.
5. Repeat without prior or current focus and confirm no focused time line.
6. Check mobile and desktop layouts, hydration, and runtime errors.

## Boundaries

- Always: derive prior time from existing sessions, use timer focus time, update README and spec, run the build and browser checks.
- Ask first: adding a new storage key, changing session minute accounting, splitting shared focus time between tasks.
- Never: reset existing task or session data, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] A task completed after 10 minutes of a 25 minute session with 25 prior minutes records 35 focused minutes.
- [x] The task card shows the total.
- [x] Insights shows the total on the completed task.
- [x] Tasks with no focused time show no time line.
- [x] Old data without the field still works.
- [x] Recurring tasks start fresh.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. Daily Loop: Morning Setup, Session Recap, Weekly Review.
2. Utility and Portfolio: PWA, calendar time blocks, export formats, share cards.
