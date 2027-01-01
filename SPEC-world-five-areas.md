# Spec: Optima World and Five Areas

> Note: The My Room and Room Decor details below describe the earlier iteration. The Focus Room redesign in `SPEC-world-focus-room.md` supersedes them with six themes, a customisable character, a coin shop and inventory, and interactive hotspots. The five-area hub, My Garden, My World, Achievement Cabinet, and My Library remain as described here.

## Objective

Turn the World tab into a place users look forward to opening. The World becomes a hub of five areas that mirror real progress already stored in the app:

1. **My Room:** a cosy workspace with a character, furniture, wallpapers, books, plants, weather effects, and today's tasks on the desk.
2. **My Garden:** the signature year-in-growth view, where twelve monthly plots show how the year has grown, plus a collectible plant collection.
3. **My World:** chapters, destinations, postcards, milestones, and seasonal exploration.
4. **Achievement Cabinet:** the full badge collection presented as a dedicated area.
5. **My Library:** letters to the future, journal memories, favourite quotes, and personal milestones.

The world reflects effort without punishment. Nothing resets, nothing dies, and no progress is lost. There is no shop, currency, loot box, or purchase flow.

## Assumptions

1. The app stays local-first with no new dependencies, backend, or authentication.
2. Growth comes from existing data: focus history, tasks, journal entries, planner goals, achievements, journey stats, letters, and affirmation favourites.
3. The app has no habit tracker yet. Garden growth uses focus minutes, active days, completed tasks, and journal entries. Planner goals and milestones are used in My Library and Cabinet context.
4. No currency, coins, purchases, loot boxes, or obligation-driven daily quests are added. Existing levels, XP, unlocks, and achievements stay derived from real data.
5. Existing storage keys stay. `optima-decor` gains `desk` and `ambience` fields with backward-compatible defaults. No other new storage key is introduced.
6. Existing Journal Time Capsule and affirmation favourite data are reused by My Library. Existing Planner v2 goals and reviews are reused for personal milestones and library counts.
7. Existing World features remain available: room scene, room decor, weekly review, focus dashboard and heatmap, journey chapters and destinations, and Achievement Cabinet badges.
8. Desktop and mobile widths must both feel designed. Room and garden illustrations are SVG and CSS, with accessible text alternatives.

## Tech Stack

- Next.js 16.1.7 app router, static export.
- React 19.2.3 with TypeScript strict mode.
- Tailwind CSS v4 and existing CSS tokens.
- Framer Motion for existing modal motion.
- Lucide React icons.
- Existing `optima-decor`, `optima-history`, `optima-tasks`, `optima-journal`, `optima-planner`, `optima-achievements`, `optima-weekly-reviews`, `optima-time-capsules`, and `optima-affirmations` data.
- No new packages.

## Commands

```bash
npm run dev
./node_modules/.bin/tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Data and Helpers

### Decor extensions

`src/lib/decor.ts`:

- `DecorSlot` adds `desk`.
- `DecorSettings` adds `desk: string` and `ambience: Ambience`.
- `Ambience = 'auto' | 'clear' | 'rain' | 'petals' | 'leaves' | 'snow' | 'fireflies'`.
- Four desk items: Oak (always), Walnut (level 3), White studio (level 5), Midnight (level 7).
- `AMBIENCE_OPTIONS` controls room window effects: Auto follows the season, Clear has no particles, Rain, Petals, Leaves, Snow, and Fireflies.
- Existing saved decor without `desk` or `ambience` loads defaults `oak` and `auto`.
- Decor remains included in backups under `optima-decor`.

### World helpers

`src/lib/world.ts`:

- `loadJournalMemories()` returns recent journal memories with date, mood, morning mood, and short excerpt from `optima-journal`.
- `loadCompletedPlannerGoals()` reads completed planner goals from `optima-planner` defensively for personal milestones.
- `loadPlannerGoalSummary()` returns active and completed goal counts and latest completed goals.
- `countFavoriteQuotes()` reads saved affirmation favourites.

### Garden helpers

`src/lib/worldGarden.ts`:

- `buildGardenMonths(history, focusMinutes, journalMemories, year, now)` returns twelve month entries with:
  - focus minutes, active days, completed tasks, journal entries
  - growth score: active days x 2 + floor(focus minutes / 30) + completed tasks + journal entries x 2
  - growth stage from score thresholds: 0 bare, 1 sprout at 1+, 2 leafy at 8+, 3 blooming at 18+, 4 flourishing at 32+, 5 tree at 50+
  - flowers: 0 below blooming, 1 at blooming, 2 at flourishing, 3 at tree
  - season per month, current month flag, future month flag
- Future months stay empty and show as waiting. Past months with no activity show quiet soil.
- `GARDEN_PLANTS` defines eight collectible plants with rules from `AchievementStats`:
  - Fern: one focus session
  - Daisy: three active days
  - Lavender: three journal entries
  - Sunflower: five lifetime focus hours
  - Ivy: ten completed tasks
  - Maple: fifteen lifetime focus hours
  - Cherry Blossom: seven-day focus streak
  - Oak: twenty-five lifetime focus hours
- `evaluateGardenPlants(stats)` returns unlock state and progress. All plants are derived; no garden storage key.

## World Hub

- The World tab becomes a five-area hub with a compact hero summary and an accessible area switcher.
- Hero shows lifetime focus minutes, current level, active days this week, and a short growth sentence.
- Area tabs: My Room, My Garden, My World, Achievement Cabinet, My Library.
- Default area: My Room.
- Area cards show an icon, area name, and a live status line (level, plant count, chapter, badges, memories).
- Switching areas updates content without a reload and scrolls to the top of the area content.
- New Achievement badges are marked seen when leaving the Achievement Cabinet area.
- Only implemented areas appear.

## My Room

- Upgraded cosy workspace SVG scene:
  - patterned wallpaper with wainscoting and trim
  - window with curtains, sky, sun or moon, clouds or stars, and seasonal/ambience weather particles inside a clipped glass area
  - wall art, string lights, shelf with selected shelf item, rug, potted main plant, desk with selected desk style, laptop screen showing today's tasks, keyboard, mouse, notebook, mug with steam, lamp glow, chair, and Momo in the room
  - desk styles change colors from the selected decor desk item
- Weather effects: rain streaks, snowflakes, petals, autumn leaves, fireflies, or none. Auto resolves to petals in spring, fireflies in summer, leaves in autumn, and snow in winter. Effects respect reduced motion.
- Desk task list: shows up to three incomplete tasks scheduled today or undated, plus count of remaining. Empty state: "A clear desk."
- Room footer keeps plant stage, minutes to next stage, level and XP bar, and Decorate button.
- Decorate panel adds Desk and Ambience tabs, keeps Wall (labeled Wallpaper), Rug, Lamp, Shelf, and Season tabs.
- Existing stats cards: Today, Tasks, This week, Lifetime.
- Weekly Review card stays in My Room with its existing modal.
- Quick actions stay: Write today's entry and Start focusing.

## My Garden

- Header: "My Garden" with year and a calm description of year growth.
- Year garden card:
  - 12 month plots as buttons in a responsive grid, each with a mini garden illustration, month label, minutes, stage, current-month highlight, selected state, and future/quiet styling.
  - Selected month detail panel with stage name, growth score, four stats (focus, active days, tasks, journal entries), progress toward next stage, and encouraging copy. Empty state explains one focus session plants the first sprout.
- Plant collection card:
  - eight collectible plant cards with mini SVG plants, name, description, unlock rule, collected state or progress bar.
  - collected count out of eight.
- Growth guide card explaining how focus minutes, active days, completed tasks, and journal entries feed the garden, and that missed days do not punish growth.
- Existing focus Dashboard and heatmap and interruptions remain inside My Garden below the garden sections.

## My World

- Header and scenic hero banner showing current chapter, season, lifetime focus, and unlocked postcards count.
- Chapters timeline: six chapters with reached/current/complete states and progress.
- Destinations: eight postcard cards using existing destination art, showing unlocked facts or hours to unlock with progress bar.
- Next milestones: up to four incomplete journey goals with progress.
- Season environment reflects current season selection from decor.
- Uses existing journey data helpers and stores nothing new.

## Achievement Cabinet

- Dedicated inline area instead of only a modal card.
- Shows collection progress, next badge card, category filters, and badge tiles with earned/new states and progress.
- Reuses the existing Achievement Cabinet content and achievement data.
- Footer explains badges derive from existing data and new badges are marked seen when leaving the cabinet.

## My Library

- Header: "My Library" with calm description.
- Letters section:
  - list letters from Time Capsule with sealed, ready, and opened states; delete action; open action for ready letters
  - compose form with optional title, message, and 7, 30, or 90 day unlock choices
  - saves to `optima-time-capsules`.
- Memories section:
  - recent journal memories with date, mood, excerpt, and Open Journal action.
  - empty state invites writing a first entry.
- Quotes section:
  - today's affirmation card with save/remove favourite action
  - saved favourite quotes list with remove action
  - saves to `optima-affirmations`.
- Milestones section:
  - summary stats: completed goals, journal memories, favourite quotes, letters
  - completed planner goals list with title, level/period, category when available
  - journey and achievement summary line (postcards unlocked, badges earned).

## Accessibility and Motion

- Area switcher and tabs use `role="tablist"` and `aria-selected`.
- Month plots are buttons with detailed accessible names and `aria-pressed`.
- Plant cards include text status, not color alone.
- Room SVG has a descriptive label including stage, season, Momo, and tasks on desk.
- Weather and plant animations respect `prefers-reduced-motion`.
- Focus rings stay visible; contrast remains readable in light and dark themes.
- No horizontal overflow at 320, 390, and 1280.

## Testing Strategy

- Type check with `tsc --noEmit`.
- Static build with `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`.
- ESLint has no new errors in changed or new files.
- Browser verification:
  - World hub renders five areas and switches between them.
  - My Room renders upgraded scene, weather, desk tasks, decor desk and ambience persistence.
  - My Garden renders 12 months, selects months, updates with seeded history, shows plant collection states.
  - My World renders chapters, postcards, and goals for empty and seeded data.
  - Achievement Cabinet shows earned and locked states and marks seen.
  - My Library creates, opens, and deletes letters; toggles favourite quotes; shows memories and completed goals.
  - No horizontal overflow at 320, 390, and 1280.
  - No console or hydration errors.
  - Existing Pomodoro, Calendar, Journal, Planner, and World flows still work.
  - Export includes updated decor fields because the existing key stays in `BACKUP_KEYS`.

## Boundaries

- Always: inspect existing features, preserve existing data, derive progress from real data, update README when behavior changes, respect accessibility and reduced motion.
- Ask first: adding dependencies, backend/auth, or a new persistence key beyond the decor extension.
- Never: shop, purchases, loot boxes, lost streaks, punitive mechanics, placeholder links to unbuilt areas, deploy unmerged work.

## Success Criteria

- World tab has five working areas in a polished hub.
- My Room is a rich workspace with weather, desk tasks, Momo, plant, shelf, rug, lamp, wallpaper, and desk customisation.
- My Garden shows twelve monthly growth plots and eight collectible plants from real data.
- My World shows chapters, postcards, and journey goals inline.
- Achievement Cabinet works inline with new/earned states.
- My Library manages letters, memories, favourite quotes, and personal milestones.
- Decor desk and ambience fields persist, normalize old data, and stay backup compatible.
- Build, type check, changed-file lint, browser checks, and widths pass.
- README and this spec match the shipped behavior.
