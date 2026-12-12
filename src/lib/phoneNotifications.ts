export type PhoneNotificationSettings = {
  enabled: boolean;
  topic: string;
  includeTasks: boolean;
};

export const DEFAULT_PHONE_NOTIFICATIONS: PhoneNotificationSettings = {
  enabled: false,
  topic: '',
  includeTasks: false,
};

const STORAGE_KEY = 'optima-phone-notifications';
const TOPIC_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
const SEQUENCE = 'session-end';

const appUrl = () => {
  if (typeof window === 'undefined') return 'https://uzomaolive.github.io/optima-focus-app/';
  return `${window.location.origin}${window.location.pathname}`;
};

export const generatePhoneTopic = () => {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return `optima-${Array.from(bytes, (byte) => byte.toString(36).padStart(2, '0')).join('')}`;
  }
  return `optima-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
};

export const loadPhoneNotifications = (): PhoneNotificationSettings => {
  if (typeof window === 'undefined') return DEFAULT_PHONE_NOTIFICATIONS;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_PHONE_NOTIFICATIONS;
    const parsed = JSON.parse(saved) as Partial<PhoneNotificationSettings>;
    return {
      enabled: Boolean(parsed.enabled),
      topic: typeof parsed.topic === 'string' ? parsed.topic : '',
      includeTasks: Boolean(parsed.includeTasks),
    };
  } catch (error) {
    console.error('Failed to load phone notification settings:', error);
    return DEFAULT_PHONE_NOTIFICATIONS;
  }
};

export const savePhoneNotifications = (settings: PhoneNotificationSettings) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save phone notification settings:', error);
  }
};

const topicPath = (settings: PhoneNotificationSettings) =>
  `https://ntfy.sh/${encodeURIComponent(settings.topic)}`;

export const schedulePhoneNotification = async (
  settings: PhoneNotificationSettings,
  payload: { at: Date; title: string; body: string },
) => {
  if (!settings.enabled || !TOPIC_PATTERN.test(settings.topic)) return false;

  try {
    const response = await fetch(`${topicPath(settings)}/${SEQUENCE}`, {
      method: 'POST',
      headers: {
        At: payload.at.toISOString(),
        Title: payload.title,
        Priority: 'high',
        Tags: 'alarm_clock',
        Click: appUrl(),
      },
      body: payload.body,
    });
    return response.ok;
  } catch (error) {
    console.error('Could not schedule the phone notification:', error);
    return false;
  }
};

export const cancelPhoneNotification = async (settings: PhoneNotificationSettings) => {
  if (!settings.topic) return;

  try {
    await fetch(`${topicPath(settings)}/${SEQUENCE}`, { method: 'DELETE' });
  } catch (error) {
    console.error('Could not cancel the phone notification:', error);
  }
};

export const sendTestPhoneNotification = async (settings: PhoneNotificationSettings) => {
  if (!settings.enabled || !TOPIC_PATTERN.test(settings.topic)) {
    return { ok: false, error: 'Enable notifications and set a topic first.' };
  }

  try {
    const response = await fetch(topicPath(settings), {
      method: 'POST',
      headers: {
        Title: 'Optima Focus',
        Priority: 'default',
        Tags: 'white_check_mark',
      },
      body: 'Phone notifications are working. Your next session reminder will arrive here.',
    });
    return response.ok
      ? { ok: true }
      : { ok: false, error: `ntfy returned ${response.status}.` };
  } catch (error) {
    console.error('Could not send the test notification:', error);
    return { ok: false, error: 'Could not reach ntfy.sh. Check your connection.' };
  }
};

export const buildPhoneMessage = (
  mode: 'focus' | 'short' | 'long',
  taskTitles: string[],
  includeTasks: boolean,
) => {
  if (mode !== 'focus') {
    return {
      title: 'Break complete',
      body: 'Break complete. Back to focus.',
    };
  }

  if (includeTasks && taskTitles.length > 0) {
    return {
      title: 'Focus complete',
      body: `Done: ${taskTitles.join(' + ')}. Take a break or start the next task.`,
    };
  }

  return {
    title: 'Focus complete',
    body: 'Your focus session is complete. Take a break or start the next task.',
  };
};
