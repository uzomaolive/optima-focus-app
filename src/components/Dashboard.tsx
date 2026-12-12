import React from 'react';
import { Calendar, Clock, Timer } from 'lucide-react';
import {
  dayKey,
  focusMinutesFor,
  formatMinutes,
  getDayStats,
} from '@/lib/focusData';
import type { HistoryEntry, TaskRecord } from '@/lib/focusData';
import { reasonLabel } from '@/lib/interruptions';
import type { InterruptionEvent, InterruptionReason } from '@/lib/interruptions';

const PROJECTS: Record<string, { name: string; color: string }> = {
  work: { name: 'Work', color: '#ef4444' },
  personal: { name: 'Personal', color: '#3b82f6' },
  learning: { name: 'Learning', color: '#8b5cf6' },
  health: { name: 'Health', color: '#10b981' },
  errands: { name: 'Errands', color: '#f59e0b' },
};

const FALLBACK_PROJECT = { name: 'Unassigned', color: '#94a3b8' };

type DashboardProps = {
  history: HistoryEntry[];
  tasks: TaskRecord[];
  focus: number;
  interruptions: InterruptionEvent[];
};

export default function Dashboard({ history, tasks, focus, interruptions }: DashboardProps) {
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const key = dayKey(index - 6);
    const stats = getDayStats(history, key, focus);
    const date = new Date(`${key}T00:00:00Z`);
    return {
      key,
      minutes: stats.minutes,
      label: date.toLocaleDateString([], { weekday: 'short', timeZone: 'UTC' }),
      fullLabel: date.toLocaleDateString([], {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
    };
  });
  const weekTotal = weekDays.reduce((total, day) => total + day.minutes, 0);
  const maxWeek = Math.max(1, ...weekDays.map((day) => day.minutes));

  const sessions = history.flatMap((entry) =>
    (entry.sessions ?? []).map((session) => ({ ...session, date: entry.date })),
  );

  const totalMinutes = history.reduce(
    (total, entry) => total + focusMinutesFor(entry, focus),
    0,
  );
  const totalSessions = history.reduce(
    (total, entry) => total + (entry.sessions?.length ?? entry.pomosCount ?? 0),
    0,
  );
  const averageSession = totalSessions > 0 ? totalMinutes / totalSessions : 0;

  const hourly = Array.from({ length: 24 }, () => 0);
  sessions.forEach((session) => {
    if (!session.startedAt) return;
    const date = new Date(session.startedAt);
    if (Number.isNaN(date.getTime())) return;
    hourly[date.getHours()] += Number(session.minutes) || focus;
  });
  const bestHour = hourly.indexOf(Math.max(...hourly));
  const bestHourMinutes = hourly[bestHour] ?? 0;
  const formatHour = (hour: number) =>
    new Date(2000, 0, 1, hour).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  const bestTime =
    bestHourMinutes > 0
      ? `${formatHour(bestHour)} to ${formatHour((bestHour + 1) % 24)}`
      : 'No pattern yet';

  const todayKey = dayKey();
  const todayInterruptions = interruptions.filter((event) => event.date === todayKey).length;
  const weekStart = dayKey(-6);
  const weekInterruptions = interruptions.filter((event) => event.date >= weekStart);
  const reasonCounts = new Map<string, number>();
  weekInterruptions.forEach((event) => {
    if (!event.reason) return;
    reasonCounts.set(event.reason, (reasonCounts.get(event.reason) ?? 0) + 1);
  });
  const topReason = Array.from(reasonCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] as
    | InterruptionReason
    | undefined;
  const topCause = topReason ? reasonLabel(topReason) : 'Not reported';

  const interruptionsByDate = new Map<string, InterruptionEvent[]>();
  interruptions.forEach((event) => {
    interruptionsByDate.set(event.date, [...(interruptionsByDate.get(event.date) ?? []), event]);
  });
  const firstElapsed = Array.from(interruptionsByDate.values()).map(
    (events) =>
      [...events].sort((a, b) => a.startedAt.localeCompare(b.startedAt))[0]?.elapsedMinutes ?? 0,
  );
  const averageBeforeFirst =
    firstElapsed.length > 0
      ? firstElapsed.reduce((total, minutes) => total + minutes, 0) / firstElapsed.length
      : 0;
  const longestStretch =
    interruptions.length > 0
      ? Math.max(...interruptions.map((event) => event.elapsedMinutes))
      : 0;

  const projectTotals = new Map<string, number>();
  sessions.forEach((session) => {
    const minutes = Number(session.minutes) || focus;
    const projectKeys = Array.from(
      new Set(
        (session.taskIds ?? [])
          .map((id) => tasks.find((task) => task.id === id)?.project)
          .filter((project): project is string => Boolean(project)),
      ),
    );

    if (projectKeys.length === 0) {
      projectTotals.set('unassigned', (projectTotals.get('unassigned') ?? 0) + minutes);
      return;
    }

    const share = minutes / projectKeys.length;
    projectKeys.forEach((key) => {
      projectTotals.set(key, (projectTotals.get(key) ?? 0) + share);
    });
  });

  const projectList = Array.from(projectTotals.entries())
    .map(([key, minutes]) => ({
      key,
      minutes,
      ...(PROJECTS[key] ?? FALLBACK_PROJECT),
    }))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 5);
  const maxProject = Math.max(1, ...projectList.map((project) => project.minutes));

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 364);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const days: { key: string; minutes: number; date: Date }[] = [];
  for (const cursor = new Date(start); cursor <= today; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const key = cursor.toISOString().slice(0, 10);
    days.push({
      key,
      minutes: getDayStats(history, key, focus).minutes,
      date: new Date(cursor),
    });
  }

  const weeks: (typeof days)[] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }

  let lastMonth = -1;
  const monthLabels = weeks.map((week) => {
    const first = week[0];
    if (!first) return '';
    const month = first.date.getUTCMonth();
    if (month === lastMonth) return '';
    lastMonth = month;
    return first.date.toLocaleDateString([], { month: 'short', timeZone: 'UTC' });
  });

  const activeDays = days.filter((day) => day.minutes > 0).length;
  const yearMinutes = days.reduce((total, day) => total + day.minutes, 0);

  const intensityFor = (minutes: number) => {
    if (minutes === 0) return 0;
    if (minutes < 15) return 1;
    if (minutes < 30) return 2;
    if (minutes < 60) return 3;
    return 4;
  };

  const cellStyle = (minutes: number) => {
    const intensity = intensityFor(minutes);
    return {
      backgroundColor: intensity === 0 ? 'var(--surface-secondary)' : 'var(--accent)',
      opacity: intensity === 0 ? 1 : 0.25 + intensity * 0.17,
    };
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--foreground)] opacity-50">
            Your dashboard
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)]">
            Patterns from your focus history
          </h2>
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
          Last year
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
              Last 7 days
            </p>
            <p className="text-xs font-bold text-[var(--foreground)] opacity-60">{formatMinutes(weekTotal)}</p>
          </div>
          <div className="mt-6 flex h-32 items-end gap-2">
            {weekDays.map((day) => (
              <div key={day.key} className="flex h-full flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    title={`${day.fullLabel}: ${formatMinutes(day.minutes)}`}
                    className="w-full rounded-t-md bg-[var(--accent)] transition-all duration-500"
                    style={{
                      height: `${Math.max(3, (day.minutes / maxWeek) * 100)}%`,
                      opacity: day.minutes > 0 ? 1 : 0.15,
                    }}
                  />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
            Focus by project
          </p>
          {projectList.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--foreground)] opacity-50">
              Link tasks to sessions to see where your focus goes.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {projectList.map((project) => (
                <div key={project.key}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="flex items-center gap-2 font-bold text-[var(--foreground)]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color }} />
                      {project.name}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--foreground)] opacity-50">
                      {formatMinutes(project.minutes)}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(project.minutes / maxProject) * 100}%`,
                        backgroundColor: project.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Insight
          icon={<Clock className="h-4 w-4" />}
          label="Best focus time"
          value={bestTime}
          detail={bestHourMinutes > 0 ? `${formatMinutes(bestHourMinutes)} at that hour` : 'Complete a few sessions'}
        />
        <Insight
          icon={<Timer className="h-4 w-4" />}
          label="Average session"
          value={averageSession > 0 ? `${Math.round(averageSession)} min` : 'No data yet'}
          detail={`${totalSessions} ${totalSessions === 1 ? 'session' : 'sessions'}`}
        />
        <Insight
          icon={<Calendar className="h-4 w-4" />}
          label="Active days"
          value={String(activeDays)}
          detail="in the last year"
        />
      </div>

      <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
            Interruptions
          </p>
          <p className="text-xs font-bold text-[var(--foreground)] opacity-50">
            {todayInterruptions} today
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniMetric label="Today" value={String(todayInterruptions)} />
          <MiniMetric label="Top cause" value={topCause} />
          <MiniMetric
            label="Avg before first"
            value={averageBeforeFirst > 0 ? `${Math.round(averageBeforeFirst)} min` : '--'}
          />
          <MiniMetric
            label="Longest stretch"
            value={longestStretch > 0 ? formatMinutes(longestStretch) : 'None'}
          />
        </div>
        <p className="mt-3 text-[11px] text-[var(--foreground)] opacity-40">
          {interruptions.length === 0
            ? 'No interruptions recorded yet. Pause, stop early, or step away during a session to start tracking.'
            : 'Tracked from pauses, early stops, and time away from the tab.'}
        </p>
      </div>

      <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
            Focus heatmap
          </p>
          <p className="text-xs font-bold text-[var(--foreground)] opacity-50">
            {activeDays} active days, {formatMinutes(yearMinutes)} focused
          </p>
        </div>

        <div className="mt-4 overflow-x-auto pb-2" role="img" aria-label={`Focus heatmap for the last year. ${activeDays} active days, ${formatMinutes(yearMinutes)} focused.`}>
          <div className="min-w-max">
            <div className="mb-1 flex gap-[2px]">
              {monthLabels.map((label, index) => (
                <div
                  key={index}
                  className="w-[10px] overflow-visible whitespace-nowrap text-[9px] font-bold uppercase text-[var(--foreground)] opacity-40"
                >
                  {label}
                </div>
              ))}
            </div>
            <div
              className="grid gap-[2px]"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, 10px)`,
                gridTemplateRows: 'repeat(7, 10px)',
                gridAutoFlow: 'column',
              }}
            >
              {weeks.map((week, weekIndex) =>
                week.map((day, dayIndex) => (
                  <div
                    key={`${weekIndex}-${dayIndex}-${day.key}`}
                    title={`${day.date.toLocaleDateString([], {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      timeZone: 'UTC',
                    })}: ${formatMinutes(day.minutes)}`}
                    className="h-[10px] w-[10px] rounded-[2px]"
                    style={cellStyle(day.minutes)}
                  />
                )),
              )}
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-end gap-1 text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
          <span className="mr-1">Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className="h-2.5 w-2.5 rounded-[2px]"
              style={{
                backgroundColor: level === 0 ? 'var(--surface-secondary)' : 'var(--accent)',
                opacity: level === 0 ? 1 : 0.25 + level * 0.17,
              }}
            />
          ))}
          <span className="ml-1">More</span>
        </div>
        <p className="mt-2 text-right text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40 sm:hidden">
          Scroll to see the full year
        </p>
      </div>
    </section>
  );
}

function Insight({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-2 text-[var(--accent)]">
        {icon}
        <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
          {label}
        </p>
      </div>
      <p className="mt-2 text-lg font-black text-[var(--foreground)]">{value}</p>
      <p className="mt-1 text-[11px] text-[var(--foreground)] opacity-50">{detail}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[var(--surface-secondary)] p-3">
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
        {label}
      </p>
      <p className="mt-1 text-sm font-black text-[var(--foreground)]">{value}</p>
    </div>
  );
}
