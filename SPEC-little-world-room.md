# Spec: The Room

## Objective

Introduce the first slice of Your Little World: a calm room that grows from real focus data. It should make the app distinctive without becoming a separate game. The timer stays the primary action; the room is where progress lives.

**How might we** make focused work feel like tending something alive, so people return daily without turning productivity into a game they resent?

## Scope

In scope:

- A new World tab.
- A room scene drawn with SVG.
- A plant with five growth stages tied to lifetime focus minutes.
- Flowers tied to active days this week.
- A focus level and XP bar.
- Today's focus minutes, sessions, and tasks completed.
- A seven-day activity strip.
- A button that returns to the Pomodoro timer.

Out of scope:

- Journal, review prompts, daily thought.
- Companion, sounds, destinations, achievements.
- Dashboard trends, heatmap, distraction tracking, task intelligence.
- Backend, accounts, 3D, external art.

## Data

The room reads existing data only.

- `optima-history`: daily entries with `pomosCount`, `completedTasks`, and optional `sessions`.
- `optima-settings`: focus length, used as a fallback for old entries without sessions.
- `optima-tasks`: not needed for the room beyond history.

Derived values:

- **Lifetime focus minutes:** sum of session minutes per day. For days without sessions, use `pomosCount * focusLength`.
- **Total sessions:** sum of session counts, falling back to `pomosCount`.
- **Total tasks:** sum of `completedTasks.length`.
- **Today:** the entry for the current UTC date.
- **Week:** the last seven UTC dates, counting days with focus minutes above zero.

The room loads saved data after mount. It adds no new localStorage key.

## Growth Rules

Plant stages by lifetime focus minutes:

| Stage | Name | Minutes |
|---|---|---|
| 0 | Seedling | 0 |
| 1 | Sprout | 25 |
| 2 | Sapling | 120 |
| 3 | Blooming | 300 |
| 4 | Flourishing | 750 |
| 5 | Tree | 1500 |

- Leaves increase with stage, capped at twelve.
- Flowers appear with active days this week: one flower at three days, two at five, three at seven.
- Level: one level per 100 lifetime focus minutes, starting at level 1.
- XP bar shows progress within the current level.
- Progress copy shows minutes to the next stage, or "Fully grown" at stage 5.

No missed-day penalty. Growth pauses, it does not shrink.

## Experience

- New **World** tab in the top navigation.
- Page heading: "Your Little World", with a short subtitle.
- Room scene at the top, with the plant, window, desk, book, mug, rug, and shelf.
- The window sky reflects local time: day, sunset, or night.
- Stats below the room in four cards: Today, Level, This week, Lifetime.
- Primary button: "Start focusing", opening the Pomodoro view.
- Empty state: "Your room is quiet. One focus session plants the first seed."

## Visual Direction

- Warm, flat, cozy. Not cartoonish or busy.
- Colors come from CSS variables defined for light and dark themes.
- The plant sways gently. Reduced motion disables it.
- The room scales with the viewport and never overflows on mobile.
- Text remains readable without the illustration: stats are real text, and the scene has an accessible label.

## Accessibility

- Room SVG has `role="img"` and a label describing the current stage.
- Stats use real headings and text, not text baked into images.
- Buttons have visible focus states.
- Motion respects `prefers-reduced-motion`.

## Success Criteria

- The World tab loads on mobile and desktop with no horizontal overflow.
- A fresh install shows the empty state and stage 0.
- Seeded history produces the expected lifetime minutes, level, stage, week dots, and flowers.
- A completed session updates the room after switching back from the timer.
- Dark mode renders correctly.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Daily Journal with the three review prompts and a daily thought.
2. Dashboard and heatmap.
3. Distraction tracker.
4. Companion and sound studio.
5. Achievements and destinations.
6. Intelligent task manager.
