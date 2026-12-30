'use client';

import React from 'react';
import { ArrowRight, Calendar, Flag, Link2, ListChecks, Pencil } from 'lucide-react';
import {
  formatPlannerDate,
  goalPriorityLabel,
  goalProgress,
  goalStatusLabel,
  linkedTasksForGoal,
  plannerToday,
} from '@/lib/planner';
import type { GoalPriority, GoalStatus, PlannerCategory, PlannerGoal, PlannerTask } from '@/lib/planner';

const STATUS_STYLES: Record<GoalStatus, string> = {
  'not-started': 'border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70',
  'in-progress': 'border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] text-[var(--planner-accent)]',
  paused: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
};

const PRIORITY_STYLES: Record<GoalPriority, string> = {
  low: 'text-[var(--foreground)] opacity-50',
  medium: 'text-[var(--foreground)] opacity-70',
  high: 'text-rose-600 dark:text-rose-300',
};

export default function GoalCard({
  goal,
  category,
  tasks,
  onOpen,
  onEdit,
  compact = false,
}: {
  goal: PlannerGoal;
  category?: PlannerCategory;
  tasks: PlannerTask[];
  onOpen: (goalId: string) => void;
  onEdit?: (goal: PlannerGoal) => void;
  compact?: boolean;
}) {
  const progress = goalProgress(goal);
  const doneMilestones = goal.milestones.filter((milestone) => milestone.completed).length;
  const linkedTasks = linkedTasksForGoal(tasks, goal.id);
  const doneTasks = linkedTasks.filter((task) => task.completed).length;
  const today = plannerToday();
  const overdue = goal.status !== 'completed' && goal.deadline.length > 0 && goal.deadline < today;

  return (
    <article
      className={`rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition hover:border-[var(--planner-accent-border)] hover:shadow-md ${
        compact ? 'sm:p-4' : 'sm:p-5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: category?.color ?? '#94a3b8' }}
          />
          <span className="truncate">{category?.name ?? 'Uncategorized'}</span>
        </span>
        <span
          className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-widest ${STATUS_STYLES[goal.status]}`}
        >
          {goalStatusLabel(goal.status)}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onOpen(goal.id)}
        className="mt-3 block w-full text-left"
      >
        <h3 className="text-base font-black tracking-tight text-[var(--foreground)]">
          {goal.title}
        </h3>
      </button>

      {!compact && goal.description && (
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--foreground)] opacity-60">
          {goal.description}
        </p>
      )}

      {goal.target && (
        <p className="mt-2 text-[11px] font-bold text-[var(--foreground)] opacity-60">
          Target: <span className="font-medium opacity-90">{goal.target}</span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-[var(--foreground)] opacity-60">
        <span className={`inline-flex items-center gap-1.5 ${overdue ? 'text-rose-600 dark:text-rose-300 opacity-100' : ''}`}>
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          {formatPlannerDate(goal.deadline)}
          {overdue && <span className="uppercase tracking-widest">Overdue</span>}
        </span>
        <span className={`inline-flex items-center gap-1.5 ${PRIORITY_STYLES[goal.priority]}`}>
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          {goalPriorityLabel(goal.priority)} priority
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
          <div
            className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-bold text-[var(--foreground)] opacity-55">
          <span className="inline-flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
            {goal.milestones.length > 0 ? `${doneMilestones}/${goal.milestones.length} milestones` : 'No milestones'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            {linkedTasks.length > 0
              ? `${doneTasks}/${linkedTasks.length} linked tasks done`
              : 'No linked tasks'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(goal)}
              aria-label={`Edit ${goal.title}`}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--foreground)] opacity-60 transition hover:opacity-100"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpen(goal.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--planner-accent-soft)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)]"
          >
            Open
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
