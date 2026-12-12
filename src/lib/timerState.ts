export type SharedTimerMode = 'focus' | 'short' | 'long';

export type SharedTimerState = {
  active: boolean;
  mode: SharedTimerMode;
  celebrating: boolean;
  updatedAt: string;
};

const TIMER_STATE_KEY = 'optima-timer-state';

export const DEFAULT_TIMER_STATE: SharedTimerState = {
  active: false,
  mode: 'focus',
  celebrating: false,
  updatedAt: '',
};

export const loadTimerState = (): SharedTimerState => {
  if (typeof window === 'undefined') return DEFAULT_TIMER_STATE;

  try {
    const saved = localStorage.getItem(TIMER_STATE_KEY);
    if (!saved) return DEFAULT_TIMER_STATE;
    const parsed = JSON.parse(saved) as Partial<SharedTimerState>;
    return {
      active: Boolean(parsed.active),
      mode:
        parsed.mode === 'short' || parsed.mode === 'long' || parsed.mode === 'focus'
          ? parsed.mode
          : 'focus',
      celebrating: Boolean(parsed.celebrating),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch (error) {
    console.error('Failed to load timer state:', error);
    return DEFAULT_TIMER_STATE;
  }
};

export const publishTimerState = (state: SharedTimerState) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(TIMER_STATE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent<SharedTimerState>('optima:timer-state', { detail: state }));
  } catch (error) {
    console.error('Failed to publish timer state:', error);
  }
};
