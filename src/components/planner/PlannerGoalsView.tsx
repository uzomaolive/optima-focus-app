'use client';

import React, { useState } from 'react';
import { Plus, Search, Target } from 'lucide-react';
import GoalCard from '@/components/planner/GoalCard';
import {
  GOAL_STATUSES,
  goalProgress,
  goalStatusLabel,
} from '@/lib/planner';
import type {
  GoalStatus,
  PlannerData,
  PlannerGoal,
  PlannerTask,
} from '@/lib/planner';

type SortBy = 'deadline' | 'priority' | 'progress' | 'title';

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

export default function PlannerGoalsView({
  data,
  categoryFilter,
  onCategoryFilterChange,
  onAddGoal,
  onOpenGoal,
  onEditGoal,
  tasks,
}: {
  data: PlannerData;
  categoryFilter: string | null;
  onCategoryFilterChange: (categoryId: string | null) => void;
  onAddGoal: () => void;
  onOpenGoal: (goalId: string) => void;
  onEditGoal: (goal: PlannerGoal) => void;
  tasks: PlannerTask[];
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | GoalStatus>('all');
  const [sortBy, setSortBy] = useState<SortBy>('deadline');
  const [showArchived, setShowArchived] = useState(false);

  const categoryById = new Map(data.categories.map((category) => [category.id, category]));
  const selectedCategory = categoryFilter ? categoryById.get(categoryFilter) : undefined;
  const query = search.trim().toLowerCase();
  const activeGoalList = data.goals.filter((goal) => !goal.archivedAt);
  const archivedGoalList = [...data.goals]
    .filter((goal) => goal.archivedAt)
    .sort((a, b) => (b.archivedAt ?? '').localeCompare(a.archivedAt ?? ''));

  const filtered = activeGoalList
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
      if (sortBy === 'progress') return goalProgress(b, data.goals) - goalProgress(a, data.goals);
      return (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
    });

  const categoryGoals = categoryFilter
    ? activeGoalList.filter((goal) => goal.categoryId === categoryFilter)
    : [];
  const categoryAverage =
    categoryGoals.length > 0
      ? Math.round(
          categoryGoals.reduce((total, goal) => total + goalProgress(goal, data.goals), 0) /
            categoryGoals.length,
        )
      : 0;

  if (showArchived) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--planner-accent)]">
              Archive
            </p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
              Archived goals
            </h1>
            <p className="mt-1 text-sm text-[var(--foreground)] opacity-60">
              Completed goals set aside from active planning. Open one to restore it.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] px-4 py-2.5 text-xs font-bold text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)]"
          >
            Back to active goals
          </button>
        </div>

        {archivedGoalList.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--foreground)]">No archived goals yet.</p>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
              Completed goals you archive will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {archivedGoalList.map((goal) => (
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
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--planner-accent)]">
            {selectedCategory ? 'Category view' : 'Big picture'}
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
            {selectedCategory ? selectedCategory.name : `${data.year} Goals`}
          </h1>
          <p className="mt-1 text-sm text-[var(--foreground)] opacity-60">
            {selectedCategory
              ? selectedCategory.description || 'Goals, milestones, deadlines, and progress in this category.'
              : 'Choose what matters this year and break it into work you can finish.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {archivedGoalList.length > 0 && (
            <button
              type="button"
              onClick={() => setShowArchived(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)]"
            >
              Archived ({archivedGoalList.length})
            </button>
          )}
          <button
            type="button"
            onClick={onAddGoal}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--planner-accent-strong)] hover:shadow-md"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Goal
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
              <p className="text-xs font-black text-[var(--foreground)]">{selectedCategory.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                {categoryGoals.length} {categoryGoals.length === 1 ? 'goal' : 'goals'} · {categoryAverage}% average progress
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
                onCategoryFilterChange(event.target.value === 'all' ? null : event.target.value)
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
              onChange={(event) => setStatusFilter(event.target.value as 'all' | GoalStatus)}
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
              <option value="deadline">Sort: Deadline</option>
              <option value="priority">Sort: Priority</option>
              <option value="progress">Sort: Progress</option>
              <option value="title">Sort: Title</option>
            </select>
          </label>
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
          Showing {filtered.length} of {activeGoalList.length} {activeGoalList.length === 1 ? 'goal' : 'goals'}
        </p>
      </div>

      {activeGoalList.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-[var(--planner-accent-border)] bg-[var(--surface)] p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--planner-accent-soft)] text-[var(--planner-accent)]">
            <Target className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-black tracking-tight text-[var(--foreground)]">
            What do you want 2027 to look like?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--foreground)] opacity-55">
            Start with one meaningful annual goal. Add milestones, a deadline, and the tasks that move it forward.
          </p>
          <button
            type="button"
            onClick={onAddGoal}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--planner-accent-strong)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add your first goal
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-bold text-[var(--foreground)]">No goals match these filters.</p>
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

      {selectedCategory && activeGoalList.length > 0 && categoryGoals.length === 0 && (
        <p className="text-xs font-medium text-[var(--foreground)] opacity-55">
          This category has no goals yet. Add one to start building {selectedCategory.name.toLowerCase()}.
        </p>
      )}

      {statusFilter !== 'all' && filtered.length > 0 && (
        <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
          Filtered by {goalStatusLabel(statusFilter)}
        </p>
      )}
    </div>
  );
}
