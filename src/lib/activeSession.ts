export type ActiveSessionMode = 'focus' | 'short' | 'long';

export type ActiveSession = {
  mode: ActiveSessionMode;
  startedAt: string;
  endsAt: string;
  taskIds: string[];
  taskTitles: string[];
  minutes: number;
};

const STORAGE_KEY = 'optima-active-session';

export const loadActiveSession = (): ActiveSession | null => {
  if (typeof window === 'undefined') return null;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<ActiveSession>;
    if (
      !parsed ||
      (parsed.mode !== 'focus' && parsed.mode !== 'short' && parsed.mode !== 'long') ||
      typeof parsed.startedAt !== 'string' ||
      typeof parsed.endsAt !== 'string' ||
      Number.isNaN(new Date(parsed.endsAt).getTime())
    ) {
      return null;
    }

    return {
      mode: parsed.mode,
      startedAt: parsed.startedAt,
      endsAt: parsed.endsAt,
      taskIds: Array.isArray(parsed.taskIds) ? parsed.taskIds : [],
      taskTitles: Array.isArray(parsed.taskTitles) ? parsed.taskTitles : [],
      minutes:
        Number.isFinite(Number(parsed.minutes)) && Number(parsed.minutes) > 0
          ? Number(parsed.minutes)
          : 25,
    };
  } catch (error) {
    console.error('Failed to load the active session:', error);
    return null;
  }
};

export const saveActiveSession = (session: ActiveSession) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch (error) {
    console.error('Failed to save the active session:', error);
  }
};

export const clearActiveSession = () => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear the active session:', error);
  }
};
