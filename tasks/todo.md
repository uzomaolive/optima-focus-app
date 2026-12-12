# Task List: Sound Studio

## Task 1: Settings and presets

**Description:** Add sound types, defaults, presets, and safe load and save helpers.

**Acceptance criteria:**
- [x] Channels are rain, wind, fire, and waves
- [x] All values clamp to 0 to 1
- [x] Presets set the expected mix
- [x] `enabled` is not persisted

**Verification:**
- [x] Build passes
- [x] Save and load a mix

**Dependencies:** None

**Files likely touched:**
- `src/lib/sound.ts`

**Estimated scope:** Small

## Task 2: Audio engine

**Description:** Build the Web Audio graph for the four channels.

**Acceptance criteria:**
- [x] Rain is filtered white noise
- [x] Wind has slow modulation
- [x] Fireplace has brown noise and crackles
- [x] Waves swell slowly
- [x] Stop suspends the context and clears timers

**Verification:**
- [x] Build passes
- [x] Audio context reaches running after start

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/SoundStudio.tsx`

**Estimated scope:** Medium

## Task 3: Panel

**Description:** Build the mixer panel with presets, master, channels, and stop.

**Acceptance criteria:**
- [x] Preset chips work
- [x] Channel sliders update and persist
- [x] Master slider works
- [x] Stop suspends
- [x] Panel works on mobile and desktop

**Verification:**
- [x] Build passes
- [x] Mobile and desktop screenshots

**Dependencies:** Task 2

**Files likely touched:**
- `src/components/SoundStudio.tsx`

**Estimated scope:** Medium

## Task 4: Header integration

**Description:** Add the sound button to the global header.

**Acceptance criteria:**
- [x] Button appears in every view
- [x] Active state shows while playing
- [x] Accessible label
- [x] Header still fits on mobile

**Verification:**
- [x] Build passes
- [x] 390 px check

**Dependencies:** Task 3

**Files likely touched:**
- `src/app/page.tsx`

**Estimated scope:** Small

## Task 5: Backup support

**Description:** Include the sound mix in export and import.

**Acceptance criteria:**
- [x] Export includes `optima-sound`
- [x] Import validates and restores it
- [x] Invalid data changes nothing

**Verification:**
- [x] Build passes
- [x] Export and import round trip

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/Pomodoro.tsx`

**Estimated scope:** Small

## Task 6: Docs and verification

**Description:** Update README and run the full verification pass.

**Acceptance criteria:**
- [x] README lists the Sound Studio
- [x] README explains no audio files
- [x] Build passes with the Pages base path
- [x] Hydration errors are zero
- [x] Lint does not increase

**Verification:**
- [x] `NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build`
- [x] Full browser pass

**Dependencies:** Tasks 1-5

**Files likely touched:**
- `README.md`

**Estimated scope:** Small
