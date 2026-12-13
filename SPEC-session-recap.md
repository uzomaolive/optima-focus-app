# Spec: Session Recap

## Objective

After a focus session, show a calm, satisfying recap with the focus minutes, tasks, and a short encouragement. It is the second slice of the Daily Loop and is informational, not another required check-in.

The recap is ephemeral local state. It adds no storage key, network request, or backend dependency.

## Scope

In scope:

- A recap card after a completed focus session.
- Show focused minutes, task titles, a short encouraging message, and a dismiss button.
- Animate the card in with Framer Motion.
- Show the recap whether or not a task was selected.
- Keep the existing quick check-in rules unchanged.
- Clear the recap when a new session starts or the user dismisses it.
- Do not show a recap for skips or break completions.

Out of scope:

- Session notes or outcome choices. The existing check-in handles that.
- Auto-starting the next session.
- Weekly Review.
- Persisting the recap across reloads.
- Accounts or sync.

## Data model

No new key. State only:

```ts
type SessionRecap = {
  id: string;
  minutes: number;
  taskTitles: string[];
  endedAt: string;
};
```

The session is already recorded in history. The recap is a live summary of the session that just ended.

## Behavior

- A completed focus session sets the recap with its minutes and task titles.
- A skipped focus session does not set a recap.
- A completed break does not set a recap.
- Starting any new focus or break clears the recap.
- Dismissing the card clears it.
- Reloading the page loses the recap. The session remains in Insights.
- If no task was linked, the recap says Unlinked focus.
- The quick check-in stays governed by its existing rule: no selected task and no running timer. The recap and the check-in may both appear for a task-free session.
- The recap has no questions, chips, or required action.

## UI

Placement:

- Inside the timer card, above the quick check-in and mode tabs.
- The selected-task line stays above it.

Card:

- Small sparkle icon.
- Label: Session recap.
- Message: "Session complete. Nice work."
- Summary: "25 min focused" plus the linked task titles.
- A dismiss button with an accessible label.
- Accent-soft background and a light border, matching the check-in card but with no choices.

Animation:

- Fade and slide in once when it appears.
- Respect reduced motion through Framer Motion's existing behavior.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Testing strategy

Headless browser checks:

1. Focus with a task completes: recap shows the minutes and task, and the quick check-in stays hidden.
2. Focus without a task completes: recap and quick check-in both show.
3. Dismiss removes the recap.
4. Starting a break clears the recap.
5. Starting a new focus clears the recap.
6. Skipping and break completion do not show a recap.
7. Reload does not bring the recap back.
8. No overflow at 320px, 390px, or 1280px.
9. No hydration errors or runtime exceptions.

## Boundaries

- Always: keep the recap ephemeral, preserve quick check-in rules, update README and spec, run the build and browser checks.
- Ask first: persisting recaps, adding recap notes, changing the quick check-in contract.
- Never: make the recap a required prompt, add a storage key, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] Focus completion shows a recap with minutes and tasks.
- [x] Recap appears with or without linked tasks.
- [x] Quick check-in behavior is unchanged.
- [x] New sessions and dismissal clear the recap.
- [x] Skips and break completions show no recap.
- [x] Reload does not restore the recap.
- [x] No new storage key.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. Weekly Review.
2. Accounts and cross-device sync.
3. Optional auto-start.
