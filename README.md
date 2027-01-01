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

- 2027 Digital Planner with a live dashboard, annual goals, categories, milestones, notes, and goal alignment
- Goal alignment: link tasks to annual goals and see open and completed linked task counts
- Optima World with five areas: My Room, My Garden, My World, Achievement Cabinet, and My Library
- Focus Room in My Room: a layered cosy workspace with six themes, a customisable character, a desk showing today's tasks, interactive bookshelf, plant, window, lamp, and pet, plus a coin shop and inventory with 55 decorations and pets
- Room themes: Cosy bedroom study, Minimalist workspace, Nature-inspired room, Modern creative studio, Library-inspired study, and Night-time workspace
- Character creator: skin tone, hairstyle, hair colour, outfits, accessories, shoes, expressions, and idle poses with session-aware room poses
- Points and rewards: focus sessions, tasks, journal entries, goals, and active days earn coins for decorations; streaks, weekly goals, completed goals, and monthly milestones unlock rare items and themes
- My Garden: a year-in-growth view with twelve monthly plots and eight collectible plants unlocked from real progress
- My World: chapters, goals, seasonal scenery, and eight destination postcards
- Achievement Cabinet with 25 badges for focus, consistency, reflection, tasks, destinations, and room unlocks
- My Library: letters to future you, journal memories, favourite quotes, and completed goal milestones
- Virtual Focus Companion: Momo focuses with you, names the linked task, and celebrates finished sessions
- Focus level, XP, today's stats, and a seven-day activity strip
- Productivity dashboard with a seven-day chart, best focus time, average session, and project split
- GitHub-style focus heatmap with hover tooltips, day breakdowns, and jumps to Calendar or Journal
- Distraction tracker for pauses, early stops, and time away, with optional reasons
- Phone reminders through ntfy that work when the app is closed
- Session check-in when a focus session ends, plus restore after a reload or away time
- Sound Studio with rain, wind, fireplace, and waves mixed locally
- Pomodoro timer with work, short break, and long break sessions
- Wall clock timer that catches up after computer sleep or a suspended tab
- Focus, short break, and long break minutes editable in settings
- Parallel Focus: link several tasks to one focus session and credit them all
- Focus stack: linked tasks move to the top together when a session starts
- Morning Setup: choose up to three tasks, set an intention, and start the first focus
- Session recap with focused minutes, linked tasks, and a short encouragement
- Optional auto-start for breaks and focus, both off by default
- Built-in timer alarm with sound, volume, vibration, browser alerts, and a stop screen
- Weekly review with focus stats, wins, adjustments, and next week priorities
- Completed tasks grouped at the bottom of the task list for the rest of the day
- Task focus time: completed tasks record how many focused minutes they took
- Log a past task with a date, start time, and finish time
- Subtasks with progress, add, complete, and remove controls
- Unfinished scheduled tasks roll over to today
- Drag tasks to reorder them, saved across reloads
- Task list with priorities, estimates, and completion tracking
- Recurring tasks for daily, weekly, and selected days
- Task templates for repeatable work
- Project goals with progress tracking
- Calendar view for planning and reviewing sessions
- Task sync between Pomodoro and Calendar, with undated tasks shown on today
- Daily Journal with Start my day and End my day sections
- Start my day: rotating reflection question, mood check-in, intention, three priorities with Add a task, promise, and something to look forward to
- End my day: evening reflection prompts, gratitude moments, free note, mood, and tomorrow's task
- Mood history calendar for the last 7, 30, or 90 days, with morning and evening moods
- Rotating affirmations with saved favourites
- Daily thought and a stats snapshot for the selected day
- Turn tomorrow's journal focus into a scheduled task
- Time Capsule letters that unlock after 7, 30, or 90 days
- Past journal entries you can reopen and edit
- Session log in Insights with time, duration, and linked tasks
- JSON export and import for backing up or moving your data
- Dark mode

## 2027 Digital Planner

The Planner tab is the 2027 Digital Planner. It has Dashboard, Plan, Reviews, and Categories sections:

- **Dashboard:** welcome and current date; active goal summary; overall progress ring; status and category progress bars; active goals; upcoming deadlines and milestones; today's priorities from existing tasks; upcoming tasks; recent journal reflections; goal alignment summary; and quick actions to add a goal, add a task, or open Journal, Calendar, and Pomodoro.
- **Plan:** Annual, Quarterly, Monthly, Weekly, and Today tabs with period navigation. Each tab shows goals for the selected level and period with search, category and status filters, sorting, and Add goal prefilled for that period. Monthly shows dated tasks, Weekly shows Monday to Sunday day groups with add task for each day, and Today shows the day's tasks with a link to Journal. The Annual tab has an Archived toggle with restore and delete actions.
- **Reviews:** Daily, Weekly, Monthly, Quarterly, and Yearly tabs with period navigation. Each review shows a live snapshot of goals in the period, completed and open tasks, falling-behind goals, overdue milestones, and progress updates. Daily reviews also show the day's Journal mood and excerpt with a link to open the Journal. Missing reviews start from auto-drafted wins, blockers, and next-period priorities that stay editable. Saving stores one review per cadence and period, and saved reviews appear in a history list.
- **Categories:** twelve default categories with custom add, edit, and delete. Each category has its own goal view with milestones, deadlines, and progress. Deleting a category moves its goals to another category.

Goals cascade from annual to quarterly, monthly, weekly, and daily. Each goal can link to a parent goal one level above, choose its period, set start and end dates, explain why it matters, and track a target label plus a numeric target with current value and unit. Progress can come from manual updates, milestones, a measurable target, or child goal rollups. Progress updates keep timestamped history and can update manual progress or metric current values. Goals that fall at least 15 percentage points behind expected time progress show a falling-behind badge, and completed goals can be archived and restored.

Task alignment works across all goal levels: adding a task from Plan or a goal detail links it to a goal, and goal details can link or unlink existing tasks. Tasks stay in `optima-tasks`, so Planner additions appear in Pomodoro and Calendar.

Planner data, including goals and saved reviews, is stored under `optima-planner` version 2 and included in backups. Existing version 1 planner data migrates when loaded. The app remains local-first: no Supabase project, database, or authentication exists, so accounts and cross-device sync are not active yet. A free backend choice and credentials are needed before sync can be added.

## Your Little World

The World tab is a five-area hub for your little world: My Room, My Garden, My World, Achievement Cabinet, and My Library. The header shows lifetime focus, level and XP, current stage, and season. Other areas read the same history as Insights, so nothing is stored twice.

### My Room

My Room is the Focus Room, a layered SVG workspace designed to feel like a personal sanctuary. It has a bookshelf full of books, a large window with curtains and selectable views, a desk with a laptop showing today's tasks, books, stationery, a mug with steam, a glowing lamp, a comfortable chair, wall art, rugs, seasonal decorations, potted plants, a pet on the rug, and your character sitting at the desk.

**Six room themes** change the walls, floor, window mood, light, and built-in details:

- **Cosy bedroom study:** warm cream, clay, honey wood, and amber lamplight.
- **Minimalist workspace:** off-white walls, pale wood, clean space, and quiet light.
- **Nature-inspired room:** sage walls, garden views, and extra leafy details.
- **Modern creative studio:** terracotta and cream with a gallery feel. Unlocks at a monthly milestone.
- **Library-inspired study:** deep green walls, dark wood, and bookshelf details. Unlocks after two completed goals.
- **Night-time workspace:** navy walls, starry moonlight, and a warm desk globe lamp. Unlocks at level 6.

Nature unlocks at level 3, while Cosy and Minimalist are open from the start.

**Your character** represents you in the room. Customise skin tone, hairstyle, hair colour, outfit, accessories, shoes, expression, and idle pose. The character sits at the desk during focus sessions, relaxes or reads during breaks, and celebrates finished sessions. Click the character in the room for quick pose changes and a shortcut to the Avatar tab.

**The room reacts to your progress.** The main plant grows through Seedling, Sprout, Sapling, Blooming, Flourishing, and Tree stages from lifetime focus minutes. Every 100 focus minutes adds a level and XP. The laptop screen and desk card show today's incomplete tasks. Focus sessions, completed tasks, journal entries, completed goals, and active days earn coins. Coins are spent in the Room Shop on wallpaper, rugs, desks, lighting, shelf objects, plants, wall art, curtains, pets, and seasonal decorations. Streaks, weekly goals, completed goals, and monthly milestones unlock rare reward items. Progress never decreases and nothing is lost for a missed day.

**Shop, inventory, and preview.** The floating dock has Customise, Shop, Inventory, Cabinet, and Focus actions. The customisation panel includes Themes, Shop, Inventory, and Avatar tabs. Tap any item to preview it live in the room behind the panel, then equip owned items or buy new ones with coins. Everything saves under `optima-world`, survives reloads, and is included in backups. Existing `optima-decor` choices migrate automatically on first load.

**Interactive details.** Click the bookshelf for recent library memories, click the window to change the view, day or night light, season, and weather, click the plant for growth progress, click the lamp to toggle the glow, click the pet to switch between owned pets, and click the laptop for today's tasks. Everything works by keyboard and touch.

Momo lives in the room and in the timer. When no session is running, Momo waits. During focus, Momo focuses with you and names the linked task when there is one. During breaks, Momo is on a break with you. When a focus session finishes, Momo celebrates with arms up and sparkles for five seconds. The timer publishes an ephemeral `optima-timer-state` key so the room stays in sync. It is not part of backups.

Below the room, the same today, tasks, week, and lifetime stats appear with the Weekly Review card.

Starting or resuming a session moves the linked tasks to the top of the task list. If two or more are linked, they sit together under a **Focus stack** label with a count. The order is saved with the task list, and dragging still works.

### My Garden

My Garden is the year-in-growth view. Twelve monthly plots show how each month of the current year has grown from focus minutes, active days, completed tasks, and journal entries. Each plot moves through Quiet soil, First sprout, Leafy growth, In bloom, Flourishing, and Garden tree stages. Future months wait their turn, and resting months keep their soil without losing anything.

Select a month to see its stage, growth points, focus minutes, active days, tasks, journal entries, and progress to the next stage. The plant collection shows eight plants unlocked from real progress: Fern, Daisy, Lavender, Sunflower, Ivy, Maple, Cherry Blossom, and Oak. One focused session grows the first sprout, and the garden only adds up.

The focus Dashboard lives below the garden: seven-day chart, best focus time, average session length, project split, year-long heatmap, and interruptions. Hover or focus a heatmap square to see the exact date, focused time, and completed sessions. Click a square to open that day's breakdown with completed tasks and sessions, then jump to the same date in Calendar or Journal. The heatmap scrolls sideways on small screens.

Interruptions show today's count, the top cause in the last week, average focus before the first interruption, and the longest stretch. Interruptions are recorded when you pause, stop early, or leave the browser tab for 15 seconds or more during a focus session. A small check-in lets you name the cause, or skip it. The quick check-in only appears when no task is selected and no focus or break timer is running. The interruption is still recorded when the check-in stays hidden.

### My World

My World shows the current chapter with a seasonal scenery banner, the six-chapter timeline from The Room through Legacy, and eight destination postcards unlocked by lifetime focus hours: Paris at 25h, Tokyo at 50h, Iceland at 75h, Switzerland at 100h, Kyoto at 150h, Lisbon at 200h, New York at 300h, and Alexandria at 500h. Next milestones show the upcoming journey goals with progress. Goal progress is derived from existing stats, so nothing is stored twice and nothing resets.

### My Library

My Library gathers letters, memories, quotes, and milestones:

- **Time capsules:** write letters to future you, seal them for 7, 30, or 90 days, open ready letters, and read opened letters. Letters use the same `optima-time-capsules` storage as the Journal Time Capsule.
- **Journal memories:** recent entries with date, mood, excerpt, and a link to open that date in the Journal.
- **Favourite quotes:** today's affirmation with save and remove controls plus saved favourite quotes, using `optima-affirmations`.
- **Personal milestones:** completed Planner goals with level, period, category, and milestone counts, plus counts for badges, postcards, journal memories, and saved planner reviews.

## Morning Setup

When no session is running, the Pomodoro view starts with a Morning Setup card. Pick up to three incomplete tasks, write a short intention, and start focus. The planned tasks become the selected tasks for the timer. The plan is saved under `optima-morning` for the day and included in backups. A new day starts with a fresh card.

Completed tasks collect at the bottom of the main task list with a Completed label. Incomplete tasks keep their order and drag behavior, and the completed group stays below them. A completed task stays there for the rest of the day. When the day changes, completed tasks from earlier days leave the main list, even while the app stays open. The task records stay in the Schedule and Calendar, and their focus history stays in Insights.

## Session Recap

After a focus session, a small recap card shows the focus minutes, linked tasks, and a short encouragement. It is passive, not a check-in, and can be dismissed. Starting a new focus or break clears it. The recap is not stored, so a reload does not bring it back; the session remains in Insights.

## Auto-start

Settings has two optional switches: Auto-start breaks and Auto-start focus. Both are off by default. Auto-start breaks starts a short break when a focus session finishes. Auto-start focus starts focus when a break finishes. The next session keeps the same selected tasks and schedules its phone reminder.

Auto-start runs only while the tab is visible and the settings dialog is closed. It does not run after a skip or when an already-ended session is restored after reopening the app. Starting the next timer immediately clears the recap and check-in cards, because a timer is already running. The switches are saved in `optima-settings` and included in backups.

## Timer Alarm

The alarm is on by default and lives under Settings, Alarm. When a focus or break timer finishes, the app plays a synthesized three-tone alarm, vibrates if the device supports it, and shows a full-screen Stop alarm card on top of any view. The sound repeats for up to 30 seconds. Stop alarm clears the sound, vibration, and card. After the sound finishes on its own, the button reads Dismiss alarm.

The alarm uses the Web Audio API, so there are no audio files, streaming, or network requests. Audio is unlocked when you start a timer or first interact with the page. Settings control the alarm switch, volume, vibration, and Test alarm. Browser alerts request system notification permission from the Allow button and show Focus complete or Break complete while the app is open. Browser notifications are skipped while phone reminders are on to avoid duplicates; the built-in alarm and in-app check-in still run.

The alarm rings on any device where the app is open in a browser. Browsers may pause scripts when the device is locked, asleep, or closed, so ntfy phone reminders remain the way to get an alert when the app is not open. Alarm settings live in `optima-settings` and are included in backups.

## Weekly Review

The World shows a Weekly Review card in My Room for the current Monday to Sunday. It shows focus time, sessions, completed tasks, active days, interruptions, top project, best day, and the difference from last week.

Open the card to save what went well, what should carry forward, one change for next week, and the next week's top priorities. The current week can be edited. Reviews are stored under `optima-weekly-reviews` and included in backups.

## Achievement Cabinet

The Achievement Cabinet is a dedicated area in the World. It shows how many of the 25 badges you have earned, the next badge, category filters, progress on locked badges, and new tags.

Badges are derived from data you already have. Nothing is stored twice and nothing resets. The collection covers focus sessions and hours, active days and streaks, journal entries, completed tasks, destinations, decor unlocks, and long sessions. Room badges track the classic decor set, so a new room starts at 5 of 20 items.

New badges are marked seen when you leave the cabinet area. The seen ids are saved under `optima-achievements` and included in backups. The badges themselves do not depend on this key.

## Task Focus Time

When you tick a task done, the app records the focused minutes behind it. It adds the minutes from earlier sessions where the task was linked to the elapsed time of the current focus session. The total appears on the completed task and in the Insights completed task list.

Pauses do not add wall-clock time; only the focus timer's elapsed time counts. With Parallel Focus, a shared focus block can count toward each linked task. A task completed with no linked focus shows no time. The value lives inside the existing task and history records, so there is no new storage key.

## Subtasks

A task can hold a checklist of smaller steps. The task card shows progress such as `2/3 steps`; expand it to add, complete, or remove steps. Completing the parent task marks every step complete. Recurring task copies keep the steps but reset them to incomplete with new ids.

Steps stop their clicks from changing the task selection. They live inside `optima-tasks`, so there is no new storage key.

## Calendar Task Sync

Tasks added in Pomodoro default to today's date, so they appear on today's Calendar. The date can still be cleared. Tasks without a date also appear on today's Calendar with an **Unscheduled** label and remain visible there until they are given a date.

Pomodoro, Calendar, and Journal share `optima-tasks` and listen for task changes. Adding, editing, deleting, completing, rolling over, or logging a task in one view reloads the others. A save skips the write and event when the list already matches, which prevents two views from overwriting each other or looping. Calendar completion records `completedAt` so the task stays in today's completed group in Pomodoro. Existing undated tasks are not rewritten.

## Task Rollover

Tasks scheduled for a past day that are still incomplete move to today when the app loads. Completed tasks, future tasks, and tasks without a date keep their scheduled date. The scheduled time, repeat settings, pomodoro counts, and focused time are kept, and reminders are eligible again on the new day.

Completed tasks from a previous day do not stay in the main Pomodoro list. The list shows only tasks completed today. The records remain in the Schedule, Calendar, and focus history, so the work is still visible after the list clears.

The Pomodoro also checks for a date change while it stays open, so the task list rolls over after midnight. There is no new storage key; the task's existing scheduled date is updated.

## Logging Past Tasks

If you finish something without the timer, use **Log past** in the Tasks header. Pause any running timer first. Choose an existing incomplete task or type a new one, then set the date, start time, and finish time. The difference becomes the task's focused time.

The task is marked complete and a manual session is added to Insights for that date. Manual sessions count in focus stats, the dashboard, the heatmap, weekly reviews, and achievements, and they carry a Manual tag. A recurring task creates its next copy. A past log leaves today's main list but stays in Schedule, Calendar, and Insights.

## Distraction Tracker

Pauses, early stops, and tab absences are stored under `optima-interruptions`. Each event keeps the time, focused minutes before the interruption, the optional reason, and any linked tasks. Break sessions are never tracked, and switching between World, Pomodoro, Calendar, and Journal does not count because the browser tab stays visible. Everything stays local, and the data is included in exports.

## Daily Journal

The Journal has two sections: **Start my day** and **End my day**. Start my day is the default before local noon; End my day is the default after noon, and you can switch at any time.

Start my day includes a rotating reflection question with **Another question**, a morning mood check-in, an intention field, up to three priorities from today's incomplete tasks with an **Add a task** field, a promise to myself, and something to look forward to. Adding a task creates a real task for today and selects it while there is room. Today's intention and priorities share `optima-morning` with Morning Setup in Pomodoro: Journal edits update the Pomodoro plan, and a newer saved Morning Setup plan loads into today's Journal entry.

End my day keeps the accomplished, improve, and tomorrow prompts, the free note, and the evening mood check. The "What should you focus on tomorrow?" prompt has an **Add to tomorrow's tasks** button. It creates a scheduled task for the next day and avoids duplicates.

Mood history shows a calendar of the last 7, 30, or 90 days. Each day shows morning and evening moods, and selecting a day opens that Journal entry. The summary shows how many days were logged and the average mood for the range.

An affirmation card rotates a reminder by date. **Another** moves to the next one, and **Save** stores favourites on the device so they can be picked again later. Favourites live under `optima-affirmations` and are included in backups. A **Gratitude moments** card in End my day has three optional fields for one to three things you are grateful for.

Changes save as you type. A daily thought rotates by date, and each entry shows that day's focus minutes, sessions, and completed tasks. Past entries are listed on the left on desktop and in a scrolling row on mobile. Journal data is stored under `optima-journal` and included in exports.

## Time Capsule

The Journal has a Time Capsule for letters to your future self, and My Library in the World reads and writes the same letters. Write a title and message, then seal it for 7, 30, or 90 days. Sealed letters show their unlock date and keep the message out of the page until it can be opened. Opened letters stay readable, and you can delete a letter at any time. Time Capsule data is stored under `optima-time-capsules` and included in exports.

## Sound Studio

The sound button next to the app title opens a mixer available in every view. It has four synthesized channels: rain, wind, fireplace, and waves. Each channel has its own volume, with a master volume and presets for a rainy window, a cozy fire, the ocean, and a focus hum.

Everything is generated with the Web Audio API. There are no audio files, no streaming, and no network requests. The mix is saved under `optima-sound` and included in backups. Sound never autoplays after a reload; press Start ambience to resume.

## Phone Reminders and Check-ins

The bell next to the timer opens phone notifications. Press **Set up phone notifications** to generate a private topic, then install the free [ntfy](https://ntfy.sh/) app on your phone and subscribe to that topic. Press **Send test** to confirm the connection. The topic works like a password, so do not share it. Task names are left out of messages unless you turn on **Include linked task names**.

Reminders are scheduled when a focus or break session starts, rescheduled when you resume, and cancelled when you pause, skip, reset, or change the timer. They are delivered by ntfy.sh even if the browser is closed. The app needs no backend, and the topic is generated locally. When phone reminders are on, the in-app browser notification is skipped to avoid duplicates; the built-in timer alarm and check-in still run.

A running session is saved under `optima-active-session`. If you reload or reopen the app while the session is still running, the timer resumes from the saved end time. If it has already ended, the session is recorded, the linked task is credited once, and a check-in asks what you did next. The same check-in appears when a focus session ends while you are away, but only when no task is selected and no timer is running. The check-in also survives a reload under `optima-pending-review`, so it is still there when you come back. Answers are stored on the session and shown in Insights.

The countdown follows the clock, not a tick counter. If the computer sleeps or the tab is suspended, the next tick catches up. A session that ended during sleep is recorded at its scheduled end and opens the check-in, not at the moment the screen wakes.

If phone reminders are off and browser alerts are allowed, the browser notification still appears when a session ends and the browser is open. The check-in choices are **Kept going**, **Next task**, **Took a break**, **Pulled away**, and **Done for now**. They describe what happened after the session, separate from interruption reasons.

Phone reminder settings are saved under `optima-phone-notifications` and included in backups. The active session and pending check-in are temporary state and are not backed up.

## Data

All data lives in the browser's `localStorage`. Each browser and device keeps its own copy of your tasks, settings, history, journal, affirmation favourites, planner data, interruptions, sound mix, Focus Room state (theme, character, equipped items, purchases, and coin spending under `optima-world`), legacy `optima-decor` data, phone reminder settings, achievement seen ids, morning plan, weekly reviews, and time capsules. The Garden, World map, Achievement Cabinet, and Library milestones derive their progress from this existing data rather than storing new keys; Room coins are derived from real activity minus coins spent. Clearing site data removes it. Use Export in Insights to save a backup and Import to restore it on another device.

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
