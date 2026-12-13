'use client';

import React, { useEffect, useState } from 'react';
import { CalendarDays, Check, X } from 'lucide-react';
import { formatMinutes } from '@/lib/focusData';
import { formatWeekRange } from '@/lib/weeklyReview';
import type { WeeklyReview, WeeklyStats } from '@/lib/weeklyReview';

export function WeeklyReviewCard({
  stats,
  review,
  onOpen,
}: {
  stats: WeeklyStats;
  review: WeeklyReview | null;
  onOpen: () => void;
}) {
  const comparison =
    stats.previousMinutes === 0
      ? stats.minutes > 0
        ? 'First week with focus'
        : 'A quiet week so far'
      : stats.minutes >= stats.previousMinutes
        ? `${formatMinutes(stats.minutes - stats.previousMinutes)} more than last week`
        : `${formatMinutes(stats.previousMinutes - stats.minutes)} less than last week`;

  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Weekly review
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)]">
            {review ? 'Week reviewed' : 'Close the week'}
          </h2>
          <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
            {formatWeekRange(stats.weekStart, stats.weekEnd)}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
        >
          {review ? 'Edit review' : 'Review week'}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <MiniStat label="Focused" value={formatMinutes(stats.minutes)} />
        <MiniStat label="Sessions" value={String(stats.sessions)} />
        <MiniStat label="Tasks" value={String(stats.tasksCompleted)} />
        <MiniStat label="Active days" value={`${stats.activeDays}/7`} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5">
        <p className="text-[11px] font-bold text-[var(--foreground)] opacity-60">
          {comparison}
        </p>
        {stats.topProject && (
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
            Top project: {stats.topProject.name}
          </p>
        )}
      </div>

      {review ? (
        <div className="mt-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-40">
            Next week priorities
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--foreground)] opacity-70">
            {review.priorities || review.wins || 'Review saved.'}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-xs leading-relaxed text-[var(--foreground)] opacity-50">
          Take a few minutes to name what worked, what to carry forward, and what
          next week should protect.
        </p>
      )}
    </section>
  );
}

export function WeeklyReviewPanel({
  stats,
  review,
  onSave,
  onClose,
}: {
  stats: WeeklyStats;
  review: WeeklyReview | null;
  onSave: (review: WeeklyReview) => void;
  onClose: () => void;
}) {
  const [wins, setWins] = useState(review?.wins ?? '');
  const [carryForward, setCarryForward] = useState(review?.carryForward ?? '');
  const [adjustment, setAdjustment] = useState(review?.adjustment ?? '');
  const [priorities, setPriorities] = useState(review?.priorities ?? '');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const save = () => {
    onSave({
      weekStart: stats.weekStart,
      weekEnd: stats.weekEnd,
      wins: wins.trim(),
      carryForward: carryForward.trim(),
      adjustment: adjustment.trim(),
      priorities: priorities.trim(),
      savedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Weekly review"
        className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
              Weekly review
            </p>
            <h2 className="mt-1 text-xl font-black text-[var(--foreground)]">
              {formatWeekRange(stats.weekStart, stats.weekEnd)}
            </h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
              Look back before you look forward.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close weekly review"
            className="rounded-lg p-1 text-[var(--foreground)] opacity-50 transition hover:opacity-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <MiniStat label="Focused" value={formatMinutes(stats.minutes)} />
          <MiniStat label="Sessions" value={String(stats.sessions)} />
          <MiniStat label="Tasks" value={String(stats.tasksCompleted)} />
          <MiniStat label="Active days" value={`${stats.activeDays}/7`} />
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <MiniStat label="Interruptions" value={String(stats.interruptions)} />
          <MiniStat
            label="Top project"
            value={stats.topProject?.name ?? 'None'}
          />
          <MiniStat
            label="Best day"
            value={
              stats.bestDay
                ? new Date(`${stats.bestDay.date}T00:00:00Z`).toLocaleDateString('en-US', {
                    weekday: 'short',
                    timeZone: 'UTC',
                  })
                : 'None'
            }
          />
          <MiniStat
            label="Vs last week"
            value={
              stats.previousMinutes === 0
                ? 'New'
                : `${stats.minutes >= stats.previousMinutes ? '+' : '-'}${formatMinutes(
                    Math.abs(stats.minutes - stats.previousMinutes),
                  )}`
            }
          />
        </div>

        <div className="mt-5 space-y-4">
          <Field
            id="weekly-wins"
            label="What went well?"
            value={wins}
            onChange={setWins}
            placeholder="The moments that worked."
          />
          <Field
            id="weekly-carry"
            label="What should carry forward?"
            value={carryForward}
            onChange={setCarryForward}
            placeholder="Habits, tasks, or decisions worth keeping."
          />
          <Field
            id="weekly-adjustment"
            label="One change for next week"
            value={adjustment}
            onChange={setAdjustment}
            placeholder="One adjustment, not ten."
          />
          <Field
            id="weekly-priorities"
            label="Next week's top three priorities"
            value={priorities}
            onChange={setPriorities}
            placeholder={'1. ...\n2. ...\n3. ...'}
            rows={3}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[var(--foreground)] opacity-40">
            {review ? "Editing this week's review." : 'This review is saved locally.'}
          </p>
          <button
            type="button"
            onClick={save}
            className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:shadow-lg"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Save review
          </button>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2.5">
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-40">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 2,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  rows?: number;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50"
      >
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
      />
    </div>
  );
}
