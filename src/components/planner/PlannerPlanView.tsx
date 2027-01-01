'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Search,
  Target,
  Trash2,
} from 'lucide-react';
import GoalCard from '@/components/planner/GoalCard';
import PlannerPeriodTasks from '@/components/planner/PlannerPeriodTasks';
import {
  GOAL_LEVELS,
  GOAL_STATUSES,
  formatPlannerDate,
  goalLevelLabel,
  goalProgress,
  goalStatusLabel,
  plannerToday,
} from '@/lib/planner';
import {
  defaultPeriodKey,
  periodKeysForYear,
  periodLabel,
  periodRangeLabel,
} from '@/lib/plannerPeriods';
import type {
  GoalLevel,
  GoalStatus,
  PlannerData,
  PlannerGoal,
  PlannerTask,
} from '@/lib/planner';

type SortBy = 'deadline' | 'priority' | 'progress' | 'title';

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

const PLAN_TABS: { value: GoalLevel; label: string }[] = [
  { value: 'annual', label: 'Annual' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'daily', label: 'Today' },
];

const LEVEL_DESCRIPTIONS: Record<GoalLevel, string> = {
  annual: 'Set the year, then break each goal into quarterly goals you can act on.',
  quarterly: 'Turn annual goals into quarterly milestones and monthly targets.',
  monthly: 'Shape this month into weekly goals and dated tasks.',
  weekly: 'Plan the week from Monday to Sunday and link tasks to weekly goals.',
  daily: "Choose the day's goals and tasks, then move them forward.",
};

export default function PlannerPlanView({
  data,
  tasks,
  level,
  onLevelChange,
  periodKey,
  onPeriodChange,
  categoryFilter,
  onCategoryFilterChange,
  onAddGoal,
  onOpenGoal,
  onEditGoal,
  onRestoreGoal,
  onDeleteGoal,
  onAddTask,
  onOpenJournal,
}: {
  data: PlannerData;
  tasks: PlannerTask[];
  level: GoalLevel;
  onLevelChange: (level: GoalLevel) => void;
  periodKey: string;
  onPeriodChange: (periodKey: string) => void;
  categoryFilter: string | null;
  onCategoryFilterChange: (categoryId: string | null) => void;
  onAddGoal: (level: GoalLevel, periodKey: string) => void;
  onOpenGoal: (goalId: string) => void;
  onEditGoal: (goal: PlannerGoal) => void;
  onRestoreGoal: (goalId: string) => void;
  onDeleteGoal: (goalId: string) => void;
  onAddTask: (date: string) => void;
  onOpenJournal?: () => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | GoalStatus>('all');
  const [sortBy, setSortBy] = useState<SortBy>('deadline');
  const [showArchived, setShowArchived] = useState(false);

  const today = plannerToday();
  const categoryById = new Map(data.categories.map((category) => [category.id, category]));
  const selectedCategory = categoryFilter ? categoryById.get(categoryFilter) : undefined;
  const tabLabel = PLAN_TABS.find((tab) => tab.value === level)?.label ?? 'Annual';
  const levelLabel = GOAL_LEVELS.find((item) => item.value === level)?.label ?? 'Annual';
  const archiveMode = showArchived && level === 'annual';
  const periodKeys = periodKeysForYear(level, data.year);
  const currentKey = defaultPeriodKey(level, data.year, today);
  const todayInYear = today.startsWith(`${data.year}-`);
  const periodIndex = periodKeys.indexOf(periodKey);
  const previousKey = periodIndex > 0 ? periodKeys[periodIndex - 1] : null;
  const nextKey =
    periodIndex >= 0 && periodIndex < periodKeys.length - 1
      ? periodKeys[periodIndex + 1]
      : null;
  const rangeLabel = periodRangeLabel(level, periodKey);
  const periodGoals = data.goals.filter(
    (goal) => !goal.archivedAt && goal.level === level && goal.periodKey === periodKey,
  );
  const archivedYearGoals = [...data.goals]
    .filter((goal) => goal.archivedAt && goal.year === data.year)
    .sort((a, b) => (b.archivedAt ?? '').localeCompare(a.archivedAt ?? ''));
  const query = search.trim().toLowerCase();

  const filtered = periodGoals
    .filter((goal) => {
      if (categoryFilter && goal.categoryId !== categoryFilter) return false;
      if (statusFilter !== 'all' && goal.status !== statusFilter) return false;
      if (!query) return true;
      const searchable = [
        goal.title,
        goal.description,
        goal.reason,
        goal.target,
        ...goal.milestones.map((milestone) => milestone.title),
        ...goal.updates.map((update) => update.body),
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(query);
    })
    .sort((a, b) => {
      if (sortBy === 'deadline') return a.endDate.localeCompare(b.endDate);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'progress') {
        return goalProgress(b, data.goals) - goalProgress(a, data.goals);
      }
      return (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
    });

  const categoryGoals = categoryFilter
    ? data.goals.filter((goal) => !goal.archivedAt && goal.categoryId === categoryFilter)
    : [];
  const categoryAverage =
    categoryGoals.length > 0
      ? Math.round(
          categoryGoals.reduce((total, goal) => total + goalProgress(goal, data.goals), 0) /
            categoryGoals.length,
        )
      : 0;

  const handleTabChange = (nextLevel: GoalLevel) => {
    setShowArchived(false);
    onLevelChange(nextLevel);
  };

  const planTitle =
    level === 'daily' && periodKey === today ? "Today's Plan" : `${tabLabel} Plan`;
  const headingTitle = archiveMode
    ? 'Archived goals'
    : selectedCategory
      ? selectedCategory.name
      : planTitle;
  const headingKicker = archiveMode
    ? 'Archive'
    : selectedCategory
      ? 'Category view'
      : `Plan · ${data.year}`;
  const headingSubtitle = archiveMode
    ? 'Completed goals set aside from active planning. Open one to restore it.'
    : selectedCategory
      ? selectedCategory.description || 'Goals and tasks in this category.'
      : `${rangeLabel}. ${LEVEL_DESCRIPTIONS[level]}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--planner-accent)]">
            {headingKicker}
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
            {headingTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--foreground)] opacity-60">
            {headingSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {level === 'annual' && (archivedYearGoals.length > 0 || archiveMode) && (
            <button
              type="button"
              onClick={() => setShowArchived((current) => !current)}
              aria-pressed={archiveMode}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)]"
            >
              {archiveMode ? 'Back to active goals' : `Archived (${archivedYearGoals.length})`}
            </button>
          )}
          {!archiveMode && (
            <button
              type="button"
              onClick={() => onAddGoal(level, periodKey)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--planner-accent-strong)] hover:shadow-md"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Goal
            </button>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Plan levels"
        className="flex gap-1.5 overflow-x-auto pb-1"
      >
        {PLAN_TABS.map((tab) => {
          const active = level === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleTabChange(tab.value)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-[10px] font-black uppercase tracking-widest transition ${
                active
                  ? 'bg-[var(--planner-accent)] text-white shadow-sm'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] opacity-65 hover:opacity-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {archiveMode ? (
        archivedYearGoals.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--foreground)]">No archived goals yet.</p>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
              Completed goals you archive will appear here.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {archivedYearGoals.map((goal) => (
              <li
                key={goal.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <button
                  type="button"
                  onClick={() => onOpenGoal(goal.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-sm font-black tracking-tight text-[var(--foreground)]">
                    {goal.title}
                  </span>
                  <span className="mt-1 block truncate text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                    {categoryById.get(goal.categoryId)?.name ?? 'Uncategorized'} ·{' '}
                    {goalLevelLabel(goal.level)} · Archived{' '}
                    {formatPlannerDate(goal.archivedAt?.slice(0, 10))}
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onRestoreGoal(goal.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    aria-label={`Delete ${goal.title}`}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4">
            <button
              type="button"
              onClick={() => previousKey && onPeriodChange(previousKey)}
              disabled={!previousKey}
              aria-label={`Previous ${level} period`}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0 text-center">
              <p className="truncate text-sm font-black tracking-tight text-[var(--foreground)]">
                {periodLabel(level, periodKey)}
              </p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                {rangeLabel}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPeriodChange(currentKey)}
                disabled={!todayInYear || periodKey === currentKey}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                {level === 'daily' ? 'Today' : 'Current'}
              </button>
              <button
                type="button"
                onClick={() => nextKey && onPeriodChange(nextKey)}
                disabled={!nextKey}
                aria-label={`Next ${level} period`}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {selectedCategory && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-9 w-9 shrink-0 rounded-2xl"
                  style={{ backgroundColor: selectedCategory.color }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-black text-[var(--foreground)]">
                    {selectedCategory.name}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                    {categoryGoals.length} {categoryGoals.length === 1 ? 'goal' : 'goals'} ·{' '}
                    {categoryAverage}% average progress
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onCategoryFilterChange(null)}
                className="rounded-xl border border-[var(--planner-accent-border)] bg-[var(--surface)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-soft)]"
              >
                Show all goals
              </button>
            </div>
          )}

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
              <label className="relative block">
                <span className="sr-only">Search goals</span>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground)] opacity-35"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search goals, milestones, updates..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-9 pr-3 text-xs font-medium text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)]"
                />
              </label>

              <label>
                <span className="sr-only">Filter by category</span>
                <select
                  value={categoryFilter ?? 'all'}
                  onChange={(event) =>
                    onCategoryFilterChange(
                      event.target.value === 'all' ? null : event.target.value,
                    )
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-xs font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
                >
                  <option value="all">All categories</option>
                  {data.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="sr-only">Filter by status</span>
                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as 'all' | GoalStatus)
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-xs font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
                >
                  <option value="all">All statuses</option>
                  {GOAL_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="sr-only">Sort goals</span>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as SortBy)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-xs font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
                >
                  <option value="deadline">Sort: End date</option>
                  <option value="priority">Sort: Priority</option>
                  <option value="progress">Sort: Progress</option>
                  <option value="title">Sort: Title</option>
                </select>
              </label>
            </div>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
              Showing {filtered.length} of {periodGoals.length}{' '}
              {periodGoals.length === 1 ? 'goal' : 'goals'} for{' '}
              {periodLabel(level, periodKey)}
            </p>
          </div>

          {periodGoals.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-[var(--planner-accent-border)] bg-[var(--surface)] p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--planner-accent-soft)] text-[var(--planner-accent)]">
                <Target className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-black tracking-tight text-[var(--foreground)]">
                No {levelLabel.toLowerCase()} goals for {periodLabel(level, periodKey)} yet.
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--foreground)] opacity-55">
                {LEVEL_DESCRIPTIONS[level]}
              </p>
              <button
                type="button"
                onClick={() => onAddGoal(level, periodKey)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--planner-accent-strong)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add {levelLabel.toLowerCase()} goal
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
              <p className="text-sm font-bold text-[var(--foreground)]">
                No goals match these filters.
              </p>
              <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
                Try a different search, status, or category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  onCategoryFilterChange(null);
                }}
                className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {filtered.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  goals={data.goals}
                  category={categoryById.get(goal.categoryId)}
                  tasks={tasks}
                  onOpen={onOpenGoal}
                  onEdit={onEditGoal}
                />
              ))}
            </div>
          )}

          {statusFilter !== 'all' && filtered.length > 0 && (
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
              Filtered by {goalStatusLabel(statusFilter)}
            </p>
          )}

          <PlannerPeriodTasks
            level={level}
            periodKey={periodKey}
            tasks={tasks}
            goals={data.goals}
            onAddTask={onAddTask}
            onOpenGoal={onOpenGoal}
            onOpenJournal={onOpenJournal}
          />
        </>
      )}
    </div>
  );
}
