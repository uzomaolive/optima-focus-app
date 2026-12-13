# Spec: Distraction Tracker

## Objective

Show what breaks focus, not just how much focus happened. The dashboard already shows when and how much. The tracker adds the missing why: pauses, early stops, time away from the tab, and the reasons behind them.

## Scope

In scope:

- Track three interruption types during a focus session:
  - Pause.
  - Skip or early stop.
  - Browser tab hidden for 15 seconds or more.
- Ask one optional reason after an interruption: Phone, Meeting, Thought, Tired, Other.
- Store events in a new `optima-interruptions` key.
- Dashboard card with today's count, top cause, average focus before first interruption, and longest focus stretch.
- Journal stats pill with the selected day's interruption count.
- Include interruption data in export and import.
- Local only, neutral language, no guilt.

Out of scope:

- Keystroke logging, browsing history, app usage, or screen tracking.
- Automatic reason detection.
- Editing or deleting past interruption events.
- Push notifications.
- Cross-device sync.

## Data

New localStorage key: `optima-interruptions`.

```ts
type InterruptionType = 'pause' | 'skip' | 'tab_hidden';
type InterruptionReason = 'phone' | 'meeting' | 'thought' | 'tired' | 'other' | null;

type InterruptionEvent = {
  id: string;
  date: string;              // YYYY-MM-DD in UTC, matches history
  startedAt: string;         // ISO timestamp when the interruption happened
  type: InterruptionType;
  elapsedMinutes: number;    // focused minutes completed before the interruption
  durationMinutes?: number;  // time away for tab_hidden
  reason: InterruptionReason;
  taskIds: string[];
  taskTitles: string[];
};
```

Rules:

- Events are stored as an array.
- Reasons are optional. An unanswered prompt leaves `reason: null`.
- Existing data loads without migration.
- Corrupt or missing data falls back to an empty array.
- Export and import treat `optima-interruptions` as a known key.

## Experience

### Timer

- Pausing during a focus session records a pause event.
- Skipping a focus session records a skip event.
- Returning to the browser tab after 15 seconds or more away records a tab-hidden event with the duration.
- The check-in card asks "What interrupted you?" with five reason chips and a Skip action.
- Choosing a reason updates the event and closes the card.
- Starting again dismisses the card and leaves the reason unreported.
- Breaks are never tracked.
- Internal tab changes (World, Calendar, Journal) are not interruptions because the browser tab stays visible.

### Prompt visibility

The interruption event is always recorded. The reason card appears only when no task is selected and no focus or break timer is running.

- If a task is selected, the card stays hidden and the event keeps `reason: null`.
- If a focus or break timer is running, the card stays hidden.
- Pausing or skipping with a task selected records the event but does not open the card.
- Selecting a task while the card is visible dismisses it.
- The card can appear after a pause with no task selected and no timer running.

### Dashboard

A new interruptions card shows:

- Today's interruption count.
- Top cause in the last seven days, or Not reported.
- Average focused minutes before the first interruption each day.
- Longest focus stretch before an interruption.

Empty state: "No interruptions recorded yet."

### Journal

The day stats strip gains an Interruptions pill for the selected date.

## Copy

Neutral, curious, never scolding. "What interrupted you?" not "Why did you lose focus?" No streak penalties or red warning styling.

## Accessibility

- Reason chips are real buttons with clear labels.
- The check-in card can be dismissed with a button.
- The prompt does not trap focus.
- Dashboard values are real text.

## Success Criteria

- Pausing a focus session records an event. The check-in card shows only when no task is selected and no timer is running.
- Pausing or skipping with a task selected records the event without opening the card.
- Choosing a reason persists it in `optima-interruptions`.
- Skipping records a skip event.
- A 15 second tab hide records a tab-hidden event with duration.
- Breaks do not record events.
- Dashboard values match seeded events.
- Journal shows the selected day's interruption count.
- Export includes interruption data and import restores it.
- No horizontal overflow on mobile or desktop.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Companion and sound studio.
2. Achievements and destinations.
3. Intelligent task manager.
4. PWA install and weekly review.
