'use client';

import React, { useState } from 'react';
import PlannerModal from '@/components/planner/PlannerModal';
import {
  GOAL_PRIORITIES,
  GOAL_STATUSES,
  createPlannerId,
  createTimestamp,
} from '@/lib/planner';
import type {
  GoalPriority,
  GoalStatus,
  PlannerCategory,
  PlannerGoal,
} from '@/lib/planner';

export default function GoalFormModal({
  goal,
  categories,
  year,
  defaultCategoryId,
  onSave,
  onClose,
}: {
  goal?: PlannerGoal;
  categories: PlannerCategory[];
  year: number;
  defaultCategoryId?: string | null;
  onSave: (goal: PlannerGoal) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(goal?.title ?? '');
  const [description, setDescription] = useState(goal?.description ?? '');
  const [categoryId, setCategoryId] = useState(
    goal?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? '',
  );
  const [target, setTarget] = useState(goal?.target ?? '');
  const [deadline, setDeadline] = useState(goal?.deadline ?? `${year}-12-31`);
  const [priority, setPriority] = useState<GoalPriority>(goal?.priority ?? 'medium');
  const [status, setStatus] = useState<GoalStatus>(goal?.status ?? 'not-started');
  const [progress, setProgress] = useState(goal?.progress ?? 0);
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) {
      setError('Give the goal a clear title.');
      return;
    }
    if (!categories.some((category) => category.id === categoryId)) {
      setError('Choose a category.');
      return;
    }
    if (!deadline) {
      setError('Choose a deadline.');
      return;
    }

    const now = createTimestamp();
    onSave({
      id: goal?.id ?? createPlannerId('goal'),
      year: goal?.year ?? year,
      level: goal?.level ?? 'annual',
      parentGoalId: goal?.parentGoalId ?? null,
      periodKey: goal?.periodKey ?? String(year),
      title: nextTitle,
      description: description.trim(),
      categoryId,
      target: target.trim(),
      deadline,
      priority,
      status,
      progress: Math.min(100, Math.max(0, Math.round(progress))),
      milestones: goal?.milestones ?? [],
      notes: goal?.notes ?? [],
      createdAt: goal?.createdAt ?? now,
      updatedAt: now,
    });
    onClose();
  };

  return (
    <PlannerModal
      title={goal ? 'Edit Goal' : `Add a ${year} Goal`}
      subtitle="Name the outcome, choose where it belongs, and set a deadline you can plan around."
      onClose={onClose}
      wide
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="goal-title" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            Goal title
          </label>
          <input
            id="goal-title"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Reach B2 German proficiency"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)]"
          />
        </div>

        <div>
          <label htmlFor="goal-description" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            Description
          </label>
          <textarea
            id="goal-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Why does this matter and what will it look like when it is done?"
            className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)] placeholder:opacity-35"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="goal-category" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Category
            </label>
            <select
              id="goal-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="goal-target" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Measurable target
            </label>
            <input
              id="goal-target"
              type="text"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder="e.g. Pass B2 exam with 80%"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)] placeholder:opacity-35"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="goal-deadline" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Deadline
            </label>
            <input
              id="goal-deadline"
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            />
          </div>
          <div>
            <label htmlFor="goal-priority" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Priority
            </label>
            <select
              id="goal-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as GoalPriority)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            >
              {GOAL_PRIORITIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="goal-status" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Status
            </label>
            <select
              id="goal-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as GoalStatus)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            >
              {GOAL_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="goal-progress" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Progress
            </label>
            <span className="text-sm font-black text-[var(--planner-accent)]">{progress}%</span>
          </div>
          <input
            id="goal-progress"
            type="range"
            min="0"
            max="100"
            step="1"
            value={progress}
            onChange={(event) => setProgress(Number(event.target.value))}
            className="mt-3 w-full accent-[var(--planner-accent)]"
          />
          <p className="mt-2 text-[10px] text-[var(--foreground)] opacity-45">
            Used when a goal has no milestones. Milestones set progress automatically when added.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-xs font-bold text-[var(--foreground)] opacity-60 transition hover:opacity-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--planner-accent-strong)]"
          >
            {goal ? 'Save Changes' : 'Add Goal'}
          </button>
        </div>
      </form>
    </PlannerModal>
  );
}
