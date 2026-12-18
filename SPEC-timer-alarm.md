# Spec: Timer Alarm

## Objective

When a task timer or break finishes, tell the user with a built-in alarm on the device where the app is open. The alarm should not depend on ntfy, a phone, or an audio file. It should work on desktop and mobile browsers while the app is open.

## Scope

In scope:

- A synthesized alarm sound using the Web Audio API.
- Vibration on devices that support the Vibration API.
- A full-screen in-app alarm card that works from any app view and has a Stop action.
- Browser system notifications when permission is granted.
- Alarm settings in the existing Settings modal: enabled, volume, vibration, browser alerts, and Test alarm.
- An alarm on natural completion of focus, short break, and long break timers.
- Alarm settings saved in `optima-settings` and included in backups.

Out of scope:

- Ringing while the app is closed, the browser is closed, or the device is locked. ntfy phone reminders remain the closed-app option.
- Audio files, streaming, or network requests for sound.
- A backend or push service.
- Separate alarm sounds per mode.
- Snooze.
- Cross-device alarm scheduling.

## Data

Add three fields to the existing `optima-settings` object:

```ts
type Settings = {
  // existing fields
  alarmEnabled: boolean;
  alarmVolume: number;
  alarmVibrate: boolean;
};
```

Defaults:

- `alarmEnabled`: `true`.
- `alarmVolume`: `0.7`, clamped to 0 through 1.
- `alarmVibrate`: `true`.

Older saved settings without these fields load with the defaults. No new storage key is added.

Browser notification permission is not stored by the app; the browser owns it. The UI reads `Notification.permission` and can request permission from a click.

## Alarm engine

Create `src/lib/alarm.ts` with:

- `unlockAlarmAudio()`: create or resume the shared `AudioContext`. Called when a session starts and on the first pointer or key interaction.
- `startAlarmSound({ volume, vibrate, durationMs, onFinished })`:
  - Stops any previous alarm first.
  - Plays a three-tone pattern at 880, 1175, and 880 Hz every 1.4 seconds.
  - Scales the gain by the volume setting.
  - Repeats vibration with a 300, 180, 300, 180, 300 ms pattern when enabled and supported.
  - Stops after `durationMs`, default 30 seconds, and calls `onFinished`.
- `stopAlarmSound()`: clears timers, stops oscillators, and cancels vibration.

The alarm is synthesized locally. No audio files or network requests are used.

## Completion behavior

- Natural completion of a focus or break timer triggers the alarm when `alarmEnabled` is true.
- Skipped sessions do not trigger the alarm.
- A running session restored from `optima-active-session` that finishes after the app opens triggers the alarm.
- A session that already ended while the app was closed is recorded by the existing restore path without an alarm.
- The alarm plays even when phone reminders are enabled. Phone reminders are a separate closed-app channel.
- At completion, the alarm card shows:
  - Title: `Focus complete` or `Break complete`.
  - Message: `Break time!` or `Back to focus!`.
  - Linked task titles for a focus session, when present.
  - A `Stop alarm` button while the sound is still playing, then `Dismiss alarm` after it stops.
- The alarm card is rendered through a portal to `document.body`, so it is visible from World, Pomodoro, Calendar, and Journal.
- Clicking Stop stops the sound and vibration and closes the card.
- The overlay is removed when the Pomodoro component unmounts, and alarm sound stops on unmount.
- The alarm does not change timer completion, history, task credit, auto-start, recap, or check-in behavior.

## Settings UI

The Settings modal adds an **Alarm** section after Auto-start:

- **Alarm when a timer ends**: on by default.
- **Volume**: range from 0 to 100 percent, shown as a percentage.
- **Vibrate on supported devices**: on by default.
- **Browser alerts**: shows one of:
  - System notifications are on for this device.
  - Blocked in browser settings.
  - Not available in this browser.
  - Allow system notifications on this device, with an **Allow** button.
- **Test alarm**: plays the alarm pattern for 2.4 seconds, triggers vibration, and attempts a browser test notification.
- A note explains that the alarm rings while the app is open, browser notifications are skipped while phone reminders are on, and phone reminders cover closed-app alerts.

The settings modal already scrolls on short viewports; the Alarm section follows that behavior.

## Browser notifications

- Existing click-free permission request on load remains, and updates the displayed permission state when it resolves.
- The Allow button requests permission from a user click.
- When a timer completes and permission is granted, the browser notification shows `Focus complete` or `Break complete`. For a focus session with linked tasks, the body names them.
- Browser notifications are skipped while phone reminders are enabled, matching the existing duplicate-avoidance rule.
- The alarm sound, vibration, and in-app card still run regardless of phone reminder state.

## Edge cases

- Audio contexts can start suspended. Starting a session or any first pointer or key event resumes it.
- If Web Audio is unavailable, the in-app card and vibration still work.
- If vibration is unavailable, the alarm still plays and shows the card.
- If browser notification permission is denied or unsupported, the in-app alarm still works.
- If auto-start begins the next timer, the alarm card remains until stopped; the next timer runs behind it.
- If another timer finishes before the previous alarm card is stopped, the new alarm replaces the old one and restarts the sound.
- Browsers may pause timers when a device is locked or asleep. The wall-clock timer catches up when the app is active again.

## Testing

- Confirm settings default on, volume 70, vibration on; older settings load the defaults.
- Open Settings and confirm the Alarm section controls appear.
- Click Test alarm and confirm audio nodes are created.
- Start or restore a focus timer, open another view, and let it finish:
  - Confirm the alarm card is visible from the other view.
  - Confirm the title, message, linked task, and Stop alarm button.
  - Confirm oscillators and vibration start.
  - Click Stop alarm and confirm the card and vibration stop.
- Turn the alarm off, run another timer, and confirm no card, audio, or vibration.
- Confirm the 320 px, 390 px, and 1280 px layouts have no horizontal overflow.
- Confirm no hydration or console errors.
