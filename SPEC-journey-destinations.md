# Spec: Journey and Destinations

## Objective

Make progress continue after the first room goals are complete. Chapter 1 ends at 25 hours, but the Journey keeps showing the next goals, the next destination, and a long-term path. Nothing resets.

## Scope

In scope:

- A Journey card in the World with the current chapter, next destination, and three active goals.
- A Journey panel with Goals, Destinations, and Chapters tabs.
- Six chapters from The Room through Legacy.
- Sixteen room goals across plant stages, decor levels, active days, and journal entries.
- Four Legacy goals for the long term.
- Eight destination postcards unlocked by lifetime focus hours.
- Postcard art, taglines, and three facts per destination.
- Lifetime active-day counting for decor and Journey unlocks, so lamps do not relock.
- No new storage key. Everything is derived from existing history, settings, tasks, and journal.

Out of scope:

- Real travel booking, maps, or external content.
- AI-generated goals.
- A shop or purchases.
- Achievements. See `SPEC-achievement-cabinet.md`.
- Destination-specific room scenes beyond the postcard art.

## Chapters

| Chapter | Range | Theme |
|---|---|---|
| 1. The Room | 0 to 25h | The plant, Momo, first decor |
| 2. The Window | 25 to 50h | First postcards |
| 3. The Studio | 50 to 100h | Deeper work, two more journeys |
| 4. The Garden | 100 to 200h | A longer horizon |
| 5. The World | 200 to 500h | The distant map |
| 6. Legacy | 500h and beyond | Mastery goals |

## Destinations

| Destination | Hours |
|---|---|
| Paris | 25 |
| Tokyo | 50 |
| Iceland | 75 |
| Switzerland | 100 |
| Kyoto | 150 |
| Lisbon | 200 |
| New York | 300 |
| Alexandria | 500 |

Each destination has a simple SVG postcard, a tagline, and three facts. Locked cards show the remaining time.

## Goals

Room goals: 16 goals covering the plant stages, decor levels, active days, and journal entries. Each goal shows a reward that already exists in the room.

Legacy goals: 750 hours, 1,000 hours, 365 active days, and 100 journal entries. These are long-term goals that keep the Journey open ended.

The card shows the next three incomplete goals, sorted by a curated order. When the room goals are complete, destination goals and Legacy goals fill the list.

## No Reset

- Lifetime minutes, level, plant, active days, journal entries, and completed goals never reset.
- Decor and lamp unlocks use lifetime active days.
- Clearing site data still resets everything. Export and import restore it.
- New content adds goals without removing old progress.

## Accessibility

- The Journey card and panel use real text and progress values.
- Locked destinations state the remaining time in text.
- Tabs use pressed states.
- The panel closes with a button, the overlay, or Escape.

## Success Criteria

- The Journey card shows the current chapter, next destination, and three goals.
- The panel shows all room goals, Legacy goals, eight destinations, and six chapters.
- Completed goals show a check and "Complete".
- Crossing 25 hours moves the card to Chapter 2 and unlocks Paris.
- The next destination updates to Tokyo with the correct remaining time.
- No horizontal overflow on mobile or desktop.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Achievement Cabinet. Done. See `SPEC-achievement-cabinet.md`.
2. Daily Loop: Morning Setup done in `SPEC-morning-setup.md`; Session Recap done in `SPEC-session-recap.md`; Weekly Review done in `SPEC-weekly-review.md`.
3. Utility and Portfolio: PWA, calendar time blocks, export formats, share cards.
