'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, SkipForward, Settings as SettingsIcon, CheckCircle, Trash2, Plus, X, RotateCcw, Clock, Timer, Sparkles, BarChart2, Calendar, Edit2, Layout, Layers, Link2, ListChecks, GripVertical, Download, Upload, Check, Bell } from 'lucide-react';
import { motion, AnimatePresence, Reorder, useReducedMotion } from 'framer-motion';
import CompanionAvatar, {
  COMPANION_NAME,
  getCompanionLine,
} from '@/components/Companion';
import type { CompanionState } from '@/components/Companion';
import PhoneNotifications from '@/components/PhoneNotifications';
import MorningSetup from '@/components/MorningSetup';
import {
  dayKey,
  formatMinutes,
  loadTasks,
  notifyTasksChanged,
  rollOverTasks,
  subscribeTasksChanged,
} from '@/lib/focusData';
import { loadMorningPlan, saveMorningPlan } from '@/lib/morning';
import type { MorningPlan } from '@/lib/morning';
import { publishTimerState } from '@/lib/timerState';
import { clearActiveSession, loadActiveSession, saveActiveSession } from '@/lib/activeSession';
import {
  buildPhoneMessage,
  cancelPhoneNotification,
  loadPhoneNotifications,
  schedulePhoneNotification,
} from '@/lib/phoneNotifications';
import {
  clearPendingReview,
  loadPendingReview,
  savePendingReview,
} from '@/lib/sessionReview';
import type { SessionReview } from '@/lib/sessionReview';
import {
  INTERRUPTION_REASONS,
  loadInterruptions,
  saveInterruptions,
} from '@/lib/interruptions';
import type { InterruptionEvent, InterruptionReason, InterruptionType } from '@/lib/interruptions';
import { startAlarmSound, stopAlarmSound, unlockAlarmAudio } from '@/lib/alarm';

// iOS Safari does not expose the Notification API outside installed web apps,
// and some WebKit builds throw when constructing one. Feature detect and contain
// failures so a missing API never takes the whole app down.
const notificationsAvailable = () =>
  typeof window !== 'undefined' &&
  'Notification' in window &&
  typeof window.Notification !== 'undefined';

const showNotification = (title: string, body: string) => {
  if (!notificationsAvailable() || Notification.permission !== 'granted') return;

  try {
    new Notification(title, { body });
  } catch (error) {
    console.warn('Could not show notification:', error);
  }
};

type Mode = 'focus' | 'short' | 'long';
type RepeatType = 'none' | 'daily' | 'weekly' | 'specific';

interface TemplateTask {
  title: string;
  estPomos: number;
  project: string;
  priority: 'low' | 'medium' | 'high';
}

interface TaskTemplate {
  id: string;
  name: string;
  tasks: TemplateTask[];
}

interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

interface Task {
  id: string;
  title: string;
  estPomos: number;
  actPomos: number;
  completed: boolean;
  completedAt?: string;
  subtasks?: Subtask[];
  startTime?: string;
  endTime?: string;
  focusedMinutes?: number;
  scheduledDate?: string; // YYYY-MM-DD
  scheduledTime?: string; // HH:MM
  reminderSent?: boolean;
  project?: string;
  priority?: 'low' | 'medium' | 'high';
  repeatEnabled?: boolean;
  repeatType?: RepeatType;
  repeatDays?: number[];
}

interface SessionRecord {
  id: string;
  startedAt: string;
  endedAt: string;
  minutes: number;
  mode: Mode;
  taskIds: string[];
  taskTitles: string[];
  outcome?: SessionOutcome;
  manual?: boolean;
}

type SessionOutcome = 'continued' | 'next' | 'break' | 'pulled' | 'done';

const SESSION_OUTCOMES: { id: SessionOutcome; label: string }[] = [
  { id: 'continued', label: 'Kept going' },
  { id: 'next', label: 'Next task' },
  { id: 'break', label: 'Took a break' },
  { id: 'pulled', label: 'Pulled away' },
  { id: 'done', label: 'Done for now' },
];

const SESSION_OUTCOME_LABELS: Record<SessionOutcome, string> = {
  continued: 'Kept going',
  next: 'Next task',
  break: 'Took a break',
  pulled: 'Pulled away',
  done: 'Done for now',
};

type SessionRecap = {
  id: string;
  minutes: number;
  taskTitles: string[];
  endedAt: string;
};

interface DailyHistory {
  date: string; // YYYY-MM-DD
  pomosCount: number;
  completedTasks: { title: string; actPomos: number; estPomos: number; startTime?: string; endTime?: string; focusedMinutes?: number }[];
  sessions?: SessionRecord[];
}

const BACKUP_KEYS = [
  'optima-tasks',
  'optima-settings',
  'optima-history',
  'optima-task-templates',
  'optima-project-goals',
  'optima-darkMode',
  'optima-journal',
  'optima-interruptions',
  'optima-sound',
  'optima-decor',
  'optima-world',
  'optima-phone-notifications',
  'optima-achievements',
  'optima-morning',
  'optima-weekly-reviews',
  'optima-time-capsules',
  'optima-affirmations',
  'optima-planner',
] as const;

const MODES: Record<Mode, { color: string; label: string; bg: string }> = {
  focus: { color: '#ef4444', label: 'Focus', bg: '#fff' },
  short: { color: '#10b981', label: 'Short Break', bg: '#fff' },
  long: { color: '#3b82f6', label: 'Long Break', bg: '#fff' },
};

const WEEKDAY_OPTIONS = [
  { label: 'Sun', value: 0 },
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
];

const initializeTasks = (): Task[] => loadTasks() as Task[];

type Settings = {
  focus: number;
  short: number;
  long: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  alarmEnabled: boolean;
  alarmVolume: number;
  alarmVibrate: boolean;
};

type AlarmAlert = {
  id: number;
  title: string;
  message: string;
  taskTitles: string[];
};

type BrowserNotificationPermission = NotificationPermission | 'unsupported';

const DEFAULT_SETTINGS: Settings = {
  focus: 25,
  short: 5,
  long: 15,
  autoStartBreaks: false,
  autoStartFocus: false,
  alarmEnabled: true,
  alarmVolume: 0.7,
  alarmVibrate: true,
};

const initializeSettings = (): Settings => {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const saved = localStorage.getItem('optima-settings');
    if (!saved) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(saved);
    const clamp = (value: unknown, fallback: number) => {
      const number = Number(value);
      return Number.isFinite(number) ? Math.min(180, Math.max(1, Math.round(number))) : fallback;
    };
    const clampVolume = (value: unknown, fallback: number) => {
      const number = Number(value);
      return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : fallback;
    };
    return {
      focus: clamp(parsed?.focus, DEFAULT_SETTINGS.focus),
      short: clamp(parsed?.short, DEFAULT_SETTINGS.short),
      long: clamp(parsed?.long, DEFAULT_SETTINGS.long),
      autoStartBreaks: parsed?.autoStartBreaks === true,
      autoStartFocus: parsed?.autoStartFocus === true,
      alarmEnabled: parsed?.alarmEnabled !== false,
      alarmVolume: clampVolume(parsed?.alarmVolume, DEFAULT_SETTINGS.alarmVolume),
      alarmVibrate: parsed?.alarmVibrate !== false,
    };
  } catch (e) {
    console.error('Failed to load settings:', e);
    return DEFAULT_SETTINGS;
  }
};

const timeToMinutes = (value: string): number | null => {
  const parts = value.split(':');
  if (parts.length !== 2) return null;
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const initializeHistory = (): DailyHistory[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem('optima-history');
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load history:', e);
    return [];
  }
};

const initializeTemplates = (): TaskTemplate[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem('optima-task-templates');
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load templates:', e);
    return [];
  }
};

export default function Pomodoro() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_SETTINGS.focus * 60);
  const [isActive, setIsActive] = useState(false);
  const [timerRunId, setTimerRunId] = useState(0);
  const [mode, setMode] = useState<Mode>('focus');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [activeTaskIds, setActiveTaskIds] = useState<string[]>([]);
  const [expandedSubtaskTaskIds, setExpandedSubtaskTaskIds] = useState<string[]>([]);
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const reduceMotion = useReducedMotion();
  
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editEstPomos, setEditEstPomos] = useState(1);
  const [editScheduledDate, setEditScheduledDate] = useState('');
  const [editScheduledTime, setEditScheduledTime] = useState('');
  const [editRepeatEnabled, setEditRepeatEnabled] = useState(false);
  const [editRepeatType, setEditRepeatType] = useState<RepeatType>('none');
  const [editRepeatDays, setEditRepeatDays] = useState<number[]>([]);

  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [estPomos, setEstPomos] = useState(1);
  const [newScheduledDate, setNewScheduledDate] = useState('');
  const [newScheduledTime, setNewScheduledTime] = useState('');
  const [newRepeatEnabled, setNewRepeatEnabled] = useState(false);
  const [newRepeatType, setNewRepeatType] = useState<RepeatType>('none');
  const [newRepeatDays, setNewRepeatDays] = useState<number[]>([]);
  const [isLogTaskOpen, setIsLogTaskOpen] = useState(false);
  const [logTaskId, setLogTaskId] = useState('');
  const [logTaskTitle, setLogTaskTitle] = useState('');
  const [logTaskDate, setLogTaskDate] = useState('');
  const [logTaskStart, setLogTaskStart] = useState('');
  const [logTaskEnd, setLogTaskEnd] = useState('');
  const [logTaskError, setLogTaskError] = useState('');
  const [activeSection, setActiveSection] = useState<'focus' | 'schedule'>('focus');
  const [history, setHistory] = useState<DailyHistory[]>([]);
  const [interruptions, setInterruptions] = useState<InterruptionEvent[]>([]);
  const [pendingInterruptionId, setPendingInterruptionId] = useState<string | null>(null);
  const [companionCelebrating, setCompanionCelebrating] = useState(false);
  const [sessionReview, setSessionReview] = useState<SessionReview | null>(null);
  const [sessionRecap, setSessionRecap] = useState<SessionRecap | null>(null);
  const [morningPlan, setMorningPlan] = useState<MorningPlan | null>(null);
  const [alarmAlert, setAlarmAlert] = useState<AlarmAlert | null>(null);
  const [alarmRinging, setAlarmRinging] = useState(false);
  const [browserPermission, setBrowserPermission] = useState<BrowserNotificationPermission>(() =>
    notificationsAvailable() ? Notification.permission : 'unsupported',
  );

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const deadlineRef = useRef<number | null>(null);
  const reminderIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionStartedAtRef = useRef<string | null>(null);
  const draggingRef = useRef(false);
  const hiddenStartedAtRef = useRef<number | null>(null);
  const celebrationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const restoredRef = useRef(false);
  const taskDayRef = useRef(dayKey());
  const recordInterruptionRef = useRef<
    (type: InterruptionType, options?: { durationMinutes?: number }) => void
  >(() => {});
  const completeTimerRef = useRef<
    (
      completed?: boolean,
      source?: 'completion' | 'restored',
      endedAtOverride?: string,
    ) => void
  >(() => {});
  const startSessionRef = useRef<
    (
      sessionMode: Mode,
      taskIds: string[],
      seconds: number,
      freshStart?: boolean,
      force?: boolean,
    ) => void
  >(() => {});

  // Load saved data after hydration so the prerendered HTML matches the client.
  useEffect(() => {
    const storedSettings = initializeSettings();
    const loadedTasks = initializeTasks();
    const loadedPlan = loadMorningPlan();
    setSettings(storedSettings);
    setTasks(loadedTasks);
    setTemplates(initializeTemplates());
    setHistory(initializeHistory());
    setInterruptions(loadInterruptions());
    setMorningPlan(loadedPlan);
    if (loadedPlan) {
      setActiveTaskIds(
        loadedPlan.taskIds.filter(id =>
          loadedTasks.some(task => task.id === id && !task.completed),
        ),
      );
    }
    setTimeLeft(storedSettings.focus * 60);
    setHydrated(true);
  }, []);

  // Other views can add or edit tasks while this view stays mounted.
  useEffect(() => {
    const reloadTasks = () => {
      const nextTasks = initializeTasks();
      setTasks(prev =>
        JSON.stringify(prev) === JSON.stringify(nextTasks) ? prev : nextTasks,
      );
    };
    return subscribeTasksChanged(reloadTasks);
  }, []);

  // Journal edits to today's intention or priorities update Morning Setup.
  useEffect(() => {
    const reloadPlan = () => setMorningPlan(loadMorningPlan());
    window.addEventListener('optima:morning-changed', reloadPlan);
    return () => window.removeEventListener('optima:morning-changed', reloadPlan);
  }, []);

  // Roll unfinished scheduled tasks forward when the date changes.
  useEffect(() => {
    if (!hydrated) return;

    const checkDay = () => {
      const today = dayKey();
      if (taskDayRef.current === today) return;
      taskDayRef.current = today;
      setTasks(prev => {
        const rolled = rollOverTasks(prev, today);
        // Force a render so completed tasks from the previous day leave the list
        // even when no unfinished task needs to roll over.
        return rolled === prev ? [...prev] : rolled;
      });
    };

    checkDay();
    const interval = window.setInterval(checkDay, 60000);
    return () => window.clearInterval(interval);
  }, [hydrated]);

  // Request notification permissions on mount
  useEffect(() => {
    if (!notificationsAvailable() || Notification.permission !== 'default') return;

    try {
      Notification.requestPermission()
        ?.then(permission => setBrowserPermission(permission))
        .catch(() => {});
    } catch (error) {
      console.warn('Could not request notification permission:', error);
    }
  }, []);

  // Unlock the alarm audio on the first interaction so a restored timer can ring.
  useEffect(() => {
    const unlock = () => unlockAlarmAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Reminder Checker
  useEffect(() => {
    reminderIntervalRef.current = setInterval(() => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

      setTasks(prev => {
        let changed = false;
        const updated = prev.map(task => {
          if (!task.completed && task.scheduledDate === today && task.scheduledTime === currentTime && !task.reminderSent) {
            showNotification('Task Reminder', `Time for: ${task.title}`);
            changed = true;
            return { ...task, reminderSent: true };
          }
          return task;
        });
        return changed ? updated : prev;
      });
    }, 30000); // Check every 30 seconds

    return () => { if (reminderIntervalRef.current) clearInterval(reminderIntervalRef.current); };
  }, []);

  // Save tasks to localStorage and tell the other task views.
  useEffect(() => {
    if (!hydrated) return;
    try {
      const serialized = JSON.stringify(tasks);
      if (localStorage.getItem('optima-tasks') === serialized) return;
      localStorage.setItem('optima-tasks', serialized);
      notifyTasksChanged();
    } catch (e) {
      console.error('Failed to save tasks:', e);
    }
  }, [tasks, hydrated]);

  // Save settings to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('optima-settings', JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  }, [settings, hydrated]);

  // Save history to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('optima-history', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }, [history, hydrated]);

  // Save interruptions to localStorage
  useEffect(() => {
    if (!hydrated) return;
    saveInterruptions(interruptions);
  }, [interruptions, hydrated]);

  // Share the current timer mode with the room and companion.
  useEffect(() => {
    publishTimerState({
      active: isActive,
      mode,
      celebrating: companionCelebrating,
      updatedAt: new Date().toISOString(),
    });
  }, [isActive, mode, companionCelebrating]);

  useEffect(() => () => {
    if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
    stopAlarmSound();
  }, []);

  const updateHistory = useCallback((
    pomoInc: number = 0,
    completedTask?: Task,
    session?: SessionRecord,
    entryDateOverride?: string,
  ) => {
    const entryDate = entryDateOverride ?? (session
      ? new Date(session.endedAt).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]);
    setHistory(prev => {
      const existing = prev.find(h => h.date === entryDate);
      const taskData = completedTask ? { 
        title: completedTask.title, 
        actPomos: completedTask.actPomos, 
        estPomos: completedTask.estPomos,
        startTime: completedTask.startTime,
        endTime: completedTask.endTime,
        focusedMinutes: completedTask.focusedMinutes
      } : null;

      if (existing) {
        return prev.map(h => h.date === entryDate ? {
          ...h,
          pomosCount: h.pomosCount + pomoInc,
          completedTasks: taskData ? [...h.completedTasks, taskData] : h.completedTasks,
          sessions: session ? [...(h.sessions ?? []), session] : h.sessions
        } : h);
      } else {
        return [...prev, {
          date: entryDate,
          pomosCount: pomoInc,
          completedTasks: taskData ? [taskData] : [],
          sessions: session ? [session] : []
        }];
      }
    });
  }, []);

  // Restore a session that was running when the app was closed.
  useEffect(() => {
    if (!hydrated || restoredRef.current) return;
    restoredRef.current = true;

    const stored = loadActiveSession();
    if (!stored) {
      const pending = loadPendingReview();
      if (pending) {
        const age = Date.now() - new Date(pending.endedAt).getTime();
        if (
          pending.taskIds.length === 0 &&
          age >= 0 &&
          age <= 24 * 60 * 60 * 1000
        ) {
          setSessionReview(
            age > 60 * 1000 ? { ...pending, source: 'restored' } : pending,
          );
          setActiveTaskIds([]);
        } else {
          clearPendingReview();
        }
      }
      return;
    }

    const endsAtMs = new Date(stored.endsAt).getTime();
    const now = Date.now();

    if (endsAtMs > now) {
      deadlineRef.current = endsAtMs;
      setMode(stored.mode);
      setTimeLeft(Math.max(1, Math.ceil((endsAtMs - now) / 1000)));
      setActiveTaskIds(stored.taskIds);
      sessionStartedAtRef.current = stored.startedAt;
      setIsActive(true);
      return;
    }

    clearActiveSession();

    if (stored.mode !== 'focus') {
      setActiveTaskIds(stored.taskIds);
      setMode('focus');
      setTimeLeft(settings.focus * 60);
      setIsActive(false);
      return;
    }

    const session: SessionRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      startedAt: stored.startedAt,
      endedAt: stored.endsAt,
      minutes: stored.minutes,
      mode: 'focus',
      taskIds: stored.taskIds,
      taskTitles: stored.taskTitles,
    };

    updateHistory(1, undefined, session);
    setActiveTaskIds(stored.taskIds);
    if (stored.taskIds.length > 0) {
      setTasks(prev =>
        prev.map(t =>
          stored.taskIds.includes(t.id)
            ? { ...t, actPomos: t.actPomos + 1 }
            : t,
        ),
      );
    }

    if (
      stored.taskIds.length === 0 &&
      now - endsAtMs <= 24 * 60 * 60 * 1000
    ) {
      const review: SessionReview = {
        id: session.id,
        endedAt: stored.endsAt,
        minutes: stored.minutes,
        taskIds: stored.taskIds,
        taskTitles: stored.taskTitles,
        source: 'restored',
      };
      setSessionReview(review);
      savePendingReview(review);
    }

    setMode('short');
    setTimeLeft(settings.short * 60);
    setIsActive(false);
  }, [hydrated, settings, updateHistory]);

  const dismissSessionReview = () => {
    clearPendingReview();
    setSessionReview(null);
  };

  const dismissSessionRecap = () => setSessionRecap(null);

  const stopAlarm = () => {
    stopAlarmSound();
    setAlarmRinging(false);
    setAlarmAlert(null);
  };

  const testAlarm = () => {
    unlockAlarmAudio();
    startAlarmSound({
      volume: settings.alarmVolume,
      vibrate: settings.alarmVibrate,
      durationMs: 2400,
    });
    showNotification('Test alarm', 'Your timer alarm is working.');
  };

  const requestBrowserAlerts = async () => {
    if (!notificationsAvailable()) {
      setBrowserPermission('unsupported');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setBrowserPermission(permission);
    } catch (error) {
      console.warn('Could not request notification permission:', error);
    }
  };

  const handleSessionOutcome = (outcome: SessionOutcome) => {
    if (!sessionReview) return;

    setHistory(prev =>
      prev.map(day => ({
        ...day,
        sessions: day.sessions?.map(session =>
          session.id === sessionReview.id ? { ...session, outcome } : session,
        ),
      })),
    );
    dismissSessionReview();
  };

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const addDays = (dateString: string, days: number) => {
    const date = new Date(`${dateString}T00:00:00`);
    date.setDate(date.getDate() + days);
    return formatDate(date);
  };

  const getNextSpecificDayDate = (dateString: string, repeatDays: number[]) => {
    if (repeatDays.length === 0) return null;
    const date = new Date(`${dateString}T00:00:00`);
    for (let i = 1; i <= 7; i++) {
      const candidate = new Date(date);
      candidate.setDate(date.getDate() + i);
      if (repeatDays.includes(candidate.getDay())) {
        return formatDate(candidate);
      }
    }
    return null;
  };

  const getNextRecurringDate = (task: Task) => {
    if (!task.repeatEnabled || !task.repeatType || task.repeatType === 'none') return null;

    const today = formatDate(new Date());
    const baseDate = task.scheduledDate || today;

    if (task.repeatType === 'daily') {
      return addDays(baseDate, 1);
    }

    if (task.repeatType === 'weekly') {
      return addDays(baseDate, 7);
    }

    if (task.repeatType === 'specific') {
      return getNextSpecificDayDate(baseDate, task.repeatDays || []);
    }

    return null;
  };

  const getRepeatLabel = (task: Task) => {
    if (!task.repeatEnabled || !task.repeatType || task.repeatType === 'none') return null;
    if (task.repeatType === 'daily') return 'Daily';
    if (task.repeatType === 'weekly') return 'Weekly';
    const labels = WEEKDAY_OPTIONS
      .filter(day => (task.repeatDays || []).includes(day.value))
      .map(day => day.label)
      .join(', ');
    return labels ? labels : 'Specific days';
  };

  const buildNextRecurringTask = (task: Task): Task | null => {
    const nextDate = getNextRecurringDate(task);
    if (!nextDate) return null;

    const nextTaskId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
      ...task,
      id: nextTaskId,
      completed: false,
      completedAt: undefined,
      actPomos: 0,
      startTime: undefined,
      endTime: undefined,
      focusedMinutes: undefined,
      subtasks: task.subtasks?.map(subtask => ({
        ...subtask,
        id: `${nextTaskId}-${subtask.id}`,
        completed: false,
      })),
      scheduledDate: nextDate,
      reminderSent: false,
      repeatDays: task.repeatDays ? [...task.repeatDays] : [],
    };
  };

  const exportBackup = () => {
    try {
      const data: Record<string, unknown> = {};
      for (const key of BACKUP_KEYS) {
        const raw = localStorage.getItem(key);
        if (raw === null) continue;
        try {
          data[key] = JSON.parse(raw);
        } catch {
          data[key] = raw;
        }
      }

      const payload = {
        app: 'optima-focus',
        version: 1,
        exportedAt: new Date().toISOString(),
        data,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `optima-focus-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Could not export your data. Please try again.');
      console.error(error);
    }
  };

  const importBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result)) as {
          app?: string;
          data?: Record<string, unknown>;
        };

        if (payload.app !== 'optima-focus' || !payload.data || typeof payload.data !== 'object') {
          throw new Error('This is not an Optima Focus backup file.');
        }

        const keys = Object.keys(payload.data);
        if (keys.length === 0) {
          throw new Error('The backup does not contain any Optima Focus data.');
        }
        if (keys.some(key => !(BACKUP_KEYS as readonly string[]).includes(key))) {
          throw new Error('The backup contains unrecognized data.');
        }

        const tasks = payload.data['optima-tasks'];
        const history = payload.data['optima-history'];
        const settings = payload.data['optima-settings'];
        if (tasks !== undefined && !Array.isArray(tasks)) {
          throw new Error('The task data in this backup is invalid.');
        }
        if (history !== undefined && !Array.isArray(history)) {
          throw new Error('The history data in this backup is invalid.');
        }
        if (settings !== undefined && (typeof settings !== 'object' || settings === null)) {
          throw new Error('The settings data in this backup is invalid.');
        }
        const journal = payload.data['optima-journal'];
        if (journal !== undefined && !Array.isArray(journal)) {
          throw new Error('The journal data in this backup is invalid.');
        }
        const interruptionData = payload.data['optima-interruptions'];
        if (interruptionData !== undefined && !Array.isArray(interruptionData)) {
          throw new Error('The interruption data in this backup is invalid.');
        }
        const sound = payload.data['optima-sound'];
        if (sound !== undefined && (typeof sound !== 'object' || sound === null)) {
          throw new Error('The sound data in this backup is invalid.');
        }
        const decor = payload.data['optima-decor'];
        if (decor !== undefined && (typeof decor !== 'object' || decor === null)) {
          throw new Error('The room decor data in this backup is invalid.');
        }
        const world = payload.data['optima-world'];
        if (world !== undefined && (typeof world !== 'object' || world === null)) {
          throw new Error('The world data in this backup is invalid.');
        }
        const phoneNotifications = payload.data['optima-phone-notifications'];
        if (
          phoneNotifications !== undefined &&
          (typeof phoneNotifications !== 'object' || phoneNotifications === null)
        ) {
          throw new Error('The phone notification data in this backup is invalid.');
        }
        const achievements = payload.data['optima-achievements'];
        if (
          achievements !== undefined &&
          (typeof achievements !== 'object' || achievements === null)
        ) {
          throw new Error('The achievement data in this backup is invalid.');
        }
        const morningPlan = payload.data['optima-morning'];
        if (
          morningPlan !== undefined &&
          (typeof morningPlan !== 'object' || morningPlan === null)
        ) {
          throw new Error('The morning plan data in this backup is invalid.');
        }
        const weeklyReviews = payload.data['optima-weekly-reviews'];
        if (
          weeklyReviews !== undefined &&
          (typeof weeklyReviews !== 'object' || weeklyReviews === null)
        ) {
          throw new Error('The weekly review data in this backup is invalid.');
        }
        const timeCapsules = payload.data['optima-time-capsules'];
        if (
          timeCapsules !== undefined &&
          (typeof timeCapsules !== 'object' || timeCapsules === null)
        ) {
          throw new Error('The time capsule data in this backup is invalid.');
        }
        const affirmationFavourites = payload.data['optima-affirmations'];
        if (affirmationFavourites !== undefined && !Array.isArray(affirmationFavourites)) {
          throw new Error('The affirmation favourite data in this backup is invalid.');
        }
        const planner = payload.data['optima-planner'];
        if (
          planner !== undefined &&
          (typeof planner !== 'object' || planner === null || Array.isArray(planner))
        ) {
          throw new Error('The planner data in this backup is invalid.');
        }

        if (!confirm("Replace this device's data with the backup? This cannot be undone.")) return;

        for (const key of BACKUP_KEYS) {
          localStorage.removeItem(key);
        }
        for (const [key, value] of Object.entries(payload.data)) {
          localStorage.setItem(key, JSON.stringify(value));
        }
        window.location.reload();
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Could not import this file.');
        console.error(error);
      }
    };
    reader.readAsText(file);
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    setActiveTaskIds(prev => prev.filter(taskId => taskId !== id));
  };

  const toggleSubtaskExpanded = (taskId: string) => {
    setExpandedSubtaskTaskIds(prev =>
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId],
    );
  };

  const addSubtask = (taskId: string) => {
    const title = (subtaskDrafts[taskId] ?? '').trim();
    if (!title) return;

    setTasks(prev =>
      prev.map(task =>
        task.id === taskId
          ? {
              ...task,
              subtasks: [
                ...(task.subtasks ?? []),
                {
                  id: `${taskId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  title: title.slice(0, 120),
                  completed: false,
                },
              ],
            }
          : task,
      ),
    );
    setSubtaskDrafts(prev => ({ ...prev, [taskId]: '' }));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId
          ? {
              ...task,
              subtasks: (task.subtasks ?? []).map(subtask =>
                subtask.id === subtaskId
                  ? { ...subtask, completed: !subtask.completed }
                  : subtask,
              ),
            }
          : task,
      ),
    );
  };

  const removeSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId
          ? {
              ...task,
              subtasks: (task.subtasks ?? []).filter(
                subtask => subtask.id !== subtaskId,
              ),
            }
          : task,
      ),
    );
  };

  const handleReorder = (orderedVisibleIds: string[]) => {
    const visibleSet = new Set(orderedVisibleIds);
    setTasks(prev => {
      const byId = new Map(prev.map(task => [task.id, task]));
      const reordered = orderedVisibleIds
        .map(id => byId.get(id))
        .filter((task): task is Task => Boolean(task));
      let cursor = 0;
      return prev.map(task => (visibleSet.has(task.id) ? reordered[cursor++] : task));
    });
  };

  const toggleTaskLink = (id: string) => {
    if (isActive) return;
    const isLinked = activeTaskIds.includes(id);
    const nextIds = isLinked ? activeTaskIds.filter(taskId => taskId !== id) : [...activeTaskIds, id];

    setActiveTaskIds(nextIds);
    if (!isLinked) {
      setPendingInterruptionId(null);
      clearPendingReview();
      setSessionReview(null);
      setTasks(prev => prev.map(t => {
        if (t.id === id && !t.startTime) {
          return { ...t, startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        }
        return t;
      }));
    }
  };

  const moveLinkedTasksToTop = (linkedIds: string[] = activeTaskIds) => {
    if (linkedIds.length === 0) return;

    setTasks(prev => {
      const linked = prev.filter(task => linkedIds.includes(task.id));
      const rest = prev.filter(task => !linkedIds.includes(task.id));
      if (linked.length === 0) return prev;

      const next = [...linked, ...rest];
      return next.every((task, index) => task.id === prev[index]?.id) ? prev : next;
    });
  };

  const historyFocusForTask = (taskId: string) =>
    history.reduce((total, day) => {
      const linkedMinutes = (day.sessions ?? []).reduce((sum, session) => {
        if (!session.taskIds?.includes(taskId)) return sum;
        const minutes = Number(session.minutes);
        return sum + (Number.isFinite(minutes) && minutes > 0 ? minutes : 0);
      }, 0);
      return total + linkedMinutes;
    }, 0);

  const focusedMinutesForTask = (taskId: string) => {
    const currentMinutes =
      mode === 'focus' && activeTaskIds.includes(taskId)
        ? Math.max(0, Math.round(settings.focus - timeLeft / 60))
        : 0;

    return historyFocusForTask(taskId) + currentMinutes;
  };

  const toggleTaskComplete = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const isNowCompleted = !task.completed;
    const focusedMinutes = isNowCompleted ? focusedMinutesForTask(id) : 0;

    const updatedTask = {
      ...task,
      completed: isNowCompleted,
      completedAt: isNowCompleted ? new Date().toISOString() : undefined,
    };
    if (isNowCompleted && updatedTask.subtasks?.length) {
      updatedTask.subtasks = updatedTask.subtasks.map(subtask => ({
        ...subtask,
        completed: true,
      }));
    }
    if (isNowCompleted) {
      setActiveTaskIds(prev => prev.filter(taskId => taskId !== id));
      updatedTask.endTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (focusedMinutes > 0) updatedTask.focusedMinutes = focusedMinutes;
      const today = new Date().toISOString().split('T')[0];
      setHistory(prev => {
        const existing = prev.find(h => h.date === today);
        const taskData = { 
          title: updatedTask.title, 
          actPomos: updatedTask.actPomos, 
          estPomos: updatedTask.estPomos,
          startTime: updatedTask.startTime,
          endTime: updatedTask.endTime,
          focusedMinutes: updatedTask.focusedMinutes
        };
        if (existing) {
          return prev.map(h => h.date === today ? { ...h, completedTasks: [...h.completedTasks, taskData] } : h);
        } else {
          return [...prev, { date: today, pomosCount: 0, completedTasks: [taskData] }];
        }
      });

      if (task.repeatEnabled) {
        const nextTask = buildNextRecurringTask(task);
        if (nextTask) {
          setTasks(prev => {
            const duplicateExists = prev.some(t =>
              t.id !== task.id &&
              t.title === task.title &&
              t.scheduledDate === nextTask.scheduledDate &&
              t.repeatEnabled &&
              t.repeatType === task.repeatType
            );

            if (duplicateExists) {
              return prev.map(t => t.id === id ? updatedTask : t);
            }

            return [
              ...prev.map(t => t.id === id ? updatedTask : t),
              nextTask,
            ];
          });
          return;
        }
      }
    }
    setTasks(tasks.map(t => t.id === id ? updatedTask : t));
  };

  const openLogTask = () => {
    setLogTaskId('');
    setLogTaskTitle('');
    setLogTaskDate(dayKey());
    setLogTaskStart('');
    setLogTaskEnd('');
    setLogTaskError('');
    setIsLogTaskOpen(true);
  };

  const logPastTask = (event: React.FormEvent) => {
    event.preventDefault();
    setLogTaskError('');

    const existing = logTaskId
      ? tasks.find(task => task.id === logTaskId && !task.completed)
      : undefined;
    if (logTaskId && !existing) {
      setLogTaskError('That task is no longer available.');
      return;
    }

    const title = (existing?.title ?? logTaskTitle).trim();
    if (!title) {
      setLogTaskError('Add a task name.');
      return;
    }
    if (!logTaskDate) {
      setLogTaskError('Choose a date.');
      return;
    }
    if (logTaskDate > dayKey()) {
      setLogTaskError('Choose today or an earlier date.');
      return;
    }

    const startMinutes = timeToMinutes(logTaskStart);
    const endMinutes = timeToMinutes(logTaskEnd);
    if (startMinutes === null || endMinutes === null) {
      setLogTaskError('Add a start time and an end time.');
      return;
    }
    if (endMinutes <= startMinutes) {
      setLogTaskError('End time must be after start time.');
      return;
    }

    const minutes = endMinutes - startMinutes;
    const startedAtDate = new Date(`${logTaskDate}T${logTaskStart}:00`);
    const endedAtDate = new Date(`${logTaskDate}T${logTaskEnd}:00`);
    if (Number.isNaN(startedAtDate.getTime()) || Number.isNaN(endedAtDate.getTime())) {
      setLogTaskError('Those times could not be read. Try again.');
      return;
    }

    const startedAt = startedAtDate.toISOString();
    const endedAt = endedAtDate.toISOString();
    const taskId = existing?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const focusedMinutes = (existing ? historyFocusForTask(existing.id) : 0) + minutes;
    const completedTask: Task = existing
      ? {
        ...existing,
        completed: true,
        completedAt: endedAt,
        startTime: logTaskStart,
        endTime: logTaskEnd,
        focusedMinutes,
        actPomos: existing.actPomos + 1,
        subtasks: existing.subtasks?.map(subtask => ({ ...subtask, completed: true })),
      }
      : {
        id: taskId,
        title,
        estPomos: 1,
        actPomos: 1,
        completed: true,
        completedAt: endedAt,
        startTime: logTaskStart,
        endTime: logTaskEnd,
        focusedMinutes,
        scheduledDate: logTaskDate,
        scheduledTime: logTaskStart,
      };

    const session: SessionRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      startedAt,
      endedAt,
      minutes,
      mode: 'focus',
      taskIds: [taskId],
      taskTitles: [title],
      manual: true,
    };

    updateHistory(1, completedTask, session, logTaskDate);

    if (existing) {
      setActiveTaskIds(prev => prev.filter(id => id !== existing.id));
      const nextTask = buildNextRecurringTask(existing);
      setTasks(prev => {
        const updated = prev.map(task => task.id === existing.id ? completedTask : task);
        if (!nextTask) return updated;

        const duplicateExists = prev.some(task =>
          task.id !== existing.id &&
          task.title === existing.title &&
          task.scheduledDate === nextTask.scheduledDate &&
          task.repeatEnabled &&
          task.repeatType === existing.repeatType
        );
        return duplicateExists ? updated : [...updated, nextTask];
      });
    } else {
      setTasks(prev => [...prev, completedTask]);
    }

    setIsLogTaskOpen(false);
    setLogTaskError('');
  };

  const applyTemplate = (template: TaskTemplate) => {
    const today = new Date().toISOString().split('T')[0];
    
    const newTasks: Task[] = template.tasks.map((t, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      title: t.title,
      estPomos: t.estPomos,
      actPomos: 0,
      completed: false,
      scheduledDate: today,
      scheduledTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      project: t.project,
      priority: t.priority,
    }));

    setTasks(prev => [...prev, ...newTasks]);
    setIsTemplatesOpen(false);
    if (activeTaskIds.length === 0 && newTasks.length > 0) setActiveTaskIds([newTasks[0].id]);
  };

  const saveTaskEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTaskId) return;
    setTasks(prev => prev.map(t => t.id === editingTaskId ? { 
      ...t, 
      title: editTitle, 
      estPomos: editEstPomos,
      scheduledDate: editScheduledDate,
      scheduledTime: editScheduledTime,
      repeatEnabled: editRepeatEnabled,
      repeatType: editRepeatEnabled ? editRepeatType : 'none',
      repeatDays: editRepeatEnabled && editRepeatType === 'specific' ? editRepeatDays : [],
      reminderSent: false // Reset reminder sent status on edit
    } : t));
    setEditingTaskId(null);
  };

  const openAddTask = () => {
    setNewScheduledDate(dayKey());
    setIsAdding(true);
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditEstPomos(task.estPomos);
    setEditScheduledDate(task.scheduledDate || '');
    setEditScheduledTime(task.scheduledTime || '');
    setEditRepeatEnabled(Boolean(task.repeatEnabled));
    setEditRepeatType(task.repeatType || 'none');
    setEditRepeatDays(task.repeatDays || []);
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: Task = { 
      id: Date.now().toString(), 
      title: newTaskTitle, 
      estPomos, 
      actPomos: 0, 
      completed: false,
      scheduledDate: newScheduledDate,
      scheduledTime: newScheduledTime,
      repeatEnabled: newRepeatEnabled,
      repeatType: newRepeatEnabled ? newRepeatType : 'none',
      repeatDays: newRepeatEnabled && newRepeatType === 'specific' ? newRepeatDays : [],
      reminderSent: false
    };
    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
    setEstPomos(1);
    setNewScheduledDate('');
    setNewScheduledTime('');
    setNewRepeatEnabled(false);
    setNewRepeatType('none');
    setNewRepeatDays([]);
    setIsAdding(false);
    if (activeTaskIds.length === 0) setActiveTaskIds([newTask.id]);
  };


  // Sync Color & Title
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', MODES[mode].color);
    document.documentElement.style.setProperty('--accent-soft', `${MODES[mode].color}1a`);
    const activeTasks = tasks.filter(t => activeTaskIds.includes(t.id));
    const activeLabel = activeTasks.length > 0
      ? `${activeTasks[0].title}${activeTasks.length > 1 ? ` +${activeTasks.length - 1}` : ''}`
      : MODES[mode].label;
    document.title = `${formatTime(timeLeft)} • ${activeLabel}`;
  }, [mode, timeLeft, activeTaskIds, tasks]);

  // Timer Logic
  // Derive the countdown from a wall-clock deadline. A sleep or a suspended
  // tab delays the next tick, but the tick then catches up instead of
  // resuming from a stale counter.
  useEffect(() => {
    if (!isActive) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const tick = () => {
      const deadline = deadlineRef.current;
      if (deadline === null) return;

      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimeLeft(remaining);

      if (remaining > 0) return;

      deadlineRef.current = null;
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      const overdueMs = Date.now() - deadline;
      completeTimerRef.current(
        true,
        overdueMs > 5000 ? 'restored' : 'completion',
        new Date(deadline).toISOString(),
      );
    };

    tick();
    timerRef.current = setInterval(tick, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isActive, timerRunId]);

  const handleTimerComplete = (
    completed: boolean = true,
    source: 'completion' | 'restored' = 'completion',
    endedAtOverride?: string,
  ) => {
    setIsActive(false);
    deadlineRef.current = null;
    clearActiveSession();

    if (mode === 'focus' && completed) {
      const endedAt = endedAtOverride ?? new Date().toISOString();
      const linked = tasks.filter(t => activeTaskIds.includes(t.id));
      const session: SessionRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        startedAt: sessionStartedAtRef.current ?? endedAt,
        endedAt,
        minutes: Math.max(1, Math.round(settings.focus)),
        mode: 'focus',
        taskIds: linked.map(t => t.id),
        taskTitles: linked.map(t => t.title),
      };

      updateHistory(1, undefined, session);
      if (linked.length > 0) {
        setTasks(prev => prev.map(t => activeTaskIds.includes(t.id) ? { ...t, actPomos: t.actPomos + 1 } : t));
      }

      setSessionRecap({
        id: session.id,
        minutes: session.minutes,
        taskTitles: session.taskTitles,
        endedAt,
      });

      if (linked.length === 0) {
        const reviewSource =
          hiddenStartedAtRef.current !== null ? 'restored' : source;
        const review: SessionReview = {
          id: session.id,
          endedAt,
          minutes: session.minutes,
          taskIds: session.taskIds,
          taskTitles: session.taskTitles,
          source: reviewSource,
        };
        setSessionReview(review);
        savePendingReview(review);
      }
      setPendingInterruptionId(null);

      setCompanionCelebrating(true);
      if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = setTimeout(() => setCompanionCelebrating(false), 5000);
    }

    const nextMode = mode === 'focus' ? 'short' : 'focus';
    const shouldAutoStart =
      completed &&
      source === 'completion' &&
      !isSettingsOpen &&
      typeof document !== 'undefined' &&
      document.visibilityState === 'visible' &&
      (mode === 'focus' ? settings.autoStartBreaks : settings.autoStartFocus);

    resetTimer(nextMode, completed);

    if (shouldAutoStart) {
      startSessionRef.current(nextMode, activeTaskIds, settings[nextMode] * 60, true, true);
    }

    if (completed) {
      const isFocus = mode === 'focus';
      const linkedTitles = isFocus
        ? tasks.filter(t => activeTaskIds.includes(t.id)).map(t => t.title)
        : [];
      const title = isFocus ? 'Focus complete' : 'Break complete';
      const message = isFocus ? 'Break time!' : 'Back to focus!';

      if (settings.alarmEnabled) {
        setAlarmAlert({ id: Date.now(), title, message, taskTitles: linkedTitles });
        setAlarmRinging(true);
        startAlarmSound({
          volume: settings.alarmVolume,
          vibrate: settings.alarmVibrate,
          onFinished: () => setAlarmRinging(false),
        });
      }

      const phone = loadPhoneNotifications();
      if (!phone.enabled) {
        const notificationBody =
          isFocus && linkedTitles.length > 0
            ? `Done: ${linkedTitles.join(' + ')}. Break time!`
            : message;
        showNotification(title, notificationBody);
      }
    }
  };

  const recordInterruption = (
    type: InterruptionType,
    options: { durationMinutes?: number } = {},
  ) => {
    if (mode !== 'focus') return;

    const elapsedSeconds = Math.max(
      0,
      settings.focus * 60 - timeLeft - (options.durationMinutes ?? 0) * 60,
    );
    const linked = tasks.filter(t => activeTaskIds.includes(t.id));
    const event: InterruptionEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString().slice(0, 10),
      startedAt: new Date().toISOString(),
      type,
      elapsedMinutes: Math.round((elapsedSeconds / 60) * 10) / 10,
      durationMinutes: options.durationMinutes,
      reason: null,
      taskIds: linked.map(t => t.id),
      taskTitles: linked.map(t => t.title),
    };

    setInterruptions(prev => [...prev, event]);
    setPendingInterruptionId(activeTaskIds.length === 0 ? event.id : null);
  };

  useEffect(() => {
    recordInterruptionRef.current = recordInterruption;
    completeTimerRef.current = handleTimerComplete;
  });

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (isActive && mode === 'focus' && hiddenStartedAtRef.current === null) {
          hiddenStartedAtRef.current = Date.now();
        }
        return;
      }

      const startedAt = hiddenStartedAtRef.current;
      hiddenStartedAtRef.current = null;

      if (startedAt && mode === 'focus' && isActive) {
        const duration = Date.now() - startedAt;
        if (duration >= 15000) {
          recordInterruptionRef.current('tab_hidden', {
            durationMinutes: Math.round(duration / 6000) / 10,
          });
        }
      }

      if (!isActive) return;

      const stored = loadActiveSession();
      if (!stored) return;

      const remaining = Math.ceil((new Date(stored.endsAt).getTime() - Date.now()) / 1000);
      if (remaining <= 0) {
        completeTimerRef.current(true, 'restored', stored.endsAt);
      } else {
        setTimeLeft(remaining);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isActive, mode]);

  const setPendingInterruptionReason = (reason: InterruptionReason) => {
    if (!pendingInterruptionId) return;

    setInterruptions(prev =>
      prev.map(event => (event.id === pendingInterruptionId ? { ...event, reason } : event)),
    );
    setPendingInterruptionId(null);
  };

  const dismissInterruptionPrompt = () => setPendingInterruptionId(null);

  const linkedTaskTitles = (taskIds: string[] = activeTaskIds) =>
    tasks.filter(t => taskIds.includes(t.id)).map(t => t.title);

  const persistActiveSession = (
    sessionMode: Mode,
    seconds: number,
    taskIds: string[] = activeTaskIds,
  ) => {
    const startedAt = sessionStartedAtRef.current ?? new Date().toISOString();
    const endsAtMs = Date.now() + seconds * 1000;
    sessionStartedAtRef.current = startedAt;
    deadlineRef.current = endsAtMs;
    saveActiveSession({
      mode: sessionMode,
      startedAt,
      endsAt: new Date(endsAtMs).toISOString(),
      taskIds: [...taskIds],
      taskTitles: linkedTaskTitles(taskIds),
      minutes: settings[sessionMode],
    });
  };

  const schedulePhoneReminder = (
    sessionMode: Mode,
    seconds: number,
    taskTitles: string[] = linkedTaskTitles(),
  ) => {
    const phone = loadPhoneNotifications();
    if (!phone.enabled) return;

    const message = buildPhoneMessage(sessionMode, taskTitles, phone.includeTasks);
    void schedulePhoneNotification(phone, {
      at: new Date(Date.now() + seconds * 1000),
      ...message,
    });
  };

  const cancelPhoneReminder = () => {
    const phone = loadPhoneNotifications();
    if (phone.enabled) void cancelPhoneNotification(phone);
  };

  const skipTimer = () => {
    clearActiveSession();
    cancelPhoneReminder();
    if (mode === 'focus') recordInterruption('skip');
    handleTimerComplete(false);
  };

  const startSession = (
    sessionMode: Mode,
    taskIds: string[],
    seconds: number,
    freshStart = false,
    force = false,
  ) => {
    if (isActive && !force) return;
    unlockAlarmAudio();
    if (freshStart) sessionStartedAtRef.current = null;

    setSessionRecap(null);
    setMode(sessionMode);
    setTimeLeft(seconds);
    moveLinkedTasksToTop(taskIds);
    setActiveTaskIds(taskIds);
    persistActiveSession(sessionMode, seconds, taskIds);
    schedulePhoneReminder(sessionMode, seconds, linkedTaskTitles(taskIds));
    setCompanionCelebrating(false);
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    setPendingInterruptionId(null);
    clearPendingReview();
    setSessionReview(null);
    setIsActive(true);
    setTimerRunId(run => run + 1);
  };

  useEffect(() => {
    startSessionRef.current = startSession;
  });

  const startMorningFocus = (taskIds: string[]) => {
    startSession('focus', taskIds, settings.focus * 60, true);
  };

  const toggleTimer = () => {
    if (isActive) {
      if (mode === 'focus') recordInterruption('pause');
      clearActiveSession();
      cancelPhoneReminder();
      deadlineRef.current = null;
      setIsActive(false);
      return;
    }

    startSession(mode, activeTaskIds, timeLeft);
  };

  const resetTimer = (newMode: Mode, keepReminder = false) => {
    setIsActive(false);
    deadlineRef.current = null;
    sessionStartedAtRef.current = null;
    clearActiveSession();
    if (!keepReminder) cancelPhoneReminder();
    setMode(newMode);
    setTimeLeft(settings[newMode] * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatElapsed = (minutes: number) =>
    minutes < 1 ? 'under a minute' : `${Math.round(minutes)} min`;

  const formatSessionTime = (iso?: string) => {
    if (!iso) return '--:--';
    const date = new Date(iso);
    return Number.isNaN(date.getTime())
      ? '--:--'
      : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const progress = 1 - (timeLeft / (settings[mode] * 60));
  const [displayMinutes, displaySeconds] = formatTime(timeLeft).split(':');
  const linkedTasks = tasks.filter(t => activeTaskIds.includes(t.id));
  const companionState: CompanionState = companionCelebrating
    ? 'celebrating'
    : isActive
      ? mode === 'focus'
        ? 'focusing'
        : 'break'
      : 'idle';
  const companionLine = getCompanionLine(
    companionState,
    linkedTasks.map(task => task.title),
  );
  const showQuickCheckIn = !isActive && activeTaskIds.length === 0;
  const pendingInterruption = interruptions.find(event => event.id === pendingInterruptionId);
  const interruptionMessage = pendingInterruption
    ? pendingInterruption.type === 'tab_hidden'
      ? `You were away for ${formatElapsed(pendingInterruption.durationMinutes ?? 0)}. What happened?`
      : pendingInterruption.type === 'skip'
        ? 'Session ended early. What got in the way?'
        : `Paused after ${formatElapsed(pendingInterruption.elapsedMinutes)}. What interrupted you?`
    : '';
  const reviewAgeMinutes = sessionReview
    ? Math.max(0, (Date.now() - new Date(sessionReview.endedAt).getTime()) / 60000)
    : 0;
  const reviewMessage = sessionReview
    ? sessionReview.source === 'restored' || reviewAgeMinutes >= 1
      ? `You were away for ${formatElapsed(reviewAgeMinutes)}. What happened?`
      : 'Session complete. What did you do next?'
    : '';
  const today = new Date().toISOString().split('T')[0];
  const loggableTasks = tasks.filter(task => !task.completed);
  const logStartMinutes = timeToMinutes(logTaskStart);
  const logEndMinutes = timeToMinutes(logTaskEnd);
  const logMinutes = logStartMinutes !== null && logEndMinutes !== null && logEndMinutes > logStartMinutes
    ? logEndMinutes - logStartMinutes
    : 0;
  const completedToday = (task: Task) =>
    Boolean(task.completedAt && task.completedAt.startsWith(today));
  const visibleTasks = [
    ...tasks.filter(t =>
      !t.completed &&
      (!t.scheduledDate || t.scheduledDate === today || activeTaskIds.includes(t.id))
    ),
    ...tasks.filter(t => t.completed && completedToday(t)),
  ];
  const visibleTaskIds = visibleTasks.map(t => t.id);
  const stackedTasks = visibleTasks.filter(task => activeTaskIds.includes(task.id));
  const hasFocusStack =
    stackedTasks.length > 1 &&
    visibleTasks
      .slice(0, stackedTasks.length)
      .every(task => activeTaskIds.includes(task.id));

  return (
    <div className="min-h-screen bg-[var(--background)] selection:bg-[var(--accent-soft)] selection:text-[var(--accent)] transition-colors duration-1000">
      <div className="max-w-xl mx-auto pt-10 px-4 pb-24 sm:pt-16 sm:px-6">
        {/* Navigation / Header */}
        <header className="flex flex-wrap justify-between items-center gap-3 mb-12">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--surface)] flex items-center justify-center shadow-sm border border-[var(--border)]">
              <Clock className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)]">Optima</h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveSection(activeSection === 'focus' ? 'schedule' : 'focus')}
              aria-label="Schedule"
              className={`flex items-center gap-2 p-2.5 rounded-xl transition-all shadow-sm ${
                activeSection === 'schedule' 
                  ? 'bg-[var(--accent)] text-white' 
                  : 'bg-[var(--surface)] text-gray-500 dark:text-[var(--foreground)] opacity-50 border border-[var(--border)]'
              }`}
            >
              <Calendar className="w-5 h-5" />
              <span className="hidden text-sm font-bold uppercase tracking-tight pr-1 sm:inline">Schedule</span>
            </button>
            <button 
              onClick={() => setIsHistoryOpen(true)}
              aria-label="Insights"
              className="p-2.5 rounded-xl hover:bg-indigo-100 dark:hover:bg-white/[0.05] transition-all text-gray-500 dark:text-[var(--foreground)] opacity-50 bg-[var(--surface)] border border-[var(--border)]"
            >
              <BarChart2 className="w-5 h-5" />
            </button>
            <PhoneNotifications />
            <button 
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Settings"
              className="p-2.5 rounded-xl hover:bg-indigo-100 dark:hover:bg-white/[0.05] transition-all text-gray-500 dark:text-[var(--foreground)] opacity-50 bg-[var(--surface)] border border-[var(--border)]"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </header>

        {activeSection === 'focus' ? (
          <>
            {hydrated && !isActive && (
              <MorningSetup
                key={morningPlan?.savedAt ?? 'new'}
                tasks={visibleTasks}
                plan={morningPlan}
                onSave={(plan) => {
                  setMorningPlan(plan);
                  saveMorningPlan(plan);
                  setActiveTaskIds(plan.taskIds);
                }}
                onStart={startMorningFocus}
              />
            )}

            {/* Floating Timer Card */}
            <motion.div 
              layout
              className="timer-card rounded-[1.5rem] p-5 mb-12 relative overflow-hidden text-center sm:rounded-[2rem] sm:p-10"
            >
              {/* Progress bar background */}
          <div className="absolute top-0 left-0 w-full h-1 bg-black/[0.02] dark:bg-white/[0.03]">
            <motion.div 
              initial={false}
              animate={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
              className="h-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)] transition-all duration-1000"
            />
          </div>

          <div className="mb-6 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--foreground)] opacity-60">
            {linkedTasks.length > 0 ? (
              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
            ) : (
              <Link2 className="w-3.5 h-3.5" />
            )}
            <span className="max-w-full truncate">
              {linkedTasks.length === 0
                ? 'No task selected'
                : `Selected: ${linkedTasks.length === 1
                  ? linkedTasks[0].title
                  : `${linkedTasks[0].title} +${linkedTasks.length - 1} more`}`}
            </span>
          </div>

          {sessionRecap && (
            <motion.div
              data-session-recap
              initial={reduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4 text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--accent)]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                      Session recap
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--foreground)]">
                      Session complete. Nice work.
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--foreground)] opacity-60">
                      {formatMinutes(sessionRecap.minutes)} focused
                      {' · '}
                      {sessionRecap.taskTitles.length > 0
                        ? sessionRecap.taskTitles.join(' + ')
                        : 'Unlinked focus'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissSessionRecap}
                  aria-label="Dismiss session recap"
                  className="text-[var(--foreground)] opacity-40 transition hover:opacity-80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {sessionReview && showQuickCheckIn && (
            <div className="mt-6 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4 text-left">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                    Quick check-in
                  </p>
                  <p className="mt-1 text-sm font-bold text-[var(--foreground)]">{reviewMessage}</p>
                  {sessionReview.taskTitles.length > 0 && (
                    <p className="mt-1 text-[11px] text-[var(--foreground)] opacity-60">
                      {sessionReview.taskTitles.join(' + ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={dismissSessionReview}
                  aria-label="Dismiss session check-in"
                  className="text-[var(--foreground)] opacity-40 transition hover:opacity-80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {SESSION_OUTCOMES.map(outcome => (
                  <button
                    key={outcome.id}
                    type="button"
                    onClick={() => handleSessionOutcome(outcome.id)}
                    className="rounded-lg bg-[var(--surface)] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-tight text-[var(--foreground)] opacity-70 transition hover:opacity-100"
                  >
                    {outcome.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={dismissSessionReview}
                className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40 transition hover:opacity-70"
              >
                Skip this check-in
              </button>
            </div>
          )}

          <div className="flex justify-center gap-1 sm:gap-1.5 mb-8 sm:mb-10 p-1 bg-[var(--surface-secondary)] rounded-2xl w-fit mx-auto border border-[var(--border)]">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => resetTimer(m)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all sm:px-6 sm:text-sm ${
                  mode === m 
                    ? 'bg-[var(--accent)] text-white shadow-sm' 
                    : 'text-[var(--foreground)] opacity-70 hover:opacity-100 hover:bg-[var(--surface)]'
                }`}
              >
                {MODES[m].label}
              </button>
            ))}
          </div>

          <h2 className="text-[clamp(4rem,20vw,9.5rem)] font-black text-[var(--foreground)] tabular-nums leading-none tracking-tighter mb-8 sm:mb-12">
            {displayMinutes}
            <span className={isActive ? 'timer-colon' : ''}>:</span>
            {displaySeconds}
          </h2>

          <div className="flex items-center justify-center gap-3 sm:gap-6">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggleTimer}
              className={`h-14 px-8 rounded-2xl text-lg font-bold transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 sm:h-16 sm:px-14 sm:text-xl ${
                isActive 
                  ? 'bg-[var(--foreground)] text-[var(--surface)]' 
                  : 'bg-[var(--accent)] text-white'
              }`}
            >
              {isActive ? 'Pause' : mode === 'focus' ? 'Start Focus' : 'Start Break'}
            </motion.button>
            
            {isActive && (
              <motion.button 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={skipTimer}
                aria-label="Skip session"
                className="w-14 h-14 rounded-2xl bg-[var(--surface-secondary)] flex items-center justify-center text-[var(--foreground)] opacity-70 hover:opacity-100 transition-colors sm:w-16 sm:h-16"
              >
                <SkipForward className="w-6 h-6 fill-current" />
              </motion.button>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3 text-left">
            <CompanionAvatar state={companionState} className="h-14 w-14 shrink-0" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                {COMPANION_NAME}
              </p>
              <p className="mt-0.5 text-xs font-bold text-[var(--foreground)]">
                {companionLine}
              </p>
            </div>
          </div>

          {pendingInterruption && showQuickCheckIn && (
            <div className="mt-6 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4 text-left">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                    Quick check-in
                  </p>
                  <p className="mt-1 text-sm font-bold text-[var(--foreground)]">{interruptionMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={dismissInterruptionPrompt}
                  aria-label="Dismiss check-in"
                  className="text-[var(--foreground)] opacity-40 transition hover:opacity-80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {INTERRUPTION_REASONS.map(reason => (
                  <button
                    key={reason.value}
                    type="button"
                    onClick={() => setPendingInterruptionReason(reason.value)}
                    className="rounded-lg bg-[var(--surface)] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-tight text-[var(--foreground)] opacity-70 transition hover:opacity-100"
                  >
                    {reason.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={dismissInterruptionPrompt}
                className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40 transition hover:opacity-70"
              >
                Skip this check-in
              </button>
            </div>
          )}
        </motion.div>

        {/* Task Section */}
        <section className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-lg font-bold text-[var(--foreground)]">Tasks</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={openLogTask}
                disabled={isActive}
                title={isActive ? 'Pause the timer to log a task' : undefined}
                aria-label="Log a past task"
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--accent)] transition enabled:hover:bg-[var(--accent-soft)] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Clock className="w-3.5 h-3.5" />
                Log past
              </button>
              <button
                type="button"
                onClick={() => { if(confirm('Clear tasks?')) { setTasks([]); setActiveTaskIds([]); } }}
                aria-label="Clear tasks"
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
          {isActive && (
            <p className="px-2 text-xs font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
              Pause the timer to change the selected tasks
            </p>
          )}

          <div className="space-y-2">
            {hasFocusStack && (
              <div className="flex items-center justify-between px-2">
                <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Focus stack
                </p>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  {stackedTasks.length} tasks
                </span>
              </div>
            )}

            <Reorder.Group as="div" axis="y" values={visibleTaskIds} onReorder={handleReorder} className="space-y-3">
            <AnimatePresence mode="popLayout">
              {visibleTasks.map((task) => (
                <Reorder.Item
                  as="div"
                  key={task.id}
                  value={task.id}
                  layout
                  drag={!task.completed}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileDrag={{ scale: 1.02, zIndex: 20 }}
                  onClick={() => {
                    if (draggingRef.current || editingTaskId === task.id) return;
                    toggleTaskLink(task.id);
                  }}
                  onDragStart={() => { draggingRef.current = true; }}
                  onDragEnd={() => {
                    window.setTimeout(() => { draggingRef.current = false; }, 0);
                  }}
                  className={`task-item flex flex-col p-5 rounded-3xl border shadow-sm cursor-pointer transition ${
                    activeTaskIds.includes(task.id)
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent)] shadow-md'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)]'
                  } ${task.completed ? 'opacity-50' : ''}`}
                >
                  {editingTaskId === task.id ? (
                    <form onSubmit={saveTaskEdit} className="space-y-4">
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full text-lg font-bold bg-transparent focus:outline-none text-[var(--foreground)] border-b border-[var(--border)] pb-2"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-70">Date</label>
                          <input
                            type="date"
                            value={editScheduledDate}
                            onChange={(e) => setEditScheduledDate(e.target.value)}
                            className="p-2.5 bg-[var(--surface-secondary)] rounded-xl font-bold text-[var(--foreground)]"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-70">Time</label>
                          <input
                            type="time"
                            value={editScheduledTime}
                            onChange={(e) => setEditScheduledTime(e.target.value)}
                            className="p-2.5 bg-[var(--surface-secondary)] rounded-xl font-bold text-[var(--foreground)]"
                          />
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--border)] p-3 bg-[var(--surface-secondary)] space-y-2">
                        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--foreground)] opacity-70">
                          <input
                            type="checkbox"
                            checked={editRepeatEnabled}
                            onChange={(e) => {
                              setEditRepeatEnabled(e.target.checked);
                              if (e.target.checked && editRepeatType === 'none') {
                                setEditRepeatType('daily');
                              }
                            }}
                          />
                          Repeat
                        </label>

                        {editRepeatEnabled && (
                          <>
                            <select
                              value={editRepeatType}
                              onChange={(e) => setEditRepeatType(e.target.value as RepeatType)}
                              className="w-full p-2.5 bg-[var(--surface)] rounded-xl font-bold text-[var(--foreground)]"
                            >
                              <option value="daily">Daily</option>
                              <option value="weekly">Weekly</option>
                              <option value="specific">Specific days</option>
                            </select>

                            {editRepeatType === 'specific' && (
                              <div className="flex flex-wrap gap-1">
                                {WEEKDAY_OPTIONS.map(day => {
                                  const selected = editRepeatDays.includes(day.value);
                                  return (
                                    <button
                                      key={day.value}
                                      type="button"
                                      onClick={() => {
                                        setEditRepeatDays(prev =>
                                          prev.includes(day.value)
                                            ? prev.filter(d => d !== day.value)
                                            : [...prev, day.value].sort((a, b) => a - b)
                                        );
                                      }}
                                      className={`px-2 py-1 rounded text-xs border transition ${
                                        selected
                                          ? 'bg-[var(--foreground)] text-[var(--surface)] border-[var(--foreground)]'
                                          : 'bg-[var(--surface)] text-[var(--foreground)] border-[var(--border)]'
                                      }`}
                                    >
                                      {day.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-4">
                          <label className="flex items-center gap-2">
                            <span className="font-bold text-xs uppercase tracking-widest text-[var(--foreground)] opacity-70">Est. Pomos</span>
                            <input
                              type="number"
                              min="1"
                              value={editEstPomos}
                              onChange={(e) => setEditEstPomos(parseInt(e.target.value))}
                              className="w-16 p-2 bg-[var(--surface-secondary)] rounded-xl font-bold text-center text-[var(--foreground)]"
                            />
                          </label>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setEditingTaskId(null)} className="px-4 py-2 font-bold text-[var(--foreground)] opacity-70">Cancel</button>
                          <button type="submit" className="px-6 py-2 bg-[var(--foreground)] text-[var(--surface)] rounded-xl font-bold">Save</button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-4">
                          <GripVertical
                            className={`w-4 h-4 flex-shrink-0 text-[var(--foreground)] ${
                              task.completed ? 'invisible' : 'cursor-grab opacity-30 active:cursor-grabbing'
                            }`}
                            aria-hidden="true"
                          />
                          <button 
                            type="button"
                            onClick={(e) => { e.stopPropagation(); toggleTaskComplete(task.id); }}
                            aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                              task.completed ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border)]'
                            }`}
                          >
                            {task.completed && <CheckCircle className="w-4 h-4" />}
                          </button>
                          
                          <div className="min-w-0 flex-1 flex flex-col">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`font-bold text-[var(--foreground)] ${task.completed ? 'line-through opacity-40' : ''}`}>
                                {task.title}
                              </span>
                              {task.completed && (
                                <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
                                  Completed
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                              {task.startTime && (
                                <span className="text-[10px] text-[var(--foreground)] opacity-50 uppercase font-bold tracking-tighter flex items-center gap-1">
                                  <Clock className="w-2.5 h-2.5" />
                                  {task.startTime} {task.endTime ? `to ${task.endTime}` : '(In progress)'}
                                </span>
                              )}
                              {task.focusedMinutes ? (
                                <span className="text-[10px] text-[var(--accent)] uppercase font-black tracking-widest flex items-center gap-1">
                                  <Timer className="w-2.5 h-2.5" />
                                  {formatMinutes(task.focusedMinutes)} focused
                                </span>
                              ) : null}
                            {task.scheduledDate && (
                              <span className="text-[10px] text-[var(--accent)] uppercase font-black tracking-widest flex items-center gap-1">
                                <Calendar className="w-2.5 h-2.5" />
                                {task.scheduledDate} {task.scheduledTime && `@ ${task.scheduledTime}`}
                              </span>
                            )}
                            {getRepeatLabel(task) && (
                              <span className="text-[10px] text-blue-600 dark:text-blue-300 uppercase font-black tracking-widest">
                                Repeat: {getRepeatLabel(task)}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleSubtaskExpanded(task.id);
                              }}
                              aria-expanded={expandedSubtaskTaskIds.includes(task.id)}
                              className="flex items-center gap-1 text-[10px] uppercase font-black tracking-widest text-[var(--accent)] opacity-80 transition hover:opacity-100"
                            >
                              <ListChecks className="h-2.5 w-2.5" aria-hidden="true" />
                              {task.subtasks && task.subtasks.length > 0
                                ? `${task.subtasks.filter(subtask => subtask.completed).length}/${task.subtasks.length} steps`
                                : 'Add steps'}
                            </button>
                          </div>
                        </div>

                        <div className="flex basis-full flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] pt-3 sm:basis-auto sm:border-0 sm:pt-0">
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleTaskLink(task.id); }}
                            disabled={isActive}
                            aria-label={activeTaskIds.includes(task.id) ? 'Deselect task' : 'Select task'}
                            aria-pressed={activeTaskIds.includes(task.id)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-tight transition ${
                              activeTaskIds.includes(task.id)
                                ? 'bg-[var(--accent)] text-white'
                                : 'bg-[var(--surface)] text-[var(--foreground)] opacity-60 hover:opacity-100'
                            } ${isActive ? 'cursor-not-allowed opacity-30' : ''}`}
                          >
                            {activeTaskIds.includes(task.id) ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Link2 className="w-3.5 h-3.5" />
                            )}
                            <span>{activeTaskIds.includes(task.id) ? 'Selected' : 'Select'}</span>
                          </button>
                          <span className="text-sm font-bold text-[var(--foreground)] opacity-70 font-mono">
                            {task.actPomos}/{task.estPomos}
                          </span>
                          <button 
                            onClick={(e) => { e.stopPropagation(); startEditing(task); }}
                            className="p-1.5 hover:bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 rounded-lg transition-all"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-500/10 text-red-400 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {expandedSubtaskTaskIds.includes(task.id) && (
                        <div
                          className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                              Steps
                            </p>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                              {(task.subtasks ?? []).filter(subtask => subtask.completed).length}/
                              {(task.subtasks ?? []).length}
                            </span>
                          </div>

                          {(task.subtasks?.length ?? 0) > 0 && (
                            <div className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--border)]">
                              <div
                                className="h-full rounded-full bg-[var(--accent)] transition-all"
                                style={{
                                  width: `${((task.subtasks ?? []).filter(subtask => subtask.completed).length / (task.subtasks?.length ?? 1)) * 100}%`,
                                }}
                              />
                            </div>
                          )}

                          <div className="mt-2 space-y-1.5">
                            {(task.subtasks ?? []).length === 0 ? (
                              <p className="text-xs text-[var(--foreground)] opacity-50">
                                No steps yet. Add the first one.
                              </p>
                            ) : (
                              (task.subtasks ?? []).map(subtask => (
                                <div key={subtask.id} className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      toggleSubtask(task.id, subtask.id);
                                    }}
                                    aria-label={subtask.completed ? 'Mark step incomplete' : 'Mark step complete'}
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition ${
                                      subtask.completed
                                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                                        : 'border-[var(--border)]'
                                    }`}
                                  >
                                    {subtask.completed && <Check className="h-2.5 w-2.5" />}
                                  </button>
                                  <span
                                    className={`min-w-0 flex-1 text-xs font-medium text-[var(--foreground)] ${
                                      subtask.completed ? 'line-through opacity-40' : ''
                                    }`}
                                  >
                                    {subtask.title}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      removeSubtask(task.id, subtask.id);
                                    }}
                                    aria-label="Remove step"
                                    className="text-[var(--foreground)] opacity-30 transition hover:text-red-500 hover:opacity-100"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>

                          <form
                            onSubmit={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              addSubtask(task.id);
                            }}
                            className="mt-3 flex gap-2"
                          >
                            <input
                              type="text"
                              value={subtaskDrafts[task.id] ?? ''}
                              onChange={(event) =>
                                setSubtaskDrafts(prev => ({
                                  ...prev,
                                  [task.id]: event.target.value,
                                }))
                              }
                              onClick={(event) => event.stopPropagation()}
                              placeholder="Add a step"
                              maxLength={120}
                              className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
                            />
                            <button
                              type="submit"
                              aria-label="Add step"
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-white transition hover:shadow-md"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </form>
                        </div>
                      )}
                    </>
                  )}
                </Reorder.Item>
              ))}
            </AnimatePresence>
            </Reorder.Group>
          </div>

            <div className="flex gap-3">
              {!isAdding ? (
                <>
                  <button
                    onClick={openAddTask}
                    className="flex-1 py-5 rounded-3xl border-2 border-solid border-indigo-500 dark:border-zinc-700 flex items-center justify-center gap-2 font-bold text-indigo-600 dark:text-zinc-300 hover:text-indigo-700 dark:hover:text-zinc-200 hover:bg-[var(--surface-secondary)]/50 transition-all"
                  >
                    <Plus className="w-5 h-5" /> Add Task
                  </button>
                  {templates.length > 0 && (
                    <button
                      onClick={() => setIsTemplatesOpen(true)}
                      className="px-6 py-5 rounded-3xl border-2 border-dashed border-[var(--border)] flex items-center justify-center gap-2 font-bold text-[var(--foreground)] opacity-70 hover:opacity-100 hover:bg-[var(--surface-secondary)]/50 transition-all"
                    >
                      <Layout className="w-5 h-5" /> Templates
                    </button>
                  )}
                </>
              ) : (
                <motion.form 
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onSubmit={addTask} 
                  className="w-full bg-[var(--surface)] rounded-3xl p-6 border border-[var(--border)] shadow-xl"
                >
                <input
                  autoFocus
                  type="text"
                  placeholder="Task name"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full text-xl font-bold bg-transparent mb-4 focus:outline-none placeholder:text-[var(--foreground)] opacity-50 dark:placeholder:text-zinc-500 text-[var(--foreground)]"
                />
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-70 tracking-widest">Schedule Date</label>
                    <input
                      type="date"
                      value={newScheduledDate}
                      onChange={(e) => setNewScheduledDate(e.target.value)}
                      className="p-3 bg-[var(--surface-secondary)] rounded-xl font-bold text-[var(--foreground)]"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-70 tracking-widest">Schedule Time</label>
                    <input
                      type="time"
                      value={newScheduledTime}
                      onChange={(e) => setNewScheduledTime(e.target.value)}
                      className="p-3 bg-[var(--surface-secondary)] rounded-xl font-bold text-[var(--foreground)]"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] p-3 bg-[var(--surface-secondary)] mb-6 space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase text-[var(--foreground)] opacity-70 tracking-widest">
                    <input
                      type="checkbox"
                      checked={newRepeatEnabled}
                      onChange={(e) => {
                        setNewRepeatEnabled(e.target.checked);
                        if (e.target.checked && newRepeatType === 'none') {
                          setNewRepeatType('daily');
                        }
                      }}
                    />
                    Repeat
                  </label>

                  {newRepeatEnabled && (
                    <>
                      <select
                        value={newRepeatType}
                        onChange={(e) => setNewRepeatType(e.target.value as RepeatType)}
                        className="w-full p-3 bg-[var(--surface)] rounded-xl font-bold text-[var(--foreground)]"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="specific">Specific days</option>
                      </select>

                      {newRepeatType === 'specific' && (
                        <div className="flex flex-wrap gap-1">
                          {WEEKDAY_OPTIONS.map(day => {
                            const selected = newRepeatDays.includes(day.value);
                            return (
                              <button
                                key={day.value}
                                type="button"
                                onClick={() => {
                                  setNewRepeatDays(prev =>
                                    prev.includes(day.value)
                                      ? prev.filter(d => d !== day.value)
                                      : [...prev, day.value].sort((a, b) => a - b)
                                  );
                                }}
                                className={`px-2 py-1 rounded text-xs border transition ${
                                  selected
                                    ? 'bg-[var(--foreground)] text-[var(--surface)] border-[var(--foreground)]'
                                    : 'bg-[var(--surface)] text-[var(--foreground)] border-[var(--border)]'
                                }`}
                              >
                                {day.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <label className="flex items-center gap-2">
                    <span className="font-bold text-xs uppercase tracking-widest text-[var(--foreground)] opacity-70">Est. Pomos</span>
                    <input
                      type="number"
                      min="1"
                      value={estPomos}
                      onChange={(e) => setEstPomos(parseInt(e.target.value))}
                      className="w-20 p-2.5 bg-[var(--surface-secondary)] rounded-xl font-bold text-center text-[var(--foreground)]"
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setNewRepeatEnabled(false);
                      setNewRepeatType('none');
                      setNewRepeatDays([]);
                    }}
                    className="px-6 py-2.5 font-bold text-[var(--foreground)] opacity-70"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-8 py-2.5 bg-[var(--foreground)] text-[var(--surface)] rounded-xl font-bold">Save</button>
                </div>
              </motion.form>
            )}
            </div>
        </section>
      </>
    ) : (
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-black text-[var(--foreground)] uppercase tracking-tighter italic">Weekly Planner</h2>
          <button 
            onClick={() => { if (isAdding) { setIsAdding(false); } else { openAddTask(); } }}
            className="flex items-center gap-2 px-6 py-2.5 bg-[var(--accent)] text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-[var(--accent)]/20"
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isAdding ? 'Close' : 'Quick Add'}
          </button>
        </div>

        {isAdding && (
          <motion.form 
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={addTask} 
            className="bg-[var(--surface)] rounded-3xl p-6 border border-[var(--border)] shadow-xl"
          >
            <input
              autoFocus
              type="text"
              placeholder="What needs to be done?"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full text-xl font-bold bg-transparent mb-4 focus:outline-none placeholder:text-[var(--foreground)] opacity-50 dark:placeholder:text-zinc-500 text-[var(--foreground)]"
            />
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-50 tracking-widest">Schedule Date</label>
                <input
                  type="date"
                  value={newScheduledDate}
                  onChange={(e) => setNewScheduledDate(e.target.value)}
                  className="p-3 bg-[var(--surface-secondary)] rounded-xl font-bold text-[var(--foreground)]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-50 tracking-widest">Schedule Time</label>
                <input
                  type="time"
                  value={newScheduledTime}
                  onChange={(e) => setNewScheduledTime(e.target.value)}
                  className="p-3 bg-[var(--surface-secondary)] rounded-xl font-bold text-[var(--foreground)]"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="font-bold text-xs uppercase tracking-widest text-[var(--foreground)] opacity-50">Est. Pomos</span>
              <input
                type="number"
                min="1"
                value={estPomos}
                onChange={(e) => setEstPomos(parseInt(e.target.value))}
                className="w-20 p-2.5 bg-[var(--surface-secondary)] rounded-xl font-bold text-center text-[var(--foreground)]"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setIsAdding(false)} className="px-6 py-2.5 font-bold text-[var(--foreground)] opacity-50">Cancel</button>
              <button type="submit" className="px-8 py-2.5 bg-[var(--foreground)] text-[var(--surface)] rounded-xl font-bold">Save Task</button>
            </div>
          </motion.form>
        )}

        {/* Group tasks by date */}
        {(() => {
          const sortedTasks = [...tasks].sort((a, b) => {
            if (!a.scheduledDate) return 1;
            if (!b.scheduledDate) return -1;
            return a.scheduledDate.localeCompare(b.scheduledDate);
          });

          const groups = sortedTasks.reduce((acc, task) => {
            const date = task.scheduledDate || 'Unscheduled';
            if (!acc[date]) acc[date] = [];
            acc[date].push(task);
            return acc;
          }, {} as Record<string, Task[]>);

          return Object.entries(groups).map(([date, items]) => (
            <div key={date} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-[var(--border)]" />
                <span className="text-xs font-black text-[var(--foreground)] opacity-50 uppercase tracking-[0.2em] px-2 bg-[var(--background)] relative z-10">
                  {date === 'Unscheduled' ? date : new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </span>
                <div className="h-px flex-1 bg-[var(--border)]" />
              </div>

              <div className="space-y-3">
                {items.map(task => (
                  <motion.div
                    key={task.id}
                    onClick={() => {
                      setActiveSection('focus');
                      if (!activeTaskIds.includes(task.id)) toggleTaskLink(task.id);
                    }}
                    className={`task-item p-5 rounded-3xl border flex items-center justify-between group cursor-pointer ${
                      activeTaskIds.includes(task.id)
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${task.completed ? 'bg-green-500' : 'bg-[var(--border)]'}`} />
                      <div className="flex flex-col">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-bold ${task.completed ? 'line-through opacity-40' : 'text-[var(--foreground)]'}`}>
                            {task.title}
                          </span>
                          {activeTaskIds.includes(task.id) && (
                            <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-white">
                              Selected
                            </span>
                          )}
                        </div>
                        {task.scheduledTime && (
                          <span className="text-[10px] font-black text-[var(--accent)] uppercase tracking-widest mt-0.5">
                            {task.scheduledTime}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); startEditing(task); }} className="text-[var(--foreground)] opacity-50 hover:text-zinc-600"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ));
        })()}

        {tasks.length === 0 && (
          <div className="text-center py-20 bg-[var(--surface)] rounded-[3rem] border-2 border-dashed border-[var(--border)]">
            <Calendar className="w-16 h-16 text-[var(--foreground)] opacity-20 mx-auto mb-4" />
            <p className="text-[var(--foreground)] opacity-40 font-bold">Your schedule is empty. Plan your success!</p>
          </div>
        )}
      </motion.section>
    )}
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsSettingsOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-lg font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">Settings</h3>
                <button onClick={() => setIsSettingsOpen(false)}><X className="w-5 h-5" /></button>
              </div>

              <div className="space-y-8 mb-10">
                <div className="grid grid-cols-3 gap-4">
                  {(['focus', 'short', 'long'] as const).map(type => (
                    <div key={type} className="space-y-2">
                      <label className="block text-[10px] font-black text-[var(--foreground)] opacity-70 uppercase tracking-tighter capitalize">{type}</label>
                      <input
                        type="number"
                        value={settings[type]}
                        onChange={(e) => setSettings({...settings, [type]: parseInt(e.target.value)})}
                        className="w-full p-4 bg-[var(--surface-secondary)] rounded-2xl font-black text-center text-[var(--foreground)]"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-3 border-t border-[var(--border)] pt-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                    Auto-start
                  </p>
                  <label className="flex items-start gap-3 rounded-2xl bg-[var(--surface-secondary)] p-3">
                    <input
                      type="checkbox"
                      checked={settings.autoStartBreaks}
                      onChange={(e) => setSettings({ ...settings, autoStartBreaks: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span className="text-xs text-[var(--foreground)]">
                      Auto-start breaks
                      <span className="mt-0.5 block opacity-50">
                        Start a break as soon as focus ends.
                      </span>
                    </span>
                  </label>
                  <label className="flex items-start gap-3 rounded-2xl bg-[var(--surface-secondary)] p-3">
                    <input
                      type="checkbox"
                      checked={settings.autoStartFocus}
                      onChange={(e) => setSettings({ ...settings, autoStartFocus: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span className="text-xs text-[var(--foreground)]">
                      Auto-start focus
                      <span className="mt-0.5 block opacity-50">
                        Start focus as soon as a break ends.
                      </span>
                    </span>
                  </label>
                  <p className="px-1 text-[10px] leading-relaxed text-[var(--foreground)] opacity-50">
                    Auto-start runs while this tab is visible. It skips the recap and check-in pause.
                  </p>
                </div>

                <div className="space-y-3 border-t border-[var(--border)] pt-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                    Alarm
                  </p>
                  <label className="flex items-start gap-3 rounded-2xl bg-[var(--surface-secondary)] p-3">
                    <input
                      type="checkbox"
                      checked={settings.alarmEnabled}
                      onChange={(e) => setSettings({ ...settings, alarmEnabled: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span className="text-xs text-[var(--foreground)]">
                      Alarm when a timer ends
                      <span className="mt-0.5 block opacity-50">
                        Sound, vibration, and an in-app alert.
                      </span>
                    </span>
                  </label>

                  <div className="space-y-3 rounded-2xl bg-[var(--surface-secondary)] p-3">
                    <label className="block text-xs font-bold text-[var(--foreground)]">
                      Volume
                      <span className="mt-2 flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={Math.round(settings.alarmVolume * 100)}
                          onChange={(e) => setSettings({ ...settings, alarmVolume: Number(e.target.value) / 100 })}
                          disabled={!settings.alarmEnabled}
                          aria-label="Alarm volume"
                          className="w-full accent-[var(--accent)] disabled:opacity-40"
                        />
                        <span className="w-9 text-right font-black">{Math.round(settings.alarmVolume * 100)}%</span>
                      </span>
                    </label>

                    <label className="flex items-start gap-3 text-xs text-[var(--foreground)]">
                      <input
                        type="checkbox"
                        checked={settings.alarmVibrate}
                        onChange={(e) => setSettings({ ...settings, alarmVibrate: e.target.checked })}
                        disabled={!settings.alarmEnabled}
                        className="mt-0.5"
                      />
                      <span>
                        Vibrate on supported devices
                        <span className="mt-0.5 block opacity-50">Phones and some tablets.</span>
                      </span>
                    </label>

                    <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                      <div className="text-xs font-bold text-[var(--foreground)]">
                        Browser alerts
                        <span className="mt-0.5 block text-[10px] font-normal opacity-50">
                          {browserPermission === 'granted'
                            ? 'System notifications are on for this device.'
                            : browserPermission === 'denied'
                              ? 'Blocked in browser settings.'
                              : browserPermission === 'unsupported'
                                ? 'Not available in this browser.'
                                : 'Allow system notifications on this device.'}
                        </span>
                      </div>
                      {browserPermission === 'default' && (
                        <button
                          type="button"
                          onClick={requestBrowserAlerts}
                          className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--accent)] transition hover:bg-[var(--surface-secondary)]"
                        >
                          Allow
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={testAlarm}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      Test alarm
                    </button>
                  </div>

                  <p className="px-1 text-[10px] leading-relaxed text-[var(--foreground)] opacity-50">
                    The alarm rings in this browser while the app is open. Browser notifications are skipped while phone reminders are on. Phone reminders still cover alerts when the app is closed.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => {
                  clearActiveSession();
                  cancelPhoneReminder();
                  deadlineRef.current = isActive
                    ? Date.now() + settings[mode] * 60 * 1000
                    : null;
                  setTimeLeft(settings[mode] * 60);
                  setIsSettingsOpen(false);
                }}
                className="w-full py-5 bg-[var(--accent)] text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-[0_10px_30px_rgba(239,68,68,0.3)] transition-all"
              >
                Save Changes
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Log Past Task Modal */}
      <AnimatePresence>
        {isLogTaskOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLogTaskOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-md"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Log a past task"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">
                    Log a past task
                  </h3>
                  <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
                    For work that happened without the timer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLogTaskOpen(false)}
                  aria-label="Close log task"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={logPastTask}
                onChange={() => { if (logTaskError) setLogTaskError(''); }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label htmlFor="log-task-select" className="block text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">
                    Task
                  </label>
                  <select
                    id="log-task-select"
                    value={logTaskId}
                    onChange={(event) => {
                      setLogTaskId(event.target.value);
                      setLogTaskError('');
                    }}
                    className="w-full rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-bold text-[var(--foreground)]"
                  >
                    <option value="">New task</option>
                    {loggableTasks.map(task => (
                      <option key={task.id} value={task.id}>{task.title}</option>
                    ))}
                  </select>
                </div>

                {!logTaskId && (
                  <div className="space-y-1.5">
                    <label htmlFor="log-task-title" className="block text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">
                      Task name
                    </label>
                    <input
                      id="log-task-title"
                      type="text"
                      value={logTaskTitle}
                      onChange={(event) => setLogTaskTitle(event.target.value)}
                      placeholder="What did you finish?"
                      className="w-full rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-bold text-[var(--foreground)] placeholder:opacity-40"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="log-task-date" className="block text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">
                    Date
                  </label>
                  <input
                    id="log-task-date"
                    type="date"
                    max={dayKey()}
                    value={logTaskDate}
                    onChange={(event) => setLogTaskDate(event.target.value)}
                    className="w-full rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-bold text-[var(--foreground)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="log-task-start" className="block text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">
                      Start
                    </label>
                    <input
                      id="log-task-start"
                      type="time"
                      value={logTaskStart}
                      onChange={(event) => setLogTaskStart(event.target.value)}
                      className="w-full rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-bold text-[var(--foreground)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="log-task-end" className="block text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">
                      Finished
                    </label>
                    <input
                      id="log-task-end"
                      type="time"
                      value={logTaskEnd}
                      onChange={(event) => setLogTaskEnd(event.target.value)}
                      className="w-full rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-bold text-[var(--foreground)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5 text-xs">
                  <span className="font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                    Focused time
                  </span>
                  <span className="font-black text-[var(--accent)]">
                    {logMinutes > 0 ? formatMinutes(logMinutes) : 'Add times'}
                  </span>
                </div>

                <p className="text-[10px] leading-relaxed text-[var(--foreground)] opacity-50">
                  This marks the task complete and adds a manual session to Insights.
                </p>

                {logTaskError && (
                  <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600 dark:bg-red-500/10 dark:text-red-300">
                    {logTaskError}
                  </p>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsLogTaskOpen(false)}
                    className="flex-1 rounded-xl px-4 py-3 text-sm font-bold text-[var(--foreground)] opacity-60 transition hover:opacity-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:shadow-xl"
                  >
                    Log task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Templates Modal */}
      <AnimatePresence>
        {isTemplatesOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsTemplatesOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-sm bg-[var(--surface)] rounded-[2rem] p-8 shadow-2xl border border-[var(--border)]">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">Templates</h3>
                <button onClick={() => setIsTemplatesOpen(false)}><X className="w-5 h-5" /></button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {templates.map(template => (
                  <button
                    key={template.id}
                    onClick={() => applyTemplate(template)}
                    className="w-full p-4 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border)] hover:border-[var(--accent)] transition-all text-left group"
                  >
                    <div className="text-sm font-bold text-[var(--foreground)] mb-1">{template.name}</div>
                    <div className="text-[10px] text-[var(--foreground)] opacity-50">{template.tasks.length} tasks</div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
        {isHistoryOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsHistoryOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-lg bg-[var(--surface)] rounded-[2rem] p-8 shadow-2xl border border-[var(--border)] max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6 sticky top-0 bg-[var(--surface)] py-2 z-10">
                <h3 className="text-lg font-black uppercase tracking-widest text-[var(--foreground)] opacity-70">Insights</h3>
                <button onClick={() => setIsHistoryOpen(false)} aria-label="Close insights"><X className="w-5 h-5" /></button>
              </div>

              <div className="flex gap-2 mb-8">
                <button
                  onClick={exportBackup}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs font-bold uppercase tracking-widest text-[var(--foreground)] hover:bg-[var(--border)] transition"
                >
                  <Download className="w-4 h-4" /> Export
                </button>
                <label className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs font-bold uppercase tracking-widest text-[var(--foreground)] hover:bg-[var(--border)] transition cursor-pointer">
                  <Upload className="w-4 h-4" /> Import
                  <input type="file" accept="application/json,.json" onChange={importBackup} className="hidden" />
                </label>
              </div>

              {/* Weekly/Monthly Summary */}
              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="p-6 rounded-[2rem] bg-[var(--accent-soft)] border border-[var(--accent)]/10 text-center">
                  <div className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]/60 mb-1">Week</div>
                  <div className="text-3xl font-black text-[var(--accent)]">
                    {history.filter(h => {
                      const date = new Date(h.date);
                      const now = new Date();
                      const diff = (now.getTime() - date.getTime()) / (1000 * 3600 * 24);
                      return diff < 7;
                    }).reduce((acc, h) => acc + h.pomosCount, 0)}
                  </div>
                </div>
                <div className="p-6 rounded-[2rem] bg-[var(--surface-secondary)] text-center border border-[var(--border)]">
                  <div className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-70 mb-1">Month</div>
                  <div className="text-3xl font-black text-[var(--foreground)]">
                    {history.filter(h => {
                      const date = new Date(h.date);
                      const now = new Date();
                      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                    }).reduce((acc, h) => acc + h.pomosCount, 0)}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                {history.length === 0 ? (
                  <div className="text-center py-10">
                    <Calendar className="w-12 h-12 text-indigo-200 dark:text-zinc-800 mx-auto mb-4" />
                    <p className="text-[var(--foreground)] opacity-70">No activity recorded yet. Start focusing!</p>
                  </div>
                ) : (
                  [...history].reverse().map(day => (
                    <div key={day.date} className="p-6 rounded-[2rem] bg-[var(--surface-secondary)]/50 border border-[var(--border)]">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-bold text-[var(--foreground)]">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                        <div className="flex items-center gap-2 px-3 py-1 bg-[var(--accent-soft)] text-[var(--accent)] rounded-lg text-xs font-black">
                          {day.pomosCount} POMOS
                        </div>
                      </div>

                      <div className="space-y-2">
                        {day.completedTasks.length > 0 ? (
                          day.completedTasks.map((task, i) => (
                            <div key={i} className="flex flex-col gap-2 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                <span className="text-[var(--foreground)] font-bold flex items-center gap-2">
                                  <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                                  {task.title}
                                </span>
                                <div className="flex items-center gap-2">
                                  {task.focusedMinutes ? (
                                    <span className="rounded-lg bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-black uppercase tracking-tight text-[var(--accent)]">
                                      {formatMinutes(task.focusedMinutes)} focused
                                    </span>
                                  ) : null}
                                  <span className="text-[var(--foreground)] opacity-50 font-mono text-[10px]">{task.actPomos}/{task.estPomos}</span>
                                </div>
                              </div>
                              <div className="flex justify-between items-center px-6">
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3 h-3 text-zinc-300" />
                                  <div className="flex items-center gap-1 group">
                                    <input
                                      type="text"
                                      className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-70 bg-transparent border-none p-0 w-12 hover:bg-[var(--surface-secondary)] rounded px-1 transition-all"
                                      value={task.startTime || '--:--'}
                                      onChange={(e) => {
                                        const newHistory = [...history];
                                        const dayIdx = newHistory.findIndex(h => h.date === day.date);
                                        newHistory[dayIdx].completedTasks[i].startTime = e.target.value;
                                        setHistory(newHistory);
                                      }}
                                    />
                                    <span className="text-zinc-300">•</span>
                                    <input
                                      type="text"
                                      className="text-[10px] font-black uppercase text-[var(--foreground)] opacity-70 bg-transparent border-none p-0 w-12 hover:bg-[var(--surface-secondary)] rounded px-1 transition-all"
                                      value={task.endTime || '--:--'}
                                      onChange={(e) => {
                                        const newHistory = [...history];
                                        const dayIdx = newHistory.findIndex(h => h.date === day.date);
                                        newHistory[dayIdx].completedTasks[i].endTime = e.target.value;
                                        setHistory(newHistory);
                                      }}
                                    />
                                  </div>
                                </div>
                                <button 
                                  onClick={() => {
                                    if(confirm('Delete this from history?')) {
                                      const newHistory = [...history];
                                      const dayIdx = newHistory.findIndex(h => h.date === day.date);
                                      newHistory[dayIdx].completedTasks.splice(i, 1);
                                      setHistory(newHistory);
                                    }
                                  }}
                                  className="text-[10px] font-bold text-red-300 hover:text-red-500 transition-colors"
                                >
                                  REMOVE
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-[var(--foreground)] opacity-50 italic">No tasks completed on this day</div>
                        )}
                      </div>

                      {day.sessions && day.sessions.length > 0 && (
                        <div className="mt-4 space-y-2">
                          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">Sessions</p>
                          {day.sessions.map((session, index) => (
                            <div key={session.id ?? index} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-3">
                              <div className="flex justify-between text-xs font-bold text-[var(--foreground)]">
                                <span>
                                  {formatSessionTime(session.startedAt)}
                                  {' to '}
                                  {formatSessionTime(session.endedAt)}
                                </span>
                                <span className="flex items-center gap-2 opacity-60">
                                  {session.manual && (
                                    <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-[var(--accent)]">
                                      Manual
                                    </span>
                                  )}
                                  {session.minutes ?? 0} min
                                </span>
                              </div>
                              <p className="text-[11px] text-[var(--foreground)] opacity-60 mt-1">
                                {session.taskTitles && session.taskTitles.length > 0 ? session.taskTitles.join(' + ') : 'Unlinked focus'}
                              </p>
                              {session.outcome && (
                                <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                                  {SESSION_OUTCOME_LABELS[session.outcome] ?? session.outcome}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {alarmAlert && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="timer-alarm-title"
            aria-describedby="timer-alarm-message"
            data-timer-alarm
          >
            <motion.div
              initial={reduceMotion ? false : { scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-sm rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-2xl"
            >
              <motion.div
                animate={alarmRinging && !reduceMotion ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={
                  alarmRinging && !reduceMotion
                    ? { repeat: Infinity, duration: 0.9 }
                    : undefined
                }
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]"
              >
                <Bell className="h-7 w-7" aria-hidden="true" />
              </motion.div>
              <p className="mt-4 text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
                Alarm
              </p>
              <h2
                id="timer-alarm-title"
                className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)]"
              >
                {alarmAlert.title}
              </h2>
              <p
                id="timer-alarm-message"
                className="mt-2 text-sm font-bold text-[var(--foreground)] opacity-70"
              >
                {alarmAlert.message}
              </p>
              {alarmAlert.taskTitles.length > 0 && (
                <p className="mt-2 text-xs font-bold text-[var(--foreground)] opacity-50">
                  {alarmAlert.taskTitles.join(' + ')}
                </p>
              )}
              <button
                type="button"
                onClick={stopAlarm}
                className="mt-6 w-full rounded-2xl bg-[var(--accent)] px-5 py-4 text-base font-bold text-white shadow-lg transition hover:shadow-xl"
              >
                {alarmRinging ? 'Stop alarm' : 'Dismiss alarm'}
              </button>
            </motion.div>
          </div>,
          document.body,
        )}
    </div>
  );
}
