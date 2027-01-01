import { focusMinutesFor, formatMinutes } from '@/lib/focusData';
import type { HistoryEntry } from '@/lib/focusData';
import type { AchievementStats } from '@/lib/achievements';
import type { WorldMemory } from '@/lib/world';

export type GardenSeason = 'winter' | 'spring' | 'summer' | 'autumn';

export type GardenStageDefinition = {
  stage: number;
  name: string;
  minScore: number;
};

export type GardenMonth = {
  monthIndex: number;
  key: string;
  label: string;
  shortLabel: string;
  season: GardenSeason;
  minutes: number;
  activeDays: number;
  tasks: number;
  journalEntries: number;
  score: number;
  stage: number;
  stageName: string;
  flowers: number;
  isCurrent: boolean;
  isFuture: boolean;
};

export type GardenPlantMetric =
  | 'sessions'
  | 'activeDays'
  | 'journalEntries'
  | 'minutes'
  | 'tasksCompleted'
  | 'longestStreak';

export type GardenPlant = {
  id: string;
  name: string;
  description: string;
  ruleLabel: string;
  metric: GardenPlantMetric;
  target: number;
};

export type GardenPlantProgress = {
  plant: GardenPlant;
  value: number;
  progress: number;
  unlocked: boolean;
};

export const GARDEN_STAGE_DEFS: GardenStageDefinition[] = [
  { stage: 0, name: 'Quiet soil', minScore: 0 },
  { stage: 1, name: 'First sprout', minScore: 1 },
  { stage: 2, name: 'Leafy growth', minScore: 8 },
  { stage: 3, name: 'In bloom', minScore: 18 },
  { stage: 4, name: 'Flourishing', minScore: 32 },
  { stage: 5, name: 'Garden tree', minScore: 50 },
];

export const GARDEN_PLANTS: GardenPlant[] = [
  {
    id: 'fern',
    name: 'Fern',
    description: 'A small fern for the first focused step.',
    ruleLabel: 'Complete your first focus session.',
    metric: 'sessions',
    target: 1,
  },
  {
    id: 'daisy',
    name: 'Daisy',
    description: 'Daisies open when you show up on more than one day.',
    ruleLabel: 'Focus on 3 different days.',
    metric: 'activeDays',
    target: 3,
  },
  {
    id: 'lavender',
    name: 'Lavender',
    description: 'A quiet sprig for reflection and honesty.',
    ruleLabel: 'Write 3 journal entries.',
    metric: 'journalEntries',
    target: 3,
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    description: 'A bright bloom for steady hours of work.',
    ruleLabel: 'Focus for 5 hours.',
    metric: 'minutes',
    target: 300,
  },
  {
    id: 'ivy',
    name: 'Ivy',
    description: 'Ivy climbs on the small things you finish.',
    ruleLabel: 'Complete 10 tasks.',
    metric: 'tasksCompleted',
    target: 10,
  },
  {
    id: 'maple',
    name: 'Maple',
    description: 'A warm tree for a deeper body of focused work.',
    ruleLabel: 'Focus for 15 hours.',
    metric: 'minutes',
    target: 900,
  },
  {
    id: 'cherry',
    name: 'Cherry Blossom',
    description: 'Blossoms return when you keep showing up.',
    ruleLabel: 'Focus 7 days in a row.',
    metric: 'longestStreak',
    target: 7,
  },
  {
    id: 'oak',
    name: 'Oak',
    description: 'A strong oak for twenty-five hours in the garden.',
    ruleLabel: 'Focus for 25 hours.',
    metric: 'minutes',
    target: 1500,
  },
];

const seasonForMonth = (monthIndex: number): GardenSeason => {
  if (monthIndex === 11 || monthIndex <= 1) return 'winter';
  if (monthIndex <= 4) return 'spring';
  if (monthIndex <= 7) return 'summer';
  return 'autumn';
};

export const gardenStageForScore = (score: number) => {
  let stage = 0;
  GARDEN_STAGE_DEFS.forEach((definition) => {
    if (score >= definition.minScore) stage = definition.stage;
  });
  return stage;
};

export const gardenStageName = (stage: number) =>
  GARDEN_STAGE_DEFS.find((definition) => definition.stage === stage)?.name ??
  'Quiet soil';

export const buildGardenMonths = (
  history: HistoryEntry[],
  focusMinutes: number,
  journalMemories: WorldMemory[],
  year: number,
  now: Date = new Date(),
): GardenMonth[] => {
  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  return Array.from({ length: 12 }, (_, monthIndex) => {
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const monthEntries = history.filter((entry) => entry.date.startsWith(key));
    const minutes = monthEntries.reduce(
      (total, entry) => total + focusMinutesFor(entry, focusMinutes),
      0,
    );
    const activeDays = new Set(
      monthEntries
        .filter((entry) => focusMinutesFor(entry, focusMinutes) > 0)
        .map((entry) => entry.date),
    ).size;
    const tasks = monthEntries.reduce(
      (total, entry) => total + (entry.completedTasks?.length ?? 0),
      0,
    );
    const journalEntries = journalMemories.filter((memory) =>
      memory.date.startsWith(key),
    ).length;
    const isFuture = key > currentKey;
    const isCurrent = key === currentKey;
    const rawScore = activeDays * 2 + Math.floor(minutes / 30) + tasks + journalEntries * 2;
    const score = isFuture ? 0 : rawScore;
    const stage = isFuture ? 0 : gardenStageForScore(score);
    const flowers = isFuture ? 0 : stage >= 5 ? 3 : stage === 4 ? 2 : stage === 3 ? 1 : 0;
    const monthDate = new Date(Date.UTC(year, monthIndex, 1));

    return {
      monthIndex,
      key,
      label: monthDate.toLocaleDateString('en-US', {
        month: 'long',
        timeZone: 'UTC',
      }),
      shortLabel: monthDate.toLocaleDateString('en-US', {
        month: 'short',
        timeZone: 'UTC',
      }),
      season: seasonForMonth(monthIndex),
      minutes,
      activeDays,
      tasks,
      journalEntries,
      score,
      stage,
      stageName: isFuture ? 'Waiting for you' : gardenStageName(stage),
      flowers,
      isCurrent,
      isFuture,
    };
  });
};

const plantValue = (metric: GardenPlantMetric, stats: AchievementStats) =>
  stats[metric];

export const evaluateGardenPlants = (
  stats: AchievementStats,
): GardenPlantProgress[] =>
  GARDEN_PLANTS.map((plant) => {
    const value = plantValue(plant.metric, stats);
    const progress = Math.min(1, Math.max(0, value / plant.target));
    return {
      plant,
      value,
      progress,
      unlocked: value >= plant.target,
    };
  });

export const formatGardenPlantValue = (
  metric: GardenPlantMetric,
  value: number,
) => {
  if (metric === 'minutes') return formatMinutes(value);
  if (metric === 'activeDays' || metric === 'longestStreak') {
    return `${value} ${value === 1 ? 'day' : 'days'}`;
  }
  if (metric === 'journalEntries') {
    return `${value} ${value === 1 ? 'entry' : 'entries'}`;
  }
  if (metric === 'sessions') {
    return `${value} ${value === 1 ? 'session' : 'sessions'}`;
  }
  return `${value} ${value === 1 ? 'task' : 'tasks'}`;
};
