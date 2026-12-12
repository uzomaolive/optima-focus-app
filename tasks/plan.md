# Implementation Plan: Sound Studio

## Overview

Add a globally available ambient sound mixer with four locally synthesized channels, presets, persistence, and backup support. The audio engine lives in the app header so it survives view changes.

## Architecture Decisions

- Use the Web Audio API only. No audio files or new dependencies.
- Mount the Sound Studio in the page shell, not inside a view, so sound continues across World, Pomodoro, Calendar, and Journal.
- Persist only the mix. Never persist `enabled`, so a reload cannot autoplay.
- Create the AudioContext on the first user gesture.
- Use filtered noise plus slow modulation for wind and waves. Use brown noise plus crackle bursts for fire.
- Clamp all volumes and keep the master gain gentle.
- Include the settings key in backups.

## Task List

### Phase 1: Settings and engine

- [x] Task 1: Add sound types, defaults, presets, load and save helpers.
- [x] Task 2: Build the audio engine with rain, wind, fireplace, and waves.
- [x] Task 3: Build the Sound Studio panel with presets, master, and channels.

### Checkpoint: Sound

- [x] Build passes
- [x] Presets start audio
- [x] Stop suspends audio
- [x] Settings persist

### Phase 2: Integration and polish

- [x] Task 4: Add the sound button to the app header.
- [x] Task 5: Include `optima-sound` in backup and restore.
- [x] Task 6: Update README and run the full verification pass.

### Checkpoint: Complete

- [x] Mobile and desktop have no overflow
- [x] Reload does not autoplay
- [x] Hydration errors stay at zero
- [x] Lint does not increase
- [x] Ready for review

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Autoplay blocked | Medium | Create the context only after a click or slider gesture |
| Synthesized fire sounds harsh | Medium | Brown noise, gentle filter, short low-gain crackles |
| Audio keeps running unnoticed | Medium | Active header state and a clear Stop button |
| Too many nodes | Low | One looping source per channel and short-lived crackle nodes |
| Mix lost on reload | Low | Persist and validate every value |

## Open Questions

None for this slice.
