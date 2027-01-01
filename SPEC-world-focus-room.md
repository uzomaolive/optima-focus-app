# Spec: Focus Room Redesign

This spec supersedes the My Room and Room Decor sections in `SPEC-world-five-areas.md` with a richer, more realistic Focus Room experience.

## Objective

Make My Room in the World tab feel like a personal virtual sanctuary: a cosy, layered room with customisable themes, a friendly user character, a points shop, an inventory, interactive details, and visible progress. The experience should stay local-first and preserve existing focus, journal, planner, achievement, weekly review, and backup behavior.

## Design Direction

- Warm, cohesive illustrated room built from layered SVG with gradients, shadows, textures, depth, and lighting.
- Six complete themes: Cosy bedroom study, Minimalist workspace, Nature-inspired room, Modern creative studio, Library-inspired study, and Night-time workspace.
- A character that looks friendly and adult enough to belong in the room, with customisable skin tone, hairstyle, hair colour, outfit, accessories, shoes, expression, and idle pose.
- Discreet floating controls inside the room: profile chip, coin balance, and a bottom dock for Customise, Shop, Inventory, Cabinet, and Focus.
- Interactive hotspots over the bookshelf, window, plant, character, laptop, lamp, and pet. Each opens a compact contextual card instead of scattering buttons across the room.

## Data Model

New localStorage key: `optima-world` (version 1). Added to backup export and import validation.

```ts
type WorldState = {
  version: 1;
  theme: ThemeId;
  windowView: 'garden' | 'city' | 'forest' | 'lake' | 'mountains';
  timeOfDay: 'auto' | 'day' | 'night';
  season: 'auto' | 'spring' | 'summer' | 'autumn' | 'winter';
  ambience: 'auto' | 'clear' | 'rain' | 'petals' | 'leaves' | 'snow' | 'fireflies';
  lampOn: boolean;
  equip: Record<ItemCategory, string>;
  purchased: string[];
  spentCoins: number;
  avatar: AvatarProfile;
};
```

- Categories: wallpaper, rug, desk, lighting, shelf, plant, art, curtain, pet, seasonal.
- Existing `optima-decor` data migrates on first load into `optima-world`, preserving equipped wall, rug, desk, lamp, shelf, season, and ambience. Migrated equipped items are added to `purchased` so they stay owned.
- Coins are not stored as a balance. `coinsEarned` is derived from focus sessions, completed tasks, journal entries, completed planner goals, and active days. Balance is `coinsEarned - spentCoins`.
- Themes unlock from progression: Cosy and Minimalist are open from the start, Nature unlocks at level 3, Creative Studio unlocks from a monthly milestone (10 active days in a month or a completed monthly goal), Library unlocks after two completed goals, and Night unlocks at level 6.
- Items are owned when free, unlocked by progression, or purchased with coins. Rare items unlock from streaks, weekly goals, completed goals, monthly milestones, journal entries, active days, or level.
- `optima-world` is normalized defensively and falls back to defaults.

## Room Scene

- Full-width responsive SVG room scene with a layered back wall, texture and trim, wooden floor, large window, curtains, bookshelf filled with generated book rows, gallery wall art, seasonal decorations, rug, framed desk, laptop screen listing today's tasks, notebook, books, mug with steam, lamp with glow, desk chair, character, main growth plant tied to lifetime focus stage and streak flowers, and a pet on the rug.
- Window renders day/night sky, sun/moon, clouds/stars, weather particles, and a selectable view (Garden, City lights, Forest, Quiet lake, Mountains).
- Theme palettes change wall, floor, trim, sky, outside scenery, lighting, texture, and built-in theme touches.
- Lighting reacts to day/night, lamp toggle, and equipped lamp style.
- Plant sways gently; weather animations respect `prefers-reduced-motion`.

## Character

- Layered SVG character with five skin tones, six hairstyles, six hair colours, five outfits, four accessories, four shoes, five expressions, and three idle poses.
- Poses respond to the focus session state: desk pose while focusing, relaxing pose during breaks, celebrating pose when a session finishes, and the selected idle pose otherwise.
- Character animations: gentle breathing, reading sway, celebration bounce, with reduced motion support.
- Character is clickable for pose changes, a short greeting, and direct access to avatar customisation.
- Character appears in the room, in the HUD profile chip, and in the Avatar studio preview.

## Points, Shop, and Inventory

- Frontend-only points system: coins are derived from real activity and spent only inside the room shop. No purchases, real money, loot boxes, or backend.
- Shop tab lists all decoration items by category with preview, owned, equipped, purchasable, and reward states.
- Inventory tab lists owned items for equipping.
- Tapping an item previews it in the live room behind the panel. Equipping applies it immediately; buying spends coins, adds the item to `purchased`, and equips it.
- Panel tabs: Themes, Shop, Inventory, Avatar.
- All customisation and purchases save immediately to `optima-world` and survive reloads.

## Interactive Details

- Bookshelf: shows current shelf style, collected shelf styles, recent library memories, and Open My Library.
- Window: select outside view, auto/day/night light, season, and weather.
- Plant: shows growth stage, minutes to next stage, water action feedback, and Visit My Garden.
- Character: pose buttons and Customise character.
- Laptop: today's tasks and Open Pomodoro.
- Lamp: toggles lamp glow.
- Pet: pet message, owned pet switcher, and More pets in the shop.

## Components

- `src/lib/worldRoom.ts`: types, themes, items, avatar options, progress and coin derivation, unlock checks, purchase and equip helpers, state normalization, legacy migration, load/save.
- `src/components/world/WorldCharacter.tsx`: customisable character SVG and animations.
- `src/components/world/RoomScene.tsx`: layered room scene and all visual item variants.
- `src/components/world/FocusRoom.tsx`: state, HUD, hotspots, contextual cards, dock, and studio panel wiring.
- `src/components/world/WorldStudioPanel.tsx`: Themes, Shop, Inventory, and Avatar tabs with live preview.
- `src/components/World.tsx`: keeps the five-area World hub; My Room now renders FocusRoom.
- `src/components/Pomodoro.tsx`: adds `optima-world` to backup keys and import validation.

## Testing

- `./node_modules/.bin/tsc --noEmit`
- `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- ESLint clean on changed and new files.
- Browser checks: room renders in all themes, character customisation updates and persists, shop purchase deducts coins and equips item, inventory equips owned items, preview updates room and clears on close, hotspots open and apply actions, lamp toggle, day/night, window views, season, weather, pet switch, reload persistence, mobile/tablet/desktop widths, no console errors, no horizontal overflow.
