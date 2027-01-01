'use client';

import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ListChecks,
  NotebookPen,
  Plus,
  Target,
} from 'lucide-react';
import GoalCard from '@/components/planner/GoalCard';
import {
  GOAL_STATUSES,
  expectedProgress,
  formatPlannerDate,
  goalHealth,
  goalLevelLabel,
  goalProgress,
  plannerToday,
} from '@/lib/planner';
import {
  defaultPeriodKey,
  periodLabel,
} from '@/lib/plannerPeriods';
import type {
  GoalLevel,
  PlannerCategory,
  PlannerData,
  PlannerGoal,
  PlannerJournalPreview,
  PlannerTask,
} from '@/lib/planner';

const MOOD_LABELS: Record<number, string> = {
  1: 'Rough',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};

const MOOD_EMOJI: Record<number, string> = {
  1: '😞',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😄',
};

export default function PlannerDashboard({
  data,
  tasks,
  journalEntries,
  onAddGoal,
  onAddTask,
  onOpenGoals,
  onOpenGoal,
  onOpenCategory,
  onOpenJournal,
  onOpenCalendar,
  onOpenPomodoro,
  onOpenPlan,
}: {
  data: PlannerData;
  tasks: PlannerTask[];
  journalEntries: PlannerJournalPreview[];
  onAddGoal: () => void;
  onAddTask: () => void;
  onOpenGoals: () => void;
  onOpenGoal: (goalId: string) => void;
  onOpenCategory: (categoryId: string) => void;
  onOpenJournal?: () => void;
  onOpenCalendar?: () => void;
  onOpenPomodoro?: () => void;
  onOpenPlan?: (level: GoalLevel, periodKey: string) => void;
}) {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const today = plannerToday();

  const allGoals = data.goals;
  const goals = data.goals.filter((goal) => !goal.archivedAt);
  const categoryById = new Map<string, PlannerCategory>(
    data.categories.map((category) => [category.id, category]),
  );
  const goalById = new Map<string, PlannerGoal>(goals.map((goal) => [goal.id, goal]));
  const goalIds = new Set(goals.map((goal) => goal.id));
  const averageProgress =
    goals.length > 0
      ? Math.round(
          goals.reduce((total, goal) => total + goalProgress(goal, allGoals), 0) / goals.length,
        )
      : 0;
  const completedGoals = goals.filter((goal) => goal.status === 'completed').length;
  const activeGoalCards = [...goals]
    .filter((goal) => goal.status !== 'completed')
    .sort((a, b) => {
      const aBehind = goalHealth(a, allGoals, today) === 'behind' ? 0 : 1;
      const bBehind = goalHealth(b, allGoals, today) === 'behind' ? 0 : 1;
      return aBehind - bBehind || a.endDate.localeCompare(b.endDate);
    })
    .slice(0, 4);
  const behindGoals = goals
    .map((goal) => ({
      goal,
      progress: goalProgress(goal, allGoals),
      expected: expectedProgress(goal, today),
    }))
    .filter((item) => goalHealth(item.goal, allGoals, today) === 'behind')
    .sort(
      (a, b) =>
        b.expected - b.progress - (a.expected - a.progress) ||
        a.goal.title.localeCompare(b.goal.title),
    );
  const periodCards = (
    [
      { level: 'quarterly', label: 'Quarter' },
      { level: 'monthly', label: 'Month' },
      { level: 'weekly', label: 'Week' },
      { level: 'daily', label: 'Today' },
    ] as { level: GoalLevel; label: string }[]
  ).map(({ level, label }) => {
    const periodKey = defaultPeriodKey(level, data.year, today);
    const periodGoals = goals.filter(
      (goal) => goal.level === level && goal.periodKey === periodKey,
    );
    const progress =
      periodGoals.length > 0
        ? Math.round(
            periodGoals.reduce(
              (total, goal) => total + goalProgress(goal, allGoals),
              0,
            ) / periodGoals.length,
          )
        : 0;
    let taskDone: number | null = null;
    let taskTotal: number | null = null;
    if (level === 'daily') {
      const dayTasks = tasks.filter(
        (task) =>
          task.scheduledDate === periodKey ||
          (!task.completed && !task.scheduledDate && periodKey === today),
      );
      taskDone = dayTasks.filter((task) => task.completed).length;
      taskTotal = dayTasks.length;
    }
    return {
      level,
      label,
      periodKey,
      periodLabel: periodLabel(level, periodKey),
      count: periodGoals.length,
      progress,
      taskDone,
      taskTotal,
    };
  });
  const upcomingDeadlines = [...goals]
    .filter((goal) => goal.status !== 'completed' && goal.endDate)
    .sort((a, b) => a.endDate.localeCompare(b.endDate))
    .slice(0, 4);
  const statusCounts = GOAL_STATUSES.map((status) => ({
    ...status,
    count: goals.filter((goal) => goal.status === status.value).length,
  }));
  const categoryProgress = data.categories
    .map((category) => {
      const categoryGoals = goals.filter((goal) => goal.categoryId === category.id);
      const progress =
        categoryGoals.length > 0
          ? Math.round(
              categoryGoals.reduce(
                (total, goal) => total + goalProgress(goal, allGoals),
                0,
              ) / categoryGoals.length,
            )
          : 0;
      return { category, count: categoryGoals.length, progress };
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.progress - a.progress);
  const linkedTasks = tasks.filter((task) =>
    (task.goalIds ?? []).some((goalId) => goalIds.has(goalId)),
  );
  const linkedDone = linkedTasks.filter((task) => task.completed).length;
  const linkedProgress =
    linkedTasks.length > 0 ? Math.round((linkedDone / linkedTasks.length) * 100) : 0;

  const nextMilestones = goals
    .flatMap((goal) =>
      goal.milestones
        .filter((milestone) => !milestone.completed)
        .map((milestone) => ({ goal, milestone })),
    )
    .sort((a, b) =>
      (a.milestone.dueDate ?? a.goal.endDate).localeCompare(
        b.milestone.dueDate ?? b.goal.endDate,
      ),
    )
    .slice(0, 6);

  const todayTasks = tasks
    .filter(
      (task) =>
        !task.completed &&
        (!task.scheduledDate || task.scheduledDate === today),
    )
    .sort((a, b) => (a.scheduledTime ?? '').localeCompare(b.scheduledTime ?? '') || a.title.localeCompare(b.title));
  const upcomingTasks = tasks
    .filter((task) => !task.completed && task.scheduledDate && task.scheduledDate > today)
    .sort((a, b) => (a.scheduledDate ?? '').localeCompare(b.scheduledDate ?? '') || a.title.localeCompare(b.title))
    .slice(0, 4);

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - averageProgress / 100);

  const quickActions = [
    { label: 'Add a goal', Icon: Target, onClick: onAddGoal, primary: true },
    { label: 'Add a task', Icon: Plus, onClick: onAddTask },
    ...(onOpenJournal
      ? [{ label: 'Open Journal', Icon: NotebookPen, onClick: onOpenJournal }]
      : []),
    ...(onOpenCalendar
      ? [{ label: 'Open Calendar', Icon: Calendar, onClick: onOpenCalendar }]
      : []),
    ...(onOpenPomodoro
      ? [{ label: 'Open Pomodoro', Icon: Clock, onClick: onOpenPomodoro }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-[var(--planner-accent-border)] bg-gradient-to-br from-[var(--planner-accent-soft)] via-[var(--surface)] to-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--planner-accent)]">
              {greeting}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--foreground)] sm:text-4xl">
              Your {data.year} planner
            </h1>
            <p className="mt-2 text-sm font-medium text-[var(--foreground)] opacity-60">{dateLabel}</p>
          </div>
          <span className="rounded-full border border-[var(--planner-accent-border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)]">
            {data.year} overview
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {quickActions.map(({ label, Icon, onClick, primary }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                primary
                  ? 'bg-[var(--planner-accent)] text-white shadow-sm hover:bg-[var(--planner-accent-strong)] hover:shadow-md'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--planner-accent-border)]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard label="Active goals" value={String(goals.length)} detail="across all levels" />
        <SummaryCard label="Average progress" value={`${averageProgress}%`} detail="across active goals" />
        <SummaryCard label="Completed" value={String(completedGoals)} detail="goals achieved" />
        <SummaryCard
          label="Linked tasks"
          value={linkedTasks.length > 0 ? `${linkedDone}/${linkedTasks.length}` : '0'}
          detail={linkedTasks.length > 0 ? `${linkedProgress}% alignment` : 'Link tasks to goals'}
        />
      </section>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
              Current period
            </p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              Your cascade right now
            </h2>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
            Open a card to plan
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {periodCards.map((card) => (
            <button
              key={card.level}
              type="button"
              onClick={() => onOpenPlan?.(card.level, card.periodKey)}
              disabled={!onOpenPlan}
              className="flex min-w-0 flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 text-left transition hover:border-[var(--planner-accent-border)] disabled:cursor-default disabled:hover:border-[var(--border)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-[var(--planner-accent)]">
                  {card.label}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-[var(--planner-accent)]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 truncate text-xs font-black tracking-tight text-[var(--foreground)]">
                {card.periodLabel}
              </p>
              <p className="mt-3 text-2xl font-black tracking-tight text-[var(--foreground)]">
                {card.progress}%
              </p>
              <p className="mt-0.5 text-[10px] font-bold text-[var(--foreground)] opacity-50">
                {card.count} {card.count === 1 ? 'goal' : 'goals'}
                {card.taskTotal !== null
                  ? ` · ${card.taskDone}/${card.taskTotal} tasks done`
                  : ''}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                <div
                  className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
                  style={{ width: `${card.progress}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {behindGoals.length > 0 && (
        <section className="rounded-[2rem] border border-amber-200 bg-amber-50/70 p-5 sm:p-6 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300">
                Needs attention
              </p>
              <h2 className="mt-1 text-lg font-black tracking-tight text-amber-800 dark:text-amber-200">
                Falling behind
              </h2>
            </div>
            <AlertTriangle
              className="h-5 w-5 text-amber-600 dark:text-amber-300"
              aria-hidden="true"
            />
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {behindGoals.map(({ goal, progress, expected }) => (
              <li key={goal.id}>
                <button
                  type="button"
                  onClick={() => onOpenGoal(goal.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-200/70 bg-[var(--surface)] px-3 py-2.5 text-left transition hover:border-amber-400 dark:border-amber-500/20"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-[var(--foreground)]">
                      {goal.title}
                    </span>
                    <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                      {goalLevelLabel(goal.level)} · {periodLabel(goal.level, goal.periodKey)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-xs font-black text-amber-700 dark:text-amber-300">
                      {progress}% / {expected}%
                    </span>
                    <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-widest text-amber-700/70 dark:text-amber-300/70">
                      actual / expected
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
                Year progress
              </p>
              <h2 className="mt-1 text-xl font-black tracking-tight text-[var(--foreground)]">
                Active goals
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenGoals}
              className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)]"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="var(--surface-secondary)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="var(--planner-accent)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-3xl font-black text-[var(--foreground)]">{averageProgress}%</p>
                <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
                  average
                </p>
              </div>
            </div>

            <div className="w-full min-w-0 space-y-3">
              {goals.length === 0 && (
                <div>
                  <p className="text-sm font-bold text-[var(--foreground)]">Your year starts with one goal.</p>
                  <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
                    Add an annual goal, then break it into milestones and link the tasks that move it forward.
                  </p>
                  <button
                    type="button"
                    onClick={onAddGoal}
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[var(--planner-accent)] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--planner-accent-strong)]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add your first goal
                  </button>
                </div>
              )}
              {statusCounts.map((status) => {
                const percent = goals.length > 0 ? Math.round((status.count / goals.length) * 100) : 0;
                return (
                  <div key={status.value}>
                    <div className="flex items-center justify-between text-[10px] font-bold text-[var(--foreground)] opacity-60">
                      <span>{status.label}</span>
                      <span>
                        {status.count} · {percent}%
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                      <div
                        className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {activeGoalCards.length > 0 && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {activeGoalCards.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  goals={allGoals}
                  category={categoryById.get(goal.categoryId)}
                  tasks={tasks}
                  onOpen={onOpenGoal}
                  compact
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
              Today
            </p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              Today&apos;s priorities
            </h2>
            {todayTasks.length === 0 ? (
              <div className="mt-3">
                <p className="text-xs text-[var(--foreground)] opacity-55">
                  Nothing scheduled for today. Add one task you can finish.
                </p>
                <button
                  type="button"
                  onClick={onAddTask}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add a task
                </button>
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {todayTasks.slice(0, 5).map((task) => {
                  const linkedGoal = (task.goalIds ?? [])
                    .map((goalId) => goalById.get(goalId))
                    .find(Boolean);
                  return (
                    <li
                      key={task.id}
                      className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full border border-[var(--planner-accent)]"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--foreground)]">{task.title}</p>
                        {linkedGoal && (
                          <p className="mt-0.5 truncate text-[10px] font-bold text-[var(--planner-accent)]">
                            {linkedGoal.title}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {todayTasks.length > 0 && (
              <button
                type="button"
                onClick={onAddTask}
                className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add another task
              </button>
            )}
          </div>

          <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
                  Alignment
                </p>
                <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
                  Goal alignment
                </h2>
              </div>
              <span className="rounded-full bg-[var(--planner-accent-soft)] px-2.5 py-1 text-[10px] font-black text-[var(--planner-accent)]">
                {linkedTasks.length > 0 ? `${linkedProgress}%` : 'None'}
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--foreground)] opacity-55">
              {linkedTasks.length > 0
                ? `${linkedDone} of ${linkedTasks.length} linked tasks are complete.`
                : 'Link tasks to goals to see how daily work adds up.'}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
              <div
                className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
                style={{ width: `${linkedProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
            Deadlines
          </p>
          <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
            Upcoming goal deadlines
          </h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--foreground)] opacity-55">
              Deadlines you add to goals will appear here.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {upcomingDeadlines.map((goal) => {
                const overdue = goal.endDate < today;
                return (
                  <li key={goal.id}>
                    <button
                      type="button"
                      onClick={() => onOpenGoal(goal.id)}
                      className="flex w-full items-start justify-between gap-3 rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5 text-left transition hover:bg-[var(--planner-accent-soft)]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-bold text-[var(--foreground)]">
                          {goal.title}
                        </span>
                        <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                          {formatPlannerDate(goal.endDate)}
                        </span>
                      </span>
                      {overdue && (
                        <span className="shrink-0 text-[9px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-300">
                          Overdue
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {upcomingTasks.length > 0 && (
            <>
              <p className="mt-5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
                Upcoming tasks
              </p>
              <ul className="mt-2 space-y-2">
                {upcomingTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5 text-xs"
                  >
                    <span className="truncate font-bold text-[var(--foreground)]">{task.title}</span>
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                      {formatPlannerDate(task.scheduledDate, { month: 'short', day: 'numeric' })}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
                Categories
              </p>
              <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
                Progress by category
              </h2>
            </div>
          </div>
          {categoryProgress.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--foreground)] opacity-55">
              Category progress appears when goals are added.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {categoryProgress.slice(0, 6).map(({ category, count, progress }) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onOpenCategory(category.id)}
                  className="block w-full text-left"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[var(--foreground)] opacity-70">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="truncate">{category.name}</span>
                    </span>
                    <span className="shrink-0">
                      {count} {count === 1 ? 'goal' : 'goals'} · {progress}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${progress}%`, backgroundColor: category.color }}
                    />
                  </div>
                </button>
              ))}
            </div>
          )}

          {journalEntries.length > 0 && (
            <div className="mt-6 border-t border-[var(--border)] pt-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
                  Recent reflections
                </p>
                {onOpenJournal && (
                  <button
                    type="button"
                    onClick={onOpenJournal}
                    className="text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)]"
                  >
                    Open Journal
                  </button>
                )}
              </div>
              <ul className="mt-2 space-y-2">
                {journalEntries.map((entry) => {
                  const mood = entry.mood ?? entry.morningMood;
                  return (
                    <li key={entry.date} className="rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                        <span>{formatPlannerDate(entry.date, { month: 'short', day: 'numeric' })}</span>
                        {mood !== null && (
                          <span aria-label={MOOD_LABELS[mood]}>
                            {MOOD_EMOJI[mood]} {MOOD_LABELS[mood]}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--foreground)] opacity-70">
                        {entry.excerpt}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
              Milestones
            </p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              Next steps across your goals
            </h2>
          </div>
          <ListChecks className="h-5 w-5 text-[var(--planner-accent)]" aria-hidden="true" />
        </div>
        {nextMilestones.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--foreground)] opacity-55">
            {goals.some((goal) => goal.milestones.length > 0)
              ? 'Every upcoming milestone is complete. Add another or enjoy the progress.'
              : 'Add milestones to a goal to see the next concrete step here.'}
          </p>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {nextMilestones.map(({ goal, milestone }) => (
              <button
                key={`${goal.id}-${milestone.id}`}
                type="button"
                onClick={() => onOpenGoal(goal.id)}
                className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5 text-left transition hover:bg-[var(--planner-accent-soft)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--planner-accent)]" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-[var(--foreground)]">
                    {milestone.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] font-bold text-[var(--foreground)] opacity-50">
                    {goal.title}
                    {milestone.dueDate ? ` · ${formatPlannerDate(milestone.dueDate, { month: 'short', day: 'numeric' })}` : ''}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black tracking-tight text-[var(--foreground)]">{value}</p>
      <p className="mt-1 text-[10px] text-[var(--foreground)] opacity-50">{detail}</p>
    </div>
  );
}
