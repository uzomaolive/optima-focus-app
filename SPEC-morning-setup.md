# Spec: Morning Setup

## Objective

Add the first slice of the Daily Loop: a small morning card that helps the user choose up to three tasks for the day, write a short intention, and start the first focus session in one action.

The card is local-first, works without an account, and stores today's plan under one small key.

## Scope

In scope:

- A Morning Setup card above the timer on the Pomodoro focus view.
- Choose up to three incomplete tasks from today's visible tasks.
- A short intention field, up to 120 characters.
- Save the plan for today.
- A compact Today's plan summary with Edit and Start focus.
- Start a focus session with the chosen tasks in one click.
- Hide the card while a focus or break timer is running.
- Ignore a plan from a previous day.
- Group completed tasks together at the bottom of the main task list.
- Include the plan in backups.

Out of scope:

- Session Recap and Weekly Review.
- Accounts or cloud sync.
- Automatic task selection.
- Changing the timer settings flow.
- New task fields or per-task schedules.

## Data model

Key: `optima-morning`

```ts
type MorningPlan = {
  date: string;      // YYYY-MM-DD, UTC day key
  intention: string;
  taskIds: string[];
  savedAt: string;   // ISO timestamp
};
```

Rules:

- Only today's plan is active. A plan with another date is ignored.
- Task ids are filtered against current tasks when rendering and starting.
- Completed or deleted tasks are not selectable.
- The key is included in exports and validated on import.
- No other storage key is added.

## Behavior

- The card appears when no timer is running.
- With no plan, it opens in edit mode.
- The user can select zero to three tasks. Selecting a fourth is disabled.
- Save plan stores the intention and selected tasks, then shows the summary.
- Start focus saves the current draft, switches the timer to focus mode, sets the full focus duration, links the selected tasks, and starts the timer.
- Starting from the summary uses the saved plan tasks.
- If all saved tasks are completed or deleted, Start focus still starts an unlinked focus session.
- Journal Start my day shares today's intention and priority tasks through `optima-morning` and notifies Pomodoro with `optima:morning-changed`.
- The card is hidden while the timer is active, including breaks.
- The plan persists across reloads for the same day.
- A new day shows a fresh setup card.
- In the main task list, incomplete tasks come first and completed tasks are grouped at the bottom.
- Completed tasks keep their dimmed style and show a Completed label.
- Incomplete tasks keep their drag order. Completed tasks do not jump above incomplete tasks.
- Unticking a task returns it to the incomplete group.
- Existing task selection, quick check-in, and timer behavior stay intact.

## UI

### Edit mode

- Title: Morning setup.
- Date line.
- Intention input with placeholder and 120 character limit.
- Task chips for today's incomplete tasks. Each chip shows selected state. A note says up to three.
- Save plan button.
- Start focus button.
- Empty task state: "Add a task below to link it."

### Summary mode

- Title: Today's plan.
- Intention line when present.
- Selected task titles, or "No tasks linked."
- Edit button.
- Start focus button.
- The card sits above the timer card and uses the existing surface and border tokens.

### Completed tasks

- Completed tasks render after every incomplete task.
- They stay dimmed and show a small Completed label.
- The completed group is contiguous, so it reads as one section at the bottom.
- Dragging only changes the incomplete order. Completed tasks stay below.
- Only tasks completed today appear in the main list. Completed tasks from earlier days stay in Schedule, Calendar, and focus history.

### Accessibility

- Intention has a visible label.
- Task chips use `aria-pressed`.
- Buttons are real buttons.
- The card has clear headings.
- No overflow at 320px, 390px, or 1280px.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Testing strategy

Headless browser with seeded tasks:

1. No plan: card shows edit mode.
2. Select two tasks, write an intention, save: summary shows both.
3. Reload: plan persists.
4. Select a fourth task: blocked at three.
5. Start focus: timer runs, selected tasks are linked, active session includes the plan task ids.
6. Plan from yesterday: setup card starts fresh.
7. Completed or deleted plan tasks are filtered.
8. Card hidden while focus and break run.
9. Export includes `optima-morning`.
10. No overflow, hydration errors, or runtime exceptions.

## Boundaries

- Always: keep local-first, preserve existing timer behavior, update README and spec, run the build and browser checks.
- Ask first: adding accounts, changing the task data model, adding another daily-loop screen.
- Never: reset user data, auto-start a session without a user action, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] Morning Setup card renders above the timer.
- [x] Up to three tasks can be selected.
- [x] Intention and tasks save for today.
- [x] Plan survives reload.
- [x] Start focus links the selected tasks and starts the timer.
- [x] Stale plans and invalid task ids are handled.
- [x] Card hidden while a timer runs.
- [x] Completed tasks are grouped at the bottom with a Completed label.
- [x] Incomplete drag order is preserved.
- [x] Backup includes the plan.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. Session Recap.
2. Weekly Review.
3. Accounts and cross-device sync.
