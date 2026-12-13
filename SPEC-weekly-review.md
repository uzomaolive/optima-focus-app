# Spec: Weekly Review

## Objective

Close the Daily Loop with a weekly reflection. Show the week's focus, sessions, tasks, active days, top project, best day, and interruptions, then let the user record wins, what to carry forward, one adjustment, and next week's priorities.

The review is local-first and uses existing data. It adds one small storage key for saved reviews.

## Scope

In scope:

- A Weekly Review card in the World.
- Current week runs Monday through Sunday using UTC date keys.
- Stats from existing history, tasks, and interruptions.
- Comparison with the previous week.
- A review form with wins, carry forward, one adjustment, and top priorities.
- Save one review per week.
- Edit the current week's review.
- Include saved reviews in backups.
- Responsive card and panel.

Out of scope:

- Monthly or yearly reviews.
- Automatic goal generation.
- Accounts or sync.
- Sharing reviews.
- Editing previous reviews in the first version.

## Data model

Key: `optima-weekly-reviews`

```ts
type WeeklyReview = {
  weekStart: string;   // YYYY-MM-DD, Monday
  weekEnd: string;     // YYYY-MM-DD, Sunday
  wins: string;
  carryForward: string;
  adjustment: string;
  priorities: string;
  savedAt: string;
};
```

Rules:

- Reviews are stored as an array.
- Saving the current week replaces that week's entry.
- Invalid entries are ignored on load.
- The key is included in exports and validated on import.
- The stats themselves are not stored. They are derived from history, tasks, and interruptions.

## Weekly stats

- Focus minutes for the week.
- Session count.
- Completed task count.
- Active days.
- Interruption count.
- Top project by focus minutes. Sessions with several tasks split minutes evenly across their projects.
- Best day by focus minutes.
- Previous week's focus minutes for comparison.

## UI

### Card

Place the Weekly Review card in the World after the week stats and before the Journey card.

- Header: Weekly review.
- Week range.
- A short stat line: focus time, sessions, tasks, active days.
- Comparison with last week.
- No review: "Take a few minutes to close the week." with a Review week button.
- Saved review: show the priorities or wins excerpt and an Edit review button.
- The card uses the existing surface, border, and accent tokens.

### Panel

A modal in the Decor and Journey style.

- Week range and saved state.
- Stats grid: focus, sessions, tasks, active days, interruptions, top project, best day.
- Comparison to last week.
- Four fields:
  - What went well?
  - What should carry forward?
  - One change for next week.
  - Next week's top three priorities.
- Save review.
- Escape, close button, and backdrop close.
- Scrollable on small screens.
- Saved review can be edited.

## Accessibility

- Fields have visible labels.
- Save is a real button.
- Panel uses `role="dialog"`, `aria-modal`, and a descriptive label.
- Close button has an accessible label.
- No overflow at 320px, 390px, or 1280px.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Testing strategy

Headless browser with seeded current and previous week data:

1. Card shows the current week range and stats.
2. Top project and best day match seeded sessions.
3. Comparison to the previous week is correct.
4. Open the panel and save a review.
5. Card shows the saved summary.
6. Reload keeps the review.
7. Edit changes the saved review without adding a duplicate.
8. Export includes the review key.
9. No overflow, hydration errors, or runtime exceptions.

## Boundaries

- Always: derive stats from existing data, one review per week, update README and spec, run the build and browser checks.
- Ask first: monthly or yearly reviews, syncing reviews, changing how projects are assigned.
- Never: add duplicate stats stores, reset history, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] Weekly card shows the Monday to Sunday range.
- [x] Stats match seeded history.
- [x] Previous week comparison is correct.
- [x] Review saves and reloads.
- [x] Editing replaces the current week.
- [x] Current week only is editable.
- [x] Backup includes the review key.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. Subtasks.
2. Time Capsule and Future Self.
3. PWA and exports.
