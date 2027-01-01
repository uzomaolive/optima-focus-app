import type { GoalLevel, PlannerGoal } from '@/lib/planner';

export type PeriodRange = {
  start: string;
  end: string;
};

export const GOAL_LEVEL_ORDER: GoalLevel[] = ['annual', 'quarterly', 'monthly', 'weekly', 'daily'];

export const GOAL_LEVEL_LABELS: Record<GoalLevel, string> = {
  annual: 'Annual',
  quarterly: 'Quarterly',
  monthly: 'Monthly',
  weekly: 'Weekly',
  daily: 'Daily',
};

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ANNUAL_PATTERN = /^(\d{4})$/;
const QUARTER_PATTERN = /^(\d{4})-Q([1-4])$/;
const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;
const WEEK_PATTERN = /^(\d{4})-W(\d{2})$/;

const pad2 = (value: number) => String(value).padStart(2, '0');

const parseDateKey = (dateKey: string): Date | null => {
  if (!DATE_KEY_PATTERN.test(dateKey)) return null;
  const date = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === dateKey ? date : null;
};

export const isValidDateKey = (value: string): boolean => parseDateKey(value) !== null;

const formatDateKey = (date: Date) => date.toISOString().slice(0, 10);

export const addDays = (dateKey: string, amount: number): string => {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  date.setUTCDate(date.getUTCDate() + amount);
  return formatDateKey(date);
};

export const daysBetween = (from: string, to: string): number => {
  const fromDate = parseDateKey(from);
  const toDate = parseDateKey(to);
  if (!fromDate || !toDate) return 0;
  return Math.round((toDate.getTime() - fromDate.getTime()) / 86_400_000);
};

const lastDayOfMonth = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

const isoWeekParts = (dateKey: string): { year: number; week: number } | null => {
  const date = parseDateKey(dateKey);
  if (!date) return null;
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const year = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return { year, week };
};

const isoWeekKey = (dateKey: string): string | null => {
  const parts = isoWeekParts(dateKey);
  if (!parts) return null;
  return `${parts.year}-W${pad2(parts.week)}`;
};

const isoWeekDates = (year: number, week: number): PeriodRange | null => {
  if (!Number.isInteger(year) || !Number.isInteger(week) || week < 1 || week > 53) return null;
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const weekOneMonday = new Date(jan4);
  weekOneMonday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1));
  const monday = new Date(weekOneMonday);
  monday.setUTCDate(weekOneMonday.getUTCDate() + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  const start = formatDateKey(monday);
  const end = formatDateKey(sunday);
  if (isoWeekKey(start) !== `${year}-W${pad2(week)}`) return null;
  return { start, end };
};

export const goalLevelRank = (level: GoalLevel): number => GOAL_LEVEL_ORDER.indexOf(level);

export const parentLevelFor = (level: GoalLevel): GoalLevel | null => {
  const rank = goalLevelRank(level);
  return rank > 0 ? GOAL_LEVEL_ORDER[rank - 1] : null;
};

export const periodKeyFor = (level: GoalLevel, dateKey: string): string | null => {
  const date = parseDateKey(dateKey);
  if (!date) return null;
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  if (level === 'annual') return String(year);
  if (level === 'quarterly') return `${year}-Q${Math.floor((month - 1) / 3) + 1}`;
  if (level === 'monthly') return `${year}-${pad2(month)}`;
  if (level === 'weekly') return isoWeekKey(dateKey);
  return dateKey;
};

export const periodRange = (level: GoalLevel, periodKey: string): PeriodRange | null => {
  if (level === 'annual') {
    const match = ANNUAL_PATTERN.exec(periodKey);
    if (!match) return null;
    const year = Number(match[1]);
    return { start: `${year}-01-01`, end: `${year}-12-31` };
  }

  if (level === 'quarterly') {
    const match = QUARTER_PATTERN.exec(periodKey);
    if (!match) return null;
    const year = Number(match[1]);
    const quarter = Number(match[2]);
    const startMonth = (quarter - 1) * 3 + 1;
    const endMonth = startMonth + 2;
    return {
      start: `${year}-${pad2(startMonth)}-01`,
      end: `${year}-${pad2(endMonth)}-${pad2(lastDayOfMonth(year, endMonth))}`,
    };
  }

  if (level === 'monthly') {
    const match = MONTH_PATTERN.exec(periodKey);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    return {
      start: `${year}-${pad2(month)}-01`,
      end: `${year}-${pad2(month)}-${pad2(lastDayOfMonth(year, month))}`,
    };
  }

  if (level === 'weekly') {
    const match = WEEK_PATTERN.exec(periodKey);
    if (!match) return null;
    return isoWeekDates(Number(match[1]), Number(match[2]));
  }

  if (!isValidDateKey(periodKey)) return null;
  return { start: periodKey, end: periodKey };
};

const formatShortDate = (dateKey: string) => {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

const formatLongDate = (dateKey: string) => {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const periodRangeLabel = (level: GoalLevel, periodKey: string): string => {
  const range = periodRange(level, periodKey);
  if (!range) return periodKey;
  if (range.start === range.end) return formatLongDate(range.start);
  const startYear = range.start.slice(0, 4);
  const endYear = range.end.slice(0, 4);
  if (startYear === endYear) {
    return `${formatShortDate(range.start)} to ${formatShortDate(range.end)}, ${endYear}`;
  }
  return `${formatLongDate(range.start)} to ${formatLongDate(range.end)}`;
};

export const periodLabel = (level: GoalLevel, periodKey: string): string => {
  const range = periodRange(level, periodKey);
  if (!range) return periodKey;
  if (level === 'annual') return periodKey;
  if (level === 'quarterly') {
    const match = QUARTER_PATTERN.exec(periodKey);
    return match ? `Q${match[2]} ${match[1]}` : periodKey;
  }
  if (level === 'monthly') {
    const date = parseDateKey(range.start);
    return date
      ? date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
      : periodKey;
  }
  if (level === 'weekly') {
    const match = WEEK_PATTERN.exec(periodKey);
    return match ? `Week ${Number(match[2])}, ${match[1]}` : periodKey;
  }
  return formatLongDate(periodKey);
};

export const periodKeysForYear = (level: GoalLevel, year: number): string[] => {
  if (level === 'annual') return [String(year)];
  if (level === 'quarterly') return [1, 2, 3, 4].map((quarter) => `${year}-Q${quarter}`);
  if (level === 'monthly') {
    return Array.from({ length: 12 }, (_, index) => `${year}-${pad2(index + 1)}`);
  }
  if (level === 'weekly') {
    const lastDay = `${year}-12-28`;
    const parts = isoWeekParts(lastDay);
    const lastWeek = parts?.year === year ? parts.week : 52;
    return Array.from({ length: lastWeek }, (_, index) => `${year}-W${pad2(index + 1)}`);
  }
  const keys: string[] = [];
  let cursor = `${year}-01-01`;
  while (cursor.startsWith(`${year}-`)) {
    keys.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return keys;
};

export const shiftPeriod = (
  level: GoalLevel,
  periodKey: string,
  amount: number,
): string | null => {
  const range = periodRange(level, periodKey);
  if (!range) return null;

  if (level === 'daily') return addDays(range.start, amount);
  if (level === 'weekly') {
    const shifted = addDays(range.start, amount * 7);
    return periodKeyFor('weekly', shifted);
  }
  if (level === 'monthly') {
    const match = MONTH_PATTERN.exec(periodKey);
    if (!match) return null;
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1 + amount, 1));
    return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}`;
  }
  if (level === 'quarterly') {
    const match = QUARTER_PATTERN.exec(periodKey);
    if (!match) return null;
    const index = Number(match[1]) * 4 + (Number(match[2]) - 1) + amount;
    const year = Math.floor(index / 4);
    const quarter = ((index % 4) + 4) % 4 + 1;
    return `${year}-Q${quarter}`;
  }
  const match = ANNUAL_PATTERN.exec(periodKey);
  if (!match) return null;
  return String(Number(match[1]) + amount);
};

export const nextPeriodKey = (level: GoalLevel, periodKey: string): string | null =>
  shiftPeriod(level, periodKey, 1);

export const periodContainsDate = (
  level: GoalLevel,
  periodKey: string,
  dateKey: string,
): boolean => {
  if (!isValidDateKey(dateKey)) return false;
  const range = periodRange(level, periodKey);
  if (!range) return false;
  return dateKey >= range.start && dateKey <= range.end;
};

export const periodsOverlap = (
  levelA: GoalLevel,
  periodKeyA: string,
  levelB: GoalLevel,
  periodKeyB: string,
): boolean => {
  const rangeA = periodRange(levelA, periodKeyA);
  const rangeB = periodRange(levelB, periodKeyB);
  if (!rangeA || !rangeB) return false;
  return rangeA.start <= rangeB.end && rangeB.start <= rangeA.end;
};

export const periodFitsWithin = (
  innerLevel: GoalLevel,
  innerKey: string,
  outerLevel: GoalLevel,
  outerKey: string,
): boolean => {
  const inner = periodRange(innerLevel, innerKey);
  const outer = periodRange(outerLevel, outerKey);
  if (!inner || !outer) return false;
  return inner.start >= outer.start && inner.end <= outer.end;
};

export const defaultPeriodKey = (
  level: GoalLevel,
  year: number,
  today: string = new Date().toISOString().slice(0, 10),
): string => {
  const keys = periodKeysForYear(level, year);
  if (keys.length === 0) return String(year);
  if (isValidDateKey(today) && Number(today.slice(0, 4)) === year) {
    const key = periodKeyFor(level, today);
    if (key && keys.includes(key)) return key;
  }
  return keys[0];
};

export const suggestedParent = (
  goalLevel: GoalLevel,
  periodKey: string,
  goals: PlannerGoal[],
): PlannerGoal | null => {
  const parentLevel = parentLevelFor(goalLevel);
  if (!parentLevel) return null;
  const childRange = periodRange(goalLevel, periodKey);
  if (!childRange) return null;
  const year = Number(periodKey.slice(0, 4));
  return (
    goals.find((goal) => {
      if (goal.archivedAt || goal.level !== parentLevel || goal.year !== year) return false;
      const parentRange = periodRange(goal.level, goal.periodKey) ?? {
        start: goal.startDate,
        end: goal.endDate,
      };
      return childRange.start <= parentRange.end && parentRange.start <= childRange.end;
    }) ?? null
  );
};
