# Spec: Mood History, Affirmations, and Gratitude

## Objective

Make the Journal useful across time, not only for today. Show how moods have moved over 7, 30, and 90 days, offer a gentle rotating affirmation with favourites, and add a small gratitude practice to the evening reflection.

## Scope

In scope:

- A mood history calendar with 7, 30, and 90 day ranges.
- Morning and evening mood display for each day.
- Selecting a mood day to open that Journal entry.
- A rotating daily affirmation with another-affirmation action.
- Saving and removing affirmation favourites, persisted on the device and included in backups.
- A gratitude card in End my day with up to three optional entries.
- Existing journal entries load without migration.

Out of scope:

- Graphs or trend lines beyond the calendar view.
- Custom affirmation writing.
- Mood reminders or notifications.
- Cross-device sync.
- Sharing affirmations.

## Mood history

- A card in the Journal main column shows **Mood history** and **How you've been feeling**.
- Range buttons: **7 days**, **30 days**, and **90 days**. The default is 30 days.
- The calendar is a seven-column UTC-day grid ending on today, padded with blanks so the first day lands under its weekday.
- Weekday headings use single letters: S M T W T F S.
- Each day cell is a button showing the day number and one or two mood emojis.
  - Morning mood renders first, evening mood second.
  - If only one mood exists, only that emoji renders.
  - The cell background uses the primary mood: evening mood when present, otherwise morning mood.
  - Empty days use the surface color and no emoji.
  - Today has a darker border.
  - The selected Journal date has an accent ring.
- The accessible label includes the short date and each logged mood, for example `Thu 24 Dec: morning Good, evening Great`, or `no mood logged`.
- Clicking a day sets the Journal date to that day.
- Range summary shows:
  - Logged days out of the selected range.
  - Average primary mood rounded to a mood label, or `No moods yet`.
- A legend lists Rough, Low, Okay, Good, Great with the same emoji.
- The range summary uses `aria-live="polite"`.
- The 7, 30, and 90 day views show exactly 7, 30, and 90 day cells.

## Affirmations

- A card after the active day section shows **Affirmation** and **A gentle reminder for today**.
- Fifteen local affirmations rotate by UTC day of year for the selected date.
- **Another** advances to the next affirmation for the selected date.
- **Save** toggles the current affirmation in favourites:
  - Save state uses `aria-pressed` and a filled heart.
  - The accessible label changes between Save affirmation to favourites and Remove affirmation from favourites.
- Saved favourites appear under **Saved favourites** as selectable chips. Selecting a chip shows that affirmation and marks the chip active.
- Saved favourite ids are stored under `optima-affirmations`.
- The key is added to backup export and import validation.
- Unknown or duplicate ids are ignored when loading.
- The default daily affirmation resets on reload; favourites persist.

## Gratitude moments

- A card in End my day shows **Gratitude moments** and asks "What are one to three things you're grateful for today?"
- Three optional text fields are labelled 1, 2, and 3 with accessible labels `Gratitude 1`, `Gratitude 2`, and `Gratitude 3`.
- Placeholders are `I'm grateful for...` and `One more thing...`.
- A note reads "One is enough. Three is plenty."
- Any combination of fields may be filled: one, two, or three.
- Values are stored in the journal entry as `gratitudes: [string, string, string]`.
- Existing entries without `gratitudes` normalize to three empty strings.
- An entry with only empty gratitudes and no other content is removed.

## Data

Journal entries in `optima-journal` gain:

```ts
gratitudes: string[]; // three slots
```

Affirmation favourites use a new key:

```ts
optima-affirmations: string[]; // affirmation ids
```

No other storage key is added. Export and import include `optima-affirmations`.

## Mobile layout

- The Journal grid columns use `min-w-0` so the entries sidebar cannot widen the page. Date chips scroll inside the sidebar.
- Mood history cells and range buttons fit at 320 px.
- The mood calendar stacks above its summary on narrow screens and sits beside it from the medium breakpoint.

## Testing

- Seed entries across 7, 30, 90, and 100 days with morning and evening moods.
- Confirm 30 day default, 30 cells, and `5 of 30 days`.
- Confirm dual mood labels and two emojis for a day with both check-ins.
- Switch to 7 and 90 days and confirm cell counts, summaries, and day inclusion.
- Click a mood day and confirm the Journal date changes.
- Start with no favourites; save two affirmations, select a saved chip, remove one, and reload.
- Confirm favourites persist and the remaining chip renders.
- In End my day, fill gratitudes 1 and 3, leave 2 empty, and reload.
- Confirm the values persist and remaining fields stay empty.
- Check 320 px, 390 px, and 1280 px for horizontal overflow.
- Confirm no hydration or console errors.
