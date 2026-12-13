import { dayKey, focusMinutesFor } from '@/lib/focusData';
import type { HistoryEntry, TaskRecord } from '@/lib/focusData';
import type { InterruptionEvent } from '@/lib/interruptions';

const STORAGE_KEY = 'optima-weekly-reviews';

const PROJECT_NAMES: Record<string, string> = {
  work: 'Work',
  personal: 'Personal',
  learning: 'Learning',
  health: 'Health',
  errands: 'Errands',
  unassigned: 'Unassigned',
};

export type WeeklyStats = {
  weekStart: string;
  weekEnd: string;
  minutes: number;
  sessions: number;
  tasksCompleted: number;
  activeDays: number;
  interruptions: number;
  topProject: { name: string; minutes: number } | null;
  bestDay: { date: string; minutes: number } | null;
  previousMinutes: number;
};

export type WeeklyReview = {
  weekStart: string;
  weekEnd: string;
  wins: string;
  carryForward: string;
  adjustment: string;
  priorities: string;
  savedAt: string;
};

export const weekStartKey = (from = dayKey(), offsetWeeks = 0) => {
  const date = new Date(`${from}T00:00:00Z`);
  const day = date.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + diff + offsetWeeks * 7);
  return date.toISOString().slice(0, 10);
};

export const weekEndKey = (weekStart: string) => {
  const date = new Date(`${weekStart}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 6);
  return date.toISOString().slice(0, 10);
};

export const formatWeekRange = (weekStart: string, weekEnd: string) => {
  const start = new Date(`${weekStart}T00:00:00Z`);
  const end = new Date(`${weekEnd}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';
  return `${start.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })} to ${end.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })}`;
};

const entriesForRange = (history: HistoryEntry[], start: string, end: string) =>
  history.filter((entry) => entry.date >= start && entry.date <= end);

const statsForRange = (
  history: HistoryEntry[],
  tasks: TaskRecord[],
  focusMinutes: number,
  interruptions: InterruptionEvent[],
  start: string,
  end: string,
) => {
  const entries = entriesForRange(history, start, end);
  const projectTotals = new Map<string, number>();
  let minutes = 0;
  let sessions = 0;
  let tasksCompleted = 0;
  let activeDays = 0;

  entries.forEach((entry) => {
    const entryMinutes = focusMinutesFor(entry, focusMinutes);
    minutes += entryMinutes;
    sessions += entry.sessions?.length ?? entry.pomosCount ?? 0;
    tasksCompleted += entry.completedTasks?.length ?? 0;
    if (entryMinutes > 0) activeDays += 1;

    (entry.sessions ?? []).forEach((session) => {
      const sessionMinutes = Number(session.minutes);
      const safeMinutes =
        Number.isFinite(sessionMinutes) && sessionMinutes > 0
          ? sessionMinutes
          : focusMinutes;
      const projectKeys = Array.from(
        new Set(
          (session.taskIds ?? [])
            .map((id) => tasks.find((task) => task.id === id)?.project)
            .filter((project): project is string => Boolean(project)),
        ),
      );

      if (projectKeys.length === 0) {
        projectTotals.set(
          'unassigned',
          (projectTotals.get('unassigned') ?? 0) + safeMinutes,
        );
        return;
      }

      const share = safeMinutes / projectKeys.length;
      projectKeys.forEach((key) => {
        projectTotals.set(key, (projectTotals.get(key) ?? 0) + share);
      });
    });
  });

  const bestDay = entries.reduce<{ date: string; minutes: number } | null>(
    (best, entry) => {
      const value = focusMinutesFor(entry, focusMinutes);
      return value > (best?.minutes ?? 0)
        ? { date: entry.date, minutes: value }
        : best;
    },
    null,
  );

  const topProject =
    Array.from(projectTotals.entries())
      .sort(([, a], [, b]) => b - a)
      .map(([key, value]) => ({
        name: PROJECT_NAMES[key] ?? key,
        minutes: Math.round(value),
      }))[0] ?? null;

  return {
    minutes: Math.round(minutes),
    sessions,
    tasksCompleted,
    activeDays,
    interruptions: interruptions.filter(
      (event) => event.date >= start && event.date <= end,
    ).length,
    topProject,
    bestDay: bestDay && bestDay.minutes > 0 ? bestDay : null,
  };
};

export const buildWeeklyStats = ({
  history,
  tasks,
  focusMinutes,
  interruptions,
  weekStart = weekStartKey(),
}: {
  history: HistoryEntry[];
  tasks: TaskRecord[];
  focusMinutes: number;
  interruptions: InterruptionEvent[];
  weekStart?: string;
}): WeeklyStats => {
  const weekEnd = weekEndKey(weekStart);
  const current = statsForRange(
    history,
    tasks,
    focusMinutes,
    interruptions,
    weekStart,
    weekEnd,
  );
  const previousStart = weekStartKey(weekStart, -1);
  const previousEnd = weekEndKey(previousStart);
  const previous = statsForRange(
    history,
    tasks,
    focusMinutes,
    interruptions,
    previousStart,
    previousEnd,
  );

  return {
    weekStart,
    weekEnd,
    ...current,
    previousMinutes: previous.minutes,
  };
};

export const loadWeeklyReviews = (): WeeklyReview[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (review): review is WeeklyReview =>
          Boolean(
            review &&
              typeof review.weekStart === 'string' &&
              typeof review.weekEnd === 'string' &&
              typeof review.wins === 'string' &&
              typeof review.carryForward === 'string' &&
              typeof review.adjustment === 'string' &&
              typeof review.priorities === 'string' &&
              typeof review.savedAt === 'string',
          ),
      )
      .sort((a, b) => b.weekStart.localeCompare(a.weekStart));
  } catch (error) {
    console.error('Failed to load weekly reviews:', error);
    return [];
  }
};

export const saveWeeklyReviews = (reviews: WeeklyReview[]) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch (error) {
    console.error('Failed to save weekly reviews:', error);
  }
};

export const upsertWeeklyReview = (
  reviews: WeeklyReview[],
  review: WeeklyReview,
) => {
  const next = reviews.filter((item) => item.weekStart !== review.weekStart);
  next.push(review);
  return next.sort((a, b) => b.weekStart.localeCompare(a.weekStart));
};

export const findWeeklyReview = (
  reviews: WeeklyReview[],
  weekStart = weekStartKey(),
) => reviews.find((review) => review.weekStart === weekStart) ?? null;
