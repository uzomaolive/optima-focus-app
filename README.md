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
- Room decor and seasons: unlock walls, rugs, lamps, and shelf objects with focus progress
- Journey with chapters, goals, and eight destination postcards
- Virtual Study Companion: Momo studies with you and celebrates finished sessions
- Focus level, XP, today's stats, and a seven-day activity strip
- Productivity dashboard with a seven-day chart, best focus time, average session, and project split
- GitHub-style focus heatmap for the last year
- Distraction tracker for pauses, early stops, and time away, with optional reasons
- Sound Studio with rain, wind, fireplace, and waves mixed locally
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

Momo lives in the room and in the timer. When no session is running, Momo waits. During focus, Momo reads along with you. During breaks, Momo relaxes with a mug. When a focus session finishes, Momo celebrates with arms up and sparkles for five seconds. The timer publishes an ephemeral `optima-timer-state` key so the room stays in sync. It is not part of backups.

## Room Decor and Seasons

The Decorate button in the room opens a panel with four slots: wall, rug, lamp, and shelf. Each slot has one free item and three unlockable ones. Walls and rugs unlock with focus levels, lamps with active days, and shelf objects with journal entries. Nothing is for sale and there are no random drops.

The window follows the real season by default: spring petals, summer birds, autumn leaves, or winter snow. You can also choose a season yourself. Choices are saved under `optima-decor`, included in backups, and the room falls back to the free item if a saved item is no longer unlocked. Lamp unlocks count lifetime active days, so they do not expire.

## Journey and Destinations

The World shows a Journey card with the current chapter, the next stop, and three goals in progress. The full Journey panel has three tabs:

- **Goals:** room goals for plant stages, decor, journal entries, and active days, plus long-term Legacy goals.
- **Destinations:** eight postcards unlocked by lifetime focus hours: Paris at 25h, Tokyo at 50h, Iceland at 75h, Switzerland at 100h, Kyoto at 150h, Lisbon at 200h, New York at 300h, and Alexandria at 500h.
- **Chapters:** six chapters from The Room through Legacy.

Goal progress is derived from existing stats, so nothing is stored twice and nothing resets. When the current room goals are done, the next destinations and Legacy goals are already waiting. The last chapter is open ended.

The dashboard also shows interruptions: today's count, the top cause in the last week, average focus before the first interruption, and the longest stretch. Interruptions are recorded when you pause, stop early, or leave the browser tab for 15 seconds or more during a focus session. A small check-in lets you name the cause, or skip it.

## Distraction Tracker

Pauses, early stops, and tab absences are stored under `optima-interruptions`. Each event keeps the time, focused minutes before the interruption, the optional reason, and any linked tasks. Break sessions are never tracked, and switching between World, Pomodoro, Calendar, and Journal does not count because the browser tab stays visible. Everything stays local, and the data is included in exports.

## Daily Journal

The Journal tab captures one entry per day. Each entry has three prompts, a free note, and a mood check. Changes save as you type. A daily thought rotates by date, and each entry shows that day's focus minutes, sessions, and completed tasks. Past entries are listed on the left on desktop and in a scrolling row on mobile. Journal data is stored under `optima-journal` and included in exports.

The "What should you focus on tomorrow?" prompt has an **Add to tomorrow's tasks** button. It creates a scheduled task for the next day and avoids duplicates.

## Sound Studio

The sound button next to the app title opens a mixer available in every view. It has four synthesized channels: rain, wind, fireplace, and waves. Each channel has its own volume, with a master volume and presets for a rainy window, a cozy fire, the ocean, and a focus hum.

Everything is generated with the Web Audio API. There are no audio files, no streaming, and no network requests. The mix is saved under `optima-sound` and included in backups. Sound never autoplays after a reload; press Start ambience to resume.

## Data

All data lives in the browser's `localStorage`. Each browser and device keeps its own copy of your tasks, settings, history, journal, interruptions, sound mix, and room decor. Clearing site data removes it. Use Export in Insights to save a backup and Import to restore it on another device.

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
