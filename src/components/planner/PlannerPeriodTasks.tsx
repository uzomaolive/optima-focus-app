'use client';

import React from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  NotebookPen,
  Plus,
} from 'lucide-react';
import { plannerToday } from '@/lib/planner';
import {
  addDays,
  periodContainsDate,
  periodLabel,
  periodRange,
} from '@/lib/plannerPeriods';
import type { GoalLevel, PlannerGoal, PlannerTask } from '@/lib/planner';

const formatDayLabel = (dateKey: string) => {
  const date = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

const sortTasks = (tasks: PlannerTask[]) =>
  [...tasks].sort(
    (a, b) =>
      Number(Boolean(a.completed)) - Number(Boolean(b.completed)) ||
      (a.scheduledTime ?? '').localeCompare(b.scheduledTime ?? '') ||
      a.title.localeCompare(b.title),
  );

export default function PlannerPeriodTasks({
  level,
  periodKey,
  tasks,
  goals,
  onAddTask,
  onOpenGoal,
  onOpenJournal,
}: {
  level: GoalLevel;
  periodKey: string;
  tasks: PlannerTask[];
  goals: PlannerGoal[];
  onAddTask: (date: string) => void;
  onOpenGoal: (goalId: string) => void;
  onOpenJournal?: () => void;
}) {
  if (level !== 'monthly' && level !== 'weekly' && level !== 'daily') return null;
  const range = periodRange(level, periodKey);
  if (!range) return null;

  const today = plannerToday();
  const goalById = new Map(goals.map((goal) => [goal.id, goal]));

  const renderTask = (task: PlannerTask) => {
    const linkedGoals = (task.goalIds ?? [])
      .map((goalId) => goalById.get(goalId))
      .filter((goal): goal is PlannerGoal => Boolean(goal));
    return (
      <li
        key={task.id}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
      >
        <div className="flex items-start gap-2.5">
          {task.completed ? (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <Circle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--foreground)] opacity-30"
              aria-hidden="true"
            />
          )}
          <span className="sr-only">{task.completed ? 'Completed' : 'Open'}</span>
          <div className="min-w-0 flex-1">
            <p
              className={`text-xs font-bold text-[var(--foreground)] ${
                task.completed ? 'line-through opacity-50' : ''
              }`}
            >
              {task.title}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {task.scheduledTime && (
                <span className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
                  {task.scheduledTime}
                </span>
              )}
              {level === 'daily' && !task.scheduledDate && (
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  Any day
                </span>
              )}
              {linkedGoals.map((goal) => (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => onOpenGoal(goal.id)}
                  className="max-w-full truncate rounded-full bg-[var(--planner-accent-soft)] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-border)]"
                >
                  {goal.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </li>
    );
  };

  const headerActions = (
    <div className="flex flex-wrap items-center gap-2">
      {level === 'daily' && onOpenJournal && (
        <button
          type="button"
          onClick={onOpenJournal}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)]"
        >
          <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
          Open Journal
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          if (level === 'monthly') {
            onAddTask(periodContainsDate('monthly', periodKey, today) ? today : range.start);
          } else {
            onAddTask(periodKey);
          }
        }}
        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--planner-accent)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--planner-accent-strong)]"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        Add task
      </button>
    </div>
  );

  if (level === 'monthly') {
    const monthTasks = sortTasks(
      tasks.filter(
        (task) =>
          task.scheduledDate &&
          task.scheduledDate >= range.start &&
          task.scheduledDate <= range.end,
      ),
    );
    const groups = new Map<string, PlannerTask[]>();
    monthTasks.forEach((task) => {
      const date = task.scheduledDate ?? '';
      groups.set(date, [...(groups.get(date) ?? []), task]);
    });
    const dates = Array.from(groups.keys()).sort();
    const completed = monthTasks.filter((task) => task.completed).length;

    return (
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
              Tasks this month
            </p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              {periodLabel('monthly', periodKey)}
            </h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
              {monthTasks.length > 0
                ? `${completed} of ${monthTasks.length} done`
                : 'No scheduled tasks yet.'}
            </p>
          </div>
          {headerActions}
        </div>
        {monthTasks.length === 0 ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-dashed border-[var(--border)] p-4">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[var(--planner-accent)]" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-55">
              Add a dated task for this month, or open a goal and link an existing task.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {dates.map((date) => (
              <div key={date}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    {formatDayLabel(date)}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onAddTask(date)}
                    aria-label={`Add task on ${formatDayLabel(date)}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:bg-[var(--planner-accent-soft)]"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Add
                  </button>
                </div>
                <ul className="mt-2 space-y-2">
                  {(groups.get(date) ?? []).map((task) => renderTask(task))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  if (level === 'weekly') {
    const weekTasks = tasks.filter(
      (task) =>
        task.scheduledDate &&
        task.scheduledDate >= range.start &&
        task.scheduledDate <= range.end,
    );
    const completed = weekTasks.filter((task) => task.completed).length;
    const days = Array.from({ length: 7 }, (_, index) => addDays(range.start, index));

    return (
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
              Week tasks
            </p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              {periodLabel('weekly', periodKey)}
            </h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
              {weekTasks.length > 0
                ? `${completed} of ${weekTasks.length} done`
                : 'No scheduled tasks yet this week.'}
            </p>
          </div>
          {headerActions}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {days.map((date) => {
            const dayTasks = sortTasks(tasks.filter((task) => task.scheduledDate === date));
            const isToday = date === today;
            return (
              <div
                key={date}
                className={`rounded-2xl border p-3 ${
                  isToday
                    ? 'border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--surface-secondary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
                      {formatDayLabel(date)}
                    </p>
                    {isToday && (
                      <p className="mt-0.5 text-[9px] font-black uppercase tracking-widest text-[var(--planner-accent)]">
                        Today
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddTask(date)}
                    aria-label={`Add task on ${formatDayLabel(date)}`}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--planner-accent)] transition hover:border-[var(--planner-accent-border)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {dayTasks.length === 0 ? (
                  <p className="mt-2 text-[10px] font-medium text-[var(--foreground)] opacity-45">
                    No tasks
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {dayTasks.map((task) => renderTask(task))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  const scheduled = tasks.filter((task) => task.scheduledDate === periodKey);
  const undatedIncomplete =
    periodKey === today
      ? tasks.filter((task) => !task.completed && !task.scheduledDate)
      : [];
  const openTasks = sortTasks([
    ...scheduled.filter((task) => !task.completed),
    ...undatedIncomplete,
  ]);
  const completedTasks = sortTasks(scheduled.filter((task) => task.completed));
  const isToday = periodKey === today;

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
            Daily tasks
          </p>
          <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
            {isToday ? "Today's tasks" : `Tasks for ${periodLabel('daily', periodKey)}`}
          </h2>
          <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
            {openTasks.length + completedTasks.length > 0
              ? `${openTasks.length} open · ${completedTasks.length} done`
              : 'Nothing scheduled for this day.'}
          </p>
        </div>
        {headerActions}
      </div>
      {openTasks.length === 0 && completedTasks.length === 0 ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-dashed border-[var(--border)] p-4">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[var(--planner-accent)]" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-55">
            Pick one task you can finish, or link a task to a daily or weekly goal.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {openTasks.length > 0 && (
            <ul className="space-y-2">
              {openTasks.map((task) => renderTask(task))}
            </ul>
          )}
          {completedTasks.length > 0 && (
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
                Completed
              </h3>
              <ul className="mt-2 space-y-2">
                {completedTasks.map((task) => renderTask(task))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
