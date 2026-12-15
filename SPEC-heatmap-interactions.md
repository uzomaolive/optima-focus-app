# Spec: Focus Heatmap Interactions

## Objective

Make the focus heatmap useful for inspecting a day, not just seeing color. Hovering or focusing a square should show exact data. Selecting a square should show that day's work and offer a direct jump to the same date in Calendar or Journal.

## Scope

In scope:

- Replace native title text on heatmap cells with a custom tooltip.
- Show the tooltip on mouse hover and keyboard focus.
- Include the exact date, focused time, and completed session count.
- Make every heatmap square a real button with an accessible label and pressed state.
- Select a day to open a breakdown panel under the heatmap.
- Show focused time, sessions, completed tasks, and interruptions for that day.
- List completed tasks with times and focused minutes.
- List sessions with time range, duration, linked tasks, and a Manual tag when present.
- Provide **Open in Journal** and **Open in Calendar** actions for the selected date.
- Open Calendar on the selected date and its month.
- Open Journal on the selected date.
- Reset page scroll on view changes so the jumped date is not left offscreen.
- Scroll the day breakdown into view when a cell is clicked.

Out of scope:

- Editing tasks or sessions from the breakdown.
- A charting library.
- Hourly time blocks.
- New storage keys or changes to focus history.
- Cross-device sync.

## Data

The heatmap already derives one entry per day from `optima-history`:

- `minutes`: focus minutes for the day.
- `sessions`: session count from `getDayStats`.
- `date`: UTC date.

The breakdown reads the day's history entry:

- `completedTasks[].title`, `startTime`, `endTime`, and `focusedMinutes`.
- `sessions[].startedAt`, `endedAt`, `minutes`, `taskTitles`, and `manual`.
- Interruptions count from `optima-interruptions` for that date.

No data is written by tooltips, breakdowns, or jumps.

## Tooltip Behavior

- Native `title` attributes are removed from heatmap cells.
- Each cell is a button with `data-heatmap-date`.
- Mouse enter and keyboard focus show one tooltip.
- Mouse leave, blur, scroll, and resize hide it.
- The tooltip is fixed above or below the cell so overflow scrolling does not clip it.
- Position is clamped inside the viewport.
- The date uses `en-US` short format such as `Sun, Dec 13, 2026`.
- The second line shows the duration and session count, such as `1h 0m • 2 sessions`.
- The tooltip uses `role="tooltip"` and the active cell references it with `aria-describedby`.

## Cell Behavior

- Each cell has an `aria-label` with date, focused time, session count, and the view action.
- The selected cell has `aria-pressed="true"` and a visible outline.
- Clicking a cell selects it and opens the breakdown. Clicking it again closes the breakdown.
- The breakdown scrolls into view when selected.
- The breakdown has `aria-live="polite"` and a close button.

## Breakdown Content

- Heading: **Day breakdown** and the full date.
- Metrics: Focused, Sessions, Tasks, Interruptions.
- Actions: Open in Journal and Open in Calendar.
- Completed tasks list, or **No completed tasks logged.**
- Sessions list, or a note that sessions were recorded without details or that none were logged.
- A day with no activity shows **No focus logged on this day.** and still offers the jump buttons.

## Jump Behavior

- Choosing Open in Journal opens the Journal at the selected date.
- Choosing Open in Calendar opens Calendar on the selected month with that date selected.
- Journal and Calendar accept an optional `initialDate`.
- Standard navigation resets the target date so the views return to today.
- Page scroll resets to the top on navigation and jumps.

## Accessibility

- Heatmap container is a labeled group, not an image role, because it contains buttons.
- Every cell is keyboard focusable.
- Focus and selected states are visible.
- Tooltip content is identical to the cell's accessible name data.
- Breakdown updates are announced politely.
- Jump actions are real buttons with text and icons.

## Testing

- Seed a day with two sessions, two completed tasks, and one interruption.
- Hover the day's square: tooltip shows the date, `1h 0m`, and `2 sessions`.
- Move away: tooltip disappears.
- Focus the square: tooltip returns and `aria-describedby` points to it.
- Blur: tooltip disappears.
- Click the square: breakdown shows the long date, metrics, completed tasks with times, sessions, and both jump actions.
- Click Open in Calendar: month matches the date, the date is selected, and the page is at the top.
- Repeat with Open in Journal: the selected date entry is loaded and the page is at the top.
- Check 320 px, 390 px, and 1280 px layouts for horizontal overflow.
- Confirm no hydration or console errors.
