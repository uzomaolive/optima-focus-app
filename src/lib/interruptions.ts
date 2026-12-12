export type InterruptionType = 'pause' | 'skip' | 'tab_hidden';

export type InterruptionReason = 'phone' | 'meeting' | 'thought' | 'tired' | 'other' | null;

export type InterruptionEvent = {
  id: string;
  date: string;
  startedAt: string;
  type: InterruptionType;
  elapsedMinutes: number;
  durationMinutes?: number;
  reason: InterruptionReason;
  taskIds: string[];
  taskTitles: string[];
};

export const INTERRUPTION_REASONS = [
  { value: 'phone', label: 'Phone' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'thought', label: 'Thought' },
  { value: 'tired', label: 'Tired' },
  { value: 'other', label: 'Other' },
] as const;

export const reasonLabel = (reason: InterruptionReason) =>
  INTERRUPTION_REASONS.find((item) => item.value === reason)?.label ?? 'Not reported';

export const loadInterruptions = (): InterruptionEvent[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem('optima-interruptions');
    const parsed = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (event) =>
          event &&
          typeof event.id === 'string' &&
          typeof event.date === 'string' &&
          typeof event.startedAt === 'string',
      )
      .map((event) => ({
        ...event,
        type:
          event.type === 'pause' || event.type === 'skip' || event.type === 'tab_hidden'
            ? event.type
            : 'pause',
        elapsedMinutes: Number.isFinite(Number(event.elapsedMinutes))
          ? Number(event.elapsedMinutes)
          : 0,
        durationMinutes: Number.isFinite(Number(event.durationMinutes))
          ? Number(event.durationMinutes)
          : undefined,
        reason: INTERRUPTION_REASONS.some((item) => item.value === event.reason)
          ? event.reason
          : null,
        taskIds: Array.isArray(event.taskIds) ? event.taskIds : [],
        taskTitles: Array.isArray(event.taskTitles) ? event.taskTitles : [],
      }));
  } catch (error) {
    console.error('Failed to load interruptions:', error);
    return [];
  }
};

export const saveInterruptions = (events: InterruptionEvent[]) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem('optima-interruptions', JSON.stringify(events));
  } catch (error) {
    console.error('Failed to save interruptions:', error);
  }
};
