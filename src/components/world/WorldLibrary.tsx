'use client';

import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  Check,
  Lock,
  Mail,
  NotebookPen,
  Plus,
  Quote,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  AFFIRMATIONS,
  loadFavouriteAffirmations,
  saveFavouriteAffirmations,
} from '@/lib/affirmations';
import {
  TIME_CAPSULE_DAYS,
  daysUntilCapsule,
  isCapsuleReady,
  loadTimeCapsules,
  saveTimeCapsules,
} from '@/lib/timeCapsule';
import type { TimeCapsule, TimeCapsuleDays } from '@/lib/timeCapsule';
import {
  DESTINATIONS,
  isDestinationUnlocked,
} from '@/lib/journey';
import type { JourneyStats } from '@/lib/journey';
import type { WorldMemory, WorldPlannerSummary } from '@/lib/world';

const MOOD_LABELS: Record<number, string> = {
  1: 'Rough',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};

const MOOD_EMOJI: Record<number, string> = {
  1: '😞',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😄',
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const capsuleTitle = (capsule: TimeCapsule) =>
  capsule.title.trim() || 'A letter to future me';

const dayOfYear = (dateKey: string) => {
  const value = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(value.getTime())) return 0;
  const start = Date.UTC(value.getUTCFullYear(), 0, 0);
  return Math.floor((value.getTime() - start) / 86_400_000);
};

export default function WorldLibrary({
  onOpenJournal,
  journalMemories,
  plannerSummary,
  journeyStats,
  earnedAchievements,
  totalAchievements,
}: {
  onOpenJournal: (date?: string) => void;
  journalMemories: WorldMemory[];
  plannerSummary: WorldPlannerSummary;
  journeyStats: JourneyStats;
  earnedAchievements: number;
  totalAchievements: number;
}) {
  const [capsules, setCapsules] = useState<TimeCapsule[]>(() => loadTimeCapsules());
  const [favourites, setFavourites] = useState<string[]>(() => loadFavouriteAffirmations());
  const [composeOpen, setComposeOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [days, setDays] = useState<TimeCapsuleDays>(7);
  const [now] = useState(() => Date.now());
  const today = new Date().toISOString().slice(0, 10);
  const dailyAffirmation = AFFIRMATIONS[dayOfYear(today) % AFFIRMATIONS.length];
  const favouriteAffirmations = favourites
    .map((id) => AFFIRMATIONS.find((affirmation) => affirmation.id === id))
    .filter((affirmation): affirmation is (typeof AFFIRMATIONS)[number] =>
      Boolean(affirmation),
    );
  const otherFavourites = favouriteAffirmations.filter(
    (affirmation) => affirmation.id !== dailyAffirmation.id,
  );
  const sortedCapsules = [...capsules].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const sealedCount = sortedCapsules.filter(
    (capsule) => !capsule.openedAt && !isCapsuleReady(capsule, now),
  ).length;
  const readyCount = sortedCapsules.filter(
    (capsule) => !capsule.openedAt && isCapsuleReady(capsule, now),
  ).length;
  const unlockedDestinations = DESTINATIONS.filter((destination) =>
    isDestinationUnlocked(destination, journeyStats.minutes),
  ).length;

  const persistCapsules = (next: TimeCapsule[]) => {
    setCapsules(next);
    saveTimeCapsules(next);
  };

  const sealLetter = (event: React.FormEvent) => {
    event.preventDefault();
    const nextMessage = message.trim();
    if (!nextMessage) return;
    const createdAt = new Date();
    const capsule: TimeCapsule = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim().slice(0, 80),
      message: nextMessage.slice(0, 4000),
      createdAt: createdAt.toISOString(),
      unlockAt: new Date(createdAt.getTime() + days * 86_400_000).toISOString(),
    };
    persistCapsules([...capsules, capsule]);
    setTitle('');
    setMessage('');
    setDays(7);
    setComposeOpen(false);
  };

  const openLetter = (id: string) => {
    const openedAt = new Date().toISOString();
    persistCapsules(
      capsules.map((capsule) =>
        capsule.id === id ? { ...capsule, openedAt } : capsule,
      ),
    );
  };

  const deleteLetter = (id: string) => {
    persistCapsules(capsules.filter((capsule) => capsule.id !== id));
  };

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveFavouriteAffirmations(next);
      return next;
    });
  };

  const isDailyFavourite = favourites.includes(dailyAffirmation.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
          My Library
        </p>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
          Letters, memories, and keepsakes
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--foreground)] opacity-60">
          A quiet shelf for the things you want to remember. Write to future you, revisit Journal memories, save a favourite quote, and celebrate the milestones you have reached.
        </p>
      </div>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Letters to future me
            </p>
            <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              Time capsules
            </h3>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--foreground)] opacity-55">
              {capsules.length === 0
                ? 'Write a note to future you. Seal it for 7, 30, or 90 days.'
                : readyCount > 0
                  ? `${readyCount} ${readyCount === 1 ? 'letter is' : 'letters are'} ready to open.${sealedCount > 0 ? ` ${sealedCount} still sealed.` : ''}`
                  : sealedCount > 0
                    ? `${sealedCount} sealed ${sealedCount === 1 ? 'letter' : 'letters'} waiting for the right day.`
                    : 'All letters are opened. You can still read them any time.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setComposeOpen((current) => !current)}
            aria-expanded={composeOpen}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:shadow-md"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {composeOpen ? 'Close letter' : 'Write a letter'}
          </button>
        </div>

        {composeOpen && (
          <form
            onSubmit={sealLetter}
            className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 sm:p-5"
          >
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
              <div>
                <label
                  htmlFor="world-library-letter-title"
                  className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55"
                >
                  Title (optional)
                </label>
                <input
                  id="world-library-letter-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value.slice(0, 80))}
                  maxLength={80}
                  placeholder="A note for the next version of me"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                  Unlock after
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {TIME_CAPSULE_DAYS.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setDays(choice)}
                      aria-pressed={days === choice}
                      className={`rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                        days === choice
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--surface)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                      }`}
                    >
                      {choice}d
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label
                htmlFor="world-library-letter-message"
                className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55"
              >
                Message
              </label>
              <textarea
                id="world-library-letter-message"
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value.slice(0, 4000))}
                maxLength={4000}
                placeholder="What do you want future you to remember?"
                className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm leading-relaxed text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[10px] font-bold text-[var(--foreground)] opacity-45">
                Sealed letters stay hidden until their unlock day.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--accent)]/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Seal letter
                </button>
              </div>
            </div>
          </form>
        )}

        {sortedCapsules.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-[var(--border)] p-6 text-center">
            <Mail className="mx-auto h-6 w-6 text-[var(--accent)] opacity-60" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-[var(--foreground)]">
              No letters on the shelf yet.
            </p>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
              Write one now and let future you find it.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {sortedCapsules.map((capsule) => {
              const ready = isCapsuleReady(capsule, now);
              const sealed = !capsule.openedAt && !ready;
              return (
                <article
                  key={capsule.id}
                  className={`rounded-2xl border p-4 ${
                    ready && !capsule.openedAt
                      ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--foreground)]">
                        {capsuleTitle(capsule)}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                        <CalendarClock className="h-3 w-3" aria-hidden="true" />
                        Sealed {formatDate(capsule.createdAt)}
                        {capsule.openedAt
                          ? ` · Opened ${formatDate(capsule.openedAt)}`
                          : ready
                            ? ' · Ready to open'
                            : ` · Opens ${formatDate(capsule.unlockAt)}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteLetter(capsule.id)}
                      aria-label={`Delete letter ${capsuleTitle(capsule)}`}
                      className="shrink-0 rounded-lg p-1.5 text-[var(--foreground)] opacity-30 transition hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {capsule.openedAt ? (
                    <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--foreground)] opacity-80">
                      {capsule.message}
                    </p>
                  ) : ready ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                        <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        The seal is ready.
                      </p>
                      <button
                        type="button"
                        onClick={() => openLetter(capsule.id)}
                        className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-white transition hover:shadow-md"
                      >
                        Open letter
                      </button>
                    </div>
                  ) : sealed ? (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--foreground)] opacity-50">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Still sealed · {daysUntilCapsule(capsule, now)}{' '}
                      {daysUntilCapsule(capsule, now) === 1 ? 'day' : 'days'} to go
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                Journal memories
              </p>
              <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
                Days you wrote down
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenJournal()}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--accent)]/40"
            >
              Open Journal
            </button>
          </div>
          {journalMemories.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[var(--border)] p-5 text-center">
              <p className="text-sm font-bold text-[var(--foreground)]">
                No memories yet.
              </p>
              <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
                Open the Journal to write a reflection. It will keep a place on this shelf.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {journalMemories.slice(0, 5).map((memory) => {
                const mood = memory.mood ?? memory.morningMood;
                return (
                  <li key={memory.date}>
                    <button
                      type="button"
                      onClick={() => onOpenJournal(memory.date)}
                      className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 text-left transition hover:border-[var(--accent)]/40"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                        <span>{formatDate(memory.date)}</span>
                        {mood !== null && (
                          <span aria-label={MOOD_LABELS[mood]}>
                            {MOOD_EMOJI[mood]} {MOOD_LABELS[mood]}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--foreground)] opacity-75">
                        {memory.excerpt || 'A quiet check-in.'}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                Favourite quotes
              </p>
              <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
                Words to come back to
              </h3>
            </div>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
              {favouriteAffirmations.length} saved
            </span>
          </div>
          <div className="mt-4 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] p-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-[var(--accent)]">
              Today&apos;s quote
            </p>
            <p className="mt-2 text-base font-bold leading-relaxed tracking-tight text-[var(--foreground)]">
              “{dailyAffirmation.text}”
            </p>
            <button
              type="button"
              onClick={() => toggleFavourite(dailyAffirmation.id)}
              aria-pressed={isDailyFavourite}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--accent)]/40"
            >
              {isDailyFavourite ? (
                <BookmarkCheck className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isDailyFavourite ? 'Saved to favourites' : 'Save to favourites'}
            </button>
          </div>
          {otherFavourites.length === 0 ? (
            <p className="mt-4 text-xs leading-relaxed text-[var(--foreground)] opacity-50">
              {favouriteAffirmations.length > 0
                ? 'Today\u2019s quote is saved. Save more quotes from the Journal or from future daily picks to fill the shelf.'
                : 'Save quotes from the Journal or from today\u2019s pick to build your own shelf of reminders.'}
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {otherFavourites.map((affirmation) => (
                <li
                  key={affirmation.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5"
                >
                  <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-75">
                    “{affirmation.text}”
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleFavourite(affirmation.id)}
                    aria-label="Remove quote from favourites"
                    className="shrink-0 rounded-lg p-1 text-[var(--accent)] opacity-70 transition hover:opacity-100"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Personal milestones
            </p>
            <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              Things that mattered
            </h3>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
            {plannerSummary.reviewCount} planner {plannerSummary.reviewCount === 1 ? 'review' : 'reviews'} saved
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
              Completed goals
            </p>
            <p className="mt-1.5 text-2xl font-black tracking-tight text-[var(--foreground)]">
              {plannerSummary.completedGoals.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
              Badges earned
            </p>
            <p className="mt-1.5 text-2xl font-black tracking-tight text-[var(--foreground)]">
              {earnedAchievements}
              <span className="text-sm opacity-45">/{totalAchievements}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
              Postcards
            </p>
            <p className="mt-1.5 text-2xl font-black tracking-tight text-[var(--foreground)]">
              {unlockedDestinations}
              <span className="text-sm opacity-45">/{DESTINATIONS.length}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
              Journal memories
            </p>
            <p className="mt-1.5 text-2xl font-black tracking-tight text-[var(--foreground)]">
              {journalMemories.length}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
            Completed goals
          </h4>
          {plannerSummary.completedGoals.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-xs text-[var(--foreground)] opacity-55">
              Completed goals from your Planner will be kept here as personal milestones.
            </p>
          ) : (
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {plannerSummary.completedGoals.slice(0, 8).map((goal) => (
                <li
                  key={goal.id}
                  className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${goal.categoryColor}1f`, color: goal.categoryColor }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--foreground)]">
                      {goal.title}
                    </p>
                    <p className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                      {goal.levelLabel} · {goal.periodLabel} · {goal.categoryName}
                      {goal.milestoneCount > 0
                        ? ` · ${goal.completedMilestoneCount}/${goal.milestoneCount} milestones`
                        : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
