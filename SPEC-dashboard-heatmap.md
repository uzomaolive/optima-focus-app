# Spec: Productivity Dashboard and Heatmap

## Objective

Turn the focus history into useful patterns. The room shows how much you have grown. The dashboard shows when, where, and how you focus best. The journal then turns tomorrow's intention into real tasks.

## Scope

In scope:

- A dashboard section inside the World page, below the room and the summary cards.
- A seven-day focus bar chart.
- Focus by project, using task project data from sessions.
- Insight cards for best focus time, average session length, and active days.
- A GitHub-style focus heatmap for the last year.
- Hover and focus tooltips, a clickable day breakdown, and jumps to Calendar or Journal. See `SPEC-heatmap-interactions.md`.
- A journal action that turns "What should you focus on tomorrow?" into a scheduled task.
- Existing data only. No new localStorage key.

Out of scope:

- A separate Dashboard tab.
- A charting library.
- AI summaries.
- Cross-device sync.
- Hourly calendar time blocks.

## Data

Reads existing keys:

- `optima-history` for focus minutes and sessions.
- `optima-tasks` for task projects.
- `optima-settings` for the fallback focus length.

Derived values:

- **Seven-day trend:** focus minutes per day for the last seven UTC days.
- **Project focus:** session minutes split across the projects of the session's linked tasks. Sessions without task ids count as unassigned.
- **Best focus time:** the local hour with the most focused minutes across sessions that have `startedAt`.
- **Average session:** total focus minutes divided by total sessions.
- **Active days:** days with focus minutes above zero in the last year.
- **Heatmap:** one cell per day for the last 365 days, intensity scaled by minutes, with the day's session count for tooltips and breakdowns.

## Dashboard Experience

- Heading: "Your dashboard", with a short subtitle.
- Seven-day chart with bars and weekday labels.
- Three insight cards: Best focus time, Average session, Active days.
- Project breakdown with colored bars and minutes.
- Heatmap with month labels, a less-to-more legend, and a summary line.
- Each heatmap square is a button. Hover or focus shows the exact date, duration, and session count.
- Selecting a square opens a day breakdown with tasks, sessions, metrics, and Open in Journal and Open in Calendar actions.
- Jumps open the selected date in the chosen view.
- The heatmap scrolls horizontally on small screens.
- Empty states for no history and no project data.
- All values remain readable without color.

## Journal to Tasks

- Under "What should you focus on tomorrow?", add an **Add to tomorrow's tasks** button.
- The button is disabled when the prompt is empty.
- Clicking it creates one task for tomorrow with the prompt as its title.
- Duplicate titles for the same date are not created.
- After creation the button reads **Added for tomorrow** with a check.
- If the prompt changes, the button can add the new text.
- The new task includes the full shape expected by the Pomodoro and Calendar views.

## Accessibility

- The heatmap has a text summary and each cell has a date, minutes, and session label.
- Charts are backed by real text values, not color alone.
- Heatmap cells are buttons with visible focus and selected states, and tooltips also appear on keyboard focus.
- Day breakdown updates use a polite live region.
- Buttons have visible focus states and clear labels.

## Success Criteria

- The dashboard appears in the World page on mobile and desktop.
- Seven-day bars match seeded history.
- Project bars match seeded sessions and task projects.
- Best focus time and average session match seeded sessions.
- The heatmap covers 365 days and scales intensity correctly.
- Hovering or focusing a cell shows the date, duration, and session count.
- Selecting a cell opens that day's breakdown, and its jump actions open the same date in Calendar or Journal.
- The journal button creates a real task for tomorrow and avoids duplicates.
- No new localStorage key.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Distraction tracker.
2. Companion and sound studio.
3. Achievements and destinations.
4. Intelligent task manager.
