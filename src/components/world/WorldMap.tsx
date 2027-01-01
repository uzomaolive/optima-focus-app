'use client';

import React from 'react';
import {
  CheckCircle2,
  Compass,
  Lock,
  Sparkles,
} from 'lucide-react';
import { DestinationArt } from '@/components/Journey';
import { formatMinutes } from '@/lib/focusData';
import {
  CHAPTERS,
  DESTINATIONS,
  destinationProgress,
  getChapterProgress,
  getCurrentChapter,
  getNextGoals,
  goalProgress,
  goalTargetLabel,
  goalValueLabel,
  isDestinationUnlocked,
} from '@/lib/journey';
import type { JourneyStats } from '@/lib/journey';
import type { Season } from '@/lib/decor';

type ResolvedSeason = Exclude<Season, 'auto'>;

const SEASON_PALETTES: Record<
  ResolvedSeason,
  {
    skyTop: string;
    skyBottom: string;
    hillBack: string;
    hillMid: string;
    hillFront: string;
    sun: string;
    tree: string;
    treeDark: string;
    path: string;
  }
> = {
  spring: {
    skyTop: '#bae6fd',
    skyBottom: '#fce7f3',
    hillBack: '#a7f3d0',
    hillMid: '#6ee7b7',
    hillFront: '#34d399',
    sun: '#fde68a',
    tree: '#f9a8d4',
    treeDark: '#ec4899',
    path: '#fde68a',
  },
  summer: {
    skyTop: '#7dd3fc',
    skyBottom: '#e0f2fe',
    hillBack: '#86efac',
    hillMid: '#4ade80',
    hillFront: '#22c55e',
    sun: '#fde047',
    tree: '#16a34a',
    treeDark: '#15803d',
    path: '#fef3c7',
  },
  autumn: {
    skyTop: '#fdba74',
    skyBottom: '#fef3c7',
    hillBack: '#fcd34d',
    hillMid: '#f59e0b',
    hillFront: '#d97706',
    sun: '#fff7ed',
    tree: '#fb923c',
    treeDark: '#c2410c',
    path: '#fde68a',
  },
  winter: {
    skyTop: '#bfdbfe',
    skyBottom: '#f8fafc',
    hillBack: '#e2e8f0',
    hillMid: '#dbeafe',
    hillFront: '#f8fafc',
    sun: '#f1f5f9',
    tree: '#cbd5e1',
    treeDark: '#94a3b8',
    path: '#e2e8f0',
  },
};

function WorldScenery({ season }: { season: ResolvedSeason }) {
  const palette = SEASON_PALETTES[season];
  return (
    <svg
      viewBox="0 0 800 220"
      role="img"
      aria-label={`A ${season} landscape in your world`}
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="world-map-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
      </defs>
      <rect width="800" height="220" fill="url(#world-map-sky)" />
      <circle cx="650" cy="54" r="28" fill={palette.sun} opacity="0.9" />
      <g fill="#ffffff" opacity="0.72">
        <ellipse cx="130" cy="52" rx="38" ry="14" />
        <ellipse cx="160" cy="44" rx="24" ry="11" />
        <ellipse cx="480" cy="42" rx="32" ry="11" />
        <ellipse cx="506" cy="36" rx="20" ry="8" />
      </g>

      {season === 'spring' && (
        <g fill="#f9a8d4">
          <circle cx="90" cy="86" r="3" />
          <circle cx="148" cy="102" r="2.5" />
          <circle cx="222" cy="74" r="2.8" />
          <circle cx="320" cy="96" r="2.2" />
          <circle cx="420" cy="70" r="2.5" />
          <circle cx="560" cy="92" r="2.2" />
          <circle cx="710" cy="82" r="2.5" />
        </g>
      )}
      {season === 'summer' && (
        <g stroke="#334155" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55">
          <path d="M250 80 q4 -4 8 0 q4 -4 8 0" />
          <path d="M286 66 q3 -3 6 0 q3 -3 6 0" />
          <path d="M520 78 q4 -4 8 0 q4 -4 8 0" />
        </g>
      )}
      {season === 'autumn' && (
        <g>
          <ellipse cx="100" cy="96" rx="5" ry="2.5" fill="#f59e0b" transform="rotate(24 100 96)" />
          <ellipse cx="200" cy="66" rx="4.5" ry="2.2" fill="#ea580c" transform="rotate(-20 200 66)" />
          <ellipse cx="332" cy="88" rx="5" ry="2.5" fill="#fbbf24" transform="rotate(30 332 88)" />
          <ellipse cx="476" cy="72" rx="4.5" ry="2.2" fill="#f97316" transform="rotate(-26 476 72)" />
          <ellipse cx="612" cy="100" rx="5" ry="2.5" fill="#f59e0b" transform="rotate(18 612 100)" />
        </g>
      )}
      {season === 'winter' && (
        <g fill="#ffffff" opacity="0.9">
          <circle cx="96" cy="78" r="2.2" />
          <circle cx="168" cy="110" r="1.8" />
          <circle cx="260" cy="64" r="2" />
          <circle cx="364" cy="104" r="2.2" />
          <circle cx="508" cy="76" r="1.8" />
          <circle cx="588" cy="112" r="2" />
          <circle cx="720" cy="68" r="2.2" />
        </g>
      )}

      <path d="M0 166 Q140 108 290 158 T560 144 T800 166 V220 H0 Z" fill={palette.hillBack} />
      <path d="M0 184 Q180 136 360 178 T800 168 V220 H0 Z" fill={palette.hillMid} opacity="0.85" />
      <path
        d="M260 220 Q330 184 360 188 Q400 178 452 196 Q520 174 600 220 Z"
        fill={palette.path}
        opacity="0.8"
      />
      <path d="M0 204 Q200 170 420 198 T800 190 V220 H0 Z" fill={palette.hillFront} />

      <g>
        <rect x="396" y="155" width="42" height="32" rx="3" fill="#fef3c7" />
        <path d="M388 156 L417 132 L446 156 Z" fill="#b45309" />
        <rect x="412" y="168" width="10" height="19" rx="2" fill="#92400e" />
        <rect x="422" y="168" width="8" height="9" rx="1.5" fill="#93c5fd" />
        <rect x="432" y="146" width="6" height="12" fill="#b45309" />
        <circle cx="435" cy="143" r="5" fill="#e2e8f0" opacity="0.55" />
      </g>

      {[100, 176, 300, 548, 688].map((x, index) => (
        <g key={x} transform={`translate(${x} ${170 + (index % 2) * 12})`}>
          <rect x="-3" y="0" width="6" height="24" rx="2" fill="#8b5e3c" />
          <circle cx="0" cy="-4" r="16" fill={palette.tree} />
          <circle cx="-11" cy="4" r="11" fill={palette.treeDark} opacity="0.85" />
          <circle cx="11" cy="4" r="11" fill={palette.tree} opacity="0.9" />
          {season === 'winter' && (
            <ellipse cx="0" cy="-16" rx="10" ry="4" fill="#ffffff" opacity="0.85" />
          )}
        </g>
      ))}
    </svg>
  );
}

export default function WorldMap({
  journeyStats,
  season,
}: {
  journeyStats: JourneyStats;
  season: ResolvedSeason;
}) {
  const chapter = getCurrentChapter(journeyStats.minutes);
  const unlockedDestinations = DESTINATIONS.filter((destination) =>
    isDestinationUnlocked(destination, journeyStats.minutes),
  );
  const nextGoals = getNextGoals(journeyStats, 4);
  const seasonLabel = season.charAt(0).toUpperCase() + season.slice(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            My World
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
            Chapter {chapter.id}: {chapter.title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--foreground)] opacity-60">
            Your world widens with every focus hour. Chapters never close and nothing resets.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
            {seasonLabel} season
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
            {unlockedDestinations.length} of {DESTINATIONS.length} postcards
          </span>
        </div>
      </div>

      <section className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="relative">
          <WorldScenery season={season} />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-black/35 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white backdrop-blur-sm">
              {seasonLabel} in your world
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
              Current chapter
            </p>
            <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              {chapter.title}
            </h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--foreground)] opacity-60">
              {chapter.description}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <span className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-black text-[var(--foreground)]">
              {formatMinutes(journeyStats.minutes)}
            </span>
            <span className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-black text-[var(--foreground)]">
              Level {journeyStats.level}
            </span>
          </div>
        </div>
        <div className="border-t border-[var(--border)] px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="flex items-center justify-between gap-2 pt-3 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
            <span>
              {Number.isFinite(chapter.endHours)
                ? `${chapter.startHours}h to ${chapter.endHours}h`
                : `${chapter.startHours}h and beyond`}
            </span>
            <span>
              {Number.isFinite(chapter.endHours)
                ? `${Math.round(getChapterProgress(journeyStats.minutes, chapter) * 100)}% through this chapter`
                : 'Open ended'}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
              style={{
                width: `${
                  Number.isFinite(chapter.endHours)
                    ? getChapterProgress(journeyStats.minutes, chapter) * 100
                    : 100
                }%`,
              }}
            />
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
              Chapters
            </p>
            <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              The path so far
            </h3>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
            {chapter.id} of {CHAPTERS.length}
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {CHAPTERS.map((item) => {
            const reached = journeyStats.minutes >= item.startHours * 60;
            const complete = Number.isFinite(item.endHours)
              ? journeyStats.minutes >= item.endHours * 60
              : false;
            const current = item.id === chapter.id;
            const progress = complete
              ? 1
              : reached
                ? getChapterProgress(journeyStats.minutes, item)
                : 0;
            return (
              <article
                key={item.id}
                className={`rounded-2xl border p-4 ${
                  current
                    ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)]'
                    : reached
                      ? 'border-[var(--border)] bg-[var(--surface-secondary)]'
                      : 'border-dashed border-[var(--border)] bg-[var(--surface)] opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[var(--accent)]">
                    Chapter {item.id}
                  </span>
                  {complete ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-label="Complete" />
                  ) : current ? (
                    <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-label="Current chapter" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-[var(--foreground)] opacity-35" aria-label="Ahead" />
                  )}
                </div>
                <h4 className="mt-1 text-sm font-black tracking-tight text-[var(--foreground)]">
                  {item.title}
                </h4>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--foreground)] opacity-55">
                  {item.description}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                  <span>
                    {Number.isFinite(item.endHours)
                      ? `${item.startHours}h to ${item.endHours}h`
                      : `${item.startHours}h and beyond`}
                  </span>
                  <span>
                    {complete ? 'Complete' : current ? 'Current' : reached ? 'Reached' : 'Ahead'}
                  </span>
                </div>
                {Number.isFinite(item.endHours) && (
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
              Postcards
            </p>
            <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
              Places you have reached
            </h3>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
              Each destination unlocks as lifetime focus grows.
            </p>
          </div>
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            {unlockedDestinations.length}/{DESTINATIONS.length} collected
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {DESTINATIONS.map((destination) => {
            const unlocked = isDestinationUnlocked(destination, journeyStats.minutes);
            const progress = destinationProgress(destination, journeyStats.minutes);
            return (
              <article
                key={destination.id}
                className={`overflow-hidden rounded-2xl border ${
                  unlocked
                    ? 'border-[var(--border)] bg-[var(--surface-secondary)]'
                    : 'border-dashed border-[var(--border)] bg-[var(--surface)]'
                }`}
              >
                <div className={`relative ${unlocked ? '' : 'opacity-55 saturate-[0.65]'}`}>
                  <DestinationArt destination={destination} className="h-28 w-full" />
                  {unlocked && (
                    <span className="absolute right-2 top-2 rounded-full bg-black/35 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white backdrop-blur-sm">
                      Unlocked
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-black text-[var(--foreground)]">
                      {destination.name}
                    </p>
                    <span className="shrink-0 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                      {destination.hours}h
                    </span>
                  </div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                    {destination.country}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-snug text-[var(--foreground)] opacity-60">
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
                    <div className="mt-3">
                      <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          {formatMinutes(destination.hours * 60 - journeyStats.minutes)} to unlock
                        </span>
                        <span>{Math.round(progress * 100)}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                          style={{ width: `${progress * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
          Next milestones
        </p>
        <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
          What opens next
        </h3>
        {nextGoals.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--foreground)] opacity-55">
            Every current goal is complete. The horizon is open.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {nextGoals.map((goal) => {
              const progress = goalProgress(goal, journeyStats);
              return (
                <article
                  key={goal.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--accent)]">
                        {goal.kind === 'destination'
                          ? 'Destination'
                          : goal.kind === 'mastery'
                            ? 'Legacy'
                            : 'Goal'}
                      </p>
                      <h4 className="mt-0.5 text-sm font-black tracking-tight text-[var(--foreground)]">
                        {goal.title}
                      </h4>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--foreground)] opacity-55">
                        {goal.description}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] font-black text-[var(--accent)]">
                      {Math.round(progress * 100)}%
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                    <span>{goal.reward}</span>
                    <span>
                      {goalValueLabel(goal, journeyStats)} / {goalTargetLabel(goal)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
