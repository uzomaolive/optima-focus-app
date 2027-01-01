'use client';

import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Flame,
  Globe,
  Home,
  Library,
  ListChecks,
  Lock,
  Medal,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  formatAchievementProgress,
  formatAchievementRemaining,
  nextAchievement,
} from '@/lib/achievements';
import type {
  AchievementCategory,
  AchievementIcon,
  AchievementProgress,
  AchievementTier,
} from '@/lib/achievements';

const ICONS: Record<AchievementIcon, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  flame: Flame,
  medal: Medal,
  clock: Clock,
  trophy: Trophy,
  crown: Crown,
  calendar: Calendar,
  calendarCheck: CalendarCheck,
  sun: Sun,
  bookOpen: BookOpen,
  bookMarked: BookMarked,
  library: Library,
  check: Check,
  checkCircle: CheckCircle2,
  listChecks: ListChecks,
  compass: Compass,
  globe: Globe,
  palette: Palette,
  home: Home,
  sunrise: Sunrise,
  moon: Moon,
  zap: Zap,
  rotate: RotateCcw,
};

const TIER_STYLES: Record<AchievementTier, string> = {
  bronze: 'border-orange-300/70 bg-orange-100 text-orange-800 dark:border-orange-400/20 dark:bg-orange-400/10 dark:text-orange-300',
  silver: 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-400/20 dark:bg-slate-400/10 dark:text-slate-300',
  gold: 'border-amber-400/70 bg-amber-100 text-amber-700 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-200',
  special: 'border-teal-300/70 bg-teal-100 text-teal-700 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300',
};

type Filter = 'all' | AchievementCategory;

export function AchievementCard({
  achievements,
  newCount,
  onOpen,
}: {
  achievements: AchievementProgress[];
  newCount: number;
  onOpen: () => void;
}) {
  const earned = achievements.filter((achievement) => achievement.unlocked);
  const preview = earned.length > 0 ? earned.slice(-4) : achievements.slice(0, 4);
  const next = nextAchievement(achievements);
  const progress = achievements.length > 0 ? earned.length / achievements.length : 0;

  return (
    <section
      data-next-achievement={next?.id ?? 'none'}
      className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            Collection
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)]">
            Achievement Cabinet
          </h2>
          <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
            {earned.length} of {achievements.length} badges earned. Unlocked from focus you already did.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {newCount > 0 && (
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-white">
              {newCount} new
            </span>
          )}
          <button
            type="button"
            onClick={onOpen}
            className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
          >
            Open cabinet
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 pb-2 pt-3">
        <div className="grid grid-cols-4 gap-2">
          {preview.map((achievement) => (
            <div key={achievement.id} className="flex min-w-0 flex-col items-center gap-1.5">
              <BadgeMedallion achievement={achievement} />
              <p className="line-clamp-2 text-center text-[9px] font-bold uppercase leading-tight tracking-tight text-[var(--foreground)] opacity-60">
                {achievement.title}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 h-1 rounded-full bg-[var(--border)]" />
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
          <span>Collection</span>
          <span>{earned.length}/{achievements.length}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Achievement collection progress"
          aria-valuemin={0}
          aria-valuemax={achievements.length}
          aria-valuenow={earned.length}
          className="h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]"
        >
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        {next ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
            <span>Next: {next.title}</span>
            <span>{formatAchievementRemaining(next)} to go</span>
          </div>
        ) : (
          <p className="text-[11px] text-[var(--foreground)] opacity-50">
            Every badge is earned.
          </p>
        )}
      </div>
    </section>
  );
}

export function AchievementCabinetContent({
  achievements,
  newIds,
}: {
  achievements: AchievementProgress[];
  newIds: string[];
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const next = nextAchievement(achievements);
  const newSet = new Set(newIds);
  const visible =
    filter === 'all'
      ? achievements
      : achievements.filter((achievement) => achievement.category === filter);

  return (
    <div className="space-y-5">
      {next ? (
        <div
          data-next-achievement={next.id}
          className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4"
        >
          <div className="flex items-start gap-3">
            <BadgeMedallion achievement={next} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                Next badge
              </p>
              <p className="mt-0.5 text-sm font-bold text-[var(--foreground)]">{next.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--foreground)] opacity-60">
                {next.description}
              </p>
              <div className="mt-3 flex flex-col gap-1 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50 sm:flex-row sm:items-center sm:justify-between">
                <span>{formatAchievementProgress(next)}</span>
                <span>{formatAchievementRemaining(next)} to go</span>
              </div>
              <ProgressBar achievement={next} className="mt-1.5" />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4 text-sm font-bold text-[var(--foreground)]">
          Every badge is earned. The cabinet is full.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          aria-pressed={filter === 'all'}
          className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
            filter === 'all'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
          }`}
        >
          All
        </button>
        {ACHIEVEMENT_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setFilter(category.id)}
            aria-pressed={filter === category.id}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
              filter === category.id
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {visible.map((achievement) => (
          <AchievementTile
            key={achievement.id}
            achievement={achievement}
            isNew={newSet.has(achievement.id)}
          />
        ))}
      </div>

      <p className="text-[11px] leading-relaxed text-[var(--foreground)] opacity-40">
        Badges unlock from focus, journal entries, tasks, destinations, and room unlocks you
        already have. New badges are marked seen when you leave the cabinet.
      </p>
    </div>
  );
}

export function AchievementCabinetArea({
  achievements,
  newIds,
}: {
  achievements: AchievementProgress[];
  newIds: string[];
}) {
  const earned = achievements.filter((achievement) => achievement.unlocked);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            Collection
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
            Achievement Cabinet
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--foreground)] opacity-60">
            {earned.length} of {achievements.length} badges earned. Every badge comes from progress you already made, and nothing resets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {newIds.length > 0 && (
            <span className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white">
              {newIds.length} new
            </span>
          )}
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
            {earned.length}/{achievements.length} earned
          </span>
        </div>
      </div>
      <AchievementCabinetContent achievements={achievements} newIds={newIds} />
    </div>
  );
}

export function AchievementPanel({
  achievements,
  newIds,
  onClose,
}: {
  achievements: AchievementProgress[];
  newIds: string[];
  onClose: () => void;
}) {
  const earned = achievements.filter((achievement) => achievement.unlocked);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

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
        aria-label="Achievement Cabinet"
        className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
              Collection
            </p>
            <h2 className="mt-1 text-xl font-black text-[var(--foreground)]">Achievement Cabinet</h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
              {earned.length} of {achievements.length} badges earned. Nothing resets.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close achievement cabinet"
            className="rounded-lg p-1 text-[var(--foreground)] opacity-50 transition hover:opacity-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5">
          <AchievementCabinetContent achievements={achievements} newIds={newIds} />
        </div>
      </div>
    </div>
  );
}

function AchievementTile({
  achievement,
  isNew,
}: {
  achievement: AchievementProgress;
  isNew: boolean;
}) {
  const category = ACHIEVEMENT_CATEGORIES.find((item) => item.id === achievement.category);

  return (
    <div
      data-achievement-id={achievement.id}
      className={`rounded-2xl border p-4 ${
        isNew
          ? 'border-[var(--accent)]/40 bg-[var(--surface-secondary)]'
          : 'border-[var(--border)] bg-[var(--surface-secondary)]'
      }`}
    >
      <div className="flex items-start gap-3">
        <BadgeMedallion achievement={achievement} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-40">
                {category?.label ?? 'Focus'}
              </p>
              <p className="text-sm font-bold text-[var(--foreground)]">{achievement.title}</p>
            </div>
            {isNew && (
              <span className="shrink-0 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-white">
                New
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--foreground)] opacity-60">
            {achievement.description}
          </p>
        </div>
      </div>

      {achievement.unlocked ? (
        <p className="mt-3 flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Earned
        </p>
      ) : (
        <div className="mt-3">
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
            <span>{formatAchievementProgress(achievement)}</span>
            <span>{Math.round(achievement.progress * 100)}%</span>
          </div>
          <ProgressBar achievement={achievement} className="mt-1.5" />
        </div>
      )}
    </div>
  );
}

function ProgressBar({
  achievement,
  className = '',
}: {
  achievement: AchievementProgress;
  className?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={`${achievement.title} progress`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(achievement.progress * 100)}
      className={`h-1.5 overflow-hidden rounded-full bg-[var(--border)] ${className}`}
    >
      <div
        className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
        style={{ width: `${achievement.progress * 100}%` }}
      />
    </div>
  );
}

function BadgeMedallion({
  achievement,
  size = 'md',
}: {
  achievement: AchievementProgress;
  size?: 'md' | 'lg';
}) {
  const Icon = ICONS[achievement.icon];
  const dimensions = size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
  const iconSize = size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center rounded-full border-2 ${dimensions} ${
        achievement.unlocked
          ? TIER_STYLES[achievement.tier]
          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] opacity-40'
      }`}
    >
      <Icon className={iconSize} aria-hidden="true" />
      {achievement.unlocked ? (
        <Check
          className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[var(--surface)] p-0.5 text-[var(--accent)]"
          aria-hidden="true"
        />
      ) : (
        <Lock
          className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[var(--surface)] p-0.5"
          aria-hidden="true"
        />
      )}
    </span>
  );
}
