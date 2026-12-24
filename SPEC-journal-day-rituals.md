# Spec: Journal Start and End of Day

## Objective

Turn the Journal into two daily rituals. **Start my day** helps the user choose how to arrive, what matters, and what to look forward to. **End my day** keeps the honest evening reflection and planning.

The morning priorities and intention should stay connected to Morning Setup in Pomodoro so the user does not repeat the same planning twice.

## Scope

In scope:

- Two Journal sections: Start my day and End my day.
- A rotating daily reflection question with an Another question action and a free writing area.
- An interactive morning mood check-in, separate from the evening mood check-in.
- An intention field with the prompt "What kind of person do I want to be today?" and 120 character limit.
- Up to three priorities chosen from today's incomplete tasks.
- An Add a task form inside today's priorities.
- A promise to yourself and something to look forward to.
- Existing evening prompts, free note, evening mood, and tomorrow's task action.
- Sharing today's intention and priorities with `optima-morning`.
- Autosave, reload persistence, date selection, and past entries.
- No new storage key.

Out of scope:

- AI-generated questions.
- Custom user-written question lists.
- Reordering tasks from the Journal.
- Editing priorities for past days.
- Cross-device sync.
- Reminders.

## Data

Extend `optima-journal` entries with morning fields:

```ts
type JournalEntry = {
  date: string;
  reflectionQuestion: string;
  reflectionAnswer: string;
  intention: string;
  priorityTaskIds: string[];
  morningMood: number | null;
  promise: string;
  lookingForward: string;
  // existing evening fields
  accomplished: string;
  improve: string;
  tomorrow: string;
  notes: string;
  mood: number | null;
  updatedAt: string;
};
```

Rules:

- Existing entries without morning fields normalize to empty values.
- `priorityTaskIds` is limited to three strings.
- Empty entries are removed. A saved reflection question alone does not count as content.
- Morning and evening moods are stored separately.
- Today's intention and priorities mirror the existing `optima-morning` plan.
- The morning plan keeps its existing shape: `{ date, intention, taskIds, savedAt }`.

## Start my day

### Tabs

- A segmented control switches between **Start my day** and **End my day**.
- Both panels are rendered and hidden with the `hidden` attribute so tab controls and labels remain valid.
- Tabs use `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, and `role="tabpanel"`.
- The default section is Start my day before local noon and End my day after noon.

### 01. Today's reflection

- A small label reads **A question for today** and **01. Today's reflection**.
- The question rotates by UTC day of year from a local list of reflection questions.
- The first question is "What is one thing I need to remind myself of today?"
- **Another question** advances to the next question.
- The writing area placeholder is **Start writing...**.
- The helper line reads "Write whatever comes to mind. There is no perfect answer."
- The selected question and answer are saved on the entry once there is an answer or any other entry content.
- Cycling the question before creating an entry keeps the choice in local state without creating an empty entry.

### 02. Mood check-in

- Prompt: **How are you arriving today?**
- Same five options as the evening mood row: Rough, Low, Okay, Good, Great.
- Buttons use `aria-pressed`. Clicking the active mood clears it.
- The selected label appears below the row.

### 03. My intention

- Prompt: **What kind of person do I want to be today?**
- Placeholder: **Today, I want to be more...**
- Limit: 120 characters with a live count.
- The current Morning Setup plan is loaded into today's entry on Journal open when the plan is newer than the entry.
- Editing the intention today saves the Morning Setup plan and dispatches `optima:morning-changed`.

### 04. What matters today?

- Helper: **Choose up to three priorities. You don't have to do everything.**
- Counter: `selected/3`.
- For today, available priorities are incomplete tasks that are either unscheduled or scheduled for today. Completed and future tasks are excluded.
- Clicking a task toggles it. A fourth task is disabled while three are selected.
- Adding a task:
  - Reads the latest `optima-tasks` list.
  - Reuses an existing incomplete task with the same title on today's list instead of creating a duplicate.
  - Otherwise creates a full task record for today, writes `optima-tasks`, and sends the task-change event.
  - Automatically selects the task when fewer than three priorities are chosen.
  - Clears the input.
- Each priority toggle or automatic selection saves today's Morning Setup plan and notifies Pomodoro.
- For past dates, saved priority titles are shown as read-only chips.

### 05 and 06

- **05. A promise to myself** with placeholder **Today, I promise myself that...**
- **06. Something to look forward to** with placeholder **One little thing I'm looking forward to...**

## End my day

- Keeps the existing accomplished, improve, tomorrow, free note, and evening mood prompts.
- The Add to tomorrow's tasks action keeps its duplicate check and latest-task read.
- A short line reads "Close the day honestly, then let it go."
- The Daily thought card, Time Capsule card, and stats strip remain below the active section.

## Morning Setup sync

- On Journal mount, today's Morning Plan is merged into today's entry when `plan.savedAt` is newer than the entry's `updatedAt`.
- Saving an existing entry keeps the newer entry values.
- Pomodoro listens for `optima:morning-changed` and reloads `loadMorningPlan`. The existing keyed Morning Setup card remounts with the new plan.
- Pomodoro's Morning Setup save still writes `optima-morning`; Journal reads it on its next mount.
- Journal task changes use the existing `optima:tasks-changed` event.

## Accessibility and layout

- Tabs and panels have tab semantics.
- Every writing area has a visible or programmatic label.
- Mood and priority buttons use `aria-pressed`.
- Disabled fourth priority uses the native disabled state.
- The layout remains single-column on mobile with no horizontal overflow.
- Saved state and selected moods remain readable without color.

## Testing

- Load a seeded Morning Plan with one intention and one selected task.
- Confirm Start my day shows all six sections and the plan values.
- Cycle the reflection question and confirm it changes and persists with an answer.
- Select a morning mood and confirm it is stored separately from the evening mood.
- Edit the intention and confirm `optima-journal` and `optima-morning` both update.
- Add a task and confirm it is stored for today, auto-selected, and included in `optima-morning`.
- Select a third priority and confirm the fourth task is disabled and the counter reads `3/3`.
- Fill promise and looking forward.
- Switch to End my day, fill evening prompts and mood, and confirm both sections persist after reload.
- Open Pomodoro and confirm Morning Setup shows the intention and selected priorities.
- Check 320 px, 390 px, and 1280 px layouts for horizontal overflow.
- Confirm no hydration or console errors.
