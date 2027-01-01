'use client';

import React, { useState } from 'react';
import { Check, Lock, Sprout } from 'lucide-react';
import { formatMinutes } from '@/lib/focusData';
import type { HistoryEntry } from '@/lib/focusData';
import type { AchievementStats } from '@/lib/achievements';
import type { WorldMemory } from '@/lib/world';
import {
  GARDEN_PLANTS,
  GARDEN_STAGE_DEFS,
  buildGardenMonths,
  evaluateGardenPlants,
  formatGardenPlantValue,
} from '@/lib/worldGarden';
import type {
  GardenMonth,
  GardenPlantProgress,
  GardenSeason,
} from '@/lib/worldGarden';

const SEASON_PALETTES: Record<
  GardenSeason,
  { skyTop: string; skyBottom: string; ground: string; groundDark: string; sun: string }
> = {
  spring: {
    skyTop: '#dbeafe',
    skyBottom: '#fce7f3',
    ground: '#86efac',
    groundDark: '#4ade80',
    sun: '#fbbf24',
  },
  summer: {
    skyTop: '#7dd3fc',
    skyBottom: '#e0f2fe',
    ground: '#4ade80',
    groundDark: '#22c55e',
    sun: '#fbbf24',
  },
  autumn: {
    skyTop: '#fed7aa',
    skyBottom: '#fef3c7',
    ground: '#f59e0b',
    groundDark: '#d97706',
    sun: '#fb923c',
  },
  winter: {
    skyTop: '#dbeafe',
    skyBottom: '#f8fafc',
    ground: '#e2e8f0',
    groundDark: '#cbd5e1',
    sun: '#e2e8f0',
  },
};

const LEAF_BY_SEASON: Record<GardenSeason, { leaf: string; dark: string }> = {
  spring: { leaf: '#4ade80', dark: '#16a34a' },
  summer: { leaf: '#22c55e', dark: '#15803d' },
  autumn: { leaf: '#f59e0b', dark: '#c2410c' },
  winter: { leaf: '#94a3b8', dark: '#64748b' },
};

const FLOWER_COLORS = ['#fb7185', '#f472b6', '#fbbf24', '#a78bfa'];

function PlotFlower({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((angle) => {
        const radians = (angle * Math.PI) / 180;
        return (
          <circle
            key={angle}
            cx={Math.cos(radians) * 3.2}
            cy={Math.sin(radians) * 3.2}
            r="2.6"
            fill={color}
          />
        );
      })}
      <circle r="1.8" fill="#fde68a" />
    </g>
  );
}

function PlotPlant({ month }: { month: GardenMonth }) {
  const { stage, season, flowers } = month;
  const leafColors = LEAF_BY_SEASON[season];
  const leaf = leafColors.leaf;
  const stem = leafColors.dark;
  const flowerColor = FLOWER_COLORS[month.monthIndex % FLOWER_COLORS.length];

  if (stage === 0) {
    return (
      <g>
        <path d="M55 90 Q60 85 65 90" stroke={stem} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55" />
        <circle cx="52" cy="88" r="1.2" fill="#78350f" opacity="0.45" />
        <circle cx="69" cy="89" r="1" fill="#78350f" opacity="0.35" />
      </g>
    );
  }

  if (stage === 1) {
    return (
      <g>
        <path d="M60 90 V76" stroke={stem} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="54" cy="79" rx="6" ry="3" fill={leaf} transform="rotate(-28 54 79)" />
        <ellipse cx="66" cy="82" rx="5.5" ry="2.8" fill={leaf} transform="rotate(24 66 82)" />
      </g>
    );
  }

  if (stage === 2) {
    return (
      <g>
        <path d="M60 90 C58 76 62 66 60 56" stroke={stem} strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse cx="51" cy="78" rx="8" ry="3.5" fill={leaf} transform="rotate(-32 51 78)" />
        <ellipse cx="69" cy="73" rx="8" ry="3.5" fill={leaf} transform="rotate(30 69 73)" />
        <ellipse cx="52" cy="65" rx="7" ry="3" fill={leaf} transform="rotate(-28 52 65)" />
        <ellipse cx="68" cy="60" rx="7" ry="3" fill={leaf} transform="rotate(26 68 60)" />
        <ellipse cx="60" cy="54" rx="4" ry="6" fill={leaf} />
      </g>
    );
  }

  if (stage <= 4) {
    const topY = stage === 3 ? 50 : 42;
    const bloomXs = stage === 3 ? [60] : [48, 72];
    return (
      <g>
        <path d={`M60 90 C57 72 63 62 60 ${topY}`} stroke={stem} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <ellipse cx="50" cy="80" rx="9" ry="3.6" fill={leaf} transform="rotate(-32 50 80)" />
        <ellipse cx="70" cy="74" rx="9" ry="3.6" fill={leaf} transform="rotate(30 70 74)" />
        <ellipse cx="51" cy="63" rx="8" ry="3.2" fill={leaf} transform="rotate(-26 51 63)" />
        <ellipse cx="69" cy="56" rx="8" ry="3.2" fill={leaf} transform="rotate(24 69 56)" />
        {stage === 4 && (
          <>
            <path d="M60 68 Q50 60 47 51" stroke={stem} strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M60 64 Q70 55 73 47" stroke={stem} strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        )}
        {bloomXs.slice(0, Math.max(1, flowers)).map((x, index) => (
          <PlotFlower key={x} x={x} y={index === 0 ? topY : topY - 3} color={flowerColor} />
        ))}
      </g>
    );
  }

  const canopy =
    season === 'autumn'
      ? { main: '#f59e0b', dark: '#c2410c' }
      : season === 'winter'
        ? { main: '#cbd5e1', dark: '#94a3b8' }
        : { main: '#4ade80', dark: '#15803d' };
  return (
    <g>
      <rect x="56" y="48" width="8" height="42" rx="3" fill="#8b5e3c" />
      <path d="M60 66 L48 54 M60 60 L72 48" stroke="#8b5e3c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="45" cy="46" r="14" fill={canopy.main} />
      <circle cx="75" cy="46" r="14" fill={canopy.main} />
      <circle cx="60" cy="32" r="18" fill={canopy.dark} />
      <circle cx="60" cy="42" r="16" fill={canopy.main} />
      {season === 'spring' && (
        <>
          <circle cx="51" cy="34" r="2.5" fill="#fbcfe8" />
          <circle cx="66" cy="42" r="2.5" fill="#fbcfe8" />
          <circle cx="72" cy="30" r="2.2" fill="#fbcfe8" />
        </>
      )}
      {season === 'winter' && (
        <>
          <ellipse cx="52" cy="25" rx="8" ry="4" fill="#ffffff" opacity="0.8" />
          <ellipse cx="68" cy="38" rx="7" ry="3.5" fill="#ffffff" opacity="0.75" />
        </>
      )}
      <PlotFlower x={44} y={62} color={flowerColor} />
      <PlotFlower x={78} y={58} color={flowerColor} />
    </g>
  );
}

function GardenPlotArt({ month }: { month: GardenMonth }) {
  const palette = SEASON_PALETTES[month.season];
  const gradientId = `garden-sky-${month.key}`;
  return (
    <svg viewBox="0 0 120 108" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
      </defs>
      <rect width="120" height="108" rx="16" fill={`url(#${gradientId})`} />
      <circle cx="94" cy="22" r="9" fill={palette.sun} opacity="0.85" />
      <g fill="#ffffff" opacity="0.7">
        <ellipse cx="28" cy="24" rx="12" ry="5" />
        <ellipse cx="38" cy="21" rx="8" ry="4" />
      </g>
      {month.season === 'winter' && (
        <g fill="#ffffff">
          <circle cx="26" cy="40" r="1.5" />
          <circle cx="48" cy="32" r="1.2" />
          <circle cx="84" cy="42" r="1.4" />
          <circle cx="106" cy="34" r="1.2" />
        </g>
      )}
      <path d="M0 74 Q30 63 60 74 T120 70 V108 H0 Z" fill={palette.ground} />
      <path d="M0 91 Q40 83 80 91 T120 89 V108 H0 Z" fill={palette.groundDark} opacity="0.55" />
      <ellipse cx="60" cy="93" rx="25" ry="6" fill="#3f2d20" opacity="0.24" />
      {month.isFuture ? (
        <g>
          <circle cx="60" cy="88" r="3" fill="#a16207" opacity="0.45" />
          <circle cx="52" cy="90" r="1.6" fill="#a16207" opacity="0.3" />
          <circle cx="68" cy="89" r="1.8" fill="#a16207" opacity="0.3" />
          <path d="M60 84 V78" stroke="#a16207" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
        </g>
      ) : (
        <PlotPlant month={month} />
      )}
      {month.isCurrent && (
        <rect
          x="1.5"
          y="1.5"
          width="117"
          height="105"
          rx="15"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          opacity="0.75"
        />
      )}
    </svg>
  );
}

function CollectionPlantArt({
  plant,
  unlocked,
}: {
  plant: GardenPlantProgress['plant'];
  unlocked: boolean;
}) {
  const commonLeaf = unlocked ? '#22c55e' : '#94a3b8';
  const darkLeaf = unlocked ? '#15803d' : '#64748b';
  const pot = unlocked ? '#c2410c' : '#94a3b8';

  const potShape = (
    <>
      <path d="M22 43 H42 L39 58 Q32 60 25 58 Z" fill={pot} />
      <rect x="19" y="39" width="26" height="6" rx="3" fill={pot} opacity="0.8" />
    </>
  );

  if (plant.id === 'daisy') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        <path d="M32 40 V26" stroke={darkLeaf} strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="25" cy="34" rx="6" ry="2.6" fill={commonLeaf} transform="rotate(-26 25 34)" />
        {[0, 60, 120, 180, 240, 300].map((angle) => {
          const radians = (angle * Math.PI) / 180;
          return (
            <ellipse
              key={angle}
              cx={32 + Math.cos(radians) * 6}
              cy={22 + Math.sin(radians) * 6}
              rx="4.5"
              ry="2.8"
              fill={unlocked ? '#ffffff' : '#cbd5e1'}
              stroke={unlocked ? '#e2e8f0' : '#94a3b8'}
              transform={`rotate(${angle} ${32 + Math.cos(radians) * 6} ${22 + Math.sin(radians) * 6})`}
            />
          );
        })}
        <circle cx="32" cy="22" r="4" fill={unlocked ? '#fbbf24' : '#94a3b8'} />
      </svg>
    );
  }

  if (plant.id === 'lavender') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        {[
          { x: 26, top: 18 },
          { x: 32, top: 12 },
          { x: 38, top: 20 },
        ].map(({ x, top }) => (
          <g key={x}>
            <path d={`M32 40 Q${x} 30 ${x} ${top}`} stroke={darkLeaf} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {[0, 1, 2, 3].map((index) => (
              <ellipse
                key={index}
                cx={x + (index % 2 === 0 ? -1.6 : 1.6)}
                cy={top + 4 + index * 3.4}
                rx="2.4"
                ry="1.8"
                fill={unlocked ? '#a78bfa' : '#cbd5e1'}
              />
            ))}
          </g>
        ))}
      </svg>
    );
  }

  if (plant.id === 'sunflower') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        <path d="M32 40 V22" stroke={darkLeaf} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="24" cy="33" rx="6.5" ry="2.8" fill={commonLeaf} transform="rotate(-28 24 33)" />
        <ellipse cx="40" cy="35" rx="6.5" ry="2.8" fill={commonLeaf} transform="rotate(28 40 35)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
          const radians = (angle * Math.PI) / 180;
          return (
            <ellipse
              key={angle}
              cx={32 + Math.cos(radians) * 9}
              cy={18 + Math.sin(radians) * 9}
              rx="5.5"
              ry="3.2"
              fill={unlocked ? '#fbbf24' : '#94a3b8'}
              transform={`rotate(${angle} ${32 + Math.cos(radians) * 9} ${18 + Math.sin(radians) * 9})`}
            />
          );
        })}
        <circle cx="32" cy="18" r="5.5" fill={unlocked ? '#92400e' : '#64748b'} />
      </svg>
    );
  }

  if (plant.id === 'fern') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        <path d="M32 40 Q18 28 20 14" stroke={darkLeaf} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M32 40 Q32 24 32 10" stroke={commonLeaf} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M32 40 Q46 28 44 14" stroke={darkLeaf} strokeWidth="2" fill="none" strokeLinecap="round" />
        {[
          [21, 23, -35],
          [23, 18, -35],
          [32, 29, 0],
          [32, 22, 0],
          [32, 15, 0],
          [43, 23, 35],
          [41, 18, 35],
        ].map(([x, y, angle]) => (
          <ellipse
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            rx="4.2"
            ry="2"
            fill={commonLeaf}
            transform={`rotate(${angle} ${x} ${y})`}
          />
        ))}
      </svg>
    );
  }

  if (plant.id === 'ivy') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        <path d="M32 40 C24 32 38 28 30 20 C24 14 38 12 36 8" stroke={darkLeaf} strokeWidth="2" fill="none" strokeLinecap="round" />
        {[
          [27, 33],
          [36, 28],
          [26, 22],
          [38, 18],
          [30, 12],
          [39, 9],
        ].map(([x, y]) => (
          <path
            key={`${x}-${y}`}
            d={`M${x} ${y} q-4 -3 -5 1 q2 4 5 2 q3 2 5 -2 q-1 -4 -5 -1 Z`}
            fill={commonLeaf}
          />
        ))}
      </svg>
    );
  }

  if (plant.id === 'maple') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        <rect x="30" y="24" width="4" height="17" rx="1.5" fill={unlocked ? '#8b5e3c' : '#94a3b8'} />
        <path d="M32 26 L22 15 L28 15 L24 7 L32 11 L40 7 L36 15 L42 15 Z" fill={unlocked ? '#f97316' : '#cbd5e1'} />
        <path d="M28 28 L19 22 L24 20 Z" fill={unlocked ? '#ea580c' : '#cbd5e1'} />
        <path d="M36 28 L45 22 L40 20 Z" fill={unlocked ? '#ea580c' : '#cbd5e1'} />
      </svg>
    );
  }

  if (plant.id === 'cherry') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        <rect x="30" y="26" width="4" height="15" rx="2" fill={unlocked ? '#8b5e3c' : '#94a3b8'} />
        <path d="M32 28 L22 20 M32 25 L42 18" stroke={unlocked ? '#8b5e3c' : '#94a3b8'} strokeWidth="2.5" strokeLinecap="round" />
        {[
          [22, 16, 7],
          [32, 13, 8],
          [42, 16, 7],
          [27, 22, 6],
          [38, 22, 6],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={unlocked ? '#f9a8d4' : '#cbd5e1'} />
        ))}
        {[
          [22, 16],
          [36, 12],
          [43, 18],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}-dot`} cx={x} cy={y} r="1.7" fill={unlocked ? '#f472b6' : '#94a3b8'} />
        ))}
      </svg>
    );
  }

  if (plant.id === 'oak') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {potShape}
        <rect x="29" y="24" width="6" height="17" rx="2" fill={unlocked ? '#8b5e3c' : '#94a3b8'} />
        <circle cx="22" cy="20" r="9" fill={commonLeaf} />
        <circle cx="42" cy="20" r="9" fill={commonLeaf} />
        <circle cx="32" cy="12" r="11" fill={darkLeaf} />
        <circle cx="32" cy="22" r="10" fill={commonLeaf} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
      {potShape}
      <path d="M32 40 V18" stroke={darkLeaf} strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="24" cy="27" rx="7" ry="3" fill={commonLeaf} transform="rotate(-28 24 27)" />
      <ellipse cx="40" cy="23" rx="7" ry="3" fill={commonLeaf} transform="rotate(28 40 23)" />
      <ellipse cx="32" cy="15" rx="5" ry="7" fill={commonLeaf} />
    </svg>
  );
}

function MonthStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5">
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
        {label}
      </p>
      <p className="mt-1 text-sm font-black tracking-tight text-[var(--foreground)]">
        {value}
      </p>
    </div>
  );
}

export default function WorldGarden({
  history,
  focusMinutes,
  journalMemories,
  achievementStats,
}: {
  history: HistoryEntry[];
  focusMinutes: number;
  journalMemories: WorldMemory[];
  achievementStats: AchievementStats;
}) {
  const [now] = useState(() => new Date());
  const year = now.getFullYear();
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(() =>
    Math.min(11, Math.max(0, now.getMonth())),
  );

  const months = buildGardenMonths(history, focusMinutes, journalMemories, year, now);
  const plants = evaluateGardenPlants(achievementStats);
  const collected = plants.filter((plant) => plant.unlocked).length;
  const selected = months[selectedMonthIndex] ?? months[0];
  const currentStageDef =
    GARDEN_STAGE_DEFS.find((definition) => definition.stage === selected.stage) ??
    GARDEN_STAGE_DEFS[0];
  const nextStageDef =
    GARDEN_STAGE_DEFS.find((definition) => definition.stage === selected.stage + 1) ?? null;
  const stageProgress = nextStageDef
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((selected.score - currentStageDef.minScore) /
              Math.max(1, nextStageDef.minScore - currentStageDef.minScore)) *
              100,
          ),
        ),
      )
    : 100;
  const pointsToNext = nextStageDef
    ? Math.max(0, nextStageDef.minScore - selected.score)
    : 0;
  const yearFocus = months.reduce((total, month) => total + month.minutes, 0);
  const yearActiveDays = months.reduce((total, month) => total + month.activeDays, 0);

  const detailCopy = selected.isFuture
    ? 'This month has not arrived yet. Your garden will grow here when it does.'
    : selected.score === 0
      ? 'This plot is resting. One focused session plants the first sprout.'
      : `${selected.stageName} from ${formatMinutes(selected.minutes)} of focus across ${selected.activeDays} active ${selected.activeDays === 1 ? 'day' : 'days'}.${
          selected.flowers > 0
            ? ` ${selected.flowers} ${selected.flowers === 1 ? 'flower is' : 'flowers are'} blooming.`
            : ''
        }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            My Garden
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)] sm:text-3xl">
            A year in the garden
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--foreground)] opacity-60">
            Every month has its own plot. Focus, finish tasks, and reflect, and watch the garden fill in month by month.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
            {year} · {yearActiveDays} active days
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-65">
            {collected} of {GARDEN_PLANTS.length} plants collected
          </span>
        </div>
      </div>

      <section className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="bg-gradient-to-br from-emerald-50 via-[var(--surface)] to-sky-50 p-5 sm:p-6 dark:from-emerald-950/25 dark:via-[var(--surface)] dark:to-sky-950/20">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-700 dark:text-emerald-300">
                Your {year} garden
              </p>
              <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
                Twelve months of small steps
              </h3>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
              Select a plot to see the month
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {months.map((month) => {
              const active = month.monthIndex === selectedMonthIndex;
              return (
                <button
                  key={month.key}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${month.label} ${year}: ${
                    month.isFuture
                      ? 'still ahead'
                      : `${month.stageName}, ${month.minutes} focus minutes, ${month.flowers} flowers`
                  }`}
                  onClick={() => setSelectedMonthIndex(month.monthIndex)}
                  className={`min-w-0 rounded-2xl border p-2 text-left transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--surface)] shadow-md ring-2 ring-[var(--accent-soft)]'
                      : month.isFuture
                        ? 'border-dashed border-[var(--border)] bg-[var(--surface)]/60 opacity-70 hover:opacity-100'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40'
                  }`}
                >
                  <GardenPlotArt month={month} />
                  <div className="mt-2 flex items-center justify-between gap-1 px-0.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)]">
                      {month.shortLabel}
                    </span>
                    {month.isCurrent && (
                      <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-white">
                        Now
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate px-0.5 text-[9px] font-bold text-[var(--foreground)] opacity-50">
                    {month.isFuture
                      ? 'Waiting'
                      : month.minutes > 0
                        ? `${formatMinutes(month.minutes)} · ${month.stageName}`
                        : 'Quiet soil'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[var(--border)] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                {selected.isCurrent
                  ? 'This month'
                  : selected.isFuture
                    ? 'Still ahead'
                    : 'Month in review'}
              </p>
              <h3 className="mt-1 text-xl font-black tracking-tight text-[var(--foreground)]">
                {selected.label} · {selected.stageName}
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--foreground)] opacity-60">
                {detailCopy}
              </p>
            </div>
            <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-4">
              <MonthStat label="Focus" value={formatMinutes(selected.minutes)} />
              <MonthStat label="Active days" value={String(selected.activeDays)} />
              <MonthStat label="Tasks" value={String(selected.tasks)} />
              <MonthStat label="Journal" value={String(selected.journalEntries)} />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
              <span>
                {selected.isFuture
                  ? 'Waiting for this month'
                  : nextStageDef
                    ? `${pointsToNext} growth points to ${nextStageDef.name}`
                    : 'Fully grown this month'}
              </span>
              <span>{selected.score} pts</span>
            </div>
            <div
              role="progressbar"
              aria-label={`${selected.label} growth progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stageProgress}
              className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]"
            >
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-700 dark:bg-emerald-400"
                style={{ width: `${stageProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
            <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
            Plant collection
          </p>
          <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
            Plants you have grown
          </h3>
          <p className="mt-1 text-xs text-[var(--foreground)] opacity-55">
            {collected} of {GARDEN_PLANTS.length} collected. Each plant unlocks from progress you already made.
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {plants.map(
            (item) => {
              const ruleStatus = item.unlocked
                ? 'Earned'
                : `${formatGardenPlantValue(item.plant.metric, item.value)} / ${formatGardenPlantValue(item.plant.metric, item.plant.target)}`;
              return (
                <article
                  key={item.plant.id}
                  className={`rounded-2xl border p-4 ${
                    item.unlocked
                      ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/25 dark:bg-emerald-500/10'
                      : 'border-dashed border-[var(--border)] bg-[var(--surface-secondary)]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface)] ${
                        item.unlocked ? '' : 'opacity-45 saturate-50'
                      }`}
                    >
                      <CollectionPlantArt plant={item.plant} unlocked={item.unlocked} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-black tracking-tight text-[var(--foreground)]">
                          {item.plant.name}
                        </h4>
                        {item.unlocked ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white dark:bg-emerald-500">
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                            Collected
                          </span>
                        ) : (
                          <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--foreground)] opacity-35" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[var(--foreground)] opacity-55">
                        {item.plant.description}
                      </p>
                    </div>
                  </div>
                  {item.unlocked ? (
                    <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                      {item.plant.ruleLabel}
                    </p>
                  ) : (
                    <div className="mt-3">
                      <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                        <span>{item.plant.ruleLabel}</span>
                        <span>{ruleStatus}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                          style={{ width: `${item.progress * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </article>
              );
            },
          )}
        </div>
      </section>

      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
          How your garden grows
        </p>
        <h3 className="mt-1 text-lg font-black tracking-tight text-[var(--foreground)]">
          Small actions become growth points
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Focus minutes', detail: 'Every 30 focused minutes adds 1 point.' },
            { label: 'Active days', detail: 'Each day with focus adds 2 points.' },
            { label: 'Completed tasks', detail: 'Each finished task adds 1 point.' },
            { label: 'Journal entries', detail: 'Each reflection adds 2 points.' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5"
            >
              <p className="text-xs font-black text-[var(--foreground)]">{item.label}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--foreground)] opacity-55">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-[var(--foreground)] opacity-45">
          Growth only adds up. Resting months never take anything away. Year focus so far: {formatMinutes(yearFocus)}.
        </p>
      </section>
    </div>
  );
}
