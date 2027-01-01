'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowUpRight,
  Calendar,
  Check,
  Flag,
  Layers,
  Link2,
  ListChecks,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import PlannerModal from '@/components/planner/PlannerModal';
import {
  childGoalsFor,
  createPlannerId,
  createTimestamp,
  expectedProgress,
  formatPlannerDate,
  goalHealth,
  goalLevelLabel,
  goalPriorityLabel,
  goalProgress,
  goalProgressSourceLabel,
  goalStatusLabel,
  linkedTasksForGoal,
  parentGoalFor,
} from '@/lib/planner';
import {
  GOAL_LEVEL_ORDER,
  goalLevelRank,
  periodLabel,
} from '@/lib/plannerPeriods';
import type {
  PlannerCategory,
  PlannerGoal,
  PlannerTask,
} from '@/lib/planner';

const formatUpdateTimestamp = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  });
};

export default function GoalDetailModal({
  goal,
  category,
  goals,
  tasks,
  onUpdate,
  onDelete,
  onEdit,
  onToggleTaskLink,
  onOpenGoal,
  onAddChild,
  onArchive,
  onRestore,
  onClose,
}: {
  goal: PlannerGoal;
  category?: PlannerCategory;
  goals: PlannerGoal[];
  tasks: PlannerTask[];
  onUpdate: (goal: PlannerGoal) => void;
  onDelete: (goalId: string) => void;
  onEdit: (goal: PlannerGoal) => void;
  onToggleTaskLink: (taskId: string, goalId: string, linked: boolean) => void;
  onOpenGoal: (goalId: string) => void;
  onAddChild: (goal: PlannerGoal) => void;
  onArchive: (goalId: string) => void;
  onRestore: (goalId: string) => void;
  onClose: () => void;
}) {
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDue, setMilestoneDue] = useState('');
  const [updateBody, setUpdateBody] = useState('');
  const [updateAmount, setUpdateAmount] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [taskToLink, setTaskToLink] = useState('');

  const progress = goalProgress(goal, goals);
  const health = goalHealth(goal, goals);
  const expected = expectedProgress(goal);
  const parent = parentGoalFor(goals, goal);
  const children = childGoalsFor(goals, goal.id);
  const nextLevel =
    goalLevelRank(goal.level) < GOAL_LEVEL_ORDER.length - 1
      ? GOAL_LEVEL_ORDER[goalLevelRank(goal.level) + 1]
      : null;
  const linkedTasks = linkedTasksForGoal(tasks, goal.id);
  const doneLinked = linkedTasks.filter((task) => task.completed).length;
  const availableTasks = tasks.filter((task) => !(task.goalIds ?? []).includes(goal.id));
  const orderedUpdates = [...goal.updates].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const metricLabel =
    goal.metric.targetValue !== null
      ? `${goal.metric.currentValue} / ${goal.metric.targetValue}${goal.metric.unit ? ` ${goal.metric.unit}` : ''}`
      : '';
  const sourceSummary =
    goal.progressSource === 'metric' && metricLabel
      ? metricLabel
      : goalProgressSourceLabel(goal.progressSource);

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

  const addUpdate = (event: React.FormEvent) => {
    event.preventDefault();
    const body = updateBody.trim();
    const amountRaw = updateAmount.trim();
    const amount = amountRaw === '' ? null : Number(amountRaw);
    if (!body && amount === null) {
      setUpdateError('Add a note or a new value.');
      return;
    }
    if (
      goal.progressSource === 'manual' &&
      amount !== null &&
      (!Number.isFinite(amount) || amount < 0 || amount > 100)
    ) {
      setUpdateError('Progress must be between 0 and 100.');
      return;
    }
    if (
      goal.progressSource === 'metric' &&
      amount !== null &&
      (!Number.isFinite(amount) || amount < 0)
    ) {
      setUpdateError('Current value must be 0 or greater.');
      return;
    }

    const createdAt = createTimestamp();
    let candidate: PlannerGoal = { ...goal, updatedAt: createdAt };
    if (goal.progressSource === 'manual' && amount !== null) {
      candidate = { ...candidate, progress: Math.round(amount) };
    }
    if (goal.progressSource === 'metric' && amount !== null) {
      candidate = {
        ...candidate,
        metric: { ...goal.metric, currentValue: amount },
      };
    }
    const snapshotProgress = goalProgress(candidate, goals);
    const update = {
      id: createPlannerId('update'),
      body,
      createdAt,
      progress: snapshotProgress,
      ...(goal.progressSource === 'metric'
        ? { value: candidate.metric.currentValue }
        : {}),
    };
    onUpdate({ ...candidate, updates: [update, ...goal.updates] });
    setUpdateBody('');
    setUpdateAmount('');
    setUpdateError('');
  };

  const deleteUpdate = (updateId: string) => {
    onUpdate({
      ...goal,
      updates: goal.updates.filter((update) => update.id !== updateId),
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
      subtitle={`${goalLevelLabel(goal.level)} · ${periodLabel(goal.level, goal.periodKey)} · ${goalStatusLabel(goal.status)}`}
      onClose={onClose}
      wide
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-[var(--foreground)] opacity-60">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatPlannerDate(goal.startDate, { month: 'short', day: 'numeric' })} to{' '}
              {formatPlannerDate(goal.endDate)}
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
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(goal)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </button>
            {goal.archivedAt ? (
              <button
                type="button"
                onClick={() => onRestore(goal.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restore
              </button>
            ) : (
              goal.status === 'completed' && (
                <button
                  type="button"
                  onClick={() => onArchive(goal.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)]"
                >
                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  Archive
                </button>
              )
            )}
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

        {parent && (
          <button
            type="button"
            onClick={() => onOpenGoal(parent.id)}
            className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-left text-[10px] font-bold text-[var(--foreground)] opacity-70 transition hover:border-[var(--planner-accent-border)] hover:opacity-100"
          >
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--planner-accent)]" aria-hidden="true" />
            <span className="min-w-0 truncate">
              Parent: {parent.title} ({periodLabel(parent.level, parent.periodKey)})
            </span>
          </button>
        )}

        {goal.archivedAt && (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[11px] font-medium text-[var(--foreground)] opacity-60">
            Archived. This goal is hidden from active lists and summaries, but it still counts in reviews and child rollups.
          </p>
        )}

        {health === 'behind' && (
          <div
            role="status"
            className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="text-xs font-black uppercase tracking-widest">Falling behind</p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              Actual progress is {progress}% while time elapsed expects about {expected}%.
            </p>
          </div>
        )}

        {goal.description && (
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
              Description
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--foreground)] opacity-75">
              {goal.description}
            </p>
          </div>
        )}

        {goal.reason && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
              Why this matters
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--foreground)] opacity-80">
              {goal.reason}
            </p>
          </div>
        )}

        {(goal.target || metricLabel) && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
              Target
            </p>
            {goal.target && (
              <p className="mt-1 text-sm font-bold text-[var(--foreground)]">{goal.target}</p>
            )}
            {metricLabel && (
              <p className="mt-1.5 text-xs font-bold text-[var(--foreground)] opacity-70">
                Measured: {metricLabel}
              </p>
            )}
          </div>
        )}

        <div className="rounded-2xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] p-4">
          <div className="flex items-center justify-between gap-3 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            <span className="min-w-0 truncate">Completion · {sourceSummary}</span>
            <span className="shrink-0 text-[var(--planner-accent)]">{progress}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--surface)]">
            <div
              className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] text-[var(--foreground)] opacity-50">
            {goal.progressSource === 'milestones' &&
              `${goal.milestones.filter((milestone) => milestone.completed).length} of ${goal.milestones.length} milestones complete.`}
            {goal.progressSource === 'metric' &&
              'Progress comes from the current value divided by the target value.'}
            {goal.progressSource === 'children' &&
              (children.length > 0
                ? `Progress is the average of ${children.length} ${children.length === 1 ? 'child goal' : 'child goals'}.`
                : 'Add child goals to start rolling up progress.')}
            {goal.progressSource === 'manual' && 'Progress is set manually.'}
          </p>
        </div>

        <section>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[var(--planner-accent)]" aria-hidden="true" />
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
              Child goals
            </h3>
            <span className="ml-auto text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
              {children.length > 0 ? `${children.length} linked` : 'None'}
            </span>
          </div>
          {children.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
              {nextLevel && !goal.archivedAt
                ? `Break this goal into ${nextLevel} goals you can act on.`
                : 'No child goals are linked to this goal.'}
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {children.map((child) => {
                const childProgress = goalProgress(child, goals);
                const childBehind = goalHealth(child, goals) === 'behind';
                return (
                  <li key={child.id}>
                    <button
                      type="button"
                      onClick={() => onOpenGoal(child.id)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-left transition hover:border-[var(--planner-accent-border)]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-[var(--foreground)]">
                            {child.title}
                          </span>
                          <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                            {goalLevelLabel(child.level)} · {periodLabel(child.level, child.periodKey)}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          {childBehind && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                              Behind
                            </span>
                          )}
                          <span className="text-xs font-black text-[var(--planner-accent)]">
                            {childProgress}%
                          </span>
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                        <div
                          className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
                          style={{ width: `${childProgress}%` }}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {nextLevel && !goal.archivedAt && (
            <button
              type="button"
              onClick={() => onAddChild(goal)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add {nextLevel} goal
            </button>
          )}
        </section>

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
            Progress updates
          </h3>
          <form onSubmit={addUpdate} className="mt-2 space-y-2">
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_170px]">
              <div>
                <label className="sr-only" htmlFor="goal-new-update">
                  Add a progress update
                </label>
                <textarea
                  id="goal-new-update"
                  rows={2}
                  value={updateBody}
                  onChange={(event) => {
                    setUpdateBody(event.target.value);
                    if (updateError) setUpdateError('');
                  }}
                  placeholder="Record a win, a lesson, or what changed."
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)] placeholder:opacity-35"
                />
              </div>
              {(goal.progressSource === 'manual' || goal.progressSource === 'metric') && (
                <div>
                  <label className="sr-only" htmlFor="goal-update-amount">
                    {goal.progressSource === 'manual' ? 'New progress percent' : 'New current value'}
                  </label>
                  <input
                    id="goal-update-amount"
                    type="number"
                    min="0"
                    max={goal.progressSource === 'manual' ? '100' : undefined}
                    step="any"
                    value={updateAmount}
                    onChange={(event) => {
                      setUpdateAmount(event.target.value);
                      if (updateError) setUpdateError('');
                    }}
                    placeholder={
                      goal.progressSource === 'manual'
                        ? `Progress % (now ${progress})`
                        : `Current${goal.metric.unit ? ` (${goal.metric.unit})` : ''} (now ${goal.metric.currentValue})`
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)] placeholder:opacity-35"
                  />
                </div>
              )}
            </div>
            {updateError && (
              <p role="alert" className="text-[10px] font-bold text-rose-600 dark:text-rose-300">
                {updateError}
              </p>
            )}
            <button
              type="submit"
              disabled={!updateBody.trim() && !updateAmount.trim()}
              className="rounded-xl bg-[var(--planner-accent)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--planner-accent-strong)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add update
            </button>
          </form>
          {orderedUpdates.length > 0 && (
            <ul className="mt-3 space-y-2">
              {orderedUpdates.map((update) => (
                <li
                  key={update.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      {update.body && (
                        <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-75">
                          {update.body}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-[9px] font-black uppercase tracking-widest text-[var(--planner-accent)]">
                        {typeof update.progress === 'number' && (
                          <span>Progress {update.progress}%</span>
                        )}
                        {typeof update.value === 'number' && (
                          <span>
                            Value {update.value}
                            {goal.metric.unit ? ` ${goal.metric.unit}` : ''}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteUpdate(update.id)}
                      aria-label="Delete progress update"
                      className="shrink-0 rounded-lg p-1 text-[var(--foreground)] opacity-30 transition hover:text-rose-500 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                    {formatUpdateTimestamp(update.createdAt)}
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
