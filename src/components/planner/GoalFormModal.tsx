'use client';

import React, { useState } from 'react';
import PlannerModal from '@/components/planner/PlannerModal';
import {
  GOAL_LEVELS,
  GOAL_PRIORITIES,
  GOAL_PROGRESS_SOURCES,
  GOAL_STATUSES,
  createPlannerId,
  createTimestamp,
} from '@/lib/planner';
import {
  defaultPeriodKey as getDefaultPeriodKey,
  isValidDateKey,
  parentLevelFor,
  periodKeysForYear,
  periodLabel,
  periodRange,
  periodRangeLabel,
} from '@/lib/plannerPeriods';
import type {
  GoalLevel,
  GoalPriority,
  GoalProgressSource,
  GoalStatus,
  PlannerCategory,
  PlannerGoal,
} from '@/lib/planner';

export default function GoalFormModal({
  goal,
  categories,
  goals = [],
  year,
  defaultCategoryId,
  defaultLevel,
  defaultPeriodKey: defaultPeriodKeyProp,
  defaultParentGoalId,
  onSave,
  onClose,
}: {
  goal?: PlannerGoal;
  categories: PlannerCategory[];
  goals?: PlannerGoal[];
  year: number;
  defaultCategoryId?: string | null;
  defaultLevel?: GoalLevel;
  defaultPeriodKey?: string;
  defaultParentGoalId?: string | null;
  onSave: (goal: PlannerGoal) => void;
  onClose: () => void;
}) {
  const initialLevel = goal?.level ?? defaultLevel ?? 'annual';
  const initialPeriodKey =
    goal?.periodKey ?? defaultPeriodKeyProp ?? getDefaultPeriodKey(initialLevel, year);
  const initialRange = periodRange(initialLevel, initialPeriodKey);
  const [title, setTitle] = useState(goal?.title ?? '');
  const [description, setDescription] = useState(goal?.description ?? '');
  const [reason, setReason] = useState(goal?.reason ?? '');
  const [categoryId, setCategoryId] = useState(
    goal?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? '',
  );
  const [level, setLevel] = useState<GoalLevel>(initialLevel);
  const [periodKey, setPeriodKey] = useState(initialPeriodKey);
  const [parentGoalId, setParentGoalId] = useState(goal?.parentGoalId ?? defaultParentGoalId ?? '');
  const [target, setTarget] = useState(goal?.target ?? '');
  const [metricTarget, setMetricTarget] = useState(
    goal?.metric.targetValue !== null && goal?.metric.targetValue !== undefined
      ? String(goal.metric.targetValue)
      : '',
  );
  const [metricCurrent, setMetricCurrent] = useState(
    goal ? String(goal.metric.currentValue) : '',
  );
  const [metricUnit, setMetricUnit] = useState(goal?.metric.unit ?? '');
  const [progressSource, setProgressSource] = useState<GoalProgressSource>(
    goal?.progressSource ?? 'manual',
  );
  const [startDate, setStartDate] = useState(goal?.startDate ?? initialRange?.start ?? `${year}-01-01`);
  const [endDate, setEndDate] = useState(goal?.endDate ?? initialRange?.end ?? `${year}-12-31`);
  const [datesTouched, setDatesTouched] = useState(false);
  const [priority, setPriority] = useState<GoalPriority>(goal?.priority ?? 'medium');
  const [status, setStatus] = useState<GoalStatus>(goal?.status ?? 'not-started');
  const [progress, setProgress] = useState(goal?.progress ?? 0);
  const [error, setError] = useState('');

  const parentLevel = parentLevelFor(level);
  const hasChildGoals = goal ? goals.some((item) => item.parentGoalId === goal.id) : false;
  const isDescendantOfGoal = (candidate: PlannerGoal) => {
    if (!goal) return false;
    const seen = new Set<string>();
    let cursor: PlannerGoal | undefined = candidate;
    while (cursor?.parentGoalId) {
      if (cursor.parentGoalId === goal.id) return true;
      if (seen.has(cursor.id)) return false;
      seen.add(cursor.id);
      cursor = goals.find((item) => item.id === cursor?.parentGoalId);
    }
    return false;
  };
  const parentCandidates = parentLevel
    ? goals.filter(
        (item) =>
          item.level === parentLevel &&
          item.year === year &&
          !item.archivedAt &&
          item.id !== goal?.id &&
          !isDescendantOfGoal(item),
      )
    : [];

  const applyPeriodDates = (nextLevel: GoalLevel, nextPeriodKey: string) => {
    if (datesTouched) return;
    const range = periodRange(nextLevel, nextPeriodKey);
    if (!range) return;
    setStartDate(range.start);
    setEndDate(range.end);
  };

  const handleLevelChange = (nextLevel: GoalLevel) => {
    setLevel(nextLevel);
    const nextPeriodKey = getDefaultPeriodKey(nextLevel, year);
    setPeriodKey(nextPeriodKey);
    setParentGoalId('');
    if (progressSource === 'children') setProgressSource('manual');
    applyPeriodDates(nextLevel, nextPeriodKey);
  };

  const handlePeriodChange = (nextPeriodKey: string) => {
    setPeriodKey(nextPeriodKey);
    applyPeriodDates(level, nextPeriodKey);
  };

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
    if (!periodRange(level, periodKey)) {
      setError('Choose a valid period for this goal.');
      return;
    }
    if (!isValidDateKey(startDate) || !isValidDateKey(endDate)) {
      setError('Choose a valid start date and end date.');
      return;
    }
    if (endDate < startDate) {
      setError('End date must be on or after the start date.');
      return;
    }

    const parsedTarget = metricTarget.trim() === '' ? null : Number(metricTarget);
    const parsedCurrent = metricCurrent.trim() === '' ? 0 : Number(metricCurrent);
    if (progressSource === 'metric') {
      if (parsedTarget === null || !Number.isFinite(parsedTarget) || parsedTarget <= 0) {
        setError('Add a measurable target greater than 0, or choose another progress source.');
        return;
      }
      if (!Number.isFinite(parsedCurrent) || parsedCurrent < 0) {
        setError('Current target value must be 0 or greater.');
        return;
      }
    }
    if (progressSource === 'children' && !hasChildGoals) {
      setError('Add a child goal before using child goals as the progress source.');
      return;
    }
    if (parentGoalId && !parentCandidates.some((item) => item.id === parentGoalId)) {
      setError('Choose a valid parent goal one level above.');
      return;
    }

    const normalizedTarget =
      parsedTarget !== null && Number.isFinite(parsedTarget) && parsedTarget > 0
        ? parsedTarget
        : null;
    const normalizedCurrent =
      parsedCurrent !== null && Number.isFinite(parsedCurrent) && parsedCurrent >= 0
        ? parsedCurrent
        : 0;
    const now = createTimestamp();

    onSave({
      id: goal?.id ?? createPlannerId('goal'),
      year: goal?.year ?? year,
      level,
      parentGoalId: parentGoalId || null,
      periodKey,
      title: nextTitle,
      description: description.trim(),
      reason: reason.trim(),
      categoryId,
      target: target.trim(),
      startDate,
      endDate,
      metric: {
        targetValue: normalizedTarget,
        currentValue: normalizedCurrent,
        unit: metricUnit.trim(),
      },
      progressSource,
      priority,
      status,
      progress: Math.min(100, Math.max(0, Math.round(progress))),
      milestones: goal?.milestones ?? [],
      updates: goal?.updates ?? [],
      archivedAt: status === 'completed' ? goal?.archivedAt ?? null : null,
      createdAt: goal?.createdAt ?? now,
      updatedAt: now,
    });
    onClose();
  };

  return (
    <PlannerModal
      title={goal ? 'Edit Goal' : `Add a ${year} Goal`}
      subtitle="Name the outcome, choose its place in the cascade, and set how you will measure progress."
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="goal-description" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Description
            </label>
            <textarea
              id="goal-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What will it look like when it is done?"
              className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)] placeholder:opacity-35"
            />
          </div>
          <div>
            <label htmlFor="goal-reason" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Reason
            </label>
            <textarea
              id="goal-reason"
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Why does this matter to you?"
              className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)] placeholder:opacity-35"
            />
          </div>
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
            <label htmlFor="goal-level" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Goal level
            </label>
            <select
              id="goal-level"
              value={level}
              onChange={(event) => handleLevelChange(event.target.value as GoalLevel)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            >
              {GOAL_LEVELS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="goal-period" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Period
            </label>
            {level === 'daily' ? (
              <input
                id="goal-period"
                type="date"
                min={`${year}-01-01`}
                max={`${year}-12-31`}
                value={periodKey}
                onChange={(event) => handlePeriodChange(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
              />
            ) : (
              <select
                id="goal-period"
                value={periodKey}
                onChange={(event) => handlePeriodChange(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
              >
                {periodKeysForYear(level, year).map((key) => (
                  <option key={key} value={key}>
                    {periodLabel(level, key)}
                  </option>
                ))}
              </select>
            )}
            <p className="mt-1.5 text-[10px] text-[var(--foreground)] opacity-45">
              {periodRangeLabel(level, periodKey)}
            </p>
          </div>
          <div>
            <label htmlFor="goal-parent" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Parent goal
            </label>
            {parentLevel ? (
              <select
                id="goal-parent"
                value={parentGoalId}
                onChange={(event) => setParentGoalId(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
              >
                <option value="">No parent goal</option>
                {parentCandidates.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title} ({periodLabel(item.level, item.periodKey)})
                  </option>
                ))}
              </select>
            ) : (
              <p className="mt-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-xs font-medium text-[var(--foreground)] opacity-55">
                Annual goals sit at the top of the cascade.
              </p>
            )}
            {parentLevel && parentCandidates.length === 0 && (
              <p className="mt-1.5 text-[10px] text-[var(--foreground)] opacity-45">
                Add a {parentLevel} goal to link this one to a parent.
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="goal-target" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Target label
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
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="goal-metric-target" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
                Target
              </label>
              <input
                id="goal-metric-target"
                type="number"
                min="0"
                step="any"
                value={metricTarget}
                onChange={(event) => setMetricTarget(event.target.value)}
                placeholder="120"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
              />
            </div>
            <div>
              <label htmlFor="goal-metric-current" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
                Current
              </label>
              <input
                id="goal-metric-current"
                type="number"
                min="0"
                step="any"
                value={metricCurrent}
                onChange={(event) => setMetricCurrent(event.target.value)}
                placeholder="0"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
              />
            </div>
            <div>
              <label htmlFor="goal-metric-unit" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
                Unit
              </label>
              <input
                id="goal-metric-unit"
                type="text"
                value={metricUnit}
                onChange={(event) => setMetricUnit(event.target.value)}
                placeholder="lessons"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)] placeholder:opacity-35"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="goal-start" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Start date
            </label>
            <input
              id="goal-start"
              type="date"
              value={startDate}
              onChange={(event) => {
                setStartDate(event.target.value);
                setDatesTouched(true);
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            />
          </div>
          <div>
            <label htmlFor="goal-end" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              End date
            </label>
            <input
              id="goal-end"
              type="date"
              value={endDate}
              onChange={(event) => {
                setEndDate(event.target.value);
                setDatesTouched(true);
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            />
          </div>
          <div>
            <label htmlFor="goal-progress-source" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
              Progress source
            </label>
            <select
              id="goal-progress-source"
              value={progressSource}
              onChange={(event) => setProgressSource(event.target.value as GoalProgressSource)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] outline-none focus:border-[var(--planner-accent)]"
            >
              {GOAL_PROGRESS_SOURCES.map((source) => (
                <option
                  key={source.value}
                  value={source.value}
                  disabled={source.value === 'children' && !hasChildGoals}
                >
                  {source.label}
                  {source.value === 'children' && !hasChildGoals ? ' (no child goals yet)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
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
          {progressSource === 'manual' && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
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
                className="mt-2 w-full accent-[var(--planner-accent)]"
              />
            </div>
          )}
        </div>

        <p className="text-[10px] leading-relaxed text-[var(--foreground)] opacity-50">
          {progressSource === 'milestones' && 'Progress comes from completed milestones.'}
          {progressSource === 'metric' && 'Progress comes from the current value divided by the target value.'}
          {progressSource === 'children' && 'Progress comes from the average progress of child goals.'}
          {progressSource === 'manual' && 'Progress stays at the value you set unless you change the source.'}
        </p>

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
