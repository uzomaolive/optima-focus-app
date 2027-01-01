import {
  extractJournalPreview,
  goalLevelLabel,
  loadPlannerData,
} from '@/lib/planner';
import { periodLabel } from '@/lib/plannerPeriods';
import type { PlannerJournalPreview } from '@/lib/planner';

export type WorldMemory = PlannerJournalPreview;

export type WorldGoalMilestone = {
  id: string;
  title: string;
  levelLabel: string;
  periodLabel: string;
  categoryName: string;
  categoryColor: string;
  updatedAt: string;
  milestoneCount: number;
  completedMilestoneCount: number;
};

export type WorldPlannerSummary = {
  completedGoals: WorldGoalMilestone[];
  totalGoalCount: number;
  activeGoalCount: number;
  reviewCount: number;
};

export const loadJournalMemories = (): WorldMemory[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem('optima-journal');
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(extractJournalPreview)
      .filter(
        (entry): entry is WorldMemory =>
          entry !== null &&
          (entry.excerpt.length > 0 || entry.mood !== null || entry.morningMood !== null),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    console.error('Failed to load journal memories:', error);
    return [];
  }
};

export const loadWorldPlannerSummary = (): WorldPlannerSummary => {
  const data = loadPlannerData();
  const categoryById = new Map(
    data.categories.map((category) => [category.id, category]),
  );
  const completedGoals = data.goals
    .filter((goal) => goal.status === 'completed')
    .map((goal) => {
      const category = categoryById.get(goal.categoryId);
      return {
        id: goal.id,
        title: goal.title,
        levelLabel: goalLevelLabel(goal.level),
        periodLabel: periodLabel(goal.level, goal.periodKey),
        categoryName: category?.name ?? 'Uncategorized',
        categoryColor: category?.color ?? '#94a3b8',
        updatedAt: goal.updatedAt,
        milestoneCount: goal.milestones.length,
        completedMilestoneCount: goal.milestones.filter(
          (milestone) => milestone.completed,
        ).length,
      } satisfies WorldGoalMilestone;
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return {
    completedGoals,
    totalGoalCount: data.goals.length,
    activeGoalCount: data.goals.filter((goal) => !goal.archivedAt && goal.status !== 'completed')
      .length,
    reviewCount: data.reviews.length,
  };
};

export const countFavoriteQuotes = (): number => {
  if (typeof window === 'undefined') return 0;

  try {
    const saved = localStorage.getItem('optima-affirmations');
    if (!saved) return 0;
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === 'string').length
      : 0;
  } catch (error) {
    console.error('Failed to count favourite quotes:', error);
    return 0;
  }
};
