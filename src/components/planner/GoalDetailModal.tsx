'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Flag,
  Link2,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import PlannerModal from '@/components/planner/PlannerModal';
import {
  createPlannerId,
  createTimestamp,
  formatPlannerDate,
  goalPriorityLabel,
  goalProgress,
  goalStatusLabel,
  linkedTasksForGoal,
} from '@/lib/planner';
import type { PlannerCategory, PlannerGoal, PlannerTask } from '@/lib/planner';

export default function GoalDetailModal({
  goal,
  category,
  tasks,
  onUpdate,
  onDelete,
  onEdit,
  onToggleTaskLink,
  onClose,
}: {
  goal: PlannerGoal;
  category?: PlannerCategory;
  tasks: PlannerTask[];
  onUpdate: (goal: PlannerGoal) => void;
  onDelete: (goalId: string) => void;
  onEdit: (goal: PlannerGoal) => void;
  onToggleTaskLink: (taskId: string, goalId: string, linked: boolean) => void;
  onClose: () => void;
}) {
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDue, setMilestoneDue] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [taskToLink, setTaskToLink] = useState('');

  const progress = goalProgress(goal);
  const linkedTasks = linkedTasksForGoal(tasks, goal.id);
  const doneLinked = linkedTasks.filter((task) => task.completed).length;
  const availableTasks = tasks.filter((task) => !(task.goalIds ?? []).includes(goal.id));
  const orderedNotes = [...goal.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const addMilestone = (event: React.FormEvent) => {
    event.preventDefault();
    const title = milestoneTitle.trim();
    if (!title) return;
    onUpdate({
      ...goal,
      milestones: [
        ...goal.milestones,
        {
          id: createPlannerId('milestone'),
          title,
          ...(milestoneDue ? { dueDate: milestoneDue } : {}),
          completed: false,
        },
      ],
      updatedAt: createTimestamp(),
    });
    setMilestoneTitle('');
    setMilestoneDue('');
  };

  const toggleMilestone = (milestoneId: string) => {
    onUpdate({
      ...goal,
      milestones: goal.milestones.map((milestone) =>
        milestone.id === milestoneId
          ? { ...milestone, completed: !milestone.completed }
          : milestone,
      ),
      updatedAt: createTimestamp(),
    });
  };

  const deleteMilestone = (milestoneId: string) => {
    onUpdate({
      ...goal,
      milestones: goal.milestones.filter((milestone) => milestone.id !== milestoneId),
      updatedAt: createTimestamp(),
    });
  };

  const addNote = (event: React.FormEvent) => {
    event.preventDefault();
    const body = noteBody.trim();
    if (!body) return;
    onUpdate({
      ...goal,
      notes: [{ id: createPlannerId('note'), body, createdAt: createTimestamp() }, ...goal.notes],
      updatedAt: createTimestamp(),
    });
    setNoteBody('');
  };

  const deleteNote = (noteId: string) => {
    onUpdate({
      ...goal,
      notes: goal.notes.filter((note) => note.id !== noteId),
      updatedAt: createTimestamp(),
    });
  };

  const linkTask = () => {
    if (!taskToLink) return;
    onToggleTaskLink(taskToLink, goal.id, true);
    setTaskToLink('');
  };

  return (
    <PlannerModal
      title={goal.title}
      subtitle={`${category?.name ?? 'Uncategorized'} · ${goalStatusLabel(goal.status)}`}
      onClose={onClose}
      wide
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-[var(--foreground)] opacity-60">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatPlannerDate(goal.deadline)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              {goalPriorityLabel(goal.priority)} priority
            </span>
            {category && (
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(goal)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(goal.id)}
              aria-label={`Delete ${goal.title}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>

        {goal.description && (
          <p className="text-sm leading-relaxed text-[var(--foreground)] opacity-70">{goal.description}</p>
        )}

        {goal.target && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
              Target
            </p>
            <p className="mt-1 text-sm font-bold text-[var(--foreground)]">{goal.target}</p>
          </div>
        )}

        <div className="rounded-2xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] p-4">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            <span>Completion</span>
            <span className="text-[var(--planner-accent)]">{progress}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--surface)]">
            <div
              className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] text-[var(--foreground)] opacity-50">
            {goal.milestones.length > 0
              ? `${goal.milestones.filter((milestone) => milestone.completed).length} of ${goal.milestones.length} milestones complete.`
              : 'Add milestones to update progress automatically.'}
          </p>
        </div>

        <section>
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[var(--planner-accent)]" aria-hidden="true" />
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
              Milestones
            </h3>
          </div>
          {goal.milestones.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
              Break this goal into smaller pieces you can finish.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {goal.milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={milestone.completed}
                    aria-label={`Mark ${milestone.title} ${milestone.completed ? 'incomplete' : 'complete'}`}
                    onClick={() => toggleMilestone(milestone.id)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      milestone.completed
                        ? 'border-[var(--planner-accent)] bg-[var(--planner-accent)] text-white'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    {milestone.completed && <Check className="h-3 w-3" aria-hidden="true" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-bold text-[var(--foreground)] ${
                        milestone.completed ? 'line-through opacity-50' : ''
                      }`}
                    >
                      {milestone.title}
                    </p>
                    {milestone.dueDate && (
                      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                        Due {formatPlannerDate(milestone.dueDate, { month: 'short', day: 'numeric' })}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMilestone(milestone.id)}
                    aria-label={`Delete milestone ${milestone.title}`}
                    className="rounded-lg p-1.5 text-[var(--foreground)] opacity-35 transition hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={addMilestone} className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_150px_auto]">
            <label className="sr-only" htmlFor="goal-new-milestone">
              New milestone
            </label>
            <input
              id="goal-new-milestone"
              type="text"
              value={milestoneTitle}
              onChange={(event) => setMilestoneTitle(event.target.value)}
              placeholder="Add a milestone"
              className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-medium text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            />
            <label className="sr-only" htmlFor="goal-milestone-due">
              Milestone due date
            </label>
            <input
              id="goal-milestone-due"
              type="date"
              value={milestoneDue}
              onChange={(event) => setMilestoneDue(event.target.value)}
              aria-label="Milestone due date"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            />
            <button
              type="submit"
              disabled={!milestoneTitle.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--planner-accent)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--planner-accent-strong)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </button>
          </form>
        </section>

        <section>
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-[var(--planner-accent)]" aria-hidden="true" />
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
              Aligned tasks
            </h3>
            <span className="ml-auto text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
              {linkedTasks.length > 0 ? `${doneLinked}/${linkedTasks.length} done` : 'None linked'}
            </span>
          </div>
          {linkedTasks.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
              Link a task to see how daily work moves this goal forward.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {linkedTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className={`truncate text-xs font-bold text-[var(--foreground)] ${task.completed ? 'line-through opacity-50' : ''}`}>
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                      {task.completed ? 'Completed' : task.scheduledDate ? formatPlannerDate(task.scheduledDate, { month: 'short', day: 'numeric' }) : 'Open task'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleTaskLink(task.id, goal.id, false)}
                    className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-black uppercase tracking-widest text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  >
                    Unlink
                  </button>
                </li>
              ))}
            </ul>
          )}
          {availableTasks.length > 0 && (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="goal-link-task">
                Link an existing task
              </label>
              <select
                id="goal-link-task"
                value={taskToLink}
                onChange={(event) => setTaskToLink(event.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
              >
                <option value="">Link an existing task...</option>
                {availableTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                    {task.completed ? ' (completed)' : ''}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={linkTask}
                disabled={!taskToLink}
                className="rounded-xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Link task
              </button>
            </div>
          )}
        </section>

        <section>
          <h3 className="text-xs font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
            Notes &amp; updates
          </h3>
          <form onSubmit={addNote} className="mt-2 flex flex-col gap-2">
            <label className="sr-only" htmlFor="goal-new-note">
              Add a goal update
            </label>
            <textarea
              id="goal-new-note"
              rows={2}
              value={noteBody}
              onChange={(event) => setNoteBody(event.target.value)}
              placeholder="Record a win, a lesson, or what changed."
              className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)] placeholder:opacity-35"
            />
            <button
              type="submit"
              disabled={!noteBody.trim()}
              className="self-start rounded-xl bg-[var(--planner-accent)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--planner-accent-strong)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add update
            </button>
          </form>
          {orderedNotes.length > 0 && (
            <ul className="mt-3 space-y-2">
              {orderedNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-75">{note.body}</p>
                    <button
                      type="button"
                      onClick={() => deleteNote(note.id)}
                      aria-label="Delete goal update"
                      className="shrink-0 rounded-lg p-1 text-[var(--foreground)] opacity-30 transition hover:text-rose-500 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                    {formatPlannerDate(note.createdAt.slice(0, 10), { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PlannerModal>
  );
}
