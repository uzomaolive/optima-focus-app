# Spec: Sound Studio

## Objective

Give the app an atmosphere you can shape. A small mixer with rain, wind, fireplace, and waves, synthesized locally with no audio files. The mix is available from any view, keeps playing while the timer runs, and never autoplays after a reload.

## Scope

In scope:

- A global Sound Studio button in the app header, available in every view.
- Four synthesized channels: Rain, Wind, Fireplace, Waves.
- Individual channel volume, master volume, and a play or stop control.
- Presets: Rainy window, Cozy fire, Ocean, Focus hum, and Off.
- Settings saved under `optima-sound`.
- Settings included in export and import.
- Mobile and desktop panel.
- Accessible labels and sliders.

Out of scope:

- External audio files, licensed loops, or music streaming.
- Per-session sound rules.
- Sound effects for buttons or transitions.
- Audio visualizations.
- Cross-device sync.

## Audio Design

All sound is synthesized with the Web Audio API.

- **Rain:** white noise through a high-pass and low-pass filter. Steady, soft.
- **Wind:** filtered noise with a slow filter sweep and gain swell.
- **Fireplace:** brown noise through a low-pass filter, plus random short crackle bursts.
- **Waves:** filtered noise with a slow amplitude swell.

Volume is capped to comfortable levels. The master gain is scaled down so a full slider is pleasant, not harsh.

The AudioContext is created only after a user gesture. The saved mix is loaded on the next visit, but playback waits for a tap.

## Data

New localStorage key: `optima-sound`.

```ts
type SoundChannel = 'rain' | 'wind' | 'fire' | 'waves';

type SoundSettings = {
  master: number; // 0 to 1
  channels: Record<SoundChannel, number>; // 0 to 1
  preset: string; // preset id or 'custom'
};
```

- Invalid values are clamped to 0 to 1.
- `enabled` is runtime only and is never persisted, so sound never autoplays.
- The key is included in backups.

## Experience

### Header

- A sound button sits next to the theme button in the app header.
- It shows an active state while ambience is playing.
- Clicking opens the Sound Studio from any view.

### Panel

- Title: Sound Studio.
- Start or stop button.
- Master volume slider.
- Four channel rows with icon, name, slider, and percentage.
- Preset chips at the top.
- Footnote: "Synthesized locally. No audio files."
- Close button.
- Mobile: bottom sheet style. Desktop: centered card.
- The mix keeps playing when the panel is closed or the view changes.

### Behavior

- Choosing a preset starts the mix if it is not running.
- Moving a channel slider starts the mix if it is not running and the value is above zero.
- Master volume changes apply live.
- Stop suspends the audio context and clears the fire crackle timer.
- Reload restores the saved mix in the controls but does not start audio.

## Accessibility

- The sound button has a descriptive label and active state.
- Sliders are native range inputs with labels and value text.
- The panel can be closed with a button.
- Focus styles remain visible.
- Audio is optional and never starts without a gesture.

## Success Criteria

- The sound button appears on every view.
- Presets set the expected channel values and start audio.
- Channel and master sliders update the mix and persist.
- Stop suspends audio.
- Reload restores the saved mix without playing.
- Export includes `optima-sound` and import restores it.
- No audio files are added to the repository.
- No horizontal overflow on mobile or desktop.
- Hydration errors stay at zero.
- Build passes and lint does not increase.

## Next Features

1. Room Decor and Seasons.
2. Focus Around the World.
3. Achievement Cabinet.
