# Implementation Plan: Focus Workflow

## Overview

Add Parallel Focus linking, drag reordering, a steady timer, and a session log with JSON export and import. Timer editing stays in the existing settings modal. Work proceeds module by module, each leaving the app building and usable.

## Architecture Decisions

- Keep a single timer. Parallel Focus links multiple tasks to it and credits each on completion.
- Keep focus, short break, and long break global in settings. No per-task durations.
- Store session records inside `optima-history` as an optional `sessions` array so existing data loads unchanged.
- Use Framer Motion `Reorder` for drag and drop. No new dependency.
- Keep all data in `localStorage`. Export and import replace the need for a backend in this round.

## Task List

### Phase 1: Timer visual

- [x] Task 1: Remove the per-second timer animation and add the running colon blink with reduced motion support.

### Checkpoint: Phase 1

- [x] Build passes
- [x] Digits stay steady, colon blinks only while running

### Phase 2: Parallel Focus and order

- [x] Task 2: Replace `activeTaskId` with `activeTaskIds`, add link controls, highlight linked tasks, and lock linking while running.
- [x] Task 3: Credit every linked task on completion, count one session, and stop skipped sessions from crediting.
- [x] Task 4: Add Framer Motion Reorder with a grip affordance and persist order across filtered lists.

### Checkpoint: Phase 2

- [x] Two linked tasks each gain a pomodoro from one session
- [x] Drag order survives reload
- [x] Skip does not credit or record
- [x] Settings still edit focus and both breaks
- [x] Mobile and desktop have no overflow

### Phase 3: Records

- [x] Task 5: Add `SessionRecord`, record completed focus sessions, and render them in Insights.
- [x] Task 6: Add JSON export and import for all app data with validation and reload.
- [x] Task 7: Update README and run the full verification pass.

### Checkpoint: Phase 3

- [x] Session log renders for new and old history
- [x] Export and import round trip restores data
- [x] Build passes, no new lint findings
- [x] Mobile and desktop verified

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Drag conflicts with tap selection | Medium | Link control handles selection; card drag handles ordering |
| Filtered reorder loses hidden tasks | Medium | Merge reordered visible ids back into the full list by position |
| Old history lacks sessions | Low | Optional field with guarded rendering |
| Timer credit double counts | Medium | One session increments the day once; each task gets one credit |
| Export import writes partial data | Medium | Validate all known keys, confirm, then reload |

## Open Questions

None. The user approved the defaults and prefers the existing timer settings editing.
