'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Home,
  Sprout,
  Trophy,
} from 'lucide-react';
import Dashboard from '@/components/Dashboard';
import { AchievementCabinetArea } from '@/components/AchievementCabinet';
import { WeeklyReviewCard, WeeklyReviewPanel } from '@/components/WeeklyReview';
import FocusRoom from '@/components/world/FocusRoom';
import WorldGarden from '@/components/world/WorldGarden';
import WorldMap from '@/components/world/WorldMap';
import WorldLibrary from '@/components/world/WorldLibrary';
import type { CompanionState } from '@/components/Companion';
import { loadInterruptions } from '@/lib/interruptions';
import { loadTimerState } from '@/lib/timerState';
import type { SharedTimerState } from '@/lib/timerState';
import { resolveSeason } from '@/lib/decor';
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
  DESTINATIONS,
  getCurrentChapter,
  isDestinationUnlocked,
} from '@/lib/journey';
import {
  GARDEN_PLANTS,
  evaluateGardenPlants,
} from '@/lib/worldGarden';
import {
  loadJournalMemories,
  loadWorldPlannerSummary,
} from '@/lib/world';
import { loadWorldState } from '@/lib/worldRoom';
import {
  buildWeeklyStats,
  findWeeklyReview,
  loadWeeklyReviews,
  saveWeeklyReviews,
  upsertWeeklyReview,
  weekStartKey,
} from '@/lib/weeklyReview';
import type { WeeklyReview } from '@/lib/weeklyReview';

type AreaId = 'room' | 'garden' | 'world' | 'cabinet' | 'library';

type WeekDay = {
  key: string;
  minutes: number;
};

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
    journalMemories: loadJournalMemories(),
    plannerSummary: loadWorldPlannerSummary(),
    worldMeta: loadWorldState(),
  }));

  const {
    history,
    focus,
    tasks,
    interruptions,
    journalCount,
    journalMemories,
    plannerSummary,
    worldMeta,
  } = data;

  const [area, setArea] = useState<AreaId>('room');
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

  const resolvedSeason = resolveSeason(worldMeta.season);

  const todayKey = dayKey();
  const todayEntry = history.find((entry) => entry.date === todayKey);
  const todayMinutes = focusMinutesFor(todayEntry, focus);
  const todaySessions = todayEntry?.sessions?.length ?? todayEntry?.pomosCount ?? 0;
  const todayCompletedTasks = todayEntry?.completedTasks?.length ?? 0;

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

  const achievementStats = buildAchievementStats({
    history,
    focusMinutes: focus,
    journalEntries: journalCount,
  });
  const achievements = evaluateAchievements(achievementStats);
  const earnedIds = earnedAchievementIds(achievements);
  const newAchievementIds = earnedIds.filter((id) => !seenAchievements.includes(id));
  const gardenCollected = evaluateGardenPlants(achievementStats).filter(
    (plant) => plant.unlocked,
  ).length;

  const journeyStats = {
    minutes: lifetimeMinutes,
    level,
    activeDays: achievementStats.activeDays,
    journalEntries: journalCount,
  };
  const currentChapter = getCurrentChapter(journeyStats.minutes);
  const unlockedDestinations = DESTINATIONS.filter((destination) =>
    isDestinationUnlocked(destination, journeyStats.minutes),
  ).length;
  const hasHistory = lifetimeMinutes > 0;
  const currentYear = new Date().getFullYear();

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

  const selectArea = (nextArea: AreaId) => {
    if (nextArea === area) return;
    if (area === 'cabinet' && newAchievementIds.length > 0) {
      const nextSeen = Array.from(new Set([...seenAchievements, ...earnedIds]));
      setSeenAchievements(nextSeen);
      saveSeenAchievements(nextSeen);
    }
    setArea(nextArea);
    window.scrollTo(0, 0);
  };

  const areas: {
    id: AreaId;
    label: string;
    Icon: typeof Home;
    detail: string;
  }[] = [
    {
      id: 'room',
      label: 'My Room',
      Icon: Home,
      detail: `Level ${level} · ${formatMinutes(lifetimeMinutes)}`,
    },
    {
      id: 'garden',
      label: 'My Garden',
      Icon: Sprout,
      detail: `${gardenCollected}/${GARDEN_PLANTS.length} plants · ${currentYear}`,
    },
    {
      id: 'world',
      label: 'My World',
      Icon: Compass,
      detail: `Chapter ${currentChapter.id} · ${unlockedDestinations}/${DESTINATIONS.length} postcards`,
    },
    {
      id: 'cabinet',
      label: 'Achievement Cabinet',
      Icon: Trophy,
      detail: `${earnedIds.length}/${achievements.length} badges earned`,
    },
    {
      id: 'library',
      label: 'My Library',
      Icon: BookOpen,
      detail: `${journalMemories.length} memories · ${plannerSummary.completedGoals.length} goals`,
    },
  ];

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-gradient-to-br from-[var(--accent-soft)] via-[var(--surface)] to-[var(--surface)] p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
                Your Little World
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--foreground)] sm:text-4xl">
                A world that grows with you
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--foreground)] opacity-60">
                {hasHistory
                  ? `${formatMinutes(lifetimeMinutes)} of focused work has grown your world. ${weekActiveDays} of the last 7 days ${weekActiveDays === 1 ? 'was' : 'were'} active.`
                  : 'Your world is quiet and ready. One focus session plants the first seed.'}
              </p>
            </div>
            <div className="w-full max-w-xs rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
                <span>Level {level}</span>
                <span>{xpInLevel}/100 XP</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                  style={{ width: `${xpInLevel}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                <span>{formatMinutes(lifetimeMinutes)}</span>
                <span aria-hidden="true">·</span>
                <span>{resolvedSeason}</span>
              </div>
            </div>
          </div>
        </header>

        <nav
          role="tablist"
          aria-label="World areas"
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
        >
          {areas.map(({ id, label, Icon, detail }) => {
            const active = area === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${label}: ${detail}`}
                onClick={() => selectArea(id)}
                className={`flex min-w-0 items-start gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-md'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--accent)]/40'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-black uppercase tracking-wide leading-tight">
                    {label}
                  </span>
                  <span
                    className={`mt-1 block text-[9px] font-bold uppercase tracking-widest leading-snug ${
                      active ? 'text-white/75' : 'text-[var(--foreground)] opacity-45'
                    }`}
                  >
                    {detail}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {area === 'room' && (
          <div className="space-y-6">
            <FocusRoom
              history={history}
              focusMinutes={focus}
              tasks={tasks}
              journalEntries={journalCount}
              journalMemories={journalMemories}
              achievementStats={achievementStats}
              plannerSummary={plannerSummary}
              companionState={companionState}
              onStartFocus={onStartFocus}
              onOpenGarden={() => selectArea('garden')}
              onOpenCabinet={() => selectArea('cabinet')}
              onOpenLibrary={() => selectArea('library')}
            />

            <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <StatCard
                label="Today"
                value={formatMinutes(todayMinutes)}
                detail={`${todaySessions} ${todaySessions === 1 ? 'session' : 'sessions'}`}
              />
              <StatCard
                label="Tasks"
                value={String(todayCompletedTasks)}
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
          </div>
        )}

        {area === 'garden' && (
          <div className="space-y-6">
            <WorldGarden
              history={history}
              focusMinutes={focus}
              journalMemories={journalMemories}
              achievementStats={achievementStats}
            />
            <Dashboard
              history={history}
              tasks={tasks}
              focus={focus}
              interruptions={interruptions}
              onOpenJournal={(date) => onOpenJournal(date)}
              onOpenCalendar={(date) => onOpenCalendar(date)}
            />
          </div>
        )}

        {area === 'world' && (
          <WorldMap
            journeyStats={journeyStats}
            season={resolveSeason(loadWorldState().season)}
          />
        )}

        {area === 'cabinet' && (
          <AchievementCabinetArea
            achievements={achievements}
            newIds={newAchievementIds}
          />
        )}

        {area === 'library' && (
          <WorldLibrary
            onOpenJournal={onOpenJournal}
            journalMemories={journalMemories}
            plannerSummary={plannerSummary}
            journeyStats={journeyStats}
            earnedAchievements={earnedIds.length}
            totalAchievements={achievements.length}
          />
        )}

        {weeklyOpen && (
          <WeeklyReviewPanel
            stats={weeklyStats}
            review={weeklyReview}
            onSave={saveWeeklyReview}
            onClose={() => setWeeklyOpen(false)}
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
