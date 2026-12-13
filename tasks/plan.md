# Implementation Plan: Session Recap

## Overview

Show a short, animated summary after each completed focus session. It uses ephemeral React state, not storage, and stays separate from the existing quick check-in.

## Architecture decisions

- Keep the recap in component state. No new storage key.
- Set it in the focus completion path for natural, hidden-tab, and restored active sessions.
- Clear it when any new session starts or when dismissed.
- Do not create it for skips or breaks.
- Render it above the quick check-in and mode tabs inside the timer card.
- Do not change the quick check-in visibility rule.

## Task list

### Phase 1: State

- [x] Task 1: Add the SessionRecap type and state
- [x] Task 2: Set the recap on focus completion and clear it on new sessions

### Checkpoint: State

- [x] TypeScript passes
- [x] Focus completion sets a recap
- [x] Starting a session clears it

### Phase 2: UI

- [x] Task 3: Add the animated recap card with minutes, tasks, and dismiss

### Checkpoint: UI

- [x] Recap shows with a task selected
- [x] Recap and check-in both show for a task-free session
- [x] Dismiss works

### Phase 3: Finish

- [x] Task 4: README and spec updates
- [x] Task 5: Full browser verification and PR

### Checkpoint: Complete

- [x] All success criteria met
- [x] Build and lint pass
- [x] Ready for review

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Recap becomes another prompt | Duplicates check-in | No choices, no required action |
| Recap appears for skips or breaks | Wrong summary | Set only in the completed focus path |
| Recap survives into the next session | Clutter | Clear on every start |
| Recap creates storage cost | Scalability concern | Ephemeral state only |
| Quick check-in changes accidentally | Regression | Keep the existing guard untouched |

## Open questions

None blocking. Assumptions: the recap is not persisted, the quick check-in still handles outcomes, and the card can coexist with the check-in for task-free sessions.
