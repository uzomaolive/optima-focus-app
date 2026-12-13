export const TIME_CAPSULE_DAYS = [7, 30, 90] as const;
export type TimeCapsuleDays = (typeof TIME_CAPSULE_DAYS)[number];

export type TimeCapsule = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  unlockAt: string;
  openedAt?: string;
};

const STORAGE_KEY = 'optima-time-capsules';

export const loadTimeCapsules = (): TimeCapsule[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (capsule): capsule is TimeCapsule =>
          Boolean(
            capsule &&
              typeof capsule.id === 'string' &&
              typeof capsule.title === 'string' &&
              typeof capsule.message === 'string' &&
              typeof capsule.createdAt === 'string' &&
              typeof capsule.unlockAt === 'string' &&
              !Number.isNaN(new Date(capsule.unlockAt).getTime()),
          ),
      )
      .map((capsule) => ({
        ...capsule,
        openedAt: typeof capsule.openedAt === 'string' ? capsule.openedAt : undefined,
      }))
      .sort((a, b) => a.unlockAt.localeCompare(b.unlockAt));
  } catch (error) {
    console.error('Failed to load time capsules:', error);
    return [];
  }
};

export const saveTimeCapsules = (capsules: TimeCapsule[]) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(capsules));
  } catch (error) {
    console.error('Failed to save time capsules:', error);
  }
};

export const isCapsuleReady = (capsule: TimeCapsule, now = Date.now()) =>
  new Date(capsule.unlockAt).getTime() <= now;

export const daysUntilCapsule = (capsule: TimeCapsule, now = Date.now()) =>
  Math.max(1, Math.ceil((new Date(capsule.unlockAt).getTime() - now) / 86_400_000));
