# Spec: Virtual Focus Companion

## Objective

Give the room a living presence. Momo is a small companion who sits at the desk and focuses alongside you. During a focus session, Momo focuses. During a break, Momo rests. When a session finishes, Momo celebrates. The companion appears in both the room and the timer view so the relationship is always visible.

## Scope

In scope:

- A shared, ephemeral timer state so the room knows whether a focus session or break is running.
- A Momo avatar in the timer card with four states: idle, focusing, break, celebrating.
- A seated Momo in the room at the desk with the same states.
- Gentle bob and sway animations. Reduced motion disables them.
- Celebration for a few seconds after a completed focus session.
- Accessible labels and state text.
- No new persistent storage.

Out of scope:

- Renaming, outfits, or companion customization.
- Dialogue, AI, or emotional memory.
- Sound effects.
- 3D or external art.
- Companion progression or levels.

## Timer State

The timer lives in the Pomodoro component. The room needs to know what it is doing without lifting all timer state.

Add `src/lib/timerState.ts`:

```ts
type SharedTimerState = {
  active: boolean;
  mode: 'focus' | 'short' | 'long';
  updatedAt: string;
};
```

- The Pomodoro publishes on `isActive` and `mode` changes.
- It writes `optima-timer-state` and dispatches an `optima:timer-state` window event.
- The World reads the saved state on mount and listens for the event while open.
- The key is ephemeral and is not included in backups.
- On a fresh load the Pomodoro publishes the inactive focus state, so a stale running state never survives a reload.

## Companion States

| State | When | Visual |
|---|---|---|
| Idle | No session running | Sitting, eyes open, small smile |
| Focusing | Focus timer active | Head slightly down, eyes on an open notebook |
| Break | Short or long break active | Relaxed, eyes closed, holding a mug |
| Celebrating | A focus session just completed | Arms up, sparkles, happy face |

## Experience

### Timer

- A compact strip inside the timer card below the controls.
- Shows the avatar, the name Momo, and a short line:
  - "Momo is waiting for the next session."
  - "Momo is focused with you."
  - "Momo is on a break with you."
  - "Momo says nice work."
- When linked tasks exist, the focus line names the first task:
  - One task: "Momo is focused on Cooking with you."
  - Several tasks: "Momo is focused on Cooking and 1 more with you."
- During a completed focus session, celebrating shows for five seconds.

### Room

- Momo sits behind the desk in the room, visible above the desk top.
- The same four states apply.
- A small chair and book are part of the scene.
- The room's accessible label mentions Momo.

## Visual Direction

- Flat SVG shapes that match the room.
- Warm skin, dark hair, a red scarf that ties into the app accent, and a blue sweater.
- Simple, readable at 48 px.
- Subtle bob, no frantic movement.

## Accessibility

- The avatar has a descriptive label for the current state.
- State text is real text, not only an expression.
- Motion respects `prefers-reduced-motion`.

## Success Criteria

- Momo appears in the timer view and the room.
- Starting a focus session switches Momo to focusing in both places.
- Pausing or finishing switches Momo back to idle, and a break switches to break.
- Completing a focus session shows celebrating for five seconds in the timer.
- A reload never shows a stale focusing state.
- Reduced motion disables the bob.
- No horizontal overflow on mobile or desktop.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Sound Studio.
2. Room Decor and Seasons.
3. Focus Around the World.
4. Achievement Cabinet.
