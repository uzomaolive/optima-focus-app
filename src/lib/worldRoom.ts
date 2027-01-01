import type { Ambience, Season } from '@/lib/decor';
import type { AchievementStats } from '@/lib/achievements';
import { focusMinutesFor } from '@/lib/focusData';
import type { HistoryEntry } from '@/lib/focusData';
import type { WorldPlannerSummary } from '@/lib/world';

export const WORLD_STORAGE_KEY = 'optima-world';
export const WORLD_VERSION = 1;

export type ThemeId = 'cosy' | 'minimal' | 'nature' | 'studio' | 'library' | 'night';
export type WindowView = 'garden' | 'city' | 'forest' | 'lake' | 'mountains';
export type TimeOfDay = 'auto' | 'day' | 'night';
export type ItemCategory =
  | 'wallpaper'
  | 'rug'
  | 'desk'
  | 'lighting'
  | 'shelf'
  | 'plant'
  | 'art'
  | 'curtain'
  | 'pet'
  | 'seasonal';

export type AvatarSkin = 'porcelain' | 'warm' | 'honey' | 'umber' | 'deep';
export type AvatarHairStyle = 'bob' | 'waves' | 'short' | 'bun' | 'braids' | 'curly';
export type AvatarHairColor = 'espresso' | 'chestnut' | 'auburn' | 'honey' | 'ink' | 'plum';
export type AvatarOutfit = 'knit' | 'cardigan' | 'studio' | 'hoodie' | 'shirt';
export type AvatarAccessory = 'none' | 'glasses' | 'headphones' | 'scarf';
export type AvatarShoes = 'sneakers' | 'boots' | 'slippers' | 'loafers';
export type AvatarExpression = 'calm' | 'smile' | 'focused' | 'sleepy' | 'happy';
export type AvatarPose = 'desk' | 'reading' | 'relaxing';

export type AvatarProfile = {
  skin: AvatarSkin;
  hairStyle: AvatarHairStyle;
  hairColor: AvatarHairColor;
  outfit: AvatarOutfit;
  accessory: AvatarAccessory;
  shoes: AvatarShoes;
  expression: AvatarExpression;
  pose: AvatarPose;
};

export type EquippedItems = Record<ItemCategory, string>;

export type WorldState = {
  version: 1;
  theme: ThemeId;
  windowView: WindowView;
  timeOfDay: TimeOfDay;
  season: Season;
  ambience: Ambience;
  lampOn: boolean;
  equip: EquippedItems;
  purchased: string[];
  spentCoins: number;
  avatar: AvatarProfile;
};

export type ThemeUnlockRule =
  | { type: 'always' }
  | { type: 'level'; value: number }
  | { type: 'monthlyMilestone' }
  | { type: 'completedGoals'; value: number };

export type ItemUnlockRule =
  | { type: 'always' }
  | { type: 'level'; value: number }
  | { type: 'activeDays'; value: number }
  | { type: 'journalEntries'; value: number }
  | { type: 'streak'; value: number }
  | { type: 'weeklyGoals'; value: number }
  | { type: 'completedGoals'; value: number }
  | { type: 'monthlyMilestone' };

export type RoomTheme = {
  id: ThemeId;
  name: string;
  tagline: string;
  description: string;
  unlock: ThemeUnlockRule;
  palette: {
    wall: string;
    wallShade: string;
    wallLine: string;
    floor: string;
    floorShade: string;
    floorLine: string;
    trim: string;
    skyDayTop: string;
    skyDayBottom: string;
    skyNightTop: string;
    skyNightBottom: string;
    outsideDay: string;
    outsideDayShade: string;
    outsideNight: string;
    outsideNightShade: string;
    accent: string;
    glow: string;
    ambient: string;
    panelStyle: 'plaster' | 'panels' | 'botanical' | 'gallery' | 'library' | 'night';
    builtIn: 'cushions' | 'minimal' | 'plants' | 'studio' | 'library' | 'night';
  };
  defaults: Partial<EquippedItems>;
};

export type RoomItem = {
  id: string;
  category: ItemCategory;
  name: string;
  description: string;
  variant: string;
  colors: { primary: string; secondary: string; accent: string };
  price?: number;
  rule: ItemUnlockRule;
};

export type WorldProgress = {
  level: number;
  xpInLevel: number;
  totalMinutes: number;
  totalSessions: number;
  totalTasks: number;
  activeDays: number;
  journalEntries: number;
  streak: number;
  completedGoals: number;
  weeklyGoalsCompleted: number;
  monthlyMilestone: boolean;
  coinsEarned: number;
  coinsSpent: number;
  coinsBalance: number;
};

export const ITEM_CATEGORIES: {
  id: ItemCategory;
  label: string;
  description: string;
}[] = [
  { id: 'wallpaper', label: 'Walls', description: 'Wallpaper textures and washes.' },
  { id: 'rug', label: 'Rugs and flooring', description: 'Soft layers underfoot.' },
  { id: 'desk', label: 'Furniture', description: 'The desk at the heart of the room.' },
  { id: 'lighting', label: 'Lighting', description: 'Lamps and warm glows.' },
  { id: 'shelf', label: 'Books and stationery', description: 'What lives on your shelves.' },
  { id: 'plant', label: 'Plants and flowers', description: 'Green companions for the room.' },
  { id: 'art', label: 'Wall decorations', description: 'Prints, frames, and canvases.' },
  { id: 'curtain', label: 'Windows and curtains', description: 'How the window is dressed.' },
  { id: 'pet', label: 'Pets', description: 'A small friend in the room.' },
  { id: 'seasonal', label: 'Seasonal decorations', description: 'Little touches for the time of year.' },
];

export const THEMES: RoomTheme[] = [
  {
    id: 'cosy',
    name: 'Cosy bedroom study',
    tagline: 'Warm lamplight, honey wood, and soft corners.',
    description: 'A gentle evening room with clay walls, cream trim, and amber light.',
    unlock: { type: 'always' },
    palette: {
      wall: '#f2e4d4',
      wallShade: '#e2ccb5',
      wallLine: '#d3b99f',
      floor: '#c69c6d',
      floorShade: '#a77c50',
      floorLine: '#8f6742',
      trim: '#fff8ef',
      skyDayTop: '#b9e2ff',
      skyDayBottom: '#fde8f1',
      skyNightTop: '#18233b',
      skyNightBottom: '#3b4b6b',
      outsideDay: '#82c59a',
      outsideDayShade: '#4f9a74',
      outsideNight: '#25354d',
      outsideNightShade: '#111b2d',
      accent: '#c2703d',
      glow: '#fbbf24',
      ambient: 'rgba(254, 215, 170, 0.2)',
      panelStyle: 'plaster',
      builtIn: 'cushions',
    },
    defaults: {
      wallpaper: 'classic',
      rug: 'classic',
      desk: 'oak',
      lighting: 'classic',
      shelf: 'books',
      plant: 'fern',
      art: 'minimal',
      curtain: 'linen',
    },
  },
  {
    id: 'minimal',
    name: 'Minimalist workspace',
    tagline: 'Clean lines, pale oak, and quiet morning light.',
    description: 'An airy studio with off-white walls, light wood, and calm negative space.',
    unlock: { type: 'always' },
    palette: {
      wall: '#f5f4f0',
      wallShade: '#e7e5df',
      wallLine: '#d7d4cc',
      floor: '#e5d6bd',
      floorShade: '#cdbb9d',
      floorLine: '#b7a385',
      trim: '#ffffff',
      skyDayTop: '#cfeaff',
      skyDayBottom: '#f5fbff',
      skyNightTop: '#1f2c45',
      skyNightBottom: '#485a78',
      outsideDay: '#c7d7df',
      outsideDayShade: '#9fb4c0',
      outsideNight: '#2b3a55',
      outsideNightShade: '#151f33',
      accent: '#64748b',
      glow: '#fef3c7',
      ambient: 'rgba(226, 232, 240, 0.16)',
      panelStyle: 'panels',
      builtIn: 'minimal',
    },
    defaults: {
      wallpaper: 'oat',
      rug: 'jute',
      desk: 'oak',
      lighting: 'classic',
      shelf: 'stationery',
      plant: 'fern',
      art: 'minimal',
      curtain: 'sheer',
    },
  },
  {
    id: 'nature',
    name: 'Nature-inspired room',
    tagline: 'Sage walls, leafy corners, and garden light.',
    description: 'A fresh botanical room with deep greens, rattan warmth, and soft daylight.',
    unlock: { type: 'level', value: 3 },
    palette: {
      wall: '#dce8d5',
      wallShade: '#c2d4b9',
      wallLine: '#a9bf9e',
      floor: '#bd9468',
      floorShade: '#9e754d',
      floorLine: '#86603d',
      trim: '#f6f8ef',
      skyDayTop: '#bfe8ff',
      skyDayBottom: '#e9f6df',
      skyNightTop: '#10251f',
      skyNightBottom: '#294d3f',
      outsideDay: '#74b77b',
      outsideDayShade: '#3c8556',
      outsideNight: '#1c3d30',
      outsideNightShade: '#0c2119',
      accent: '#4d7c0f',
      glow: '#fde68a',
      ambient: 'rgba(190, 242, 100, 0.14)',
      panelStyle: 'botanical',
      builtIn: 'plants',
    },
    defaults: {
      wallpaper: 'sage',
      rug: 'jute',
      desk: 'oak',
      lighting: 'classic',
      shelf: 'plants',
      plant: 'monstera',
      art: 'botanical',
      curtain: 'sage',
    },
  },
  {
    id: 'studio',
    name: 'Modern creative studio',
    tagline: 'Terracotta accents, gallery walls, and ideas in progress.',
    description: 'A warm editorial studio with clay tones, creative clutter, and afternoon glow.',
    unlock: { type: 'monthlyMilestone' },
    palette: {
      wall: '#f3e2d3',
      wallShade: '#e2c4ad',
      wallLine: '#d1aa8d',
      floor: '#d2aa7b',
      floorShade: '#b48a5c',
      floorLine: '#987246',
      trim: '#fff7ee',
      skyDayTop: '#bfe2ff',
      skyDayBottom: '#ffe8d6',
      skyNightTop: '#1e2740',
      skyNightBottom: '#4c4660',
      outsideDay: '#d8a36d',
      outsideDayShade: '#b37446',
      outsideNight: '#2c2a44',
      outsideNightShade: '#18172b',
      accent: '#c2410c',
      glow: '#fb923c',
      ambient: 'rgba(251, 146, 60, 0.16)',
      panelStyle: 'gallery',
      builtIn: 'studio',
    },
    defaults: {
      wallpaper: 'clay',
      rug: 'sand',
      desk: 'walnut',
      lighting: 'amber',
      shelf: 'stationery',
      plant: 'fiddle',
      art: 'gallery',
      curtain: 'linen',
    },
  },
  {
    id: 'library',
    name: 'Library-inspired study',
    tagline: 'Deep green walls, dark wood, and the hush of old books.',
    description: 'A refined scholarly room with forest walls, leather tones, and brass lamplight.',
    unlock: { type: 'completedGoals', value: 2 },
    palette: {
      wall: '#294237',
      wallShade: '#1d3128',
      wallLine: '#17271f',
      floor: '#6f4e37',
      floorShade: '#523726',
      floorLine: '#3b271a',
      trim: '#d7c3a1',
      skyDayTop: '#c9def2',
      skyDayBottom: '#f3ebdd',
      skyNightTop: '#0e1728',
      skyNightBottom: '#24344d',
      outsideDay: '#58745e',
      outsideDayShade: '#324c3b',
      outsideNight: '#1a2a3e',
      outsideNightShade: '#0b1524',
      accent: '#b45309',
      glow: '#fbbf24',
      ambient: 'rgba(251, 191, 36, 0.13)',
      panelStyle: 'library',
      builtIn: 'library',
    },
    defaults: {
      wallpaper: 'sage',
      rug: 'moss',
      desk: 'dark',
      lighting: 'amber',
      shelf: 'books',
      plant: 'ivy',
      art: 'botanical',
      curtain: 'drapes',
    },
  },
  {
    id: 'night',
    name: 'Night-time workspace',
    tagline: 'Moonlight, deep indigo, and a warm pool of desk light.',
    description: 'A quiet late-night room with navy walls, starry windows, and cool moonlight.',
    unlock: { type: 'level', value: 6 },
    palette: {
      wall: '#16233f',
      wallShade: '#0c152b',
      wallLine: '#0a1122',
      floor: '#2d2b42',
      floorShade: '#1b1a2b',
      floorLine: '#11101c',
      trim: '#8294b5',
      skyDayTop: '#4e6b9d',
      skyDayBottom: '#95b4d9',
      skyNightTop: '#050a1a',
      skyNightBottom: '#19284a',
      outsideDay: '#6d86a8',
      outsideDayShade: '#3d5172',
      outsideNight: '#1c2c4a',
      outsideNightShade: '#0a1225',
      accent: '#818cf8',
      glow: '#fbbf24',
      ambient: 'rgba(129, 140, 248, 0.13)',
      panelStyle: 'night',
      builtIn: 'night',
    },
    defaults: {
      wallpaper: 'night',
      rug: 'dusk',
      desk: 'dark',
      lighting: 'moon',
      shelf: 'books',
      plant: 'fern',
      art: 'stars',
      curtain: 'velvet',
    },
  },
];

export const ROOM_ITEMS: RoomItem[] = [
  // Wallpapers
  { id: 'classic', category: 'wallpaper', name: 'Morning paper', description: 'Soft cream plaster with a gentle texture.', variant: 'plaster', colors: { primary: '#f3e7d8', secondary: '#e2ccb5', accent: '#d3b99f' }, rule: { type: 'always' } },
  { id: 'oat', category: 'wallpaper', name: 'Oat linen', description: 'Woven off-white with quiet striped texture.', variant: 'stripe', colors: { primary: '#f1ece2', secondary: '#e2dacb', accent: '#d3c8b4' }, rule: { type: 'always' } },
  { id: 'clay', category: 'wallpaper', name: 'Warm clay', description: 'A terracotta wash for late afternoons.', variant: 'wash', colors: { primary: '#edd8c2', secondary: '#d7b698', accent: '#c39a78' }, price: 55, rule: { type: 'level', value: 2 } },
  { id: 'sage', category: 'wallpaper', name: 'Sage studio', description: 'Calm green panels with botanical stencil.', variant: 'botanical', colors: { primary: '#dfe8d8', secondary: '#c4d3b9', accent: '#a7bc9a' }, rule: { type: 'level', value: 4 } },
  { id: 'botanical', category: 'wallpaper', name: 'Botanical print', description: 'Leafy wallpaper for a garden feeling inside.', variant: 'botanical', colors: { primary: '#e7efe0', secondary: '#cbdcc1', accent: '#91ad83' }, price: 90, rule: { type: 'always' } },
  { id: 'night', category: 'wallpaper', name: 'Midnight blue', description: 'Deep blue walls dotted with tiny stars.', variant: 'stars', colors: { primary: '#1b2946', secondary: '#111c33', accent: '#9fb4dd' }, rule: { type: 'level', value: 6 } },

  // Rugs
  { id: 'classic', category: 'rug', name: 'Soft grey', description: 'A simple rounded rug for everyday comfort.', variant: 'solid', colors: { primary: '#cbd5e1', secondary: '#94a3b8', accent: '#e2e8f0' }, rule: { type: 'always' } },
  { id: 'jute', category: 'rug', name: 'Woven jute', description: 'Natural fibre weave in warm sand tones.', variant: 'border', colors: { primary: '#d6bc94', secondary: '#b69568', accent: '#f0e2c8' }, rule: { type: 'always' } },
  { id: 'sand', category: 'rug', name: 'Sand', description: 'A warm neutral that softens the floor.', variant: 'solid', colors: { primary: '#e3cba8', secondary: '#c4a47c', accent: '#f3e7d3' }, rule: { type: 'level', value: 3 } },
  { id: 'moss', category: 'rug', name: 'Moss', description: 'A quiet green that pairs with plants.', variant: 'border', colors: { primary: '#9fbc98', secondary: '#769772', accent: '#d6e4d0' }, rule: { type: 'level', value: 5 } },
  { id: 'kilim', category: 'rug', name: 'Terracotta kilim', description: 'Woven rust and cream pattern with a lived-in feel.', variant: 'kilim', colors: { primary: '#c96f4a', secondary: '#8f4229', accent: '#f4dec6' }, price: 85, rule: { type: 'always' } },
  { id: 'dusk', category: 'rug', name: 'Dusk', description: 'A muted violet for evening focus.', variant: 'vintage', colors: { primary: '#b5afd6', secondary: '#7c76a8', accent: '#e3e0f5' }, rule: { type: 'level', value: 8 } },

  // Desks
  { id: 'oak', category: 'desk', name: 'Warm oak', description: 'A sturdy honey oak desk with a soft grain.', variant: 'oak', colors: { primary: '#c89b6d', secondary: '#a9774b', accent: '#8b5e3c' }, rule: { type: 'always' } },
  { id: 'walnut', category: 'desk', name: 'Walnut writing desk', description: 'Deep wood for slower, focused mornings.', variant: 'walnut', colors: { primary: '#8b5e3c', secondary: '#6b4429', accent: '#57351f' }, price: 80, rule: { type: 'level', value: 3 } },
  { id: 'white', category: 'desk', name: 'White studio desk', description: 'A bright, clean surface that keeps the room airy.', variant: 'white', colors: { primary: '#f1f5f9', secondary: '#cbd5e1', accent: '#e2e8f0' }, price: 100, rule: { type: 'level', value: 5 } },
  { id: 'dark', category: 'desk', name: 'Midnight desk', description: 'A dark studio desk for late-night sessions.', variant: 'dark', colors: { primary: '#334155', secondary: '#1e293b', accent: '#0f172a' }, price: 120, rule: { type: 'level', value: 7 } },
  { id: 'blush', category: 'desk', name: 'Blush lacquer desk', description: 'A soft clay-pink desk with brass legs.', variant: 'blush', colors: { primary: '#e7c4b6', secondary: '#c99a88', accent: '#a87a68' }, price: 110, rule: { type: 'always' } },

  // Lighting
  { id: 'classic', category: 'lighting', name: 'Paper lamp', description: 'A small warm lamp on the desk.', variant: 'paper', colors: { primary: '#fbbf24', secondary: '#f59e0b', accent: '#fef3c7' }, rule: { type: 'always' } },
  { id: 'amber', category: 'lighting', name: 'Amber glow', description: 'A deeper amber light for slow evenings.', variant: 'amber', colors: { primary: '#f59e0b', secondary: '#d97706', accent: '#fde68a' }, price: 70, rule: { type: 'activeDays', value: 3 } },
  { id: 'mint', category: 'lighting', name: 'Mint glow', description: 'A cool green light for clear mornings.', variant: 'mint', colors: { primary: '#34d399', secondary: '#10b981', accent: '#a7f3d0' }, price: 70, rule: { type: 'activeDays', value: 7 } },
  { id: 'rose', category: 'lighting', name: 'Rose glow', description: 'A soft pink light for gentle days.', variant: 'rose', colors: { primary: '#fb7185', secondary: '#e11d48', accent: '#fecdd3' }, price: 90, rule: { type: 'activeDays', value: 14 } },
  { id: 'moon', category: 'lighting', name: 'Moon lamp', description: 'A glowing orb that fills the room with soft moonlight.', variant: 'moon', colors: { primary: '#f8fafc', secondary: '#cbd5e1', accent: '#e0e7ff' }, price: 100, rule: { type: 'always' } },
  { id: 'fairy', category: 'lighting', name: 'Fairy light arc', description: 'A drape of tiny warm bulbs over the desk.', variant: 'fairy', colors: { primary: '#fde68a', secondary: '#fbbf24', accent: '#fef9c3' }, price: 120, rule: { type: 'always' } },

  // Shelf / books and stationery
  { id: 'books', category: 'shelf', name: 'Classic books', description: 'A colourful row of well-loved books.', variant: 'books', colors: { primary: '#ef4444', secondary: '#3b82f6', accent: '#10b981' }, rule: { type: 'always' } },
  { id: 'stationery', category: 'shelf', name: 'Stationery corner', description: 'Notebooks, pens, and a small desk calendar.', variant: 'stationery', colors: { primary: '#f59e0b', secondary: '#fcd34d', accent: '#92400e' }, rule: { type: 'always' } },
  { id: 'plants', category: 'shelf', name: 'Little plants', description: 'A row of tiny potted plants for the shelf.', variant: 'plants', colors: { primary: '#65a30d', secondary: '#4d7c0f', accent: '#c2410c' }, price: 55, rule: { type: 'journalEntries', value: 1 } },
  { id: 'trophy', category: 'shelf', name: 'Trophy', description: 'A small cup for the work you finished.', variant: 'trophy', colors: { primary: '#fbbf24', secondary: '#f59e0b', accent: '#b45309' }, price: 60, rule: { type: 'level', value: 5 } },
  { id: 'postcards', category: 'shelf', name: 'Postcards', description: 'Places you have focused from.', variant: 'postcards', colors: { primary: '#38bdf8', secondary: '#f9a8d4', accent: '#fbbf24' }, price: 75, rule: { type: 'journalEntries', value: 5 } },
  { id: 'vinyl', category: 'shelf', name: 'Vinyl and zines', description: 'Records, sketchbooks, and collected zines.', variant: 'vinyl', colors: { primary: '#6366f1', secondary: '#1e293b', accent: '#f472b6' }, price: 80, rule: { type: 'always' } },

  // Plants
  { id: 'fern', category: 'plant', name: 'Small fern', description: 'A soft fern for the windowsill.', variant: 'fern', colors: { primary: '#22c55e', secondary: '#15803d', accent: '#c2410c' }, rule: { type: 'always' } },
  { id: 'monstera', category: 'plant', name: 'Monstera', description: 'A bold leafy plant that fills an empty corner.', variant: 'monstera', colors: { primary: '#16a34a', secondary: '#166534', accent: '#d6d3d1' }, price: 80, rule: { type: 'always' } },
  { id: 'fiddle', category: 'plant', name: 'Fiddle leaf fig', description: 'A tall sculptural tree with broad leaves.', variant: 'fiddle', colors: { primary: '#4d7c0f', secondary: '#365314', accent: '#e7e5e4' }, price: 100, rule: { type: 'always' } },
  { id: 'ivy', category: 'plant', name: 'Hanging ivy', description: 'Trailing vines above the bookshelf.', variant: 'ivy', colors: { primary: '#84cc16', secondary: '#4d7c0f', accent: '#d97706' }, price: 90, rule: { type: 'always' } },
  { id: 'blossom', category: 'plant', name: 'Blossom branch', description: 'A vase of soft spring branches.', variant: 'blossom', colors: { primary: '#f9a8d4', secondary: '#f472b6', accent: '#cbd5e1' }, price: 110, rule: { type: 'always' } },
  { id: 'olive', category: 'plant', name: 'Olive tree', description: 'A rare little tree for steady weekly focus.', variant: 'olive', colors: { primary: '#8ca37b', secondary: '#5f7a56', accent: '#e7e5e4' }, rule: { type: 'weeklyGoals', value: 1 } },

  // Wall art
  { id: 'minimal', category: 'art', name: 'Minimal line print', description: 'A single calm line in a thin oak frame.', variant: 'line', colors: { primary: '#f8fafc', secondary: '#0f172a', accent: '#c89b6d' }, rule: { type: 'always' } },
  { id: 'landscape', category: 'art', name: 'Mountain print', description: 'Soft layered hills in a warm wooden frame.', variant: 'mountain', colors: { primary: '#dbeafe', secondary: '#86efac', accent: '#b08968' }, price: 60, rule: { type: 'always' } },
  { id: 'botanical', category: 'art', name: 'Botanical set', description: 'Three pressed-leaf studies for a gallery feel.', variant: 'botanical', colors: { primary: '#f6f8ef', secondary: '#4d7c0f', accent: '#b08968' }, price: 80, rule: { type: 'always' } },
  { id: 'abstract', category: 'art', name: 'Abstract canvas', description: 'Warm terracotta and cream shapes on canvas.', variant: 'abstract', colors: { primary: '#f4e4d7', secondary: '#c2703d', accent: '#3f3f46' }, price: 100, rule: { type: 'always' } },
  { id: 'gallery', category: 'art', name: 'Gallery wall', description: 'A curated mixed-size collection of frames.', variant: 'gallery', colors: { primary: '#fef3c7', secondary: '#cbd5e1', accent: '#8b5e3c' }, price: 120, rule: { type: 'always' } },
  { id: 'stars', category: 'art', name: 'Night sky poster', description: 'A rare moon-phase poster for completing a major goal.', variant: 'stars', colors: { primary: '#17233f', secondary: '#fbbf24', accent: '#e2e8f0' }, rule: { type: 'completedGoals', value: 1 } },

  // Curtains
  { id: 'linen', category: 'curtain', name: 'Cream linen', description: 'Soft, light linen curtains that let the sun in.', variant: 'linen', colors: { primary: '#f0e6d6', secondary: '#d9c8b0', accent: '#bca78a' }, rule: { type: 'always' } },
  { id: 'sheer', category: 'curtain', name: 'Sheer white', description: 'Airy curtains that glow with morning light.', variant: 'sheer', colors: { primary: '#f8fafc', secondary: '#e2e8f0', accent: '#cbd5e1' }, rule: { type: 'always' } },
  { id: 'sage', category: 'curtain', name: 'Sage drapes', description: 'Soft green curtains with a natural fold.', variant: 'linen', colors: { primary: '#b7c9ad', secondary: '#9ab08f', accent: '#7d9572' }, price: 70, rule: { type: 'always' } },
  { id: 'drapes', category: 'curtain', name: 'Emerald velvet drapes', description: 'Rich velvet curtains for a moody library feel.', variant: 'velvet', colors: { primary: '#255242', secondary: '#183a2e', accent: '#b08d57' }, price: 110, rule: { type: 'always' } },
  { id: 'velvet', category: 'curtain', name: 'Midnight velvet drapes', description: 'Deep indigo curtains for late-night focus.', variant: 'velvet', colors: { primary: '#2c3a5e', secondary: '#1b2642', accent: '#9fb4dd' }, price: 100, rule: { type: 'always' } },

  // Pets
  { id: 'momo', category: 'pet', name: 'Momo', description: 'Your original focus companion, always nearby.', variant: 'momo', colors: { primary: '#60a5fa', secondary: '#ef4444', accent: '#3b2a20' }, rule: { type: 'always' } },
  { id: 'cat', category: 'pet', name: 'Biscuit the cat', description: 'A sleepy ginger cat who loves the rug.', variant: 'cat', colors: { primary: '#f59e0b', secondary: '#d97706', accent: '#fffbeb' }, price: 150, rule: { type: 'always' } },
  { id: 'bunny', category: 'pet', name: 'Pebble the bunny', description: 'A calm cream bunny with soft ears.', variant: 'bunny', colors: { primary: '#f5f5f4', secondary: '#d6d3d1', accent: '#f9a8d4' }, price: 160, rule: { type: 'always' } },
  { id: 'fox', category: 'pet', name: 'Rusty the fox', description: 'A rare companion unlocked by a seven-day focus streak.', variant: 'fox', colors: { primary: '#ea580c', secondary: '#c2410c', accent: '#fffbeb' }, rule: { type: 'streak', value: 7 } },

  // Seasonal decor
  { id: 'lights', category: 'seasonal', name: 'Warm string lights', description: 'A soft row of tiny glowing bulbs across the wall.', variant: 'lights', colors: { primary: '#fde68a', secondary: '#fbbf24', accent: '#fef3c7' }, rule: { type: 'always' } },
  { id: 'garland', category: 'seasonal', name: 'Seasonal garland', description: 'A rare garland that changes with the season.', variant: 'garland', colors: { primary: '#f97316', secondary: '#fbbf24', accent: '#86efac' }, rule: { type: 'monthlyMilestone' } },
  { id: 'wreath', category: 'seasonal', name: 'Leaf wreath', description: 'A hand-gathered wreath for the wall.', variant: 'wreath', colors: { primary: '#ca8a04', secondary: '#a16207', accent: '#dc2626' }, price: 70, rule: { type: 'always' } },
  { id: 'snowglobe', category: 'seasonal', name: 'Snow globe', description: 'A tiny winter scene for the shelf.', variant: 'snowglobe', colors: { primary: '#e0f2fe', secondary: '#bae6fd', accent: '#f8fafc' }, price: 60, rule: { type: 'always' } },
  { id: 'blossoms', category: 'seasonal', name: 'Blossom garland', description: 'Soft pink blossom sprigs draped over the shelf.', variant: 'blossom', colors: { primary: '#f9a8d4', secondary: '#f472b6', accent: '#86efac' }, price: 70, rule: { type: 'always' } },
];

export const AVATAR_SKINS: { id: AvatarSkin; label: string; skin: string; shade: string; blush: string }[] = [
  { id: 'porcelain', label: 'Porcelain', skin: '#f6d7c3', shade: '#e1b49d', blush: '#f2a69c' },
  { id: 'warm', label: 'Warm', skin: '#eac0a0', shade: '#cf9a77', blush: '#e59a85' },
  { id: 'honey', label: 'Honey', skin: '#d49c72', shade: '#b57c52', blush: '#cb806a' },
  { id: 'umber', label: 'Umber', skin: '#a86b47', shade: '#85502f', blush: '#a25f4b' },
  { id: 'deep', label: 'Deep', skin: '#74462d', shade: '#54301d', blush: '#7d4435' },
];

export const AVATAR_HAIR_COLORS: { id: AvatarHairColor; label: string; color: string; shade: string }[] = [
  { id: 'espresso', label: 'Espresso', color: '#3b2a20', shade: '#2a1d16' },
  { id: 'chestnut', label: 'Chestnut', color: '#6b4226', shade: '#4d2e19' },
  { id: 'auburn', label: 'Auburn', color: '#9a4a2e', shade: '#73351f' },
  { id: 'honey', label: 'Honey', color: '#d6a05a', shade: '#b17e3c' },
  { id: 'ink', label: 'Ink', color: '#1f2937', shade: '#111827' },
  { id: 'plum', label: 'Plum', color: '#5b3a63', shade: '#412a48' },
];

export const AVATAR_HAIR_STYLES: { id: AvatarHairStyle; label: string }[] = [
  { id: 'bob', label: 'Bob' },
  { id: 'waves', label: 'Waves' },
  { id: 'short', label: 'Short' },
  { id: 'bun', label: 'Bun' },
  { id: 'braids', label: 'Braids' },
  { id: 'curly', label: 'Curly' },
];

export const AVATAR_OUTFITS: { id: AvatarOutfit; label: string; main: string; shade: string; accent: string }[] = [
  { id: 'knit', label: 'Cosy knit', main: '#c2703d', shade: '#9f562b', accent: '#f6e7d8' },
  { id: 'cardigan', label: 'Soft cardigan', main: '#6b8f71', shade: '#4f7055', accent: '#f4f1e8' },
  { id: 'studio', label: 'Studio shirt', main: '#3f5f8a', shade: '#2f486b', accent: '#f8fafc' },
  { id: 'hoodie', label: 'Weekend hoodie', main: '#7c6f9f', shade: '#5d527d', accent: '#ede9fe' },
  { id: 'shirt', label: 'Linen shirt', main: '#e6d3b8', shade: '#c7b08f', accent: '#8a6a4a' },
];

export const AVATAR_ACCESSORIES: { id: AvatarAccessory; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'scarf', label: 'Scarf' },
];

export const AVATAR_SHOES: { id: AvatarShoes; label: string; main: string; shade: string }[] = [
  { id: 'sneakers', label: 'Sneakers', main: '#f8fafc', shade: '#cbd5e1' },
  { id: 'boots', label: 'Boots', main: '#8b5e3c', shade: '#6b4429' },
  { id: 'slippers', label: 'Slippers', main: '#e7c4b6', shade: '#c99a88' },
  { id: 'loafers', label: 'Loafers', main: '#3f3f46', shade: '#27272a' },
];

export const AVATAR_EXPRESSIONS: { id: AvatarExpression; label: string }[] = [
  { id: 'calm', label: 'Calm' },
  { id: 'smile', label: 'Smile' },
  { id: 'focused', label: 'Focused' },
  { id: 'sleepy', label: 'Sleepy' },
  { id: 'happy', label: 'Happy' },
];

export const AVATAR_POSES: { id: AvatarPose; label: string }[] = [
  { id: 'desk', label: 'At the desk' },
  { id: 'reading', label: 'Reading' },
  { id: 'relaxing', label: 'Relaxing' },
];

export const WINDOW_VIEW_LABELS: Record<WindowView, string> = {
  garden: 'Garden',
  city: 'City lights',
  forest: 'Forest',
  lake: 'Quiet lake',
  mountains: 'Mountains',
};

export const DEFAULT_AVATAR: AvatarProfile = {
  skin: 'warm',
  hairStyle: 'bob',
  hairColor: 'espresso',
  outfit: 'knit',
  accessory: 'none',
  shoes: 'sneakers',
  expression: 'calm',
  pose: 'desk',
};

export const DEFAULT_EQUIP: EquippedItems = {
  wallpaper: 'classic',
  rug: 'classic',
  desk: 'oak',
  lighting: 'classic',
  shelf: 'books',
  plant: 'fern',
  art: 'minimal',
  curtain: 'linen',
  pet: 'momo',
  seasonal: 'lights',
};

export const DEFAULT_WORLD_STATE: WorldState = {
  version: WORLD_VERSION,
  theme: 'cosy',
  windowView: 'garden',
  timeOfDay: 'auto',
  season: 'auto',
  ambience: 'auto',
  lampOn: true,
  equip: { ...DEFAULT_EQUIP },
  purchased: [],
  spentCoins: 0,
  avatar: { ...DEFAULT_AVATAR },
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asString = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value : fallback;

const asNumber = (value: unknown, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

export const itemById = (id: string) => ROOM_ITEMS.find((item) => item.id === id);
export const itemsForCategory = (category: ItemCategory) =>
  ROOM_ITEMS.filter((item) => item.category === category);
export const themeById = (id: ThemeId) => THEMES.find((theme) => theme.id === id) ?? THEMES[0];
export const itemName = (category: ItemCategory, id: string) =>
  itemsForCategory(category).find((item) => item.id === id)?.name ?? 'Classic';

export const monthlyMilestoneFromHistory = (
  history: HistoryEntry[],
  focusMinutes: number,
) => {
  const byMonth = new Map<string, Set<string>>();
  history.forEach((entry) => {
    if (focusMinutesFor(entry, focusMinutes) <= 0) return;
    const month = entry.date.slice(0, 7);
    const set = byMonth.get(month) ?? new Set<string>();
    set.add(entry.date);
    byMonth.set(month, set);
  });
  for (const days of byMonth.values()) {
    if (days.size >= 10) return true;
  }
  return false;
};

export const buildWorldProgress = ({
  history,
  focusMinutes,
  journalEntries,
  achievementStats,
  plannerSummary,
  spentCoins,
}: {
  history: HistoryEntry[];
  focusMinutes: number;
  journalEntries: number;
  achievementStats: AchievementStats;
  plannerSummary: WorldPlannerSummary;
  spentCoins: number;
}): WorldProgress => {
  const totalMinutes = achievementStats.minutes;
  const level = Math.floor(totalMinutes / 100) + 1;
  const xpInLevel = Math.round(totalMinutes % 100);
  const completedGoals = plannerSummary.completedGoals.length;
  const weeklyGoalsCompleted = plannerSummary.completedGoals.filter(
    (goal) => goal.levelLabel === 'Weekly',
  ).length;
  const monthlyMilestone =
    monthlyMilestoneFromHistory(history, focusMinutes) ||
    plannerSummary.completedGoals.some((goal) => goal.levelLabel === 'Monthly');
  const coinsEarned =
    achievementStats.sessions * 5 +
    achievementStats.tasksCompleted * 2 +
    journalEntries * 4 +
    completedGoals * 25 +
    achievementStats.activeDays;
  const safeSpent = Math.max(0, Math.round(spentCoins));
  return {
    level,
    xpInLevel,
    totalMinutes,
    totalSessions: achievementStats.sessions,
    totalTasks: achievementStats.tasksCompleted,
    activeDays: achievementStats.activeDays,
    journalEntries,
    streak: achievementStats.longestStreak,
    completedGoals,
    weeklyGoalsCompleted,
    monthlyMilestone,
    coinsEarned,
    coinsSpent: safeSpent,
    coinsBalance: Math.max(0, coinsEarned - safeSpent),
  };
};

export const themeUnlocked = (theme: RoomTheme, progress: WorldProgress) => {
  if (theme.unlock.type === 'always') return true;
  if (theme.unlock.type === 'level') return progress.level >= theme.unlock.value;
  if (theme.unlock.type === 'completedGoals') {
    return progress.completedGoals >= theme.unlock.value;
  }
  return progress.monthlyMilestone;
};

export const themeUnlockLabel = (theme: RoomTheme, progress: WorldProgress) => {
  if (themeUnlocked(theme, progress)) return 'Unlocked';
  if (theme.unlock.type === 'level') {
    return `Reach level ${theme.unlock.value} (${progress.level}/${theme.unlock.value})`;
  }
  if (theme.unlock.type === 'completedGoals') {
    return `Complete ${theme.unlock.value} goals (${progress.completedGoals}/${theme.unlock.value})`;
  }
  return 'Reach a monthly milestone (10 active days in a month)';
};

export const itemRuleUnlocked = (item: RoomItem, progress: WorldProgress) => {
  const rule = item.rule;
  if (rule.type === 'always') return item.price === undefined;
  if (rule.type === 'level') return progress.level >= rule.value;
  if (rule.type === 'activeDays') return progress.activeDays >= rule.value;
  if (rule.type === 'journalEntries') return progress.journalEntries >= rule.value;
  if (rule.type === 'streak') return progress.streak >= rule.value;
  if (rule.type === 'weeklyGoals') return progress.weeklyGoalsCompleted >= rule.value;
  if (rule.type === 'completedGoals') return progress.completedGoals >= rule.value;
  return progress.monthlyMilestone;
};

export const itemRuleLabel = (item: RoomItem, progress: WorldProgress) => {
  const rule = item.rule;
  if (rule.type === 'always') return item.price ? `${item.price} coins` : 'Starter item';
  if (rule.type === 'level') return `Reach level ${rule.value} (${progress.level}/${rule.value})`;
  if (rule.type === 'activeDays') {
    return `Focus on ${rule.value} days (${progress.activeDays}/${rule.value})`;
  }
  if (rule.type === 'journalEntries') {
    return `Write ${rule.value} journal ${rule.value === 1 ? 'entry' : 'entries'} (${progress.journalEntries}/${rule.value})`;
  }
  if (rule.type === 'streak') {
    return `Focus for ${rule.value} days in a row (${progress.streak}/${rule.value})`;
  }
  if (rule.type === 'weeklyGoals') {
    return `Complete ${rule.value} weekly ${rule.value === 1 ? 'goal' : 'goals'} (${progress.weeklyGoalsCompleted}/${rule.value})`;
  }
  if (rule.type === 'completedGoals') {
    return `Complete ${rule.value} ${rule.value === 1 ? 'goal' : 'goals'} (${progress.completedGoals}/${rule.value})`;
  }
  return progress.monthlyMilestone
    ? 'Monthly milestone reached'
    : 'Reach a monthly milestone (10 active days in a month)';
};

export const itemOwned = (
  item: RoomItem,
  state: WorldState,
  progress: WorldProgress,
) =>
  itemRuleUnlocked(item, progress) || state.purchased.includes(item.id);

export const itemPrice = (item: RoomItem) => item.price ?? 0;

export const equipItem = (
  state: WorldState,
  item: RoomItem,
  progress: WorldProgress,
): WorldState | null => {
  if (!itemOwned(item, state, progress)) return null;
  return {
    ...state,
    equip: { ...state.equip, [item.category]: item.id },
  };
};

export const buyItem = (
  state: WorldState,
  item: RoomItem,
  progress: WorldProgress,
): WorldState | null => {
  if (itemOwned(item, state, progress)) return equipItem(state, item, progress);
  if (!item.price || progress.coinsBalance < item.price) return null;
  return {
    ...state,
    purchased: Array.from(new Set([...state.purchased, item.id])),
    spentCoins: state.spentCoins + item.price,
    equip: { ...state.equip, [item.category]: item.id },
  };
};

export const applyTheme = (state: WorldState, theme: RoomTheme): WorldState => ({
  ...state,
  theme: theme.id,
});

export const getActiveTheme = (state: WorldState, progress: WorldProgress) => {
  const theme = themeById(state.theme);
  return themeUnlocked(theme, progress) ? theme : THEMES[0];
};

const normalizeAvatar = (value: unknown): AvatarProfile => {
  if (!isRecord(value)) return { ...DEFAULT_AVATAR };
  const hairs = AVATAR_HAIR_STYLES.map((item) => item.id);
  const hairColors = AVATAR_HAIR_COLORS.map((item) => item.id);
  const outfits = AVATAR_OUTFITS.map((item) => item.id);
  const accessories = AVATAR_ACCESSORIES.map((item) => item.id);
  const shoes = AVATAR_SHOES.map((item) => item.id);
  const expressions = AVATAR_EXPRESSIONS.map((item) => item.id);
  const poses = AVATAR_POSES.map((item) => item.id);
  const pick = <T extends string>(list: T[], raw: unknown, fallback: T): T =>
    typeof raw === 'string' && (list as string[]).includes(raw) ? (raw as T) : fallback;
  return {
    skin: pick(AVATAR_SKINS.map((item) => item.id), value.skin, DEFAULT_AVATAR.skin),
    hairStyle: pick(hairs, value.hairStyle, DEFAULT_AVATAR.hairStyle),
    hairColor: pick(hairColors, value.hairColor, DEFAULT_AVATAR.hairColor),
    outfit: pick(outfits, value.outfit, DEFAULT_AVATAR.outfit),
    accessory: pick(accessories, value.accessory, DEFAULT_AVATAR.accessory),
    shoes: pick(shoes, value.shoes, DEFAULT_AVATAR.shoes),
    expression: pick(expressions, value.expression, DEFAULT_AVATAR.expression),
    pose: pick(poses, value.pose, DEFAULT_AVATAR.pose),
  };
};

const normalizeEquip = (value: unknown): EquippedItems => {
  const result: EquippedItems = { ...DEFAULT_EQUIP };
  if (!isRecord(value)) return result;
  ITEM_CATEGORIES.forEach(({ id: category }) => {
    const raw = asString(value[category]);
    const match = itemsForCategory(category).find((item) => item.id === raw);
    if (match) result[category] = match.id;
  });
  return result;
};

export const normalizeWorldState = (value: unknown): WorldState => {
  if (!isRecord(value)) return { ...DEFAULT_WORLD_STATE, equip: { ...DEFAULT_EQUIP }, avatar: { ...DEFAULT_AVATAR } };
  const themeId = asString(value.theme) as ThemeId;
  const theme = THEMES.some((item) => item.id === themeId) ? themeId : DEFAULT_WORLD_STATE.theme;
  const windowView = asString(value.windowView) as WindowView;
  const view = WINDOW_VIEW_LABELS[windowView] ? windowView : DEFAULT_WORLD_STATE.windowView;
  const timeOfDay = asString(value.timeOfDay) as TimeOfDay;
  const time = ['auto', 'day', 'night'].includes(timeOfDay)
    ? timeOfDay
    : DEFAULT_WORLD_STATE.timeOfDay;
  const season = asString(value.season) as Season;
  const validSeason = ['auto', 'spring', 'summer', 'autumn', 'winter'].includes(season)
    ? season
    : DEFAULT_WORLD_STATE.season;
  const ambience = asString(value.ambience) as Ambience;
  const validAmbience = ['auto', 'clear', 'rain', 'petals', 'leaves', 'snow', 'fireflies'].includes(ambience)
    ? ambience
    : DEFAULT_WORLD_STATE.ambience;
  const purchased = Array.isArray(value.purchased)
    ? Array.from(
        new Set(
          value.purchased.filter(
            (id): id is string => typeof id === 'string' && Boolean(itemById(id)),
          ),
        ),
      )
    : [];
  return {
    version: WORLD_VERSION,
    theme,
    windowView: view,
    timeOfDay: time,
    season: validSeason,
    ambience: validAmbience,
    lampOn: typeof value.lampOn === 'boolean' ? value.lampOn : true,
    equip: normalizeEquip(value.equip),
    purchased,
    spentCoins: Math.max(0, Math.round(asNumber(value.spentCoins, 0))),
    avatar: normalizeAvatar(value.avatar),
  };
};

const loadLegacyDecor = (): Partial<WorldState> | null => {
  try {
    const saved = localStorage.getItem('optima-decor');
    if (!saved) return null;
    const parsed: unknown = JSON.parse(saved);
    if (!isRecord(parsed)) return null;
    const legacyEquip: Partial<Record<ItemCategory, string>> = {};
    const mapSlot = (category: ItemCategory, oldField: string) => {
      const raw = asString(parsed[oldField]);
      if (itemsForCategory(category).some((item) => item.id === raw)) {
        legacyEquip[category] = raw;
      }
    };
    mapSlot('wallpaper', 'wall');
    mapSlot('rug', 'rug');
    mapSlot('lighting', 'lamp');
    mapSlot('shelf', 'shelf');
    mapSlot('desk', 'desk');
    const equip = { ...DEFAULT_EQUIP, ...legacyEquip };
    return {
      equip,
      purchased: Object.values(legacyEquip).filter(
        (id): id is string => typeof id === 'string',
      ),
      season: asString(parsed.season) as Season,
      ambience: asString(parsed.ambience) as Ambience,
    };
  } catch (error) {
    console.error('Failed to read legacy room decor:', error);
    return null;
  }
};

export const loadWorldState = (): WorldState => {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_WORLD_STATE, equip: { ...DEFAULT_EQUIP }, avatar: { ...DEFAULT_AVATAR } };
  }
  try {
    const saved = localStorage.getItem(WORLD_STORAGE_KEY);
    if (saved) return normalizeWorldState(JSON.parse(saved));
  } catch (error) {
    console.error('Failed to load world state:', error);
  }
  const legacy = loadLegacyDecor();
  if (legacy) {
    return normalizeWorldState({ ...DEFAULT_WORLD_STATE, ...legacy });
  }
  return { ...DEFAULT_WORLD_STATE, equip: { ...DEFAULT_EQUIP }, avatar: { ...DEFAULT_AVATAR } };
};

export const saveWorldState = (state: WorldState) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save world state:', error);
  }
};
