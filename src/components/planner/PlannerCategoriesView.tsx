'use client';

import React from 'react';
import { ArrowRight, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { goalProgress } from '@/lib/planner';
import type { PlannerCategory, PlannerData } from '@/lib/planner';

export default function PlannerCategoriesView({
  data,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onViewGoals,
}: {
  data: PlannerData;
  onAddCategory: () => void;
  onEditCategory: (category: PlannerCategory) => void;
  onDeleteCategory: (category: PlannerCategory) => void;
  onViewGoals: (categoryId: string) => void;
}) {
  const activeGoalList = data.goals.filter((goal) => !goal.archivedAt);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--planner-accent)]">
            Organise your year
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-[var(--foreground)] opacity-60">
            Give every goal a home. Open a category to see its goals, milestones, deadlines, and progress.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddCategory}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--planner-accent-strong)] hover:shadow-md"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Category
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.categories.map((category) => {
          const goals = activeGoalList.filter((goal) => goal.categoryId === category.id);
          const average =
            goals.length > 0
              ? Math.round(
                  goals.reduce((total, goal) => total + goalProgress(goal, data.goals), 0) /
                    goals.length,
                )
              : 0;
          const completed = goals.filter((goal) => goal.status === 'completed').length;
          const milestones = goals.reduce((total, goal) => total + goal.milestones.length, 0);
          return (
            <article
              key={category.id}
              className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition hover:border-[var(--planner-accent-border)] hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${category.color}1f`, color: category.color }}
                  >
                    <Layers className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-black leading-snug tracking-tight text-[var(--foreground)]">
                      {category.name}
                    </h2>
                    <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                      {goals.length} {goals.length === 1 ? 'goal' : 'goals'} · {completed} done
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditCategory(category)}
                    aria-label={`Edit ${category.name}`}
                    className="rounded-lg p-2 text-[var(--foreground)] opacity-45 transition hover:bg-[var(--surface-secondary)] hover:opacity-90"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(category)}
                    aria-label={`Delete ${category.name}`}
                    className="rounded-lg p-2 text-[var(--foreground)] opacity-45 transition hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="mt-3 min-h-[2.5rem] text-xs leading-relaxed text-[var(--foreground)] opacity-55">
                {category.description || 'No description yet.'}
              </p>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  <span>Average progress</span>
                  <span>{average}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${average}%`, backgroundColor: category.color }}
                  />
                </div>
                <p className="mt-2 text-[10px] font-bold text-[var(--foreground)] opacity-40">
                  {milestones} {milestones === 1 ? 'milestone' : 'milestones'} across this category
                </p>
              </div>

              <button
                type="button"
                onClick={() => onViewGoals(category.id)}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] px-3 py-2.5 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)]"
              >
                View goals
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
