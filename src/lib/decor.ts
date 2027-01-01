import { focusMinutesFor } from '@/lib/focusData';
import type { HistoryEntry } from '@/lib/focusData';

export type DecorSlot = 'wall' | 'rug' | 'lamp' | 'shelf' | 'desk';

export type Season = 'auto' | 'spring' | 'summer' | 'autumn' | 'winter';

export type Ambience =
  | 'auto'
  | 'clear'
  | 'rain'
  | 'petals'
  | 'leaves'
  | 'snow'
  | 'fireflies';

export type DecorSettings = {
  wall: string;
  rug: string;
  lamp: string;
  shelf: string;
  desk: string;
  season: Season;
  ambience: Ambience;
};

export type DecorStats = {
  level: number;
  activeDays: number;
  journalEntries: number;
};

export type UnlockRule =
  | { type: 'always' }
  | { type: 'level'; value: number }
  | { type: 'activeDays'; value: number }
  | { type: 'journalEntries'; value: number };

export type DecorItem = {
  id: string;
  slot: DecorSlot;
  name: string;
  description: string;
  rule: UnlockRule;
  className: string;
  swatch: string;
};

export const DEFAULT_DECOR: DecorSettings = {
  wall: 'classic',
  rug: 'classic',
  lamp: 'classic',
  shelf: 'books',
  desk: 'oak',
  season: 'auto',
  ambience: 'auto',
};

export const DECOR_SLOTS: { id: DecorSlot; label: string }[] = [
  { id: 'wall', label: 'Wallpaper' },
  { id: 'rug', label: 'Rug' },
  { id: 'desk', label: 'Desk' },
  { id: 'lamp', label: 'Lamp' },
  { id: 'shelf', label: 'Shelf' },
];

export const SEASON_OPTIONS: { id: Season; label: string; color: string }[] = [
  { id: 'auto', label: 'Auto', color: '#94a3b8' },
  { id: 'spring', label: 'Spring', color: '#f9a8d4' },
  { id: 'summer', label: 'Summer', color: '#38bdf8' },
  { id: 'autumn', label: 'Autumn', color: '#f59e0b' },
  { id: 'winter', label: 'Winter', color: '#cbd5e1' },
];

export const AMBIENCE_OPTIONS: { id: Ambience; label: string; description: string }[] = [
  { id: 'auto', label: 'Auto', description: 'Follow the current season.' },
  { id: 'clear', label: 'Clear', description: 'A calm, quiet window.' },
  { id: 'rain', label: 'Rain', description: 'Soft streaks on the glass.' },
  { id: 'petals', label: 'Petals', description: 'Spring petals drifting past.' },
  { id: 'leaves', label: 'Leaves', description: 'Autumn leaves turning in the wind.' },
  { id: 'snow', label: 'Snow', description: 'Slow snowflakes in the air.' },
  { id: 'fireflies', label: 'Fireflies', description: 'Warm lights in the window.' },
];

export const resolveAmbience = (
  ambience: Ambience,
  season: Exclude<Season, 'auto'>,
): Exclude<Ambience, 'auto'> => {
  if (ambience !== 'auto') return ambience;
  if (season === 'spring') return 'petals';
  if (season === 'summer') return 'fireflies';
  if (season === 'autumn') return 'leaves';
  return 'snow';
};

export const DECOR_ITEMS: DecorItem[] = [
  {
    id: 'classic',
    slot: 'wall',
    name: 'Morning paper',
    description: 'The original soft off-white wall.',
    rule: { type: 'always' },
    className: 'room-wall-classic',
    swatch: '#eef2f7',
  },
  {
    id: 'warm',
    slot: 'wall',
    name: 'Warm clay',
    description: 'A gentle terracotta wash for late afternoons.',
    rule: { type: 'level', value: 2 },
    className: 'room-wall-warm',
    swatch: '#e7d3bd',
  },
  {
    id: 'sage',
    slot: 'wall',
    name: 'Sage studio',
    description: 'A calm green wall with a little more life.',
    rule: { type: 'level', value: 4 },
    className: 'room-wall-sage',
    swatch: '#cfdcc9',
  },
  {
    id: 'night',
    slot: 'wall',
    name: 'Midnight blue',
    description: 'A deep wall for quiet, late sessions.',
    rule: { type: 'level', value: 6 },
    className: 'room-wall-night',
    swatch: '#94a3b8',
  },
  {
    id: 'classic',
    slot: 'rug',
    name: 'Soft grey',
    description: 'The original rug under the desk.',
    rule: { type: 'always' },
    className: 'room-rug-classic',
    swatch: '#cbd5e1',
  },
  {
    id: 'sand',
    slot: 'rug',
    name: 'Sand',
    description: 'A warm neutral that softens the floor.',
    rule: { type: 'level', value: 3 },
    className: 'room-rug-sand',
    swatch: '#e7d3b3',
  },
  {
    id: 'moss',
    slot: 'rug',
    name: 'Moss',
    description: 'A quiet green that pairs with the plant.',
    rule: { type: 'level', value: 5 },
    className: 'room-rug-moss',
    swatch: '#a7c4a0',
  },
  {
    id: 'dusk',
    slot: 'rug',
    name: 'Dusk',
    description: 'A muted violet for evening focus.',
    rule: { type: 'level', value: 8 },
    className: 'room-rug-dusk',
    swatch: '#b8b3d9',
  },
  {
    id: 'classic',
    slot: 'lamp',
    name: 'Paper lamp',
    description: 'A small warm lamp on the desk.',
    rule: { type: 'always' },
    className: 'room-lamp-classic',
    swatch: '#fbbf24',
  },
  {
    id: 'amber',
    slot: 'lamp',
    name: 'Amber glow',
    description: 'A deeper amber light for slow evenings.',
    rule: { type: 'activeDays', value: 3 },
    className: 'room-lamp-amber',
    swatch: '#f59e0b',
  },
  {
    id: 'mint',
    slot: 'lamp',
    name: 'Mint glow',
    description: 'A cool green light for clear mornings.',
    rule: { type: 'activeDays', value: 7 },
    className: 'room-lamp-mint',
    swatch: '#34d399',
  },
  {
    id: 'rose',
    slot: 'lamp',
    name: 'Rose glow',
    description: 'A soft pink light for gentle days.',
    rule: { type: 'activeDays', value: 14 },
    className: 'room-lamp-rose',
    swatch: '#fb7185',
  },
  {
    id: 'books',
    slot: 'shelf',
    name: 'Books',
    description: 'A small row of books and a green sprig.',
    rule: { type: 'always' },
    className: '',
    swatch: '#ef4444',
  },
  {
    id: 'plant',
    slot: 'shelf',
    name: 'Little plant',
    description: 'A row of tiny plants for the shelf.',
    rule: { type: 'journalEntries', value: 1 },
    className: '',
    swatch: '#65a30d',
  },
  {
    id: 'trophy',
    slot: 'shelf',
    name: 'Trophy',
    description: 'A small cup for the work you finished.',
    rule: { type: 'level', value: 5 },
    className: '',
    swatch: '#fbbf24',
  },
  {
    id: 'postcards',
    slot: 'shelf',
    name: 'Postcards',
    description: 'Places you have focused from.',
    rule: { type: 'journalEntries', value: 5 },
    className: '',
    swatch: '#38bdf8',
  },
  {
    id: 'oak',
    slot: 'desk',
    name: 'Warm oak',
    description: 'A sturdy oak desk with a soft honey grain.',
    rule: { type: 'always' },
    className: '',
    swatch: '#c89b6d',
  },
  {
    id: 'walnut',
    slot: 'desk',
    name: 'Walnut writing desk',
    description: 'A deeper wood for slower, focused mornings.',
    rule: { type: 'level', value: 3 },
    className: '',
    swatch: '#7c5236',
  },
  {
    id: 'white',
    slot: 'desk',
    name: 'White studio desk',
    description: 'A bright, clean surface that keeps the room airy.',
    rule: { type: 'level', value: 5 },
    className: '',
    swatch: '#e2e8f0',
  },
  {
    id: 'dark',
    slot: 'desk',
    name: 'Midnight desk',
    description: 'A dark studio desk for late-night sessions.',
    rule: { type: 'level', value: 7 },
    className: '',
    swatch: '#334155',
  },
];

const DECOR_KEY = 'optima-decor';

export const itemsForSlot = (slot: DecorSlot) => DECOR_ITEMS.filter((item) => item.slot === slot);

export const isUnlocked = (rule: UnlockRule, stats: DecorStats) => {
  if (rule.type === 'always') return true;
  if (rule.type === 'level') return stats.level >= rule.value;
  if (rule.type === 'activeDays') return stats.activeDays >= rule.value;
  return stats.journalEntries >= rule.value;
};

export const unlockLabel = (rule: UnlockRule) => {
  if (rule.type === 'always') return 'Always available';
  if (rule.type === 'level') return `Reach level ${rule.value}`;
  if (rule.type === 'activeDays') return `Focus on ${rule.value} days`;
  return `Write ${rule.value} ${rule.value === 1 ? 'journal entry' : 'journal entries'}`;
};

export const normalizeDecor = (settings: DecorSettings, stats: DecorStats): DecorSettings => {
  const pick = (slot: DecorSlot, id: string) => {
    const saved = DECOR_ITEMS.find(
      (item) => item.slot === slot && item.id === id && isUnlocked(item.rule, stats),
    );
    if (saved) return saved.id;
    return DECOR_ITEMS.find(
      (item) => item.slot === slot && item.rule.type === 'always',
    )?.id ?? id;
  };

  return {
    wall: pick('wall', settings.wall),
    rug: pick('rug', settings.rug),
    lamp: pick('lamp', settings.lamp),
    shelf: pick('shelf', settings.shelf),
    desk: pick('desk', settings.desk),
    season: SEASON_OPTIONS.some((season) => season.id === settings.season)
      ? settings.season
      : 'auto',
    ambience: AMBIENCE_OPTIONS.some((option) => option.id === settings.ambience)
      ? settings.ambience
      : 'auto',
  };
};

export const getDecorStats = (
  history: HistoryEntry[],
  focusMinutes: number,
  journalEntries: number,
): DecorStats => {
  const lifetimeMinutes = history.reduce(
    (total, entry) => total + focusMinutesFor(entry, focusMinutes),
    0,
  );
  const activeDays = new Set(
    history
      .filter((entry) => focusMinutesFor(entry, focusMinutes) > 0)
      .map((entry) => entry.date),
  ).size;

  return {
    level: Math.floor(lifetimeMinutes / 100) + 1,
    activeDays,
    journalEntries,
  };
};

const seasonForMonth = (month: number): Exclude<Season, 'auto'> => {
  if (month === 11 || month <= 1) return 'winter';
  if (month <= 4) return 'spring';
  if (month <= 7) return 'summer';
  return 'autumn';
};

export const resolveSeason = (season: Season, date = new Date()) =>
  season === 'auto' ? seasonForMonth(date.getMonth()) : season;

export const loadDecor = (): DecorSettings => {
  if (typeof window === 'undefined') return DEFAULT_DECOR;

  try {
    const saved = localStorage.getItem(DECOR_KEY);
    if (!saved) return DEFAULT_DECOR;
    const parsed = JSON.parse(saved) as Partial<DecorSettings>;
    return {
      wall: typeof parsed.wall === 'string' ? parsed.wall : DEFAULT_DECOR.wall,
      rug: typeof parsed.rug === 'string' ? parsed.rug : DEFAULT_DECOR.rug,
      lamp: typeof parsed.lamp === 'string' ? parsed.lamp : DEFAULT_DECOR.lamp,
      shelf: typeof parsed.shelf === 'string' ? parsed.shelf : DEFAULT_DECOR.shelf,
      desk: typeof parsed.desk === 'string' ? parsed.desk : DEFAULT_DECOR.desk,
      season: SEASON_OPTIONS.some((season) => season.id === parsed.season)
        ? (parsed.season as Season)
        : DEFAULT_DECOR.season,
      ambience: AMBIENCE_OPTIONS.some((option) => option.id === parsed.ambience)
        ? (parsed.ambience as Ambience)
        : DEFAULT_DECOR.ambience,
    };
  } catch (error) {
    console.error('Failed to load room decor:', error);
    return DEFAULT_DECOR;
  }
};

export const saveDecor = (settings: DecorSettings) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(DECOR_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save room decor:', error);
  }
};
