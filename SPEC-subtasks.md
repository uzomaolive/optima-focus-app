# Spec: Subtasks

## Objective

Let a large task hold smaller actionable steps. A task stays the focus unit, but the user can see progress and work through the steps in order.

Subtasks live inside the existing task records. There is no new storage key, backend call, or separate progress store.

## Scope

In scope:

- An optional `subtasks` array on each task.
- Add, remove, and toggle steps from the task card.
- A step count and progress bar.
- Collapsible step list.
- Completing the parent task marks every step complete.
- Recurring task copies keep the steps but reset them to incomplete with new ids.
- Preserve steps when the task is edited in Calendar or Pomodoro.
- Step controls must not select or deselect the task.

Out of scope:

- Starting a separate timer for one step.
- Dragging steps to reorder.
- Step deadlines or estimates.
- Assigning steps to other people.
- New storage keys.

## Data model

```ts
type Subtask = {
  id: string;
  title: string;
  completed: boolean;
};

interface Task {
  // existing fields
  subtasks?: Subtask[];
}
```

Rules:

- Steps live inside `optima-tasks`.
- Titles are trimmed and capped at 120 characters.
- A step belongs only to its task.
- Deleting a task deletes its steps.
- Existing tasks without steps stay valid.

## Behavior

- The task card shows a Steps button.
- With no steps, it reads Add steps.
- With steps, it reads `2/3 steps`.
- Clicking the button expands or collapses the step panel.
- The panel shows a progress bar, each step, and a remove control.
- The add form creates a step and clears the input.
- Toggling a step updates progress immediately.
- Completing the parent task sets every step to complete.
- Unticking the parent does not reopen completed steps automatically.
- Editing a task in Calendar or Pomodoro preserves its steps.
- A recurring task's next copy has new step ids and all steps incomplete.
- Step actions stop propagation, so they do not change the task selection.

## UI

- Steps button sits in the task metadata row.
- Expanded panel uses the card's secondary surface.
- Completed steps are struck through and dimmed.
- Progress bar uses the accent color.
- Add input and plus button sit at the bottom of the panel.
- Works at 320px, 390px, and 1280px.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Testing strategy

Headless browser:

1. Add three steps to a task.
2. Toggle two and confirm `2/3 steps`.
3. Reload and confirm steps persist.
4. Remove a step and confirm progress updates.
5. Complete the parent and confirm all steps complete.
6. Complete a recurring task and confirm the next copy has reset steps with new ids.
7. Confirm step actions do not select the task.
8. No overflow at 320px, 390px, or 1280px.
9. No hydration errors or runtime exceptions.

## Boundaries

- Always: keep steps inside the task, preserve existing task fields, update README and spec, run the build and browser checks.
- Ask first: per-step timers, step reordering, or a shared task model.
- Never: add a new storage key, reset task history, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] Steps can be added, removed, and toggled.
- [x] Progress count and bar match state.
- [x] Steps survive reload.
- [x] Completing the parent completes all steps.
- [x] Recurring copies reset steps with new ids.
- [x] Step actions do not change task selection.
- [x] No new storage key.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. Time Capsule and Future Self.
2. PWA and exports.
3. Interactive world map.
