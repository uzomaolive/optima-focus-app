'use client';

import React, { useState } from 'react';
import PlannerModal from '@/components/planner/PlannerModal';
import { GOAL_LEVELS } from '@/lib/planner';
import type { PlannerGoal } from '@/lib/planner';

export default function QuickTaskModal({
  goals,
  defaultDate,
  defaultGoalId,
  onSave,
  onClose,
}: {
  goals: PlannerGoal[];
  defaultDate: string;
  defaultGoalId?: string | null;
  onSave: (task: { title: string; date: string; goalId: string | null }) => void;
  onClose: () => void;
}) {
  const activeGoals = goals.filter((goal) => !goal.archivedAt);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [goalId, setGoalId] = useState(() =>
    defaultGoalId && activeGoals.some((goal) => goal.id === defaultGoalId)
      ? defaultGoalId
      : '',
  );
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) {
      setError('Add a task title.');
      return;
    }
    if (!date) {
      setError('Choose a date.');
      return;
    }
    onSave({ title: nextTitle, date, goalId: goalId || null });
    onClose();
  };

  return (
    <PlannerModal
      title="Add a task"
      subtitle="New tasks appear in your Planner dashboard and in the existing Pomodoro and Calendar task lists."
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="quick-task-title" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            Task
          </label>
          <input
            id="quick-task-title"
            type="text"
            autoFocus
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error) setError('');
            }}
            placeholder="What needs to get done?"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="quick-task-date" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Date
            </label>
            <input
              id="quick-task-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            />
          </div>
          <div>
            <label htmlFor="quick-task-goal" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Link to a goal
            </label>
            <select
              id="quick-task-goal"
              value={goalId}
              onChange={(event) => setGoalId(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            >
              <option value="">No goal link</option>
              {GOAL_LEVELS.map((level) => {
                const levelGoals = activeGoals.filter((goal) => goal.level === level.value);
                if (levelGoals.length === 0) return null;
                return (
                  <optgroup key={level.value} label={level.label}>
                    {levelGoals.map((goal) => (
                      <option key={goal.id} value={goal.id}>
                        {goal.title}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>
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
            Add task
          </button>
        </div>
      </form>
    </PlannerModal>
  );
}
