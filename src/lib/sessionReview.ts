export type SessionReview = {
  id: string;
  endedAt: string;
  minutes: number;
  taskIds: string[];
  taskTitles: string[];
  source: 'completion' | 'restored';
};

const STORAGE_KEY = 'optima-pending-review';

export const loadPendingReview = (): SessionReview | null => {
  if (typeof window === 'undefined') return null;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<SessionReview>;
    if (
      !parsed ||
      typeof parsed.id !== 'string' ||
      typeof parsed.endedAt !== 'string' ||
      Number.isNaN(new Date(parsed.endedAt).getTime())
    ) {
      return null;
    }

    return {
      id: parsed.id,
      endedAt: parsed.endedAt,
      minutes: Number.isFinite(Number(parsed.minutes)) ? Number(parsed.minutes) : 0,
      taskIds: Array.isArray(parsed.taskIds) ? parsed.taskIds : [],
      taskTitles: Array.isArray(parsed.taskTitles) ? parsed.taskTitles : [],
      source: parsed.source === 'restored' ? 'restored' : 'completion',
    };
  } catch (error) {
    console.error('Failed to load the pending session review:', error);
    return null;
  }
};

export const savePendingReview = (review: SessionReview) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(review));
  } catch (error) {
    console.error('Failed to save the pending session review:', error);
  }
};

export const clearPendingReview = () => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear the pending session review:', error);
  }
};
