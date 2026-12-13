'use client';

import React, { useState } from 'react';
import { Check, Sunrise } from 'lucide-react';
import { dayKey } from '@/lib/focusData';
import type { MorningPlan } from '@/lib/morning';

export type MorningSetupTask = {
  id: string;
  title: string;
  completed: boolean;
};

export default function MorningSetup({
  tasks,
  plan,
  onSave,
  onStart,
}: {
  tasks: MorningSetupTask[];
  plan: MorningPlan | null;
  onSave: (plan: MorningPlan) => void;
  onStart: (taskIds: string[]) => void;
}) {
  const [editing, setEditing] = useState(!plan);
  const [intention, setIntention] = useState(plan?.intention ?? '');
  const [selectedIds, setSelectedIds] = useState<string[]>(plan?.taskIds ?? []);

  const availableTasks = tasks.filter((task) => !task.completed);
  const plannedTasks = plan
    ? tasks.filter((task) => plan.taskIds.includes(task.id) && !task.completed)
    : [];
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const buildPlan = (): MorningPlan => {
    const validIds = selectedIds
      .filter((id) => availableTasks.some((task) => task.id === id))
      .slice(0, 3);
    return {
      date: dayKey(),
      intention: intention.trim().slice(0, 120),
      taskIds: validIds,
      savedAt: new Date().toISOString(),
    };
  };

  const toggleTask = (id: string) => {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((taskId) => taskId !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  };

  const save = () => {
    onSave(buildPlan());
    setEditing(false);
  };

  const start = () => {
    const next = buildPlan();
    onSave(next);
    onStart(next.taskIds);
  };

  const edit = () => {
    setIntention(plan?.intention ?? '');
    setSelectedIds(plan?.taskIds ?? []);
    setEditing(true);
  };

  return (
    <section
      data-morning-card
      data-morning-mode={editing ? 'edit' : 'summary'}
      className="mb-6 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:rounded-[2rem] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            <Sunrise className="h-3.5 w-3.5" aria-hidden="true" />
            {editing ? 'Morning setup' : "Today's plan"}
          </p>
          <h2 className="mt-1 text-xl font-black tracking-tight text-[var(--foreground)]">
            {editing ? 'What matters today?' : 'Start with the first thing'}
          </h2>
          <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">{dateLabel}</p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={edit}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
          >
            Edit plan
          </button>
        )}
      </div>

      {editing ? (
        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="morning-intention"
              className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50"
            >
              Intention
            </label>
            <input
              id="morning-intention"
              type="text"
              value={intention}
              onChange={(event) => setIntention(event.target.value.slice(0, 120))}
              maxLength={120}
              placeholder="What would make today feel good?"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                Tasks for today
              </p>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                {selectedIds.length}/3
              </span>
            </div>
            {availableTasks.length > 0 ? (
              <div className="mt-2 flex max-h-36 flex-wrap gap-2 overflow-y-auto pr-1">
                {availableTasks.map((task) => {
                  const selected = selectedIds.includes(task.id);
                  const disabled = !selected && selectedIds.length >= 3;
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-pressed={selected}
                      disabled={disabled}
                      className={`flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-bold transition ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                      } disabled:cursor-not-allowed disabled:opacity-30`}
                    >
                      {selected && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                      <span className="truncate">{task.title}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
                Add a task below to link it.
              </p>
            )}
            <p className="mt-2 text-[10px] text-[var(--foreground)] opacity-40">
              Pick up to three. You can change the plan later.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={start}
              className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:shadow-lg"
            >
              Start focus
            </button>
            <button
              type="button"
              onClick={save}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
            >
              Save plan
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-40">
              Intention
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
              {plan?.intention || 'No intention set.'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-40">
              Tasks
            </p>
            {plannedTasks.length > 0 ? (
              <div className="mt-1.5 flex flex-wrap gap-2">
                {plannedTasks.map((task) => (
                  <span
                    key={task.id}
                    className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--accent)]"
                  >
                    {task.title}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">No tasks linked.</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onStart(plannedTasks.map((task) => task.id))}
            className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:shadow-lg"
          >
            Start focus
          </button>
        </div>
      )}
    </section>
  );
}
