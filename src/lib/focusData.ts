export type SessionRecord = {
  id?: string;
  minutes?: number;
  startedAt?: string;
  endedAt?: string;
  mode?: string;
  taskIds?: string[];
  taskTitles?: string[];
  manual?: boolean;
};

export type HistoryEntry = {
  date: string;
  pomosCount?: number;
  completedTasks?: unknown[];
  sessions?: SessionRecord[];
};

export type TaskRecord = {
  id: string;
  title: string;
  project?: string;
  scheduledDate?: string;
  completed?: boolean;
  reminderSent?: boolean;
};

export type RolloverTask = {
  scheduledDate?: string;
  completed?: boolean;
  reminderSent?: boolean;
};

export const FALLBACK_FOCUS_MINUTES = 25;

export const dayKey = (offset = 0) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const formatMinutes = (minutes: number) => {
  const rounded = Math.max(0, Math.round(minutes));
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (hours === 0) return `${rest} min`;
  return `${hours}h ${rest}m`;
};

export const focusMinutesFor = (
  entry: HistoryEntry | undefined,
  fallbackMinutes = FALLBACK_FOCUS_MINUTES,
) => {
  if (!entry) return 0;
  if (entry.sessions && entry.sessions.length > 0) {
    return entry.sessions.reduce((total, session) => {
      const minutes = Number(session.minutes);
      return total + (Number.isFinite(minutes) && minutes > 0 ? minutes : fallbackMinutes);
    }, 0);
  }
  return (entry.pomosCount ?? 0) * fallbackMinutes;
};

export const rollOverTasks = <T extends RolloverTask>(
  tasks: T[],
  today = dayKey(),
): T[] => {
  let changed = false;
  const rolled = tasks.map((task) => {
    if (!task.completed && task.scheduledDate && task.scheduledDate < today) {
      changed = true;
      return { ...task, scheduledDate: today, reminderSent: false };
    }
    return task;
  });

  return changed ? rolled : tasks;
};

export const loadHistory = (): HistoryEntry[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem('optima-history');
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to load history:', error);
    return [];
  }
};

export const loadFocusMinutes = (): number => {
  if (typeof window === 'undefined') return FALLBACK_FOCUS_MINUTES;

  try {
    const saved = localStorage.getItem('optima-settings');
    if (!saved) return FALLBACK_FOCUS_MINUTES;
    const parsed = JSON.parse(saved);
    const focus = Number(parsed?.focus);
    return Number.isFinite(focus) && focus > 0
      ? Math.min(180, Math.max(1, Math.round(focus)))
      : FALLBACK_FOCUS_MINUTES;
  } catch (error) {
    console.error('Failed to load focus settings:', error);
    return FALLBACK_FOCUS_MINUTES;
  }
};

export const loadTasks = (): TaskRecord[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem('optima-tasks');
    const parsed = saved ? JSON.parse(saved) : [];
    const tasks: TaskRecord[] = Array.isArray(parsed) ? parsed : [];
    const rolled = rollOverTasks(tasks);
    if (rolled !== tasks) {
      try {
        localStorage.setItem('optima-tasks', JSON.stringify(rolled));
      } catch (saveError) {
        console.error('Failed to save rolled-over tasks:', saveError);
      }
    }
    return rolled;
  } catch (error) {
    console.error('Failed to load tasks:', error);
    return [];
  }
};

export const loadJournalCount = (): number => {
  if (typeof window === 'undefined') return 0;

  try {
    const saved = localStorage.getItem('optima-journal');
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch (error) {
    console.error('Failed to count journal entries:', error);
    return 0;
  }
};

export const notifyTasksChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('optima:tasks-changed'));
  }
};

export const subscribeTasksChanged = (listener: () => void) => {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === 'optima-tasks') listener();
  };

  window.addEventListener('optima:tasks-changed', listener);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener('optima:tasks-changed', listener);
    window.removeEventListener('storage', handleStorage);
  };
};

export const getDayStats = (
  history: HistoryEntry[],
  date: string,
  fallbackMinutes = FALLBACK_FOCUS_MINUTES,
) => {
  const entry = history.find((item) => item.date === date);
  return {
    entry,
    minutes: focusMinutesFor(entry, fallbackMinutes),
    sessions: entry?.sessions?.length ?? entry?.pomosCount ?? 0,
    tasks: entry?.completedTasks?.length ?? 0,
  };
};
