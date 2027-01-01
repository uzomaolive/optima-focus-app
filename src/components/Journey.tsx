'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  CHAPTERS,
  DESTINATIONS,
  GOALS,
  MASTERY_GOALS,
  destinationProgress,
  getChapterProgress,
  getCurrentChapter,
  getNextGoals,
  goalProgress,
  goalTargetLabel,
  goalValueLabel,
  isDestinationUnlocked,
  isGoalComplete,
  nextDestination,
} from '@/lib/journey';
import type { Destination, JourneyGoal, JourneyStats } from '@/lib/journey';
import { formatMinutes } from '@/lib/focusData';

export function JourneyCard({
  stats,
  onOpen,
}: {
  stats: JourneyStats;
  onOpen: () => void;
}) {
  const chapter = getCurrentChapter(stats.minutes);
  const next = nextDestination(stats.minutes);
  const goals = getNextGoals(stats, 3);
  const progress = next ? destinationProgress(next, stats.minutes) : 1;

  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            Your journey
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)]">
            Chapter {chapter.id}: {chapter.title}
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--foreground)] opacity-50">
            {chapter.description}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
        >
          View all
        </button>
      </div>

      {next ? (
        <div className="mt-4 flex items-center gap-3">
          <DestinationArt
            destination={next}
            className="h-16 w-24 shrink-0 rounded-xl border border-black/5"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--foreground)]">
                Next stop: {next.name}, {next.country}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                {formatMinutes(next.hours * 60 - stats.minutes)} to unlock
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-xs text-[var(--foreground)] opacity-50">
          Every destination is unlocked. Legacy goals are waiting in the journey.
        </p>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {goals.map((goal) => (
          <MiniGoal key={goal.id} goal={goal} stats={stats} />
        ))}
        {goals.length === 0 && (
          <p className="text-xs text-[var(--foreground)] opacity-50">
            Every current goal is complete. New chapters are being written.
          </p>
        )}
      </div>
    </section>
  );
}

export function JourneyPanel({
  stats,
  onClose,
}: {
  stats: JourneyStats;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'goals' | 'destinations' | 'chapters'>('goals');
  const chapter = getCurrentChapter(stats.minutes);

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
        aria-label="Your journey"
        className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
              Your journey
            </p>
            <h2 className="mt-1 text-xl font-black text-[var(--foreground)]">
              Chapter {chapter.id}: {chapter.title}
            </h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
              {formatMinutes(stats.minutes)} of focus so far. Chapters do not reset.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journey"
            className="rounded-lg p-1 text-[var(--foreground)] opacity-50 transition hover:opacity-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'goals' as const, label: 'Goals' },
            { id: 'destinations' as const, label: 'Destinations' },
            { id: 'chapters' as const, label: 'Chapters' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'goals' && (
          <div className="mt-5 space-y-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                The Room
              </p>
              <div className="mt-2 space-y-2">
                {GOALS.map((goal) => (
                  <GoalRow key={goal.id} goal={goal} stats={stats} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                Legacy
              </p>
              <div className="mt-2 space-y-2">
                {MASTERY_GOALS.map((goal) => (
                  <GoalRow key={goal.id} goal={goal} stats={stats} />
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'destinations' && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {DESTINATIONS.map((destination) => {
              const unlocked = isDestinationUnlocked(destination, stats.minutes);
              return (
                <div
                  key={destination.id}
                  className={`overflow-hidden rounded-2xl border ${
                    unlocked
                      ? 'border-[var(--border)] bg-[var(--surface-secondary)]'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)] opacity-70'
                  }`}
                >
                  <DestinationArt
                    destination={destination}
                    className="h-28 w-full"
                  />
                  <div className="p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-black text-[var(--foreground)]">
                        {destination.name}
                        <span className="ml-1 text-[10px] font-bold uppercase tracking-widest opacity-50">
                          {destination.country}
                        </span>
                      </p>
                      <span className="text-[10px] font-bold text-[var(--foreground)] opacity-50">
                        {destination.hours}h
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--foreground)] opacity-60">
                      {destination.tagline}
                    </p>
                    {unlocked ? (
                      <ul className="mt-2 space-y-1">
                        {destination.facts.map((fact) => (
                          <li
                            key={fact}
                            className="text-[10px] leading-snug text-[var(--foreground)] opacity-50"
                          >
                            {fact}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                        {formatMinutes(destination.hours * 60 - stats.minutes)} to unlock
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'chapters' && (
          <div className="mt-5 space-y-2">
            {CHAPTERS.map((item) => {
              const reached = stats.minutes >= item.startHours * 60;
              const complete = Number.isFinite(item.endHours)
                ? stats.minutes >= item.endHours * 60
                : false;
              const progress = complete ? 1 : reached ? getChapterProgress(stats.minutes, item) : 0;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3 ${
                    reached
                      ? 'border-[var(--border)] bg-[var(--surface-secondary)]'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)] opacity-50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-bold text-[var(--foreground)]">
                      Chapter {item.id}: {item.title}
                    </p>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                      {Number.isFinite(item.endHours)
                        ? `${item.startHours}h to ${item.endHours}h`
                        : `${item.startHours}h and beyond`}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--foreground)] opacity-50">
                    {item.description}
                  </p>
                  {Number.isFinite(item.endHours) && (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${progress * 100}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-5 text-[11px] leading-relaxed text-[var(--foreground)] opacity-40">
          Goals come from focus minutes, active days, and journal entries. Nothing resets.
        </p>
      </div>
    </div>
  );
}

function MiniGoal({ goal, stats }: { goal: JourneyGoal; stats: JourneyStats }) {
  const progress = goalProgress(goal, stats);
  return (
    <div className="rounded-2xl bg-[var(--surface-secondary)] p-3">
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--accent)]">
        {goal.kind === 'destination' ? 'Destination' : goal.kind === 'mastery' ? 'Legacy' : 'Goal'}
      </p>
      <p className="mt-1 text-xs font-bold text-[var(--foreground)]">{goal.title}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--accent)]"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <p className="mt-1 text-[9px] font-bold text-[var(--foreground)] opacity-40">
        {goalValueLabel(goal, stats)} / {goalTargetLabel(goal)}
      </p>
    </div>
  );
}

function GoalRow({ goal, stats }: { goal: JourneyGoal; stats: JourneyStats }) {
  const complete = isGoalComplete(goal, stats);
  const progress = goalProgress(goal, stats);
  return (
    <div
      className={`rounded-2xl border p-3 ${
        complete
          ? 'border-green-500/30 bg-green-500/5'
          : 'border-[var(--border)] bg-[var(--surface-secondary)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[var(--foreground)]">{goal.title}</p>
          <p className="mt-0.5 text-[11px] text-[var(--foreground)] opacity-50">
            {goal.description}
          </p>
        </div>
        {complete ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
        ) : (
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
            {goalTargetLabel(goal)}
          </span>
        )}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--accent)]"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-2 text-[10px] text-[var(--foreground)] opacity-40">
        <span>{goal.reward}</span>
        <span>{complete ? 'Complete' : `${goalValueLabel(goal, stats)} / ${goalTargetLabel(goal)}`}</span>
      </div>
    </div>
  );
}

export function DestinationArt({
  destination,
  className = '',
}: {
  destination: Destination;
  className?: string;
}) {
  const { scene, palette } = destination;
  return (
    <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
      <rect width="160" height="100" fill={palette.sky} />
      <rect y="72" width="160" height="28" fill={palette.ground} />

      {scene === 'paris' && (
        <>
          <circle cx="128" cy="24" r="10" fill={palette.detail} opacity="0.5" />
          <path d="M70 72 L80 24 L90 72" fill="none" stroke={palette.accent} strokeWidth="3" />
          <path d="M74 58 H86 M76 48 H84 M73 68 H87" stroke={palette.accent} strokeWidth="2" />
          <rect x="22" y="58" width="20" height="14" fill={palette.accent} opacity="0.25" />
          <rect x="48" y="62" width="14" height="10" fill={palette.accent} opacity="0.18" />
        </>
      )}

      {scene === 'tokyo' && (
        <>
          <circle cx="130" cy="23" r="9" fill={palette.detail} opacity="0.5" />
          <rect x="18" y="52" width="14" height="20" fill={palette.accent} opacity="0.2" />
          <rect x="36" y="44" width="12" height="28" fill={palette.accent} opacity="0.25" />
          <rect x="52" y="56" width="16" height="16" fill={palette.accent} opacity="0.2" />
          <path d="M84 38 H136 M88 46 H132" stroke={palette.accent} strokeWidth="4" />
          <rect x="92" y="46" width="6" height="26" fill={palette.accent} />
          <rect x="122" y="46" width="6" height="26" fill={palette.accent} />
        </>
      )}

      {scene === 'iceland' && (
        <>
          <circle cx="124" cy="24" r="9" fill={palette.detail} opacity="0.6" />
          <path d="M0 72 L38 28 L72 72 Z" fill={palette.accent} opacity="0.8" />
          <path d="M50 72 L92 20 L136 72 Z" fill={palette.accent} />
          <path d="M84 31 L92 20 L100 31 L94 27 L92 33 L88 27 Z" fill="#f8fafc" opacity="0.8" />
          <ellipse cx="80" cy="86" rx="60" ry="12" fill={palette.detail} opacity="0.25" />
        </>
      )}

      {scene === 'switzerland' && (
        <>
          <path d="M0 72 L44 26 L82 72 Z" fill={palette.accent} opacity="0.8" />
          <path d="M58 72 L108 18 L158 72 Z" fill={palette.accent} />
          <path d="M98 31 L108 18 L118 31 L111 27 L108 34 L104 27 Z" fill="#f8fafc" opacity="0.8" />
          <rect x="18" y="70" width="44" height="12" rx="2" fill={palette.detail} />
          <rect x="23" y="73" width="6" height="5" fill={palette.sky} />
          <rect x="32" y="73" width="6" height="5" fill={palette.sky} />
          <rect x="41" y="73" width="6" height="5" fill={palette.sky} />
          <path d="M62 88 H150" stroke={palette.detail} strokeWidth="2" opacity="0.5" />
        </>
      )}

      {scene === 'kyoto' && (
        <>
          <circle cx="132" cy="22" r="9" fill="#fda4af" opacity="0.6" />
          <path d="M26 40 H70 M30 48 H66" stroke={palette.accent} strokeWidth="4" />
          <rect x="34" y="48" width="6" height="24" fill={palette.accent} />
          <rect x="58" y="48" width="6" height="24" fill={palette.accent} />
          <rect x="96" y="58" width="34" height="14" fill={palette.accent} opacity="0.7" />
          <path d="M92 58 L113 44 L134 58 Z" fill={palette.accent} />
          <path d="M97 48 L113 36 L129 48 Z" fill={palette.accent} opacity="0.8" />
        </>
      )}

      {scene === 'lisbon' && (
        <>
          <circle cx="126" cy="22" r="9" fill={palette.detail} opacity="0.4" />
          <path d="M0 72 Q40 42 84 72 T160 72 V100 H0 Z" fill={palette.accent} opacity="0.25" />
          <rect x="56" y="48" width="52" height="26" rx="4" fill="#fbbf24" />
          <rect x="61" y="53" width="10" height="8" fill={palette.sky} />
          <rect x="75" y="53" width="10" height="8" fill={palette.sky} />
          <rect x="89" y="53" width="10" height="8" fill={palette.sky} />
          <path d="M56 62 H108" stroke={palette.detail} strokeWidth="2" />
          <path d="M62 74 L58 86 M102 74 L106 86" stroke={palette.detail} strokeWidth="2" />
        </>
      )}

      {scene === 'newyork' && (
        <>
          <circle cx="126" cy="22" r="9" fill={palette.detail} opacity="0.5" />
          <rect x="14" y="46" width="18" height="26" fill={palette.accent} opacity="0.7" />
          <rect x="36" y="34" width="20" height="38" fill={palette.accent} />
          <rect x="60" y="50" width="14" height="22" fill={palette.accent} opacity="0.7" />
          <rect x="78" y="26" width="22" height="46" fill={palette.accent} />
          <rect x="104" y="42" width="16" height="30" fill={palette.accent} opacity="0.7" />
          <rect x="124" y="54" width="12" height="18" fill={palette.accent} opacity="0.5" />
          <path d="M86 18 V30" stroke={palette.detail} strokeWidth="2" />
        </>
      )}

      {scene === 'alexandria' && (
        <>
          <circle cx="126" cy="22" r="9" fill={palette.detail} opacity="0.5" />
          <rect x="30" y="46" width="100" height="26" fill={palette.accent} opacity="0.2" />
          <path d="M42 46 H118 L108 34 H52 Z" fill={palette.accent} opacity="0.8" />
          {[44, 64, 84, 104].map((x) => (
            <rect key={x} x={x} y="50" width="8" height="22" fill={palette.accent} />
          ))}
          <path d="M0 82 Q80 72 160 82 V100 H0 Z" fill={palette.detail} opacity="0.2" />
        </>
      )}
    </svg>
  );
}
