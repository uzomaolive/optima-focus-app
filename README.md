# Optima Focus

A Pomodoro timer, task planner, and daily journal with a little world that grows from your focus. All in the browser.

Live site: [https://uzomaolive.github.io/optima-focus-app/](https://uzomaolive.github.io/optima-focus-app/)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- Your Little World: a room with a plant that grows from your focus minutes
- Focus level, XP, today's stats, and a seven-day activity strip
- Productivity dashboard with a seven-day chart, best focus time, average session, and project split
- GitHub-style focus heatmap for the last year
- Pomodoro timer with work, short break, and long break sessions
- Focus, short break, and long break minutes editable in settings
- Parallel Focus: link several tasks to one focus session and credit them all
- Drag tasks to reorder them, saved across reloads
- Task list with priorities, estimates, and completion tracking
- Recurring tasks for daily, weekly, and selected days
- Task templates for repeatable work
- Project goals with progress tracking
- Calendar view for planning and reviewing sessions
- Daily Journal with three reflection prompts, a free note, and mood
- Daily thought and a stats snapshot for the selected day
- Turn tomorrow's journal focus into a scheduled task
- Past journal entries you can reopen and edit
- Session log in Insights with time, duration, and linked tasks
- JSON export and import for backing up or moving your data
- Dark mode

## Your Little World

The World tab turns your focus history into a room. The plant grows through six stages based on lifetime focus minutes: Seedling, Sprout, Sapling, Blooming, Flourishing, and Tree. Active days in the last week add flowers, and every 100 focus minutes adds a level. The room reads the same history as Insights, so there is no second copy of your data.

Below the room is the dashboard: a seven-day chart, best focus time, average session length, project split, and a year-long focus heatmap. The heatmap scrolls sideways on small screens.

## Daily Journal

The Journal tab captures one entry per day. Each entry has three prompts, a free note, and a mood check. Changes save as you type. A daily thought rotates by date, and each entry shows that day's focus minutes, sessions, and completed tasks. Past entries are listed on the left on desktop and in a scrolling row on mobile. Journal data is stored under `optima-journal` and included in exports.

The "What should you focus on tomorrow?" prompt has an **Add to tomorrow's tasks** button. It creates a scheduled task for the next day and avoids duplicates.

## Data

All data lives in the browser's `localStorage`. Each browser and device keeps its own copy of your tasks, settings, history, and journal. Clearing site data removes it. Use Export in Insights to save a backup and Import to restore it on another device.

## Deployment

The site is a fully static Next.js export hosted on GitHub Pages. Pushing to `main` runs `.github/workflows/deploy-pages.yml`, which builds the `out/` directory and publishes it.

To build the export locally the same way the workflow does:

```bash
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

The base path matches the repository name. GitHub Pages must be configured with **Source: GitHub Actions** in the repository settings.

## Stack

- Next.js 16 (App Router, static export)
- React 19
- Tailwind CSS 4
- Framer Motion
