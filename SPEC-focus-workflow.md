# Spec: Focus Workflow

## Objective

Make the timer usable for real work sessions: several tasks can share one focus block, tasks can be reordered, completed sessions are recorded and exportable, and the timer no longer flickers.

User stories:

- As a user, I can link cooking and cleaning to one focus session and both tasks progress when the session ends.
- As a user, my linked tasks move to the top together when I start, so the focus stack is easy to see.
- As a user, I can drag tasks into the order I want and the order survives a reload.
- As a user, I can edit focus, short break, and long break minutes in settings, exactly as the app does today.
- As a user, I can see what I completed each day and export my records.
- As a user, the timer digits stay steady while the colon blinks.

## Naming

The multi-task feature is called **Parallel Focus**. Tasks attached to the current session are **linked tasks**.

## Tech Stack

- Next.js 16 App Router, static export
- React 19
- Tailwind CSS 4
- Framer Motion 12, including `Reorder` for drag and drop
- Browser `localStorage` for all data

## Commands

```bash
npm run dev
npm run build
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Project Structure

```text
src/app                 App shell and theme
src/components          Pomodoro and Calendar views
tasks/                  Plan and task checklist
```

## Capability Map

| Module id | Responsibility | Depends on |
|---|---|---|
| timer-visual | Steady timer digits, blinking colon only while running | none |
| parallel-focus | Link several tasks to one session, credit each on completion | none |
| task-order | Drag to reorder tasks, persisted in task order | none |
| session-log | Session records in history, Insights list, JSON export and import | parallel-focus |
| task-time | Record focused minutes when a task completes | parallel-focus, session-log |
| task-rollover | Move incomplete past scheduled tasks to today | task-order |
| auto-start | Start the next focus or break after a completed timer | timer-visual |
| manual-log | Add a completed task after the fact with start and finish times | task-time, session-log |
| calendar-sync | Keep Pomodoro and Calendar tasks in sync, including undated tasks on today | task-order |

Build order: timer-visual, parallel-focus, task-order, session-log, task-time, task-rollover, auto-start, manual-log, calendar-sync.

## Requirements

### Timer settings

- Focus, short break, and long break minutes remain editable in the existing settings modal.
- Saving settings resets an idle timer to the selected mode length.
- Optional auto-start switches live in the same modal. See `SPEC-auto-start.md`.
- No per-task duration and no extra timer buttons are added.

### timer-visual

- The timer digits do not re-animate every second.
- The colon blinks once per second only while the timer is running.
- The blink is disabled under `prefers-reduced-motion: reduce`.

### parallel-focus

- `activeTaskIds: string[]` replaces the single active task.
- Clicking the link control on a task adds or removes it from the current session.
- Linked tasks are highlighted.
- Starting or resuming a session moves linked tasks to the top of the task list, preserving their relative order.
- When two or more linked tasks are at the top, a Focus stack label shows the count.
- The focus stack order is saved with the task list. Dragging still works.
- Task linking is disabled while the timer is running. A hint explains why.
- Completing a focus session adds one pomodoro to every linked task.
- The daily session count increases once per completed session, not once per linked task.
- Skipping a session does not credit tasks or record a session.
- Removing or completing a task also unlinks it.

### task-time

- Completing a task stores optional `focusedMinutes` on the task and its completed task history record.
- Prior minutes come from history sessions where the task was linked.
- Current minutes come from the elapsed focus timer when the task is completed mid-session.
- Paused wall-clock time is excluded. Breaks add nothing.
- A task with no linked focus has no focused time.
- Recurring task copies start without focused time.
- The completed task and Insights show the total. See `SPEC-task-time.md`.

### task-rollover

- Incomplete tasks whose `scheduledDate` is before today move to today on load.
- Completed, future, and unscheduled tasks stay put.
- `reminderSent` resets only for moved tasks.
- Order, scheduled time, repeat settings, pomodoro counts, focused time, and start and end fields are preserved.
- The shared loader saves the rolled tasks, and the Pomodoro checks for a date change every minute while open.
- The rollover is idempotent. See `SPEC-task-rollover.md`.

### task-order

- Tasks can be dragged to reorder using Framer Motion `Reorder`.
- Dragging works with touch. A grip icon marks the drag affordance.
- Order is stored in the task array in `localStorage` and survives reload.
- Reordering a filtered list preserves the position of hidden tasks.

### session-log

- `DailyHistory` gains optional `sessions: SessionRecord[]`.
- A `SessionRecord` stores id, startedAt, endedAt, minutes, mode, taskIds, and taskTitles. It can also carry `manual: true`.
- `minutes` is the configured focus length for a timer session, or the entered range for a manual log.
- Completing a focus session appends a record and increments the daily pomodoro count.
- Insights lists each session with time range, duration, and linked task titles. Old history without sessions still renders.
- Insights offers JSON export and import covering tasks, settings, history, templates, project goals, and dark mode.
- Import validates the payload, asks for confirmation, writes the data, and reloads.

## Data Changes

- `DailyHistory.sessions?: SessionRecord[]`
- `Task.focusedMinutes?: number`
- `completedTasks[].focusedMinutes?: number`
- `Task.scheduledDate` is updated in place when an incomplete past task rolls over.
- `SessionRecord.manual?: boolean` marks sessions added from a past-task log.
- No new localStorage keys. Sessions and task time live inside `optima-history` and `optima-tasks`.
- Existing tasks and history load without migration.

## Assumptions

1. One timer runs per session. Parallel Focus credits every linked task; it does not run several timers.
2. Timer length and auto-start options stay global through the existing settings modal. The user likes that editing flow as is.
3. Records stay per device in `localStorage`. Export and import provide manual backup and transfer.
4. No new runtime dependencies. Framer Motion already provides drag support.

## Testing Strategy

- Build with `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`.
- Headless browser verification at 390 x 844 and 1280 x 900 for:
  - timer countdown, pause, skip without credit
  - linking two tasks and completion credit
  - linked tasks moving to the top on start, with a Focus stack label for two or more
  - task completion recording prior and current focus minutes
  - manual past-task logging for an existing task and a new task, including validation and history
  - tasks added in Pomodoro appearing on Calendar, undated tasks showing on today, and changes syncing without overwriting
  - incomplete past tasks rolling to today while completed, future, and unscheduled tasks stay put
  - drag reorder and reload persistence
  - settings edit updates focus, short break, and long break
  - auto-start runs in both directions, skips after a manual skip, and stays off when the tab is hidden
  - session record rendering
  - export payload shape and import round trip
- Keep the existing pre-existing lint findings out of scope; the error count must not increase.

## Boundaries

- Always: run the build, verify mobile and desktop, update README.
- Ask first: adding dependencies, changing the data model beyond the fields above, cross-device sync.
- Never: deploy unmerged work, remove existing history data, add a reviewer who is not on the project.

## Success Criteria

- Two linked tasks each gain one pomodoro from a single completed session, and the day records one session containing both titles.
- Starting a session moves the linked tasks to the top. Two or more are grouped under a Focus stack label.
- Completing a task records its prior linked session minutes plus the current focus elapsed time.
- A past-task log marks the task complete, stores the entered start and finish times, and adds a manual session to the chosen day.
- Tasks added in Pomodoro default to today, appear on Calendar, and changes from either view stay synchronized without overwriting newer tasks.
- Incomplete tasks scheduled before today move to today without moving completed, future, or unscheduled tasks.
- Dragging changes order, and the order is the same after reload.
- Editing focus, short break, and long break in settings changes the idle timer and persists after reload.
- Auto-start breaks and auto-start focus each start the next timer when enabled, keep their selected tasks, and persist after reload.
- A completed session appears in Insights with its time range, duration, and tasks.
- Export produces a JSON file that imports and restores tasks, settings, and history.
- Timer digits stay still; only the colon blinks while running.
- Mobile layout has no horizontal overflow in any view.
