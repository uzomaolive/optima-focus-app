# Spec: Optional Auto-start

## Objective

Let people keep a focus and break rhythm without pressing start after every timer. Auto-start is optional and off by default.

## Scope

In scope:

- A setting to auto-start a break when a focus session finishes.
- A setting to auto-start focus when a break finishes.
- Persist both settings with the existing timer settings.
- Start the next session with the same selected tasks.
- Schedule the next phone reminder for the auto-started session.

Out of scope:

- Long break selection rules.
- Auto-completing tasks.
- Auto-start after a manual skip.
- Auto-start after a session ends while the app is closed.
- Background or hidden-tab auto-start.
- A new storage key.

## Data model

Extend the existing `optima-settings` object:

```ts
type Settings = {
  focus: number;
  short: number;
  long: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
};
```

Both new fields default to `false`. Older saved settings without the fields load as `false`.

## Behavior

- Auto-start breaks runs when a focus session completes and `autoStartBreaks` is true.
- Auto-start focus runs when a short or long break completes and `autoStartFocus` is true.
- The next timer starts immediately with its full configured length.
- The next session keeps the current linked tasks.
- Auto-start runs only when all of these are true:
  - The timer completed within five seconds of its deadline.
  - The tab is visible.
  - The settings dialog is closed.
  - The matching setting is on.
- A timer that wakes more than five seconds late is treated as restored and does not auto-start.
- Auto-start does not run when:
  - The user skips a session.
  - The app restores an already-ended session on load.
  - The tab is hidden or the device was asleep.
  - The settings dialog is open.
- Starting the next timer clears the session recap and quick check-in cards because a timer is already running. This matches the existing rule that a new session clears the recap.
- The phone reminder for the auto-started session is rescheduled through the existing notification flow.
- The selected settings are saved under `optima-settings` and included in backups.

## UI

The Settings modal adds an Auto-start section below the timer lengths:

- **Auto-start breaks**: Start a break as soon as focus ends.
- **Auto-start focus**: Start focus as soon as a break ends.
- A note explains that auto-start runs while the tab is visible and skips the recap and check-in pause.

Both checkboxes are off by default. The modal scrolls if the viewport is short.

## Testing

- Seed settings with one minute focus and break lengths and both auto-start switches on.
- Start focus. After it ends, confirm the short break is already running, the recap is closed, and the check-in is closed.
- After the break ends, confirm focus is already running.
- Confirm the controls show Pause in both auto-started sessions.
- Start another focus and skip it. Confirm the break does not auto-start.
- Reload and confirm both switches stay on.
- Open Settings and confirm the auto-start section is readable at 320 px and 390 px.
- Confirm no hydration or console errors.
