import { dayKey, loadTasks, notifyTasksChanged } from '@/lib/focusData';
import type { TaskRecord } from '@/lib/focusData';

export const PLANNER_STORAGE_KEY = 'optima-planner';
export const PLANNER_YEAR = 2027;
export const PLANNER_VERSION = 1;

export type GoalLevel = 'annual' | 'monthly' | 'weekly' | 'daily';
export type GoalStatus = 'not-started' | 'in-progress' | 'paused' | 'completed';
export type GoalPriority = 'low' | 'medium' | 'high';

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

export type GoalNote = {
  id: string;
  body: string;
  createdAt: string;
};

export type PlannerGoal = {
  id: string;
  year: number;
  level: GoalLevel;
  parentGoalId: string | null;
  periodKey: string | null;
  title: string;
  description: string;
  categoryId: string;
  target: string;
  deadline: string;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
  milestones: GoalMilestone[];
  notes: GoalNote[];
  createdAt: string;
  updatedAt: string;
};

export type PlannerData = {
  version: number;
  year: number;
  categories: PlannerCategory[];
  goals: PlannerGoal[];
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

const clampProgress = (value: unknown) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(100, Math.max(0, Math.round(number))) : 0;
};

export const createPlannerId = (prefix = 'planner') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const createTimestamp = () => new Date().toISOString();

const isGoalStatus = (value: unknown): value is GoalStatus =>
  GOAL_STATUSES.some((status) => status.value === value);

const isGoalPriority = (value: unknown): value is GoalPriority =>
  GOAL_PRIORITIES.some((priority) => priority.value === value);

const isGoalLevel = (value: unknown): value is GoalLevel =>
  value === 'annual' || value === 'monthly' || value === 'weekly' || value === 'daily';

export const defaultPlannerData = (): PlannerData => ({
  version: PLANNER_VERSION,
  year: PLANNER_YEAR,
  categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
  goals: [],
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
      const dueDate = asString(item.dueDate).trim();
      return {
        id: asString(item.id) || createPlannerId('milestone'),
        title,
        ...(dueDate ? { dueDate } : {}),
        completed: item.completed === true,
      } satisfies GoalMilestone;
    })
    .filter((item): item is GoalMilestone => item !== null);
};

const normalizeNotes = (value: unknown): GoalNote[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((item) => {
      const body = asString(item.body).trim();
      if (!body) return null;
      return {
        id: asString(item.id) || createPlannerId('note'),
        body,
        createdAt: asString(item.createdAt) || createTimestamp(),
      } satisfies GoalNote;
    })
    .filter((item): item is GoalNote => item !== null);
};

const normalizeGoals = (
  value: unknown,
  categories: PlannerCategory[],
  year: number,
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
    const goalYear = Number.isInteger(Number(item.year)) ? Number(item.year) : year;
    const createdAt = asString(item.createdAt) || createTimestamp();
    const updatedAt = asString(item.updatedAt) || createdAt;
    const deadline = asString(item.deadline).trim() || `${goalYear}-12-31`;

    goals.push({
      id,
      year: goalYear,
      level: isGoalLevel(item.level) ? item.level : 'annual',
      parentGoalId: asString(item.parentGoalId).trim() || null,
      periodKey: asString(item.periodKey).trim() || null,
      title,
      description: asString(item.description),
      categoryId,
      target: asString(item.target),
      deadline,
      priority: isGoalPriority(item.priority) ? item.priority : 'medium',
      status: isGoalStatus(item.status) ? item.status : 'not-started',
      progress: clampProgress(item.progress),
      milestones: normalizeMilestones(item.milestones),
      notes: normalizeNotes(item.notes),
      createdAt,
      updatedAt,
    });
  });

  return goals;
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
    const categories = normalizeCategories(parsed.categories);
    const goals = normalizeGoals(parsed.goals, categories, year);
    return { version: PLANNER_VERSION, year, categories, goals };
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

export const goalProgress = (goal: PlannerGoal) => {
  if (goal.status === 'completed') return 100;
  if (goal.milestones.length > 0) {
    const done = goal.milestones.filter((milestone) => milestone.completed).length;
    return Math.round((done / goal.milestones.length) * 100);
  }
  return clampProgress(goal.progress);
};

export const goalStatusLabel = (status: GoalStatus) =>
  GOAL_STATUSES.find((item) => item.value === status)?.label ?? 'Not started';

export const goalPriorityLabel = (priority: GoalPriority) =>
  GOAL_PRIORITIES.find((item) => item.value === priority)?.label ?? 'Medium';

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

export const loadRecentJournalPreviews = (limit = 3): PlannerJournalPreview[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem('optima-journal');
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(isRecord)
      .map((entry) => {
        if (typeof entry.date !== 'string') return null;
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
        if (!excerptSource) return null;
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
          excerpt: excerptSource.trim().slice(0, 140),
        } satisfies PlannerJournalPreview;
      })
      .filter((entry): entry is PlannerJournalPreview => entry !== null)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  } catch (error) {
    console.error('Failed to load recent journal entries:', error);
    return [];
  }
};

export const plannerToday = () => dayKey();
