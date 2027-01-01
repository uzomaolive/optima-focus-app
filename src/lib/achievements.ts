import { getDecorStats, DECOR_ITEMS, isUnlocked } from '@/lib/decor';
import { focusMinutesFor, formatMinutes } from '@/lib/focusData';
import type { HistoryEntry } from '@/lib/focusData';
import { DESTINATIONS } from '@/lib/journey';

export type AchievementCategory =
  | 'focus'
  | 'consistency'
  | 'reflection'
  | 'tasks'
  | 'journey'
  | 'room';

export type AchievementMetric =
  | 'minutes'
  | 'sessions'
  | 'activeDays'
  | 'longestStreak'
  | 'journalEntries'
  | 'tasksCompleted'
  | 'destinations'
  | 'decorUnlocked'
  | 'longestSession'
  | 'earlySessions'
  | 'lateSessions'
  | 'comebacks';

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'special';

export type AchievementIcon =
  | 'sparkles'
  | 'flame'
  | 'medal'
  | 'clock'
  | 'trophy'
  | 'crown'
  | 'calendar'
  | 'calendarCheck'
  | 'sun'
  | 'bookOpen'
  | 'bookMarked'
  | 'library'
  | 'check'
  | 'checkCircle'
  | 'listChecks'
  | 'compass'
  | 'globe'
  | 'palette'
  | 'home'
  | 'sunrise'
  | 'moon'
  | 'zap'
  | 'rotate';

export type Achievement = {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  metric: AchievementMetric;
  target: number;
  tier: AchievementTier;
  icon: AchievementIcon;
};

export type AchievementStats = Record<AchievementMetric, number>;

export type AchievementProgress = Achievement & {
  value: number;
  progress: number;
  unlocked: boolean;
};

export type AchievementStatsInput = {
  history: HistoryEntry[];
  focusMinutes: number;
  journalEntries: number;
};

export const ACHIEVEMENT_CATEGORIES: { id: AchievementCategory; label: string }[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'consistency', label: 'Consistency' },
  { id: 'reflection', label: 'Reflection' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'journey', label: 'Journey' },
  { id: 'room', label: 'Room' },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-session',
    title: 'First Step',
    description: 'Finish your first focus session.',
    category: 'focus',
    metric: 'sessions',
    target: 1,
    tier: 'bronze',
    icon: 'sparkles',
  },
  {
    id: 'ten-sessions',
    title: 'Ten Sessions',
    description: 'Complete ten focus sessions.',
    category: 'focus',
    metric: 'sessions',
    target: 10,
    tier: 'silver',
    icon: 'flame',
  },
  {
    id: 'fifty-sessions',
    title: 'Fifty Sessions',
    description: 'Complete fifty focus sessions.',
    category: 'focus',
    metric: 'sessions',
    target: 50,
    tier: 'gold',
    icon: 'medal',
  },
  {
    id: 'ten-hours',
    title: 'Ten Hours In',
    description: 'Reach ten hours of lifetime focus.',
    category: 'focus',
    metric: 'minutes',
    target: 600,
    tier: 'silver',
    icon: 'clock',
  },
  {
    id: 'hundred-hours',
    title: 'Century',
    description: 'Reach one hundred hours of lifetime focus.',
    category: 'focus',
    metric: 'minutes',
    target: 6000,
    tier: 'gold',
    icon: 'trophy',
  },
  {
    id: 'five-hundred-hours',
    title: 'Legacy',
    description: 'Reach five hundred hours of lifetime focus.',
    category: 'focus',
    metric: 'minutes',
    target: 30000,
    tier: 'special',
    icon: 'crown',
  },
  {
    id: 'seven-days',
    title: 'First Week',
    description: 'Focus on seven different days.',
    category: 'consistency',
    metric: 'activeDays',
    target: 7,
    tier: 'bronze',
    icon: 'calendar',
  },
  {
    id: 'thirty-days',
    title: 'A Month of Focus',
    description: 'Focus on thirty different days.',
    category: 'consistency',
    metric: 'activeDays',
    target: 30,
    tier: 'silver',
    icon: 'calendarCheck',
  },
  {
    id: 'hundred-days',
    title: 'Hundred Days',
    description: 'Focus on one hundred different days.',
    category: 'consistency',
    metric: 'activeDays',
    target: 100,
    tier: 'gold',
    icon: 'sun',
  },
  {
    id: 'seven-day-streak',
    title: 'Seven in a Row',
    description: 'Focus for seven consecutive days.',
    category: 'consistency',
    metric: 'longestStreak',
    target: 7,
    tier: 'silver',
    icon: 'flame',
  },
  {
    id: 'early-bird',
    title: 'Early Bird',
    description: 'Start a focus session before 7 AM.',
    category: 'consistency',
    metric: 'earlySessions',
    target: 1,
    tier: 'bronze',
    icon: 'sunrise',
  },
  {
    id: 'night-owl',
    title: 'Night Owl',
    description: 'Finish a focus session after 10 PM.',
    category: 'consistency',
    metric: 'lateSessions',
    target: 1,
    tier: 'silver',
    icon: 'moon',
  },
  {
    id: 'comeback-kid',
    title: 'Comeback Kid',
    description: 'Return to focus after a week away.',
    category: 'consistency',
    metric: 'comebacks',
    target: 1,
    tier: 'silver',
    icon: 'rotate',
  },
  {
    id: 'first-journal',
    title: 'First Reflection',
    description: 'Write your first journal entry.',
    category: 'reflection',
    metric: 'journalEntries',
    target: 1,
    tier: 'bronze',
    icon: 'bookOpen',
  },
  {
    id: 'ten-journals',
    title: 'Ten Reflections',
    description: 'Write ten journal entries.',
    category: 'reflection',
    metric: 'journalEntries',
    target: 10,
    tier: 'silver',
    icon: 'bookMarked',
  },
  {
    id: 'fifty-journals',
    title: 'Fifty Reflections',
    description: 'Write fifty journal entries.',
    category: 'reflection',
    metric: 'journalEntries',
    target: 50,
    tier: 'gold',
    icon: 'library',
  },
  {
    id: 'first-task',
    title: 'First Task',
    description: 'Complete your first task.',
    category: 'tasks',
    metric: 'tasksCompleted',
    target: 1,
    tier: 'bronze',
    icon: 'check',
  },
  {
    id: 'twenty-five-tasks',
    title: 'Task Runner',
    description: 'Complete twenty five tasks.',
    category: 'tasks',
    metric: 'tasksCompleted',
    target: 25,
    tier: 'silver',
    icon: 'checkCircle',
  },
  {
    id: 'hundred-tasks',
    title: 'Century of Tasks',
    description: 'Complete one hundred tasks.',
    category: 'tasks',
    metric: 'tasksCompleted',
    target: 100,
    tier: 'gold',
    icon: 'listChecks',
  },
  {
    id: 'first-destination',
    title: 'First Postcard',
    description: 'Reach your first destination.',
    category: 'journey',
    metric: 'destinations',
    target: 1,
    tier: 'silver',
    icon: 'compass',
  },
  {
    id: 'all-destinations',
    title: 'World Tour',
    description: 'Unlock every destination.',
    category: 'journey',
    metric: 'destinations',
    target: 8,
    tier: 'special',
    icon: 'globe',
  },
  {
    id: 'four-decor',
    title: 'Nest Builder',
    description: 'Unlock eight room decor items.',
    category: 'room',
    metric: 'decorUnlocked',
    target: 8,
    tier: 'silver',
    icon: 'palette',
  },
  {
    id: 'all-decor',
    title: 'Collector',
    description: 'Unlock every room decor item.',
    category: 'room',
    metric: 'decorUnlocked',
    target: DECOR_ITEMS.length,
    tier: 'gold',
    icon: 'home',
  },
  {
    id: 'deep-session',
    title: 'Deep Focus',
    description: 'Finish a focus session of 45 minutes or more.',
    category: 'focus',
    metric: 'longestSession',
    target: 45,
    tier: 'silver',
    icon: 'clock',
  },
  {
    id: 'deep-worker',
    title: 'Deep Worker',
    description: 'Finish a focus session of 90 minutes or more.',
    category: 'focus',
    metric: 'longestSession',
    target: 90,
    tier: 'gold',
    icon: 'zap',
  },
];

const activeDatesFrom = (history: HistoryEntry[], focusMinutes: number) =>
  Array.from(
    new Set(
      history
        .filter((entry) => focusMinutesFor(entry, focusMinutes) > 0)
        .map((entry) => entry.date)
        .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)),
    ),
  ).sort();

const longestStreakFrom = (dates: string[]) => {
  if (dates.length === 0) return 0;

  let longest = 1;
  let current = 1;

  for (let index = 1; index < dates.length; index += 1) {
    const previous = Date.parse(`${dates[index - 1]}T00:00:00Z`);
    const next = Date.parse(`${dates[index]}T00:00:00Z`);
    if (next - previous === 24 * 60 * 60 * 1000) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }

  return longest;
};

export const buildAchievementStats = ({
  history,
  focusMinutes,
  journalEntries,
}: AchievementStatsInput): AchievementStats => {
  const activeDates = activeDatesFrom(history, focusMinutes);
  const decorStats = getDecorStats(history, focusMinutes, journalEntries);

  const sessions = history.reduce(
    (total, entry) => total + (entry.sessions?.length ?? entry.pomosCount ?? 0),
    0,
  );
  const tasksCompleted = history.reduce(
    (total, entry) => total + (entry.completedTasks?.length ?? 0),
    0,
  );
  const lifetimeMinutes = history.reduce(
    (total, entry) => total + focusMinutesFor(entry, focusMinutes),
    0,
  );
  const longestSession = history.reduce((longest, entry) => {
    const entryLongest = (entry.sessions ?? []).reduce((inner, session) => {
      const minutes = Number(session.minutes);
      return Number.isFinite(minutes) && minutes > 0 ? Math.max(inner, minutes) : inner;
    }, 0);
    return Math.max(longest, entryLongest);
  }, 0);
  const destinations = DESTINATIONS.filter(
    (destination) => lifetimeMinutes >= destination.hours * 60,
  ).length;
  const decorUnlocked = DECOR_ITEMS.filter((item) => isUnlocked(item.rule, decorStats)).length;
  const startingHours = history.flatMap((entry) =>
    (entry.sessions ?? [])
      .map((session) => (session.startedAt ? new Date(session.startedAt) : null))
      .filter((date): date is Date => Boolean(date && !Number.isNaN(date.getTime())))
      .map((date) => date.getHours()),
  );
  const earlySessions = startingHours.filter((hour) => hour < 7).length;
  const lateSessions = startingHours.filter((hour) => hour >= 22 || hour < 4).length;

  let comebacks = 0;
  for (let index = 1; index < activeDates.length; index += 1) {
    const previous = Date.parse(`${activeDates[index - 1]}T00:00:00Z`);
    const next = Date.parse(`${activeDates[index]}T00:00:00Z`);
    if (next - previous >= 7 * 24 * 60 * 60 * 1000) {
      comebacks += 1;
    }
  }

  return {
    minutes: lifetimeMinutes,
    sessions,
    activeDays: activeDates.length,
    longestStreak: longestStreakFrom(activeDates),
    journalEntries,
    tasksCompleted,
    destinations,
    decorUnlocked,
    longestSession,
    earlySessions,
    lateSessions,
    comebacks,
  };
};

export const evaluateAchievements = (stats: AchievementStats): AchievementProgress[] =>
  ACHIEVEMENTS.map((achievement) => {
    const value = stats[achievement.metric];
    const progress = Math.min(1, Math.max(0, value / achievement.target));
    return {
      ...achievement,
      value,
      progress,
      unlocked: value >= achievement.target,
    };
  });

export const earnedAchievementIds = (achievements: AchievementProgress[]) =>
  achievements.filter((achievement) => achievement.unlocked).map((achievement) => achievement.id);

export const nextAchievement = (achievements: AchievementProgress[]) => {
  const locked = achievements.filter((achievement) => !achievement.unlocked);
  if (locked.length === 0) return null;
  if (!achievements.some((achievement) => achievement.unlocked)) return locked[0];

  return locked.sort((a, b) => b.progress - a.progress)[0];
};

export const formatAchievementValue = (achievement: Achievement, value: number) => {
  if (achievement.metric === 'minutes' || achievement.metric === 'longestSession') {
    return formatMinutes(value);
  }
  if (achievement.metric === 'activeDays' || achievement.metric === 'longestStreak') {
    return `${value} ${value === 1 ? 'day' : 'days'}`;
  }
  if (achievement.metric === 'journalEntries') {
    return `${value} ${value === 1 ? 'entry' : 'entries'}`;
  }
  if (achievement.metric === 'sessions') {
    return `${value} ${value === 1 ? 'session' : 'sessions'}`;
  }
  if (achievement.metric === 'tasksCompleted') {
    return `${value} ${value === 1 ? 'task' : 'tasks'}`;
  }
  if (achievement.metric === 'destinations') {
    return `${value} ${value === 1 ? 'destination' : 'destinations'}`;
  }
  if (achievement.metric === 'earlySessions') {
    return `${value} ${value === 1 ? 'early session' : 'early sessions'}`;
  }
  if (achievement.metric === 'lateSessions') {
    return `${value} ${value === 1 ? 'late session' : 'late sessions'}`;
  }
  if (achievement.metric === 'comebacks') {
    return `${value} ${value === 1 ? 'comeback' : 'comebacks'}`;
  }
  return `${value} ${value === 1 ? 'item' : 'items'}`;
};

export const formatAchievementProgress = (achievement: AchievementProgress) =>
  `${formatAchievementValue(achievement, achievement.value)} / ${formatAchievementValue(
    achievement,
    achievement.target,
  )}`;

export const formatAchievementRemaining = (achievement: AchievementProgress) =>
  formatAchievementValue(achievement, Math.max(0, achievement.target - achievement.value));

const SEEN_KEY = 'optima-achievements';

export const loadSeenAchievements = (): string[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem(SEEN_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as { seen?: unknown };
    return Array.isArray(parsed.seen)
      ? parsed.seen.filter((id): id is string => typeof id === 'string')
      : [];
  } catch (error) {
    console.error('Failed to load seen achievements:', error);
    return [];
  }
};

export const saveSeenAchievements = (seen: string[]) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify({ seen }));
  } catch (error) {
    console.error('Failed to save seen achievements:', error);
  }
};
