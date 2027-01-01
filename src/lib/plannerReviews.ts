import {
  createPlannerId,
  createTimestamp,
  expectedProgress,
  goalHealth,
  goalProgress,
  loadJournalPreviewForDate,
  plannerToday,
  reviewLevelFor,
} from '@/lib/planner';
import {
  nextPeriodKey,
  periodLabel,
  periodRange,
} from '@/lib/plannerPeriods';
import type {
  GoalLevel,
  GoalMilestone,
  GoalUpdate,
  PlannerData,
  PlannerGoal,
  PlannerJournalPreview,
  PlannerReview,
  PlannerTask,
  ReviewCadence,
} from '@/lib/planner';

export type ReviewFields = Pick<
  PlannerReview,
  'wins' | 'blockers' | 'lessons' | 'nextPriorities' | 'notes'
>;

export type ReviewSnapshot = {
  cadence: ReviewCadence;
  periodKey: string;
  periodStart: string;
  periodEnd: string;
  periodLabel: string;
  goals: PlannerGoal[];
  goalCount: number;
  completedGoalCount: number;
  averageProgress: number;
  fallingBehind: {
    goal: PlannerGoal;
    progress: number;
    expected: number;
  }[];
  overdueMilestones: {
    goal: PlannerGoal;
    milestone: GoalMilestone;
    dueDate: string;
  }[];
  updates: {
    goal: PlannerGoal;
    update: GoalUpdate;
  }[];
  tasks: PlannerTask[];
  taskTotal: number;
  taskCompleted: number;
  taskOpen: number;
  journal: PlannerJournalPreview | null;
};

export const reviewCadenceLevel = (cadence: ReviewCadence): GoalLevel =>
  reviewLevelFor(cadence);

export const reviewPeriodRange = (
  cadence: ReviewCadence,
  periodKey: string,
) => periodRange(reviewCadenceLevel(cadence), periodKey);

export const reviewPeriodLabel = (cadence: ReviewCadence, periodKey: string) =>
  periodLabel(reviewCadenceLevel(cadence), periodKey);

export const findReviewForPeriod = (
  reviews: PlannerReview[],
  cadence: ReviewCadence,
  periodKey: string,
) => reviews.find((review) => review.cadence === cadence && review.periodKey === periodKey);

export const goalsForReview = (
  goals: PlannerGoal[],
  cadence: ReviewCadence,
  periodKey: string,
): PlannerGoal[] => {
  const outerRange = reviewPeriodRange(cadence, periodKey);
  if (!outerRange) return [];
  return goals
    .filter((goal) => {
      const goalRange = periodRange(goal.level, goal.periodKey) ?? {
        start: goal.startDate,
        end: goal.endDate,
      };
      return goalRange.start >= outerRange.start && goalRange.end <= outerRange.end;
    })
    .sort(
      (a, b) =>
        a.startDate.localeCompare(b.startDate) ||
        a.level.localeCompare(b.level) ||
        a.title.localeCompare(b.title),
    );
};

export const buildReviewSnapshot = (
  data: PlannerData,
  tasks: PlannerTask[],
  cadence: ReviewCadence,
  periodKey: string,
  today: string = plannerToday(),
): ReviewSnapshot | null => {
  const range = reviewPeriodRange(cadence, periodKey);
  if (!range) return null;

  const goals = goalsForReview(data.goals, cadence, periodKey);
  const goalCount = goals.length;
  const completedGoalCount = goals.filter((goal) => goal.status === 'completed').length;
  const averageProgress =
    goalCount > 0
      ? Math.round(
          goals.reduce((total, goal) => total + goalProgress(goal, data.goals), 0) /
            goalCount,
        )
      : 0;

  const fallingBehind = goals
    .filter((goal) => goalHealth(goal, data.goals, today) === 'behind')
    .map((goal) => ({
      goal,
      progress: goalProgress(goal, data.goals),
      expected: expectedProgress(goal, today),
    }))
    .sort(
      (a, b) =>
        b.expected - b.progress - (a.expected - a.progress) ||
        a.goal.title.localeCompare(b.goal.title),
    );

  const overdueMilestones = goals
    .flatMap((goal) =>
      goal.milestones
        .filter(
          (milestone) =>
            !milestone.completed &&
            milestone.dueDate &&
            milestone.dueDate < today,
        )
        .map((milestone) => ({
          goal,
          milestone,
          dueDate: milestone.dueDate ?? '',
        })),
    )
    .sort(
      (a, b) =>
        a.dueDate.localeCompare(b.dueDate) ||
        a.milestone.title.localeCompare(b.milestone.title),
    );

  const updates = goals
    .flatMap((goal) =>
      goal.updates
        .filter((update) => {
          const updateDate = update.createdAt.slice(0, 10);
          return updateDate >= range.start && updateDate <= range.end;
        })
        .map((update) => ({ goal, update })),
    )
    .sort((a, b) => b.update.createdAt.localeCompare(a.update.createdAt));

  const reviewTasks = tasks
    .filter(
      (task) =>
        task.scheduledDate &&
        task.scheduledDate >= range.start &&
        task.scheduledDate <= range.end,
    )
    .sort(
      (a, b) =>
        (a.scheduledDate ?? '').localeCompare(b.scheduledDate ?? '') ||
        (a.scheduledTime ?? '').localeCompare(b.scheduledTime ?? '') ||
        a.title.localeCompare(b.title),
    );
  const taskCompleted = reviewTasks.filter((task) => task.completed).length;

  return {
    cadence,
    periodKey,
    periodStart: range.start,
    periodEnd: range.end,
    periodLabel: periodLabel(reviewCadenceLevel(cadence), periodKey),
    goals,
    goalCount,
    completedGoalCount,
    averageProgress,
    fallingBehind,
    overdueMilestones,
    updates,
    tasks: reviewTasks,
    taskTotal: reviewTasks.length,
    taskCompleted,
    taskOpen: reviewTasks.length - taskCompleted,
    journal: cadence === 'daily' ? loadJournalPreviewForDate(periodKey) : null,
  };
};

export const buildReviewDraft = (
  snapshot: ReviewSnapshot,
  data: PlannerData,
): ReviewFields => {
  const wins = [
    ...snapshot.goals
      .filter((goal) => goal.status === 'completed')
      .map((goal) => `Completed goal: ${goal.title}`),
    ...snapshot.tasks
      .filter((task) => task.completed)
      .map((task) => `Completed task: ${task.title}`),
  ].slice(0, 5);

  const blockers = [
    ...snapshot.fallingBehind.map(
      (item) =>
        `Falling behind: ${item.goal.title} (${item.progress}% vs ${item.expected}% expected)`,
    ),
    ...snapshot.overdueMilestones.map(
      (item) => `Overdue milestone: ${item.milestone.title} (${item.goal.title})`,
    ),
  ].slice(0, 5);

  const cadenceLevel = reviewCadenceLevel(snapshot.cadence);
  const nextKey = nextPeriodKey(cadenceLevel, snapshot.periodKey);
  const nextPriorities = [
    ...snapshot.goals
      .filter((goal) => goal.status !== 'completed' && !goal.archivedAt)
      .map((goal) => `Carry forward: ${goal.title}`),
    ...(nextKey
      ? data.goals
          .filter(
            (goal) =>
              !goal.archivedAt &&
              goal.level === cadenceLevel &&
              goal.periodKey === nextKey,
          )
          .map((goal) => `Plan next period: ${goal.title}`)
      : []),
  ].slice(0, 5);

  return {
    wins: wins.join('\n'),
    blockers: blockers.join('\n'),
    lessons: '',
    nextPriorities: nextPriorities.join('\n'),
    notes: '',
  };
};

export const buildReviewRecord = ({
  existing,
  cadence,
  periodKey,
  fields,
  now = createTimestamp(),
}: {
  existing?: PlannerReview;
  cadence: ReviewCadence;
  periodKey: string;
  fields: ReviewFields;
  now?: string;
}): PlannerReview | null => {
  const range = reviewPeriodRange(cadence, periodKey);
  if (!range) return null;
  return {
    id: existing?.id ?? createPlannerId('review'),
    cadence,
    periodKey,
    periodStart: range.start,
    periodEnd: range.end,
    wins: fields.wins.trim(),
    blockers: fields.blockers.trim(),
    lessons: fields.lessons.trim(),
    nextPriorities: fields.nextPriorities.trim(),
    notes: fields.notes.trim(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
};
