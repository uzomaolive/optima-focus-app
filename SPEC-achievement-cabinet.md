# Spec: Achievement Cabinet

## Objective

Give the progress already stored in the room a visible collection. The Achievement Cabinet is a shelf of badges earned from focus, consistency, reflection, tasks, destinations, and room unlocks. Every badge is derived from existing data, so nothing resets and there is no second source of truth.

The cabinet lives in the World. A card previews the collection, and a panel shows every badge, its progress, and what to do next.

## User stories

- As a user, I can see the badges I have earned from work I already did.
- As a user, I can see how close I am to the next badge.
- As a user, I am told when a new badge is waiting without interrupting a session.
- As a user, my collection never resets when I change goals or chapters.

## Scope

In scope:

- A derived achievement model with 25 badges across six categories.
- A cabinet card in the World with an earned count, a new count, and a shelf preview.
- A cabinet panel with a next badge, category filters, locked progress, and new tags.
- A small seen state so new badges are acknowledged once.
- Export and import support for the seen state.
- Mobile and desktop layouts, keyboard close, and reduced motion safety.

Out of scope:

- Custom badge art, badge sharing, or social features.
- Achievement dates or a history of when each badge was earned.
- Toasts or sounds outside the existing session celebration.
- AI-generated goals.
- A shop, purchases, or spendable points.

## Data model

Create `src/lib/achievements.ts`.

```ts
type AchievementCategory =
  | 'focus'
  | 'consistency'
  | 'reflection'
  | 'tasks'
  | 'journey'
  | 'room';

type AchievementMetric =
  | 'minutes'
  | 'sessions'
  | 'activeDays'
  | 'longestStreak'
  | 'journalEntries'
  | 'tasksCompleted'
  | 'destinations'
  | 'decorUnlocked'
  | 'longestSession'
  | 'earlySessions'
  | 'lateSessions'
  | 'comebacks';

type Achievement = {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  metric: AchievementMetric;
  target: number;
  tier: 'bronze' | 'silver' | 'gold' | 'special';
  icon: AchievementIcon;
};
```

The evaluated badge adds `value`, `progress`, and `unlocked`.

`AchievementStats` is derived from:

- Lifetime focus minutes from history.
- Completed session count, with legacy `pomosCount` support.
- Active days and longest consecutive active-day streak.
- Journal entry count.
- Completed task count from history.
- Unlocked destination count from lifetime minutes.
- Unlocked decor item count from the existing decor rules.
- Longest single session in minutes.
- Focus sessions started before 7 AM local time.
- Focus sessions started after 10 PM or before 4 AM local time.
- Comebacks after a gap of seven or more inactive days.

No focus, history, task, journal, or decor data is duplicated.

## Badges

| Id | Title | Category | Metric | Target | Tier |
|---|---|---|---|---|---|
| first-session | First Step | Focus | sessions | 1 | bronze |
| ten-sessions | Ten Sessions | Focus | sessions | 10 | silver |
| fifty-sessions | Fifty Sessions | Focus | sessions | 50 | gold |
| ten-hours | Ten Hours In | Focus | minutes | 600 | silver |
| hundred-hours | Century | Focus | minutes | 6000 | gold |
| five-hundred-hours | Legacy | Focus | minutes | 30000 | special |
| seven-days | First Week | Consistency | activeDays | 7 | bronze |
| thirty-days | A Month of Focus | Consistency | activeDays | 30 | silver |
| hundred-days | Hundred Days | Consistency | activeDays | 100 | gold |
| seven-day-streak | Seven in a Row | Consistency | longestStreak | 7 | silver |
| early-bird | Early Bird | Consistency | earlySessions | 1 | bronze |
| night-owl | Night Owl | Consistency | lateSessions | 1 | silver |
| comeback-kid | Comeback Kid | Consistency | comebacks | 1 | silver |
| first-journal | First Reflection | Reflection | journalEntries | 1 | bronze |
| ten-journals | Ten Reflections | Reflection | journalEntries | 10 | silver |
| fifty-journals | Fifty Reflections | Reflection | journalEntries | 50 | gold |
| first-task | First Task | Tasks | tasksCompleted | 1 | bronze |
| twenty-five-tasks | Task Runner | Tasks | tasksCompleted | 25 | silver |
| hundred-tasks | Century of Tasks | Tasks | tasksCompleted | 100 | gold |
| first-destination | First Postcard | Journey | destinations | 1 | silver |
| all-destinations | World Tour | Journey | destinations | 8 | special |
| four-decor | Nest Builder | Room | decorUnlocked | 8 | silver |
| all-decor | Collector | Room | decorUnlocked | 16 | gold |
| deep-session | Deep Focus | Focus | longestSession | 45 | silver |
| deep-worker | Deep Worker | Focus | longestSession | 90 | gold |

Free decor counts as unlocked. `Nest Builder` therefore starts at 4 of 8 with no decor work.

## Seen state

Achievements are derived, but the app needs to know which earned badges the user has already seen.

- Key: `optima-achievements`
- Shape: `{ seen: string[] }`
- Included in exports and imports.
- Missing or invalid data means an empty seen list.
- New badges are earned ids that are not in `seen`.
- The World card shows a new count and the panel tags those badges as new.
- Closing the panel marks every currently earned badge as seen.
- The collection itself never depends on this key.

## World card

Place an `AchievementCard` after the room scene and before the journal and focus actions.

- Header: Achievement Cabinet.
- Earned count: `X of 25`.
- New pill when the new count is above zero.
- A small shelf row with up to four badge medallions. Show the most advanced earned badges, or the first locked badges when the collection is empty.
- A progress bar for earned badges.
- An Open cabinet button.
- The card is a preview, not a second collection.

## Cabinet panel

A modal in the style of the decor and journey panels.

- Header with earned count and a short line: "Unlocked from focus you already did."
- Next badge callout. When the collection is empty, show First Step. Otherwise show the locked badge with the highest progress. Include the title, description, progress bar, and remaining amount.
- Category filters: All, Focus, Consistency, Reflection, Tasks, Journey, Room.
- A responsive grid of badge cards.
- Unlocked cards use the tier color, show the icon, title, description, and an Earned label.
- Locked cards are muted, show a lock, and show current value and target.
- New cards show a small New tag.
- Escape, close button, and backdrop close all work.
- The panel is scrollable on small screens.

## Accessibility

- The card button has a clear label.
- The panel uses `role="dialog"`, `aria-modal`, and a descriptive label.
- Category filters use `aria-pressed`.
- Progress bars use `role="progressbar"` with value text.
- Locked badges do not rely on color alone; they include a lock icon and text.
- Keyboard focus is not trapped, matching the existing decor and journey panels.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Project structure

```text
src/lib/achievements.ts              definitions, stats, evaluation, seen state
src/components/AchievementCabinet.tsx card and panel
src/components/World.tsx              cabinet card and state
src/components/Pomodoro.tsx           backup key and import validation
README.md                             feature and data notes
SPEC-achievement-cabinet.md           this spec
tasks/plan.md                         implementation plan
tasks/todo.md                         task checklist
```

## Testing strategy

There is no unit test runner in this repository. Verify with TypeScript, lint, the static build, and a headless browser.

Browser checks:

1. Empty state: 0 of 25, first badge locked, next badge is First Step.
2. Seeded 30-day history: earned badges, locked progress, next badge, and category filters.
3. Seen state: first visit shows new count, closing marks seen, reopening shows no new tags.
4. Mobile at 390px and 320px, desktop at 1280px.
5. No overflow, hydration errors, or runtime exceptions.

## Boundaries

- Always: derive badges from existing data, keep the seen key small, update README and spec, run the build and browser checks.
- Ask first: adding dependencies, changing the achievement list after approval, adding a new persistent source of progress.
- Never: reset user progress, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] 25 badges render with correct earned and locked states.
- [x] Earned counts match seeded lifetime data.
- [x] Locked badges show accurate progress.
- [x] The next badge is First Step when the collection is empty, then the closest locked badge by progress.
- [x] New badges appear once and are marked seen on close.
- [x] The cabinet card and panel work at 320px, 390px, and 1280px.
- [x] The seen key is included in backups.
- [x] No existing data is duplicated or reset.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. Daily Loop: Morning Setup, Session Recap, Weekly Review.
2. Utility and Portfolio: PWA, calendar time blocks, export formats, share cards.
