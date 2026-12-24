# Spec: Daily Journal

## Objective

The Journal now has Start my day and End my day sections. The morning ritual and Morning Setup sync are detailed in `SPEC-journal-day-rituals.md`. Mood history, affirmations, and gratitude are detailed in `SPEC-journal-mood-affirmations-gratitude.md`.

Close the daily loop: focus, record, reflect, plan tomorrow. The journal turns the app from a timer into a daily ritual and gives the room a reason to be visited after the work is done.

## Scope

In scope:

- A new Journal tab.
- One entry per day with Start my day and End my day sections. See `SPEC-journal-day-rituals.md`.
- Start my day with a rotating reflection question, morning mood, intention, up to three priorities, Add a task, promise, and something to look forward to.
- End my day with three evening prompts:
  - What did you accomplish?
  - What could have gone better?
  - What should you focus on tomorrow?
- A free-form note field.
- Separate morning and evening five-step mood checks.
- Autosave with a clear saved state.
- A daily thought that rotates by date.
- A stats snapshot for the selected day: focus minutes, sessions, tasks completed.
- A list of past entries and a date picker.
- A "Write today's entry" action in the World.
- Journal data included in JSON export and import.
- Mood history calendar, rotating affirmations with favourites, and gratitude moments in End my day.

Out of scope:

- AI summaries or generated prompts.
- Reminders and push notifications.
- Full-text search, tags, photos.
- Cross-device sync.

## Data

One new localStorage key: `optima-journal`.

```ts
type JournalEntry = {
  date: string;        // YYYY-MM-DD, one per day
  reflectionQuestion: string;
  reflectionAnswer: string;
  intention: string;
  priorityTaskIds: string[];
  morningMood: number | null;
  promise: string;
  lookingForward: string;
  accomplished: string;
  improve: string;
  tomorrow: string;
  notes: string;
  mood: number | null; // 1 to 5
  updatedAt: string;   // ISO timestamp
};
```

Rules:

- Entries are stored as an array.
- Empty entries are removed instead of saved.
- Existing entries load without migration.
- Export and import treat `optima-journal` as a known backup key.
- Corrupt or missing data falls back to an empty journal.

## Experience

### Layout

- Page heading with the selected date and a short subtitle.
- A daily thought card at the top.
- A stats strip with focus minutes, sessions, and tasks completed for that day.
- Three prompt fields and one free note field.
- A mood row with Rough, Low, Okay, Good, Great.
- A saved indicator near the date.
- On desktop, a left column lists recent entries. On mobile, the list becomes a horizontal row of date chips.
- A date input allows opening any past day. Future dates are blocked.
- A Today button returns to the current date.

### Copy

- The empty journal should feel inviting, not demanding.
- No guilt for missed days. An empty day simply has no entry.
- Saved state reads "Saved" with a check.

### Daily thought

A small original list of reflections. Selection is stable for a given date using the day of the year. No external API.

## Accessibility

- Every field has a visible label.
- Mood buttons are real buttons with `aria-pressed`.
- The date input is labeled.
- The saved state is announced with `aria-live="polite"`.
- All text remains readable without color.

## Success Criteria

- The Journal tab opens on mobile and desktop with no horizontal overflow.
- Typing in a prompt persists after a reload.
- Empty entries are not kept in the past entries list.
- The three prompts, note, and mood all round-trip through export and import.
- The stats snapshot matches the selected day's history.
- The daily thought changes with the date and is stable for the same date.
- The World has a working "Write today's entry" action.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Dashboard and heatmap.
2. Distraction tracker.
3. Companion and sound studio.
4. Achievements and destinations.
5. Intelligent task manager.
