# Spec: Room Decor and Seasons

> Note: This spec covers the earlier room decor panel. It has been superseded by `SPEC-world-focus-room.md`, which adds themes, a customisable character, a coin shop, inventory, and interactive hotspots. Legacy `optima-decor` choices migrate into `optima-world`.

## Objective

Make the room yours. Add decoration slots for walls, rugs, lamps, and shelves, plus a window that follows the real season. Unlock items with progress you already earn: levels, active days, and journal entries. No shop, no currency, no random drops.

## Scope

In scope:

- A **Decorate** action in the room.
- Four decoration slots: wall, rug, lamp, shelf.
- Four items per slot, with one always free in each slot.
- Unlock rules based on level, active days, and journal entries.
- A window season that follows the real month, plus a manual override.
- A panel to browse, lock, unlock, and equip items.
- Choices saved under `optima-decor`.
- Choices included in export and import.
- Immediate room preview after closing the panel.

Out of scope:

- A shop, currency, purchases, or loot boxes.
- Free furniture placement or drag and drop.
- User-uploaded images.
- 3D rooms.
- Decor that changes stats or focus behavior.

## Unlock Rules

Stats come from existing data:

- **Level:** one level per 100 lifetime focus minutes.
- **Active days:** days with focus, counted across your lifetime.
- **Journal entries:** number of saved journal entries.

| Slot | Item | Unlock |
|---|---|---|
| Wall | Morning paper | Always |
| Wall | Warm clay | Level 2 |
| Wall | Sage studio | Level 4 |
| Wall | Midnight blue | Level 6 |
| Rug | Soft grey | Always |
| Rug | Sand | Level 3 |
| Rug | Moss | Level 5 |
| Rug | Dusk | Level 8 |
| Lamp | Paper lamp | Always |
| Lamp | Amber glow | 3 active days |
| Lamp | Mint glow | 7 active days |
| Lamp | Rose glow | 14 active days |
| Shelf | Books | Always |
| Shelf | Little plant | 1 journal entry |
| Shelf | Trophy | Level 5 |
| Shelf | Postcards | 5 journal entries |

Seasons: Auto, Spring, Summer, Autumn, Winter. All available.

If a saved item is no longer unlocked, the room falls back to the free item for that slot.

## Data

New localStorage key: `optima-decor`.

```ts
type DecorSettings = {
  wall: string;
  rug: string;
  lamp: string;
  shelf: string;
  season: 'auto' | 'spring' | 'summer' | 'autumn' | 'winter';
};
```

- Missing or invalid values fall back to defaults.
- The key is included in backups.
- Unlock state is derived, not stored, so it cannot drift.

## Experience

- A **Decorate** button in the room footer.
- A panel with tabs for Wall, Rug, Lamp, Shelf, and Season.
- Item cards show a color swatch, name, description, equipped state, and lock state.
- Locked cards show the requirement and cannot be selected.
- Season controls show Auto plus the four seasons. Auto follows the real month.
- Changes save immediately.
- The panel closes with a button, the overlay, or Escape.
- The room updates the wall colors, rug color, lamp glow, shelf objects, and window season.

## Visual Direction

- Walls: warm paper, clay, sage, and midnight. Each has light and dark values.
- Rugs: soft grey, sand, moss, and dusk.
- Lamps: warm paper, amber, mint, and rose glows on the desk.
- Shelves: books, plants, a trophy, and postcards.
- Seasons: spring petals, summer birds, autumn leaves, and winter snow inside the window. The sky shifts with the season during daylight.
- Keep the existing room style. Decor should feel like the same room, not a new skin.

## Accessibility

- The panel is a dialog with a clear label.
- Locked items are disabled and state the requirement in text.
- Equipped items are marked with text, not color alone.
- Season controls use pressed states.
- The room label remains descriptive.

## Success Criteria

- The Decorate button opens the panel from the World.
- Unlocked items can be equipped and persist after reload.
- Locked items cannot be equipped and show the requirement.
- The room changes wall, rug, lamp, and shelf visuals.
- The window shows the selected season; Auto follows the current month.
- Export includes `optima-decor` and import restores it.
- No horizontal overflow on mobile or desktop.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Focus Around the World.
2. Achievement Cabinet.
