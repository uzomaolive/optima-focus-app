import { dayKey, loadTasks, notifyTasksChanged } from '@/lib/focusData';
import type { TaskRecord } from '@/lib/focusData';
import {
  GOAL_LEVEL_LABELS,
  goalLevelRank,
  isValidDateKey,
  periodKeyFor,
  periodKeysForYear,
  periodRange,
} from '@/lib/plannerPeriods';

export const PLANNER_STORAGE_KEY = 'optima-planner';
export const PLANNER_YEAR = 2027;
export const PLANNER_VERSION = 2;

export type GoalLevel = 'annual' | 'quarterly' | 'monthly' | 'weekly' | 'daily';
export type GoalStatus = 'not-started' | 'in-progress' | 'paused' | 'completed';
export type GoalPriority = 'low' | 'medium' | 'high';
export type GoalProgressSource = 'manual' | 'milestones' | 'metric' | 'children';
export type GoalHealth = 'done' | 'inactive' | 'on-track' | 'behind';
export type ReviewCadence = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export type PlannerCategory = {
  id: string;
  name: string;
  description: string;
  color: string;
};

export type GoalMilestone = {
  id: string;
  title: string;
  dueDate?: string;
  completed: boolean;
};

export type GoalUpdate = {
  id: string;
  body: string;
  createdAt: string;
  progress?: number;
  value?: number;
};

export type GoalMetric = {
  targetValue: number | null;
  currentValue: number;
  unit: string;
};

export type PlannerGoal = {
  id: string;
  year: number;
  level: GoalLevel;
  parentGoalId: string | null;
  periodKey: string;
  title: string;
  description: string;
  reason: string;
  categoryId: string;
  target: string;
  startDate: string;
  endDate: string;
  metric: GoalMetric;
  progressSource: GoalProgressSource;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
  milestones: GoalMilestone[];
  updates: GoalUpdate[];
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PlannerReview = {
  id: string;
  cadence: ReviewCadence;
  periodKey: string;
  periodStart: string;
  periodEnd: string;
  wins: string;
  blockers: string;
  lessons: string;
  nextPriorities: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type PlannerData = {
  version: 2;
  year: number;
  categories: PlannerCategory[];
  goals: PlannerGoal[];
  reviews: PlannerReview[];
};

export type PlannerTask = TaskRecord & {
  completedAt?: string;
  scheduledTime?: string;
  startTime?: string;
  endTime?: string;
  focusedMinutes?: number;
  actPomos?: number;
  estPomos?: number;
  goalIds?: string[];
  priority?: string;
  repeatEnabled?: boolean;
  repeatType?: string;
  repeatDays?: number[];
  subtasks?: unknown[];
};

export type PlannerJournalPreview = {
  date: string;
  mood: number | null;
  morningMood: number | null;
  excerpt: string;
};

export const GOAL_LEVELS: { value: GoalLevel; label: string }[] = [
  { value: 'annual', label: GOAL_LEVEL_LABELS.annual },
  { value: 'quarterly', label: GOAL_LEVEL_LABELS.quarterly },
  { value: 'monthly', label: GOAL_LEVEL_LABELS.monthly },
  { value: 'weekly', label: GOAL_LEVEL_LABELS.weekly },
  { value: 'daily', label: GOAL_LEVEL_LABELS.daily },
];

export const GOAL_PROGRESS_SOURCES: { value: GoalProgressSource; label: string }[] = [
  { value: 'manual', label: 'Manual progress' },
  { value: 'milestones', label: 'Milestones' },
  { value: 'metric', label: 'Measurable target' },
  { value: 'children', label: 'Child goals' },
];

export const REVIEW_CADENCES: { value: ReviewCadence; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

export const GOAL_STATUSES: { value: GoalStatus; label: string }[] = [
  { value: 'not-started', label: 'Not started' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
];

export const GOAL_PRIORITIES: { value: GoalPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const CATEGORY_COLORS = [
  '#7c3aed',
  '#2563eb',
  '#0891b2',
  '#059669',
  '#65a30d',
  '#d97706',
  '#ea580c',
  '#dc2626',
  '#db2777',
  '#9333ea',
  '#4f46e5',
  '#0f766e',
];

export const DEFAULT_CATEGORIES: PlannerCategory[] = [
  { id: 'career', name: 'Career & Professional Development', description: 'Work growth, skills, and career direction.', color: '#4f46e5' },
  { id: 'education', name: 'Education & School', description: 'Courses, university, and formal learning.', color: '#2563eb' },
  { id: 'german', name: 'German Language Learning', description: 'Vocabulary, grammar, speaking, and fluency.', color: '#7c3aed' },
  { id: 'relocation', name: 'Relocation & International Opportunities', description: 'Moving, visas, and international plans.', color: '#0891b2' },
  { id: 'content', name: 'Content Creation & Personal Branding', description: 'Writing, publishing, and sharing your work.', color: '#db2777' },
  { id: 'finance', name: 'Financial Growth & Independence', description: 'Savings, income, and financial freedom.', color: '#059669' },
  { id: 'projects', name: 'Personal Projects & Entrepreneurship', description: 'Builds, products, and ventures.', color: '#ea580c' },
  { id: 'health', name: 'Health & Fitness', description: 'Movement, sleep, food, and wellbeing.', color: '#65a30d' },
  { id: 'spiritual', name: 'Spiritual Growth', description: 'Faith, practice, and inner life.', color: '#9333ea' },
  { id: 'personal', name: 'Personal Development', description: 'Habits, confidence, and self-knowledge.', color: '#d97706' },
  { id: 'relationships', name: 'Relationships & Social Life', description: 'Family, friends, community, and connection.', color: '#dc2626' },
  { id: 'travel', name: 'Travel & Experiences', description: 'Trips, adventures, and memories.', color: '#0f766e' },
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asString = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value : fallback;

const asFiniteNumber = (value: unknown): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }
  return null;
};

const clampPercent = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

const clampProgress = (value: unknown) => {
  const number = Number(value);
  return Number.isFinite(number) ? clampPercent(number) : 0;
};

export const createPlannerId = (prefix = 'planner') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const createTimestamp = () => new Date().toISOString();

const isGoalStatus = (value: unknown): value is GoalStatus =>
  GOAL_STATUSES.some((status) => status.value === value);

const isGoalPriority = (value: unknown): value is GoalPriority =>
  GOAL_PRIORITIES.some((priority) => priority.value === value);

const isGoalLevel = (value: unknown): value is GoalLevel =>
  GOAL_LEVELS.some((level) => level.value === value);

const isGoalProgressSource = (value: unknown): value is GoalProgressSource =>
  GOAL_PROGRESS_SOURCES.some((source) => source.value === value);

const isReviewCadence = (value: unknown): value is ReviewCadence =>
  REVIEW_CADENCES.some((cadence) => cadence.value === value);

export const reviewLevelFor = (cadence: ReviewCadence): GoalLevel =>
  cadence === 'yearly' ? 'annual' : cadence;

export const defaultPlannerData = (): PlannerData => ({
  version: PLANNER_VERSION,
  year: PLANNER_YEAR,
  categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
  goals: [],
  reviews: [],
});

const normalizeCategories = (value: unknown): PlannerCategory[] => {
  if (!Array.isArray(value)) {
    return DEFAULT_CATEGORIES.map((category) => ({ ...category }));
  }

  const seen = new Set<string>();
  const categories: PlannerCategory[] = [];
  value.forEach((item, index) => {
    if (!isRecord(item)) return;
    const id = asString(item.id).trim();
    const name = asString(item.name).trim();
    if (!id || !name || seen.has(id)) return;
    seen.add(id);
    const rawColor = asString(item.color);
    categories.push({
      id,
      name,
      description: asString(item.description),
      color: /^#[0-9a-fA-F]{6}$/.test(rawColor)
        ? rawColor
        : CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    });
  });

  return categories.length > 0
    ? categories
    : DEFAULT_CATEGORIES.map((category) => ({ ...category }));
};

const normalizeMilestones = (value: unknown): GoalMilestone[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((item) => {
      const title = asString(item.title).trim();
      if (!title) return null;
      const rawDue = asString(item.dueDate).trim();
      const dueDate = isValidDateKey(rawDue) ? rawDue : '';
      return {
        id: asString(item.id).trim() || createPlannerId('milestone'),
        title,
        ...(dueDate ? { dueDate } : {}),
        completed: item.completed === true,
      } satisfies GoalMilestone;
    })
    .filter((item): item is GoalMilestone => item !== null);
};

const normalizeUpdates = (value: unknown): GoalUpdate[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((item) => {
      const body = asString(item.body).trim();
      const progressValue = asFiniteNumber(item.progress);
      const metricValue = asFiniteNumber(item.value);
      const hasProgress = progressValue !== null;
      const hasValue = metricValue !== null;
      if (!body && !hasProgress && !hasValue) return null;
      return {
        id: asString(item.id).trim() || createPlannerId('update'),
        body,
        createdAt: asString(item.createdAt) || createTimestamp(),
        ...(hasProgress ? { progress: clampPercent(progressValue) } : {}),
        ...(hasValue ? { value: Math.max(0, metricValue) } : {}),
      } satisfies GoalUpdate;
    })
    .filter((item): item is GoalUpdate => item !== null);
};

const normalizeMetric = (value: unknown): GoalMetric => {
  if (!isRecord(value)) return { targetValue: null, currentValue: 0, unit: '' };
  const target = asFiniteNumber(value.targetValue);
  const current = asFiniteNumber(value.currentValue);
  return {
    targetValue: target !== null && target > 0 ? target : null,
    currentValue: current !== null && current >= 0 ? current : 0,
    unit: asString(value.unit).trim(),
  };
};

const normalizeGoals = (
  value: unknown,
  categories: PlannerCategory[],
  year: number,
  legacy: boolean,
): PlannerGoal[] => {
  if (!Array.isArray(value)) return [];
  const fallbackCategoryId = categories[0]?.id ?? 'personal';
  const seen = new Set<string>();
  const goals: PlannerGoal[] = [];

  value.forEach((item) => {
    if (!isRecord(item)) return;
    const title = asString(item.title).trim();
    if (!title) return;
    const id = asString(item.id).trim() || createPlannerId('goal');
    if (seen.has(id)) return;
    seen.add(id);

    const rawCategoryId = asString(item.categoryId);
    const categoryId = categories.some((category) => category.id === rawCategoryId)
      ? rawCategoryId
      : fallbackCategoryId;
    const goalYearValue = Number(item.year);
    const goalYear = Number.isInteger(goalYearValue) ? goalYearValue : year;
    const level: GoalLevel = isGoalLevel(item.level) ? item.level : 'annual';
    const rawPeriodKey = asString(item.periodKey).trim();
    const rawEndDate = asString(item.endDate).trim() || asString(item.deadline).trim();
    const rawStartDate = asString(item.startDate).trim();
    const validPeriodKey =
      rawPeriodKey && periodRange(level, rawPeriodKey) ? rawPeriodKey : null;
    const periodKey =
      validPeriodKey ??
      (isValidDateKey(rawEndDate) ? periodKeyFor(level, rawEndDate) : null) ??
      periodKeysForYear(level, goalYear)[0] ??
      String(goalYear);
    const range = periodRange(level, periodKey) ?? {
      start: `${goalYear}-01-01`,
      end: `${goalYear}-12-31`,
    };

    let startDate = isValidDateKey(rawStartDate)
      ? rawStartDate
      : legacy
        ? `${goalYear}-01-01`
        : range.start;
    const endDate = isValidDateKey(rawEndDate) ? rawEndDate : range.end;
    if (startDate > endDate) startDate = endDate;

    const milestones = normalizeMilestones(item.milestones);
    const metric = normalizeMetric(item.metric);
    let progressSource: GoalProgressSource = isGoalProgressSource(item.progressSource)
      ? item.progressSource
      : milestones.length > 0
        ? 'milestones'
        : 'manual';
    if (progressSource === 'metric' && !(metric.targetValue !== null && metric.targetValue > 0)) {
      progressSource = 'manual';
    }
    if (progressSource === 'milestones' && milestones.length === 0) {
      progressSource = 'manual';
    }

    const priority: GoalPriority = isGoalPriority(item.priority) ? item.priority : 'medium';
    const status: GoalStatus = isGoalStatus(item.status) ? item.status : 'not-started';
    const rawArchive = asString(item.archivedAt).trim();
    const archivedAt =
      status === 'completed' && rawArchive && !Number.isNaN(Date.parse(rawArchive))
        ? rawArchive
        : null;
    const createdAt = asString(item.createdAt) || createTimestamp();
    const updatedAt = asString(item.updatedAt) || createdAt;
    const updates = normalizeUpdates(item.updates !== undefined ? item.updates : item.notes);

    goals.push({
      id,
      year: goalYear,
      level,
      parentGoalId: asString(item.parentGoalId).trim() || null,
      periodKey,
      title,
      description: asString(item.description),
      reason: asString(item.reason).trim(),
      categoryId,
      target: asString(item.target).trim(),
      startDate,
      endDate,
      metric,
      progressSource,
      priority,
      status,
      progress: clampProgress(item.progress),
      milestones,
      updates,
      archivedAt,
      createdAt,
      updatedAt,
    });
  });

  const byId = new Map(goals.map((goal) => [goal.id, goal]));
  goals.forEach((goal) => {
    if (!goal.parentGoalId) {
      goal.parentGoalId = null;
      return;
    }
    const parent = byId.get(goal.parentGoalId);
    if (
      !parent ||
      parent.id === goal.id ||
      parent.archivedAt ||
      parent.year !== goal.year ||
      goalLevelRank(parent.level) !== goalLevelRank(goal.level) - 1
    ) {
      goal.parentGoalId = null;
      return;
    }

    const visited = new Set<string>([goal.id]);
    let cursor: PlannerGoal | undefined = parent;
    let cycle = false;
    while (cursor) {
      if (visited.has(cursor.id)) {
        cycle = true;
        break;
      }
      visited.add(cursor.id);
      cursor = cursor.parentGoalId ? byId.get(cursor.parentGoalId) : undefined;
    }
    if (cycle) goal.parentGoalId = null;
  });

  return goals;
};

const normalizeReviews = (value: unknown): PlannerReview[] => {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const reviews: PlannerReview[] = [];

  value.forEach((item) => {
    if (!isRecord(item)) return;
    const cadence = item.cadence;
    if (!isReviewCadence(cadence)) return;
    const periodKey = asString(item.periodKey).trim();
    const range = periodRange(reviewLevelFor(cadence), periodKey);
    if (!range) return;
    const uniqueKey = `${cadence}:${periodKey}`;
    if (seen.has(uniqueKey)) return;
    seen.add(uniqueKey);

    const createdAt = asString(item.createdAt) || createTimestamp();
    const updatedAt = asString(item.updatedAt) || createdAt;
    reviews.push({
      id: asString(item.id).trim() || createPlannerId('review'),
      cadence,
      periodKey,
      periodStart: range.start,
      periodEnd: range.end,
      wins: asString(item.wins),
      blockers: asString(item.blockers),
      lessons: asString(item.lessons),
      nextPriorities: asString(item.nextPriorities),
      notes: asString(item.notes),
      createdAt,
      updatedAt,
    });
  });

  return reviews;
};

export const loadPlannerData = (): PlannerData => {
  if (typeof window === 'undefined') return defaultPlannerData();

  try {
    const saved = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (!saved) return defaultPlannerData();
    const parsed: unknown = JSON.parse(saved);
    if (!isRecord(parsed)) return defaultPlannerData();
    const yearValue = Number(parsed.year);
    const year = Number.isInteger(yearValue) && yearValue >= 2000 ? yearValue : PLANNER_YEAR;
    const versionValue = Number(parsed.version);
    const legacy = !Number.isFinite(versionValue) || versionValue < 2;
    const categories = normalizeCategories(parsed.categories);
    const goals = normalizeGoals(parsed.goals, categories, year, legacy);
    const reviews = normalizeReviews(parsed.reviews);
    return { version: PLANNER_VERSION, year, categories, goals, reviews };
  } catch (error) {
    console.error('Failed to load planner data:', error);
    return defaultPlannerData();
  }
};

export const savePlannerData = (data: PlannerData) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save planner data:', error);
  }
};

export const childGoalsFor = (goals: PlannerGoal[], parentId: string) =>
  goals
    .filter((goal) => goal.parentGoalId === parentId && !goal.archivedAt)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title));

export const parentGoalFor = (goals: PlannerGoal[], goal: PlannerGoal) =>
  goal.parentGoalId ? goals.find((item) => item.id === goal.parentGoalId) ?? null : null;

export const activeGoals = (goals: PlannerGoal[]) =>
  goals.filter((goal) => !goal.archivedAt);

export const archivedGoals = (goals: PlannerGoal[]) =>
  goals.filter((goal) => Boolean(goal.archivedAt));

const progressWithSeen = (
  goal: PlannerGoal,
  goals: PlannerGoal[],
  visited: Set<string>,
): number => {
  if (goal.status === 'completed') return 100;
  if (
    goal.progressSource === 'metric' &&
    goal.metric.targetValue !== null &&
    goal.metric.targetValue > 0
  ) {
    return clampPercent((goal.metric.currentValue / goal.metric.targetValue) * 100);
  }
  if (goal.progressSource === 'milestones' && goal.milestones.length > 0) {
    const done = goal.milestones.filter((milestone) => milestone.completed).length;
    return Math.round((done / goal.milestones.length) * 100);
  }
  if (goal.progressSource === 'children') {
    const children = goals.filter((item) => item.parentGoalId === goal.id);
    if (children.length === 0) return 0;
    const nextVisited = new Set(visited);
    nextVisited.add(goal.id);
    const usable = children.filter((child) => !nextVisited.has(child.id));
    if (usable.length === 0) return 0;
    return clampPercent(
      usable.reduce((total, child) => total + progressWithSeen(child, goals, nextVisited), 0) /
        usable.length,
    );
  }
  return clampProgress(goal.progress);
};

export const goalProgress = (goal: PlannerGoal, goals: PlannerGoal[] = []): number =>
  progressWithSeen(goal, goals, new Set());

export const expectedProgress = (goal: PlannerGoal, today: string = plannerToday()): number => {
  if (!isValidDateKey(goal.startDate) || !isValidDateKey(goal.endDate)) return 0;
  const todayKey = isValidDateKey(today) ? today : plannerToday();
  if (todayKey < goal.startDate) return 0;
  if (todayKey > goal.endDate) return 100;
  const totalDays = Math.round(
    (new Date(`${goal.endDate}T00:00:00Z`).getTime() -
      new Date(`${goal.startDate}T00:00:00Z`).getTime()) /
      86_400_000,
  );
  if (totalDays <= 0) return 0;
  const elapsedDays = Math.round(
    (new Date(`${todayKey}T00:00:00Z`).getTime() -
      new Date(`${goal.startDate}T00:00:00Z`).getTime()) /
      86_400_000,
  );
  return clampPercent((elapsedDays / totalDays) * 100);
};

export const goalHealth = (
  goal: PlannerGoal,
  goals: PlannerGoal[] = [],
  today: string = plannerToday(),
): GoalHealth => {
  if (goal.status === 'completed') return 'done';
  if (goal.status === 'paused' || goal.archivedAt) return 'inactive';
  const progress = goalProgress(goal, goals);
  const expected = expectedProgress(goal, today);
  if (progress < 100 && (today > goal.endDate || expected - progress >= 15)) {
    return 'behind';
  }
  return 'on-track';
};

export const goalStatusLabel = (status: GoalStatus) =>
  GOAL_STATUSES.find((item) => item.value === status)?.label ?? 'Not started';

export const goalPriorityLabel = (priority: GoalPriority) =>
  GOAL_PRIORITIES.find((item) => item.value === priority)?.label ?? 'Medium';

export const goalLevelLabel = (level: GoalLevel) =>
  GOAL_LEVELS.find((item) => item.value === level)?.label ?? 'Annual';

export const goalProgressSourceLabel = (source: GoalProgressSource) =>
  GOAL_PROGRESS_SOURCES.find((item) => item.value === source)?.label ?? 'Manual progress';

export const formatPlannerDate = (
  date: string | undefined,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' },
) => {
  if (!date) return 'No date';
  const value = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(value.getTime())) return 'No date';
  return value.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
};

export const loadPlannerTasks = (): PlannerTask[] => loadTasks() as PlannerTask[];

export const savePlannerTasks = (tasks: PlannerTask[]) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem('optima-tasks', JSON.stringify(tasks));
    notifyTasksChanged();
  } catch (error) {
    console.error('Failed to save planner tasks:', error);
  }
};

export const linkedTasksForGoal = (tasks: PlannerTask[], goalId: string) =>
  tasks.filter((task) => task.goalIds?.includes(goalId));

export const extractJournalPreview = (entry: unknown): PlannerJournalPreview | null => {
  if (!isRecord(entry) || typeof entry.date !== 'string') return null;
  const gratitudeText = Array.isArray(entry.gratitudes)
    ? entry.gratitudes.filter((item): item is string => typeof item === 'string').join(' ')
    : '';
  const excerptSource = [
    asString(entry.accomplished),
    asString(entry.reflectionAnswer),
    asString(entry.notes),
    asString(entry.promise),
    asString(entry.lookingForward),
    asString(entry.improve),
    asString(entry.tomorrow),
    gratitudeText,
  ].find((text) => text.trim().length > 0);
  const mood =
    typeof entry.mood === 'number' && entry.mood >= 1 && entry.mood <= 5
      ? entry.mood
      : null;
  const morningMood =
    typeof entry.morningMood === 'number' && entry.morningMood >= 1 && entry.morningMood <= 5
      ? entry.morningMood
      : null;
  return {
    date: entry.date,
    mood,
    morningMood,
    excerpt: excerptSource ? excerptSource.trim().slice(0, 140) : '',
  };
};

export const loadJournalPreviewForDate = (date: string): PlannerJournalPreview | null => {
  if (typeof window === 'undefined') return null;

  try {
    const saved = localStorage.getItem('optima-journal');
    if (!saved) return null;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return null;
    const entry = parsed.filter(isRecord).find((item) => item.date === date);
    return entry ? extractJournalPreview(entry) : null;
  } catch (error) {
    console.error('Failed to load journal entry:', error);
    return null;
  }
};

export const loadRecentJournalPreviews = (limit = 3): PlannerJournalPreview[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem('optima-journal');
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(extractJournalPreview)
      .filter(
        (entry): entry is PlannerJournalPreview =>
          entry !== null && entry.excerpt.length > 0,
      )
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  } catch (error) {
    console.error('Failed to load recent journal entries:', error);
    return [];
  }
};

export const plannerToday = () => dayKey();
