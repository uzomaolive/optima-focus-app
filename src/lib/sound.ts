export type SoundChannel = 'rain' | 'wind' | 'fire' | 'waves';

export type SoundSettings = {
  master: number;
  channels: Record<SoundChannel, number>;
  preset: string;
};

export type SoundPreset = {
  id: string;
  name: string;
  master: number;
  channels: Record<SoundChannel, number>;
};

export const SOUND_CHANNELS: { id: SoundChannel; label: string }[] = [
  { id: 'rain', label: 'Rain' },
  { id: 'wind', label: 'Wind' },
  { id: 'fire', label: 'Fireplace' },
  { id: 'waves', label: 'Waves' },
];

export const SOUND_PRESETS: SoundPreset[] = [
  {
    id: 'rainy',
    name: 'Rainy window',
    master: 0.7,
    channels: { rain: 0.7, wind: 0.2, fire: 0, waves: 0 },
  },
  {
    id: 'cozy',
    name: 'Cozy fire',
    master: 0.65,
    channels: { rain: 0, wind: 0.15, fire: 0.7, waves: 0 },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    master: 0.7,
    channels: { rain: 0, wind: 0.3, fire: 0, waves: 0.8 },
  },
  {
    id: 'focus',
    name: 'Focus hum',
    master: 0.55,
    channels: { rain: 0.35, wind: 0.1, fire: 0, waves: 0.2 },
  },
];

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  master: 0.7,
  channels: { rain: 0.7, wind: 0.2, fire: 0, waves: 0 },
  preset: 'rainy',
};

const SOUND_KEY = 'optima-sound';

const clamp01 = (value: unknown) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : 0;
};

export const loadSoundSettings = (): SoundSettings => {
  if (typeof window === 'undefined') return DEFAULT_SOUND_SETTINGS;

  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (!saved) return DEFAULT_SOUND_SETTINGS;
    const parsed = JSON.parse(saved) as Partial<SoundSettings>;
    return {
      master: clamp01(parsed.master),
      channels: {
        rain: clamp01(parsed.channels?.rain),
        wind: clamp01(parsed.channels?.wind),
        fire: clamp01(parsed.channels?.fire),
        waves: clamp01(parsed.channels?.waves),
      },
      preset: typeof parsed.preset === 'string' ? parsed.preset : 'custom',
    };
  } catch (error) {
    console.error('Failed to load sound settings:', error);
    return DEFAULT_SOUND_SETTINGS;
  }
};

export const saveSoundSettings = (settings: SoundSettings) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(SOUND_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save sound settings:', error);
  }
};
