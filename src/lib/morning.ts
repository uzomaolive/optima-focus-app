import { dayKey } from '@/lib/focusData';

export type MorningPlan = {
  date: string;
  intention: string;
  taskIds: string[];
  savedAt: string;
};

const STORAGE_KEY = 'optima-morning';

export const loadMorningPlan = (): MorningPlan | null => {
  if (typeof window === 'undefined') return null;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<MorningPlan>;
    if (
      !parsed ||
      typeof parsed.date !== 'string' ||
      parsed.date !== dayKey() ||
      typeof parsed.intention !== 'string' ||
      !Array.isArray(parsed.taskIds) ||
      typeof parsed.savedAt !== 'string'
    ) {
      return null;
    }

    return {
      date: parsed.date,
      intention: parsed.intention,
      taskIds: parsed.taskIds.filter((id): id is string => typeof id === 'string').slice(0, 3),
      savedAt: parsed.savedAt,
    };
  } catch (error) {
    console.error('Failed to load the morning plan:', error);
    return null;
  }
};

export const saveMorningPlan = (plan: MorningPlan) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  } catch (error) {
    console.error('Failed to save the morning plan:', error);
  }
};

export const notifyMorningPlanChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('optima:morning-changed'));
  }
};
