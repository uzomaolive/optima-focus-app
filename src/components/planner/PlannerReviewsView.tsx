'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ListChecks,
  NotebookPen,
} from 'lucide-react';
import {
  REVIEW_CADENCES,
  formatPlannerDate,
  goalLevelLabel,
  goalProgress,
  goalStatusLabel,
  plannerToday,
} from '@/lib/planner';
import {
  defaultPeriodKey,
  periodKeysForYear,
  periodLabel,
  periodRangeLabel,
} from '@/lib/plannerPeriods';
import {
  buildReviewDraft,
  buildReviewRecord,
  buildReviewSnapshot,
  findReviewForPeriod,
  reviewCadenceLevel,
} from '@/lib/plannerReviews';
import type {
  PlannerData,
  PlannerReview,
  PlannerTask,
  ReviewCadence,
} from '@/lib/planner';
import type { ReviewFields, ReviewSnapshot } from '@/lib/plannerReviews';

const MOOD_LABELS: Record<number, string> = {
  1: 'Rough',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};

const formatMood = (mood: number | null) =>
  mood === null ? 'Not set' : `${MOOD_LABELS[mood] ?? 'Set'} (${mood}/5)`;

const formatSavedTime = (value: string) => {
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

const createReviewPeriods = (year: number): Record<ReviewCadence, string> => {
  const today = plannerToday();
  return {
    daily: defaultPeriodKey('daily', year, today),
    weekly: defaultPeriodKey('weekly', year, today),
    monthly: defaultPeriodKey('monthly', year, today),
    quarterly: defaultPeriodKey('quarterly', year, today),
    yearly: defaultPeriodKey('annual', year, today),
  };
};

const pickFields = (review: PlannerReview): ReviewFields => ({
  wins: review.wins,
  blockers: review.blockers,
  lessons: review.lessons,
  nextPriorities: review.nextPriorities,
  notes: review.notes,
});

const REVIEW_FIELD_CONFIG: {
  key: keyof ReviewFields;
  label: string;
  placeholder: string;
}[] = [
  { key: 'wins', label: 'Wins', placeholder: 'What went well this period?' },
  { key: 'blockers', label: 'Blockers', placeholder: 'What got in the way?' },
  { key: 'lessons', label: 'Lessons', placeholder: 'What would you do differently?' },
  {
    key: 'nextPriorities',
    label: 'Next period priorities',
    placeholder: 'What matters most in the next period?',
  },
  { key: 'notes', label: 'Notes', placeholder: 'Anything else worth remembering?' },
];

export default function PlannerReviewsView({
  data,
  tasks,
  onSaveReview,
  onOpenJournal,
}: {
  data: PlannerData;
  tasks: PlannerTask[];
  onSaveReview: (review: PlannerReview) => void;
  onOpenJournal?: () => void;
}) {
  const [cadence, setCadence] = useState<ReviewCadence>('daily');
  const [periods, setPeriods] = useState<Record<ReviewCadence, string>>(() =>
    createReviewPeriods(data.year),
  );

  const today = plannerToday();
  const periodLevel = reviewCadenceLevel(cadence);
  const periodKey = periods[cadence];
  const periodKeys = periodKeysForYear(periodLevel, data.year);
  const currentKey = defaultPeriodKey(periodLevel, data.year, today);
  const todayInYear = today.startsWith(`${data.year}-`);
  const periodIndex = periodKeys.indexOf(periodKey);
  const previousKey = periodIndex > 0 ? periodKeys[periodIndex - 1] : null;
  const nextKey =
    periodIndex >= 0 && periodIndex < periodKeys.length - 1
      ? periodKeys[periodIndex + 1]
      : null;
  const label = periodLabel(periodLevel, periodKey);
  const rangeLabel = periodRangeLabel(periodLevel, periodKey);
  const existingReview = findReviewForPeriod(data.reviews, cadence, periodKey);
  const snapshot = buildReviewSnapshot(data, tasks, cadence, periodKey, today);
  const savedReviews = data.reviews
    .filter((review) => review.cadence === cadence)
    .sort((a, b) => b.periodKey.localeCompare(a.periodKey));

  const setPeriod = (nextPeriod: string) => {
    setPeriods((prev) => ({ ...prev, [cadence]: nextPeriod }));
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--planner-accent)]">
          Reflect and adjust
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
          Reviews
        </h1>
        <p className="mt-1 text-sm text-[var(--foreground)] opacity-60">
          Look back on each period, see what moved forward, and choose what comes next.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Review cadences"
        className="flex gap-1.5 overflow-x-auto pb-1"
      >
        {REVIEW_CADENCES.map((item) => {
          const active = cadence === item.value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCadence(item.value)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-[10px] font-black uppercase tracking-widest transition ${
                active
                  ? 'bg-[var(--planner-accent)] text-white shadow-sm'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] opacity-65 hover:opacity-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4">
        <button
          type="button"
          onClick={() => previousKey && setPeriod(previousKey)}
          disabled={!previousKey}
          aria-label={`Previous ${cadence} period`}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="min-w-0 text-center">
          <p className="truncate text-sm font-black tracking-tight text-[var(--foreground)]">
            {label}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
              {rangeLabel}
            </p>
            <span
              className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${
                existingReview
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                  : 'border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-50'
              }`}
            >
              {existingReview ? 'Saved' : 'Draft'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPeriod(currentKey)}
            disabled={!todayInYear || periodKey === currentKey}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            {cadence === 'daily' ? 'Today' : 'Current'}
          </button>
          <button
            type="button"
            onClick={() => nextKey && setPeriod(nextKey)}
            disabled={!nextKey}
            aria-label={`Next ${cadence} period`}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2 text-[var(--foreground)] transition hover:border-[var(--planner-accent-border)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {snapshot ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0 space-y-4">
            <PeriodSnapshot
              snapshot={snapshot}
              data={data}
              onOpenJournal={onOpenJournal}
            />
            <ReviewEditor
              key={`${cadence}:${periodKey}`}
              cadence={cadence}
              periodKey={periodKey}
              existingReview={existingReview}
              snapshot={snapshot}
              data={data}
              onSaveReview={onSaveReview}
            />
          </div>
          <aside className="min-w-0">
            <SavedReviewsList
              cadence={cadence}
              reviews={savedReviews}
              currentPeriodKey={periodKey}
              onSelectPeriod={setPeriod}
            />
          </aside>
        </div>
      ) : (
        <div className="rounded-[2rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-bold text-[var(--foreground)]">
            This review period is not available.
          </p>
        </div>
      )}
    </div>
  );
}

function PeriodSnapshot({
  snapshot,
  data,
  onOpenJournal,
}: {
  snapshot: ReviewSnapshot;
  data: PlannerData;
  onOpenJournal?: () => void;
}) {
  const goalById = new Map(data.goals.map((goal) => [goal.id, goal]));

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
            Period snapshot
          </p>
          <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
            {snapshot.periodLabel} at a glance
          </h2>
        </div>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
          {formatPlannerDate(snapshot.periodStart, { month: 'short', day: 'numeric' })} to{' '}
          {formatPlannerDate(snapshot.periodEnd)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SnapshotStat
          label="Goals"
          value={`${snapshot.completedGoalCount}/${snapshot.goalCount}`}
          detail="completed"
        />
        <SnapshotStat
          label="Average progress"
          value={`${snapshot.averageProgress}%`}
          detail={snapshot.goalCount > 0 ? 'across period goals' : 'no goals yet'}
        />
        <SnapshotStat
          label="Tasks"
          value={`${snapshot.taskCompleted}/${snapshot.taskTotal}`}
          detail="completed"
        />
        <SnapshotStat
          label="Falling behind"
          value={String(snapshot.fallingBehind.length)}
          detail="active goals"
        />
      </div>

      {snapshot.cadence === 'daily' && (
        <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
              Journal check-in
            </p>
            {onOpenJournal && (
              <button
                type="button"
                onClick={onOpenJournal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--planner-accent)] transition hover:border-[var(--planner-accent-border)]"
              >
                <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                Open Journal
              </button>
            )}
          </div>
          {snapshot.journal ? (
            <>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-bold text-[var(--foreground)] opacity-60">
                <span>Morning mood: {formatMood(snapshot.journal.morningMood)}</span>
                <span>Evening mood: {formatMood(snapshot.journal.mood)}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--foreground)] opacity-70">
                {snapshot.journal.excerpt || 'No written reflection yet.'}
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-[var(--foreground)] opacity-55">
              No Journal entry for this day yet. Open the Journal to add one.
            </p>
          )}
        </div>
      )}

      <div className="mt-5">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
          Goals in this period
        </h3>
        {snapshot.goals.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
            No goals fall inside this period.
          </p>
        ) : (
          <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
            {snapshot.goals.map((goal) => {
              const progress = goalProgress(goal, data.goals);
              return (
                <li
                  key={goal.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[var(--foreground)]">
                        {goal.title}
                      </p>
                      <p className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                        {goalLevelLabel(goal.level)} · {periodLabel(goal.level, goal.periodKey)} ·{' '}
                        {goalStatusLabel(goal.status)}
                        {goal.archivedAt ? ' · Archived' : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-black text-[var(--planner-accent)]">
                      {progress}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--planner-accent)] transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {snapshot.fallingBehind.length > 0 && (
        <div className="mt-5">
          <h3 className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Falling behind
          </h3>
          <ul className="mt-2 space-y-2">
            {snapshot.fallingBehind.map((item) => (
              <li
                key={item.goal.id}
                className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
              >
                <span className="font-bold">{item.goal.title}</span>
                <span className="ml-2 opacity-75">
                  {item.progress}% vs {item.expected}% expected
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {snapshot.overdueMilestones.length > 0 && (
        <div className="mt-5">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
            Overdue milestones
          </h3>
          <ul className="mt-2 space-y-2">
            {snapshot.overdueMilestones.map((item) => (
              <li
                key={`${item.goal.id}:${item.milestone.id}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
              >
                <p className="text-xs font-bold text-[var(--foreground)]">
                  {item.milestone.title}
                </p>
                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                  {item.goal.title} · Due {formatPlannerDate(item.dueDate, { month: 'short', day: 'numeric' })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {snapshot.updates.length > 0 && (
        <div className="mt-5">
          <h3 className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
            Progress updates
          </h3>
          <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
            {snapshot.updates.map((item) => (
              <li
                key={`${item.goal.id}:${item.update.id}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 text-xs leading-relaxed text-[var(--foreground)] opacity-75">
                    {item.update.body || 'Progress updated.'}
                  </p>
                  <span className="shrink-0 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                    {formatPlannerDate(item.update.createdAt.slice(0, 10), { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-[var(--planner-accent)]">
                  {item.goal.title}
                  {typeof item.update.progress === 'number'
                    ? ` · ${item.update.progress}%`
                    : ''}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
          Tasks in this period
        </h3>
        {snapshot.tasks.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
            No scheduled tasks in this period.
          </p>
        ) : (
          <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
            {snapshot.tasks.map((task) => {
              const linkedGoals = (task.goalIds ?? [])
                .map((goalId) => goalById.get(goalId))
                .filter(Boolean);
              return (
                <li
                  key={task.id}
                  className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5"
                >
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
                  <span className="sr-only">
                    {task.completed ? 'Completed' : 'Open'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-bold text-[var(--foreground)] ${
                        task.completed ? 'line-through opacity-50' : ''
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                      {task.scheduledDate && (
                        <span>
                          {formatPlannerDate(task.scheduledDate, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      )}
                      {linkedGoals.map((goal) =>
                        goal ? (
                          <span key={goal.id} className="text-[var(--planner-accent)]">
                            {goal.title}
                          </span>
                        ) : null,
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function SnapshotStat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
        {label}
      </p>
      <p className="mt-1.5 text-xl font-black tracking-tight text-[var(--foreground)]">
        {value}
      </p>
      <p className="mt-0.5 text-[9px] font-bold text-[var(--foreground)] opacity-45">
        {detail}
      </p>
    </div>
  );
}

function ReviewEditor({
  cadence,
  periodKey,
  existingReview,
  snapshot,
  data,
  onSaveReview,
}: {
  cadence: ReviewCadence;
  periodKey: string;
  existingReview?: PlannerReview;
  snapshot: ReviewSnapshot;
  data: PlannerData;
  onSaveReview: (review: PlannerReview) => void;
}) {
  const [fields, setFields] = useState<ReviewFields>(() =>
    existingReview ? pickFields(existingReview) : buildReviewDraft(snapshot, data),
  );
  const [dirty, setDirty] = useState(!existingReview);

  const updateField = (key: keyof ReviewFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const record = buildReviewRecord({
      existing: existingReview,
      cadence,
      periodKey,
      fields,
    });
    if (!record) return;
    onSaveReview(record);
    setDirty(false);
  };

  const statusLabel = existingReview
    ? dirty
      ? 'Unsaved changes'
      : 'Saved'
    : 'Draft';

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
            Review
          </p>
          <h2 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
            {existingReview ? 'Edit review' : 'Auto-drafted review'}
          </h2>
          <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
            {existingReview
              ? 'Update your reflections for this period.'
              : 'Draft from live data. Edit it, then save to keep it.'}
          </p>
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-widest ${
            existingReview && !dirty
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
              : 'border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-60'
          }`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {REVIEW_FIELD_CONFIG.map((field) => (
          <div key={field.key}>
            <label
              htmlFor={`review-${field.key}`}
              className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60"
            >
              {field.label}
            </label>
            <textarea
              id={`review-${field.key}`}
              rows={3}
              value={fields[field.key]}
              onChange={(event) => updateField(field.key, event.target.value)}
              placeholder={field.placeholder}
              className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-xs leading-relaxed text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)] placeholder:opacity-35"
            />
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[10px] font-bold text-[var(--foreground)] opacity-45">
          {existingReview && !dirty
            ? `Last saved ${formatSavedTime(existingReview.updatedAt)}`
            : 'Saved only when you press Save.'}
        </p>
        <button
          type="submit"
          disabled={!dirty && Boolean(existingReview)}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--planner-accent-strong)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {existingReview ? 'Save Changes' : 'Save Review'}
        </button>
      </div>
    </form>
  );
}

function SavedReviewsList({
  cadence,
  reviews,
  currentPeriodKey,
  onSelectPeriod,
}: {
  cadence: ReviewCadence;
  reviews: PlannerReview[];
  currentPeriodKey: string;
  onSelectPeriod: (periodKey: string) => void;
}) {
  const cadenceLabel =
    REVIEW_CADENCES.find((item) => item.value === cadence)?.label ?? 'Review';
  const periodLevel = reviewCadenceLevel(cadence);
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--planner-accent)]">
        History
      </p>
      <h2 className="mt-1 text-sm font-black tracking-tight text-[var(--foreground)]">
        Saved {cadenceLabel.toLowerCase()} reviews
      </h2>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
        {reviews.length} saved
      </p>
      {reviews.length === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-[var(--foreground)] opacity-50">
          Saved reviews for this cadence will appear here.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {reviews.map((review) => {
            const active = review.periodKey === currentPeriodKey;
            return (
              <li key={review.id}>
                <button
                  type="button"
                  onClick={() => onSelectPeriod(review.periodKey)}
                  aria-current={active ? 'true' : undefined}
                  className={`block w-full rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? 'border-[var(--planner-accent-border)] bg-[var(--planner-accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)] hover:border-[var(--planner-accent-border)]'
                  }`}
                >
                  <span className="block truncate text-xs font-bold text-[var(--foreground)]">
                    {periodLabel(periodLevel, review.periodKey)}
                  </span>
                  <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                    Updated {formatPlannerDate(review.updatedAt.slice(0, 10))}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
