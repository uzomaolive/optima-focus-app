'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Palette, Sparkles } from 'lucide-react';
import Dashboard from '@/components/Dashboard';
import DecorPanel from '@/components/DecorPanel';
import { AchievementCard, AchievementPanel } from '@/components/AchievementCabinet';
import { JourneyCard, JourneyPanel } from '@/components/Journey';
import { WeeklyReviewCard, WeeklyReviewPanel } from '@/components/WeeklyReview';
import CompanionAvatar from '@/components/Companion';
import type { CompanionState } from '@/components/Companion';
import { loadInterruptions } from '@/lib/interruptions';
import { loadTimerState } from '@/lib/timerState';
import type { SharedTimerState } from '@/lib/timerState';
import {
  DECOR_ITEMS,
  getDecorStats,
  loadDecor,
  normalizeDecor,
  resolveSeason,
  saveDecor,
} from '@/lib/decor';
import type { DecorSettings, Season } from '@/lib/decor';
import {
  dayKey,
  focusMinutesFor,
  formatMinutes,
  loadFocusMinutes,
  loadHistory,
  loadJournalCount,
  loadTasks,
} from '@/lib/focusData';
import {
  buildAchievementStats,
  earnedAchievementIds,
  evaluateAchievements,
  loadSeenAchievements,
  saveSeenAchievements,
} from '@/lib/achievements';
import {
  buildWeeklyStats,
  findWeeklyReview,
  loadWeeklyReviews,
  saveWeeklyReviews,
  upsertWeeklyReview,
  weekStartKey,
} from '@/lib/weeklyReview';
import type { WeeklyReview } from '@/lib/weeklyReview';

type WeekDay = {
  key: string;
  minutes: number;
};

const PLANT_STAGES = [
  { name: 'Seedling', minMinutes: 0 },
  { name: 'Sprout', minMinutes: 25 },
  { name: 'Sapling', minMinutes: 120 },
  { name: 'Blooming', minMinutes: 300 },
  { name: 'Flourishing', minMinutes: 750 },
  { name: 'Tree', minMinutes: 1500 },
];

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function World({
  onStartFocus,
  onOpenJournal,
  onOpenCalendar,
}: {
  onStartFocus: () => void;
  onOpenJournal: (date?: string) => void;
  onOpenCalendar: (date: string) => void;
}) {
  // The World tab only mounts on the client, so reading saved data in the
  // initializer cannot cause a hydration mismatch.
  const [data] = useState(() => ({
    history: loadHistory(),
    focus: loadFocusMinutes(),
    tasks: loadTasks(),
    interruptions: loadInterruptions(),
    journalCount: loadJournalCount(),
  }));

  const { history, focus, tasks, interruptions, journalCount } = data;
  const [decor, setDecor] = useState<DecorSettings>(() => loadDecor());
  const [decorOpen, setDecorOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const [weeklyReviews, setWeeklyReviews] = useState<WeeklyReview[]>(() =>
    loadWeeklyReviews(),
  );
  const [seenAchievements, setSeenAchievements] = useState<string[]>(() =>
    loadSeenAchievements(),
  );
  const [timerState, setTimerState] = useState<SharedTimerState>(() => loadTimerState());

  useEffect(() => {
    const handleTimerState = (event: Event) => {
      const next = (event as CustomEvent<SharedTimerState>).detail;
      if (next) setTimerState(next);
    };

    window.addEventListener('optima:timer-state', handleTimerState);
    return () => window.removeEventListener('optima:timer-state', handleTimerState);
  }, []);

  const companionState: CompanionState = timerState.celebrating
    ? 'celebrating'
    : timerState.active
      ? timerState.mode === 'focus'
        ? 'focusing'
        : 'break'
      : 'idle';

  const decorStats = getDecorStats(history, focus, journalCount);
  const activeDecor = normalizeDecor(decor, decorStats);

  const handleDecorChange = (next: DecorSettings) => {
    setDecor(next);
    saveDecor(next);
  };
  const todayKey = dayKey();
  const todayEntry = history.find((entry) => entry.date === todayKey);
  const todayMinutes = focusMinutesFor(todayEntry, focus);
  const todaySessions = todayEntry?.sessions?.length ?? todayEntry?.pomosCount ?? 0;
  const todayTasks = todayEntry?.completedTasks?.length ?? 0;

  const lifetimeMinutes = history.reduce(
    (total, entry) => total + focusMinutesFor(entry, focus),
    0,
  );
  const totalSessions = history.reduce(
    (total, entry) => total + (entry.sessions?.length ?? entry.pomosCount ?? 0),
    0,
  );
  const totalTasks = history.reduce(
    (total, entry) => total + (entry.completedTasks?.length ?? 0),
    0,
  );

  const weekDays: WeekDay[] = Array.from({ length: 7 }, (_, index) => {
    const key = dayKey(index - 6);
    const entry = history.find((item) => item.date === key);
    return { key, minutes: focusMinutesFor(entry, focus) };
  });
  const weekActiveDays = weekDays.filter((day) => day.minutes > 0).length;
  const weekMinutes = weekDays.reduce((total, day) => total + day.minutes, 0);

  const level = Math.floor(lifetimeMinutes / 100) + 1;
  const xpInLevel = Math.round(lifetimeMinutes % 100);
  const journeyStats = {
    minutes: lifetimeMinutes,
    level,
    activeDays: decorStats.activeDays,
    journalEntries: journalCount,
  };

  const achievementStats = buildAchievementStats({
    history,
    focusMinutes: focus,
    journalEntries: journalCount,
  });
  const achievements = evaluateAchievements(achievementStats);
  const earnedIds = earnedAchievementIds(achievements);
  const newAchievementIds = earnedIds.filter((id) => !seenAchievements.includes(id));

  const closeCabinet = () => {
    const nextSeen = Array.from(new Set([...seenAchievements, ...earnedIds]));
    setSeenAchievements(nextSeen);
    saveSeenAchievements(nextSeen);
    setCabinetOpen(false);
  };

  const currentWeekStart = weekStartKey();
  const weeklyStats = buildWeeklyStats({
    history,
    tasks,
    focusMinutes: focus,
    interruptions,
    weekStart: currentWeekStart,
  });
  const weeklyReview = findWeeklyReview(weeklyReviews, currentWeekStart);

  const saveWeeklyReview = (review: WeeklyReview) => {
    const next = upsertWeeklyReview(weeklyReviews, review);
    setWeeklyReviews(next);
    saveWeeklyReviews(next);
    setWeeklyOpen(false);
  };

  let stageIndex = 0;
  PLANT_STAGES.forEach((stage, index) => {
    if (lifetimeMinutes >= stage.minMinutes) stageIndex = index;
  });
  const stage = PLANT_STAGES[stageIndex];
  const nextStage = PLANT_STAGES[stageIndex + 1];
  const minutesToNext = nextStage ? Math.max(0, nextStage.minMinutes - lifetimeMinutes) : 0;
  const flowers = weekActiveDays >= 7 ? 3 : weekActiveDays >= 5 ? 2 : weekActiveDays >= 3 ? 1 : 0;

  const hasHistory = lifetimeMinutes > 0;

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <header>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--foreground)] opacity-50">
            Your Little World
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--foreground)] sm:text-4xl">
            A room that grows with your focus
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--foreground)] opacity-60">
            {hasHistory
              ? `${formatMinutes(lifetimeMinutes)} of focused work has grown this room. ${weekActiveDays} of the last 7 days ${weekActiveDays === 1 ? 'was' : 'were'} active.`
              : 'Your room is quiet. One focus session plants the first seed.'}
          </p>
        </header>

        <section className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-sm">
          <RoomScene
            stage={stageIndex}
            flowers={flowers}
            companionState={companionState}
            decor={activeDecor}
          />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
              <div>
                <p className="text-sm font-bold text-[var(--foreground)]">{stage.name}</p>
                <p className="text-xs text-[var(--foreground)] opacity-50">
                  {nextStage ? `${formatMinutes(minutesToNext)} to ${nextStage.name}` : 'Fully grown'}
                </p>
              </div>
            </div>
            <div className="w-full sm:w-64">
              <div className="mb-1 flex justify-between text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                <span>Level {level}</span>
                <span>{xpInLevel}/100 XP</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                  style={{ width: `${xpInLevel}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDecorOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
            >
              <Palette className="h-4 w-4 text-[var(--accent)]" />
              Decorate
            </button>
          </div>
        </section>

        <AchievementCard
          achievements={achievements}
          newCount={newAchievementIds.length}
          onOpen={() => setCabinetOpen(true)}
        />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs text-[var(--foreground)] opacity-50">
            Your plant grows with every completed focus session.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => onOpenJournal()}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-sm font-bold text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)]"
            >
              <BookOpen className="h-4 w-4" />
              Write today&apos;s entry
            </button>
            <button
              onClick={onStartFocus}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:shadow-xl"
            >
              Start focusing
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard
            label="Today"
            value={formatMinutes(todayMinutes)}
            detail={`${todaySessions} ${todaySessions === 1 ? 'session' : 'sessions'}`}
          />
          <StatCard
            label="Tasks"
            value={String(todayTasks)}
            detail="completed today"
          />
          <StatCard
            label="This week"
            value={`${weekActiveDays}/7`}
            detail={`${formatMinutes(weekMinutes)} focused`}
          >
            <WeekDots days={weekDays} />
          </StatCard>
          <StatCard
            label="Lifetime"
            value={formatMinutes(lifetimeMinutes)}
            detail={`${totalSessions} ${totalSessions === 1 ? 'session' : 'sessions'}, ${totalTasks} ${totalTasks === 1 ? 'task' : 'tasks'}`}
          />
        </section>

        <WeeklyReviewCard
          stats={weeklyStats}
          review={weeklyReview}
          onOpen={() => setWeeklyOpen(true)}
        />

        <JourneyCard stats={journeyStats} onOpen={() => setJourneyOpen(true)} />

        <Dashboard
          history={history}
          tasks={tasks}
          focus={focus}
          interruptions={interruptions}
          onOpenJournal={(date) => onOpenJournal(date)}
          onOpenCalendar={(date) => onOpenCalendar(date)}
        />

        {decorOpen && (
          <DecorPanel
            decor={activeDecor}
            stats={decorStats}
            onChange={handleDecorChange}
            onClose={() => setDecorOpen(false)}
          />
        )}

        {journeyOpen && (
          <JourneyPanel stats={journeyStats} onClose={() => setJourneyOpen(false)} />
        )}

        {weeklyOpen && (
          <WeeklyReviewPanel
            stats={weeklyStats}
            review={weeklyReview}
            onSave={saveWeeklyReview}
            onClose={() => setWeeklyOpen(false)}
          />
        )}

        {cabinetOpen && (
          <AchievementPanel
            achievements={achievements}
            newIds={newAchievementIds}
            onClose={closeCabinet}
          />
        )}

      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  detail,
  children,
}: {
  label: string;
  value: string;
  detail: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-[var(--foreground)]">{value}</p>
      <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">{detail}</p>
      {children}
    </div>
  );
}

function WeekDots({ days }: { days: WeekDay[] }) {
  return (
    <div className="mt-3 flex items-center justify-between gap-1">
      {days.map((day) => {
        const date = new Date(`${day.key}T00:00:00Z`);
        const label = date.toLocaleDateString([], {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          timeZone: 'UTC',
        });
        return (
          <div key={day.key} className="flex flex-col items-center gap-1">
            <span
              title={`${label}: ${formatMinutes(day.minutes)}`}
              className={`h-2.5 w-2.5 rounded-full ${
                day.minutes > 0 ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
              }`}
            />
            <span className="text-[8px] font-bold uppercase text-[var(--foreground)] opacity-40">
              {WEEKDAY_LABELS[date.getUTCDay()]}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function RoomScene({
  stage,
  flowers,
  companionState,
  decor,
}: {
  stage: number;
  flowers: number;
  companionState: CompanionState;
  decor: DecorSettings;
}) {
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour >= 20;
  const isSunset = hour >= 17 && hour < 20;
  const season = resolveSeason(decor.season);
  const seasonSky: Record<Exclude<Season, 'auto'>, { top: string; bottom: string }> = {
    spring: { top: '#c7e9ff', bottom: '#fde7f3' },
    summer: { top: '#7dd3fc', bottom: '#e0f2fe' },
    autumn: { top: '#fdba74', bottom: '#fde68a' },
    winter: { top: '#dbeafe', bottom: '#f8fafc' },
  };
  const skyTop = isNight ? '#0f172a' : isSunset ? '#f59e0b' : seasonSky[season].top;
  const skyBottom = isNight ? '#1e293b' : isSunset ? '#fda4af' : seasonSky[season].bottom;
  const stageName = PLANT_STAGES[stage]?.name ?? 'Seedling';
  const wallClass = DECOR_ITEMS.find((item) => item.slot === 'wall' && item.id === decor.wall)?.className ?? '';
  const rugClass = DECOR_ITEMS.find((item) => item.slot === 'rug' && item.id === decor.rug)?.className ?? '';
  const lampClass = DECOR_ITEMS.find((item) => item.slot === 'lamp' && item.id === decor.lamp)?.className ?? '';

  return (
    <svg
      viewBox="0 0 800 480"
      role="img"
      aria-label={`A cozy room with a ${stageName} plant and Momo at the desk`}
      className={`h-auto w-full ${wallClass} ${rugClass} ${lampClass}`}
    >
      <defs>
        <linearGradient id="room-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <linearGradient id="room-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--room-floor)" />
          <stop offset="100%" stopColor="var(--room-floor-dark)" />
        </linearGradient>
        <linearGradient id="room-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--room-wood)" />
          <stop offset="100%" stopColor="var(--room-wood-dark)" />
        </linearGradient>
      </defs>

      <rect width="800" height="480" fill="var(--room-wall)" />
      <rect y="352" width="800" height="8" fill="var(--room-wall-accent)" />
      <rect y="360" width="800" height="120" fill="url(#room-floor)" />

      <g>
        <rect x="90" y="70" width="200" height="170" rx="12" fill="var(--room-wood)" />
        <rect x="100" y="80" width="180" height="150" rx="6" fill="url(#room-sky)" />

        {isNight ? (
          <g fill="#e2e8f0">
            <circle cx="130" cy="108" r="1.6" />
            <circle cx="158" cy="128" r="1.2" />
            <circle cx="205" cy="100" r="1.4" />
            <circle cx="240" cy="140" r="1.1" />
            <circle cx="176" cy="160" r="1.3" />
          </g>
        ) : (
          <g fill="#ffffff" opacity="0.75">
            <ellipse cx="160" cy="122" rx="24" ry="10" />
            <ellipse cx="180" cy="116" rx="16" ry="8" />
            <ellipse cx="228" cy="150" rx="18" ry="8" />
          </g>
        )}

        <circle
          cx={isNight ? 238 : 152}
          cy={isNight ? 112 : 112}
          r="16"
          fill={isNight ? '#e2e8f0' : 'var(--room-sun)'}
        />
        <rect x="188" y="80" width="4" height="150" fill="var(--room-wood)" />
        <rect x="100" y="152" width="180" height="4" fill="var(--room-wood)" />

        {season === 'spring' && (
          <g fill="#f9a8d4">
            <circle cx="126" cy="190" r="3" />
            <circle cx="158" cy="112" r="2.5" />
            <circle cx="214" cy="196" r="3" />
            <circle cx="252" cy="136" r="2.5" />
            <circle cx="176" cy="176" r="2" />
          </g>
        )}
        {season === 'summer' && (
          <g stroke="#334155" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.65">
            <path d="M210 118 q4 -4 8 0 q4 -4 8 0" />
            <path d="M236 148 q3 -3 6 0 q3 -3 6 0" />
          </g>
        )}
        {season === 'autumn' && (
          <g>
            <ellipse cx="128" cy="190" rx="6" ry="3" fill="#f59e0b" transform="rotate(28 128 190)" />
            <ellipse cx="162" cy="116" rx="5" ry="2.5" fill="#fb923c" transform="rotate(-24 162 116)" />
            <ellipse cx="214" cy="198" rx="6" ry="3" fill="#ea580c" transform="rotate(16 214 198)" />
            <ellipse cx="252" cy="140" rx="5" ry="2.5" fill="#f59e0b" transform="rotate(-30 252 140)" />
          </g>
        )}
        {season === 'winter' && (
          <g fill="#ffffff" opacity="0.9">
            <circle cx="126" cy="188" r="2.2" />
            <circle cx="156" cy="112" r="1.8" />
            <circle cx="206" cy="196" r="2.2" />
            <circle cx="248" cy="134" r="1.8" />
            <circle cx="180" cy="172" r="1.5" />
          </g>
        )}
      </g>

      <g>
        <rect x="560" y="120" width="160" height="8" rx="4" fill="var(--room-wood)" />

        {decor.shelf === 'books' && (
          <>
            <rect x="575" y="88" width="14" height="32" rx="2" fill="#ef4444" />
            <rect x="593" y="94" width="12" height="26" rx="2" fill="#3b82f6" />
            <rect x="609" y="84" width="16" height="36" rx="2" fill="#10b981" />
            <rect x="629" y="92" width="12" height="28" rx="2" fill="#f59e0b" />
            <circle cx="680" cy="108" r="10" fill="var(--room-leaf)" opacity="0.8" />
            <rect x="677" y="116" width="6" height="4" fill="var(--room-wood-dark)" />
          </>
        )}

        {decor.shelf === 'plant' && (
          <>
            {[570, 606, 642].map((x, index) => (
              <g key={x}>
                <path d={`M${x} 120 H${x + 20} L${x + 17} 104 H${x + 3} Z`} fill="var(--room-pot)" />
                <ellipse
                  cx={x + 10}
                  cy={98}
                  rx="7"
                  ry="4"
                  fill="var(--room-leaf)"
                  transform={`rotate(${index % 2 === 0 ? 24 : -24} ${x + 10} 98)`}
                />
                <ellipse cx={x + 10} cy={91} rx="4" ry="3" fill="var(--room-leaf-dark)" />
              </g>
            ))}
          </>
        )}

        {decor.shelf === 'trophy' && (
          <>
            <rect x="575" y="96" width="12" height="24" rx="2" fill="#3b82f6" />
            <rect x="592" y="90" width="14" height="30" rx="2" fill="#ef4444" />
            <path d="M630 90 H660 V102 Q660 116 645 116 Q630 116 630 102 Z" fill="#fbbf24" />
            <path d="M660 94 H668 Q668 106 658 108" stroke="#fbbf24" strokeWidth="4" fill="none" />
            <rect x="640" y="116" width="10" height="4" rx="1" fill="#f59e0b" />
          </>
        )}

        {decor.shelf === 'postcards' && (
          <>
            {[
              { x: 570, color: '#38bdf8' },
              { x: 606, color: '#f9a8d4' },
              { x: 642, color: '#fbbf24' },
            ].map((card) => (
              <g key={card.x}>
                <rect x={card.x} y="86" width="26" height="34" rx="2" fill="#f8fafc" stroke="#cbd5e1" />
                <rect x={card.x} y="86" width="26" height="8" rx="1" fill={card.color} />
                <path d={`M${card.x + 4} 108 H${card.x + 22}`} stroke="#e2e8f0" strokeWidth="2" />
              </g>
            ))}
          </>
        )}
      </g>

      <ellipse cx="400" cy="430" rx="240" ry="32" fill="var(--room-rug)" opacity="0.9" />

      <g>
        <rect x="584" y="247" width="108" height="95" rx="26" fill="var(--room-wood-dark)" opacity="0.65" />
        <svg x="586" y="238" width="104" height="104" viewBox="0 0 96 96" overflow="visible">
          <CompanionAvatar state={companionState} decorative />
        </svg>
      </g>

      <g>
        <rect x="470" y="330" width="250" height="12" rx="6" fill="url(#room-wood)" />
        <rect x="490" y="342" width="10" height="86" rx="4" fill="var(--room-wood-dark)" />
        <rect x="690" y="342" width="10" height="86" rx="4" fill="var(--room-wood-dark)" />

        <g>
          <ellipse cx="692" cy="300" rx="36" ry="24" fill="var(--room-lamp-glow)" opacity="0.18" />
          <rect x="680" y="322" width="24" height="5" rx="2.5" fill="var(--room-lamp)" />
          <rect x="690" y="296" width="4" height="28" fill="var(--room-lamp)" />
          <path d="M676 296 H708 L700 276 H684 Z" fill="var(--room-lamp)" />
        </g>

        <rect x="600" y="318" width="46" height="12" rx="3" fill="#fca5a5" />
        <rect x="604" y="310" width="38" height="8" rx="2" fill="#fecaca" />

        <rect x="540" y="302" width="20" height="28" rx="4" fill="#e2e8f0" />
        <path d="M560 308 q12 4 0 14" stroke="#e2e8f0" strokeWidth="4" fill="none" />
      </g>

      <g transform="translate(150 190)">
        <Plant stage={stage} flowers={flowers} />
      </g>
    </svg>
  );
}

function Plant({ stage, flowers }: { stage: number; flowers: number }) {
  const height = 26 + stage * 30;
  const leafCount = Math.min(12, 2 + stage * 2);
  const potTop = 190;

  const leaves = Array.from({ length: leafCount }, (_, index) => {
    const t = (index + 0.7) / (leafCount + 0.4);
    const y = potTop - height * t;
    const side = index % 2 === 0 ? -1 : 1;
    const x = 80 + side * (14 + t * 26);
    const scale = 0.55 + t * 0.55;
    return { x, y, side, scale };
  });

  const flowerSpots = [
    { x: 62, y: potTop - height + 12 },
    { x: 98, y: potTop - height + 28 },
    { x: 74, y: potTop - height + 44 },
  ];

  return (
    <g className="plant-sway">
      <ellipse cx="80" cy="232" rx="44" ry="7" fill="#000000" opacity="0.08" />

      <path d={`M40 ${potTop} H120 L112 232 Q80 238 48 232 Z`} fill="var(--room-pot)" />
      <rect x="34" y={potTop - 8} width="92" height="14" rx="6" fill="var(--room-pot-dark)" />
      <ellipse cx="80" cy={potTop} rx="34" ry="6" fill="#3f2d20" opacity="0.6" />

      <path
        d={`M80 ${potTop} C 72 ${potTop - height * 0.4}, 88 ${potTop - height * 0.75}, 80 ${potTop - height}`}
        stroke="var(--room-leaf-dark)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />

      {leaves.map((leaf, index) => (
        <ellipse
          key={index}
          cx={leaf.x}
          cy={leaf.y}
          rx={16 * leaf.scale}
          ry={7 * leaf.scale}
          fill={index % 2 === 0 ? 'var(--room-leaf)' : 'var(--room-leaf-dark)'}
          transform={`rotate(${leaf.side * 32} ${leaf.x} ${leaf.y})`}
          opacity="0.95"
        />
      ))}

      {Array.from({ length: flowers }).map((_, index) => (
        <Flower key={index} x={flowerSpots[index].x} y={flowerSpots[index].y} />
      ))}
    </g>
  );
}

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((angle) => {
        const radians = (angle * Math.PI) / 180;
        return (
          <circle
            key={angle}
            cx={Math.cos(radians) * 6}
            cy={Math.sin(radians) * 6}
            r="5"
            fill="#fda4af"
          />
        );
      })}
      <circle r="3.5" fill="#fbbf24" />
    </g>
  );
}
