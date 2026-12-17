# Spec: Phone Reminders and Session Check-ins

## Problem

Focus sessions often end while you are away from the app, doing the task in the real world. A browser notification only works while the browser is open. The timer also resets on reload, so a session that finished while the app was closed leaves no record and no prompt to decide what comes next.

The app should tell you when time is up on your phone, and it should ask what happened when you return.

## Goals

- Send a reliable phone notification when a focus or break session ends, even when the app is closed.
- Cancel or reschedule that notification when the session is paused, skipped, or reset.
- Restore a running session after a reload.
- Record a session that finished while the app was closed.
- Show a check-in when a focus session ends, no task is selected, and no timer is running.
- Keep the check-in until it is answered, skipped, or replaced by a new session.
- Preserve the existing timer settings and session record behavior.

## Non-goals

- No backend, push server, or account system.
- No phone notification when the phone has not subscribed to the topic.
- No automatic task completion.
- No notification for a session that was paused before it ended.

## Phone notifications

The bell in the Pomodoro header opens the setup panel.

1. Generate a long random topic locally.
2. Ask the user to install the ntfy app and subscribe to the topic.
3. Provide a copy button, a topic link, and a test notification.
4. Let the user include linked task names, off by default.

Settings are stored under `optima-phone-notifications` with `enabled`, `topic`, and `includeTasks`. The key is included in exports and imports.

Delivery uses [ntfy.sh](https://ntfy.sh/) scheduled messages:

- Session start or resume: `POST https://ntfy.sh/<topic>/session-end` with `At` set to the session end time.
- Pause, skip, reset, mode change, or settings save: `DELETE https://ntfy.sh/<topic>/session-end`.
- Natural completion: do not cancel. The scheduled message fires.
- The title is `Focus complete` or `Break complete`. Focus messages use high priority with an alarm clock tag and a click target back to the app.
- The body is generic unless linked task names are enabled.

The fixed `session-end` sequence id means a new schedule replaces the previous pending one. A failed request is logged and does not block the timer.

When phone reminders are enabled, the in-app browser notification is skipped to avoid a duplicate alert. The built-in timer alarm (see `SPEC-timer-alarm.md`) and in-app check-in still run. When reminders are disabled, the browser notification remains the fallback.

## Active session restore

A running session is saved under `optima-active-session`:

```json
{
  "mode": "focus",
  "startedAt": "ISO timestamp",
  "endsAt": "ISO timestamp",
  "taskIds": ["task id"],
  "taskTitles": ["task title"],
  "minutes": 25
}
```

The key is written on start and resume, and cleared on pause, skip, reset, settings save, natural completion, and restore.

On load:

- If `endsAt` is in the future, restore the mode, remaining time, linked tasks, and start time, then keep the timer running.
- If `endsAt` is in the past, finalize the session:
  - Add it to history for the date it ended.
  - Credit each linked task once.
  - Clear the active session.
  - Move to a short break for a focus session, or back to focus for a break.
  - Show a check-in for focus sessions only when no task was selected and no timer is running.
- Sessions older than 24 hours are recorded without a check-in.

When the tab becomes visible again, the app compares the saved end time with the clock. If the session ended while the tab was suspended, it finalizes the session at the saved end time. If time remains, it resets the countdown to the saved remaining time.

### Sleep and suspended timers

The timer uses a wall clock deadline, not a decrementing counter. The deadline is stored in memory on start, resume, and restore. Each tick computes the remaining seconds from the deadline.

When the computer sleeps, the tick is delayed, then catches up on wake. If the deadline has passed, the session completes once at the scheduled end time, not at the wake time. An overdue completion of more than five seconds uses the away check-in. Pausing clears the deadline, resuming sets a new one, and reset or completion clears it. This does not depend on a visibility event.

## Session check-in

A focus session that ends naturally creates a check-in with these choices:

- Kept going
- Next task
- Took a break
- Pulled away
- Done for now

The prompt is placed at the top of the timer card so the choices are visible without scrolling. The answer is stored on the session record as `outcome` and shown in the Insights session list.

The prompt is created only when the completed session had no linked tasks. If a task was selected, the session is recorded and the task is credited, but no check-in is created or restored. The prompt is also hidden while a focus or break timer is running. Selecting a task dismisses it. It appears only when the timer is idle and no task is selected.

The prompt text depends on how you got there:

- Right after a visible completion: `Session complete. What did you do next?`
- After returning from away or a reload: `You were away for X min. What happened?`

The check-in is saved under `optima-pending-review`, so a reload does not lose it. It is cleared when you answer, skip it, or start a new session. It expires after 24 hours.

Pausing, skipping, and leaving the tab still use the existing interruption tracker with its own reasons. The session check-in is about what happened after a completed session, so the two do not mix.

## Privacy

- The ntfy topic is generated locally and acts like a password.
- Messages contain only the session result by default.
- Task names are included only when the user turns that on.
- ntfy.sh is a third party and can read the message body. The app has no backend and does not send data anywhere else.
- The topic and pending state stay in local storage. Backups include the phone settings but not the active session or pending check-in.

## Data keys

| Key | Purpose | In backups |
| --- | --- | --- |
| `optima-phone-notifications` | Phone reminder settings | Yes |
| `optima-active-session` | Running session for reload and restore | No |
| `optima-pending-review` | Unanswered session check-in | No |

Session outcomes are stored inside the existing `optima-history` session records.

## Edge cases

- Closing the app while paused does not restore a session because pausing clears the active session and cancels the reminder.
- A closed app still receives the ntfy message because ntfy.sh holds the schedule.
- A skipped session does not create a session record or a check-in. Its interruption is recorded.
- A break session schedules a break reminder but does not create a check-in.
- A focus session with a linked task does not create a session check-in.
- A running timer hides a pending check-in until the timer stops and no task is selected.
- Starting a new session clears any unanswered check-in.
- If ntfy.sh is unreachable, the timer continues and the failure is logged. The setup panel's test button gives the user a direct check.
- ntfy scheduled delivery accepts times within its service limits, which cover normal Pomodoro sessions.

## Acceptance criteria

- [x] Setup generates a topic, copies it, and sends a test message.
- [x] Starting a focus session schedules a phone reminder with the correct end time.
- [x] Pausing cancels the reminder and clears the active session.
- [x] Resuming schedules a new reminder at the new end time.
- [x] Skipping cancels the reminder.
- [x] Natural completion lets the reminder fire and keeps the in-app check-in.
- [x] The check-in choices are visible on a 390px wide screen.
- [x] The check-in saves and clears correctly.
- [x] A task-linked session does not create a check-in.
- [x] A running focus or break timer hides the check-in.
- [x] A reload after a task-free session ended records the session and restores the check-in.
- [x] A reload after a task-linked session ended records the session without a check-in.
- [x] A running session restores after a reload.
- [x] The linked task is restored with the pending check-in.
- [x] A simulated 2 minute sleep advances the countdown by 2 minutes.
- [x] A simulated sleep past the end records one session at the scheduled end and shows the away check-in.
- [x] Pause holds the countdown; resume continues from the remaining time.
- [x] A late tick does not record the session twice.
- [x] Outcomes appear in the Insights session list.
- [x] No layout overflow and no hydration errors.

## Verification

- TypeScript passes.
- Static build passes with `NEXT_PUBLIC_BASE_PATH=/optima-focus-app`.
- Lint has no new problems. The current baseline is 7 problems (3 errors, 4 warnings).
- Browser pass at 390px and 1280px: setup, schedule, pause, resume, completion, reload restore, check-in answer, and check-in skip.
- Sleep simulation at 390px: a 2 minute clock jump, a jump past the deadline, pause hold, resume, normal completion, and no duplicate session.
- ntfy requests are mocked in the browser test to inspect the URL, method, headers, and body without sending real test messages.
