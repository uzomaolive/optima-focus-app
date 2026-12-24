'use client';

import React, { useEffect, useState } from 'react';
import { Check, ChevronRight, Moon, NotebookPen, Plus, RefreshCw, Sunrise } from 'lucide-react';
import {
  dayKey,
  formatMinutes,
  getDayStats,
  loadFocusMinutes,
  loadHistory,
  loadTasks,
  notifyTasksChanged,
  subscribeTasksChanged,
} from '@/lib/focusData';
import type { TaskRecord } from '@/lib/focusData';
import { loadInterruptions } from '@/lib/interruptions';
import { loadMorningPlan, notifyMorningPlanChanged, saveMorningPlan } from '@/lib/morning';
import type { MorningPlan } from '@/lib/morning';
import { TimeCapsuleCard, TimeCapsulePanel } from '@/components/TimeCapsule';
import { loadTimeCapsules, saveTimeCapsules } from '@/lib/timeCapsule';
import type { TimeCapsule } from '@/lib/timeCapsule';

type JournalEntry = {
  date: string;
  reflectionQuestion: string;
  reflectionAnswer: string;
  intention: string;
  priorityTaskIds: string[];
  morningMood: number | null;
  promise: string;
  lookingForward: string;
  accomplished: string;
  improve: string;
  tomorrow: string;
  notes: string;
  mood: number | null;
  updatedAt: string;
};

const MOODS = [
  { value: 1, label: 'Rough' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Okay' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Great' },
] as const;

const DAILY_THOUGHTS = [
  'Small sessions, repeated, beat big intentions.',
  'The work you finish matters more than the work you plan.',
  'A short focus is still a vote for the person you are becoming.',
  'Leave one thing easier for tomorrow-you.',
  'Attention is the quiet currency of a good day.',
  'You do not need a perfect day. You need one honest session.',
  'Slow progress still changes the room.',
  'Name the next step, not the whole mountain.',
  'Rest is part of the work, not a reward for finishing it.',
  'A clear next task is worth more than a busy list.',
  'What you repeat becomes the shape of your days.',
  'Finish something small before you open something new.',
  'The day is long enough for one thing done well.',
  'Protect the hour you said mattered.',
  'Momentum is built in minutes, not moods.',
  'You can start again at any hour.',
  'Make the room a little easier to return to.',
  'A focused morning is a quieter afternoon.',
  'Do the next right thing, then the one after.',
  'Progress loves a plain, unglamorous routine.',
  'Your attention is where your life happens.',
  'Leave room for the day to surprise you.',
  'The smallest finished task can change the tone of a day.',
  'Close the day honestly, then let it go.',
];

const REFLECTION_QUESTIONS = [
  'What is one thing I need to remind myself of today?',
  'What would make today feel meaningful?',
  'Where do I want to put my attention today?',
  'What kind of day do I want to create?',
  'What am I grateful for right now?',
  'What is one small thing I can do to take care of myself today?',
  'What has been on my mind lately?',
  'What would I tell a friend in my position?',
  'What do I want to let go of today?',
  'What is one thing I am curious about today?',
  'How do I want to show up for the people around me?',
  'What is one win I want to notice today?',
];

const emptyEntry = (date: string): JournalEntry => ({
  date,
  reflectionQuestion: '',
  reflectionAnswer: '',
  intention: '',
  priorityTaskIds: [],
  morningMood: null,
  promise: '',
  lookingForward: '',
  accomplished: '',
  improve: '',
  tomorrow: '',
  notes: '',
  mood: null,
  updatedAt: '',
});

const normalizeEntry = (entry: Partial<JournalEntry>, date: string): JournalEntry => ({
  date,
  reflectionQuestion: typeof entry.reflectionQuestion === 'string' ? entry.reflectionQuestion : '',
  reflectionAnswer: typeof entry.reflectionAnswer === 'string' ? entry.reflectionAnswer : '',
  intention: typeof entry.intention === 'string' ? entry.intention : '',
  priorityTaskIds: Array.isArray(entry.priorityTaskIds)
    ? entry.priorityTaskIds.filter((id): id is string => typeof id === 'string').slice(0, 3)
    : [],
  morningMood:
    typeof entry.morningMood === 'number' && entry.morningMood >= 1 && entry.morningMood <= 5
      ? entry.morningMood
      : null,
  promise: typeof entry.promise === 'string' ? entry.promise : '',
  lookingForward: typeof entry.lookingForward === 'string' ? entry.lookingForward : '',
  accomplished: typeof entry.accomplished === 'string' ? entry.accomplished : '',
  improve: typeof entry.improve === 'string' ? entry.improve : '',
  tomorrow: typeof entry.tomorrow === 'string' ? entry.tomorrow : '',
  notes: typeof entry.notes === 'string' ? entry.notes : '',
  mood: typeof entry.mood === 'number' && entry.mood >= 1 && entry.mood <= 5 ? entry.mood : null,
  updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
});

const loadJournal = (): JournalEntry[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem('optima-journal');
    const parsed = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry.date === 'string')
      .map((entry) => normalizeEntry(entry, entry.date));
  } catch (error) {
    console.error('Failed to load the journal:', error);
    return [];
  }
};

const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString([], { ...options, timeZone: 'UTC' });

const dayOfYear = (date: string) => {
  const value = new Date(`${date}T00:00:00Z`);
  const start = Date.UTC(value.getUTCFullYear(), 0, 0);
  return Math.floor((value.getTime() - start) / 86_400_000);
};

const thoughtFor = (date: string) => DAILY_THOUGHTS[dayOfYear(date) % DAILY_THOUGHTS.length];

const reflectionQuestionFor = (date: string) =>
  REFLECTION_QUESTIONS[dayOfYear(date) % REFLECTION_QUESTIONS.length];

const nextReflectionQuestion = (current: string) => {
  const index = REFLECTION_QUESTIONS.indexOf(current);
  return REFLECTION_QUESTIONS[(index + 1 + REFLECTION_QUESTIONS.length) % REFLECTION_QUESTIONS.length];
};

const mergeMorningPlan = (entries: JournalEntry[], plan: MorningPlan | null): JournalEntry[] => {
  if (!plan) return entries;
  const today = dayKey();
  const planSavedAt = Date.parse(plan.savedAt);
  if (Number.isNaN(planSavedAt)) return entries;

  const existingIndex = entries.findIndex((entry) => entry.date === today);
  const existing = existingIndex >= 0 ? entries[existingIndex] : emptyEntry(today);
  const entryUpdatedAt = Date.parse(existing.updatedAt);
  if (existingIndex >= 0 && !Number.isNaN(entryUpdatedAt) && entryUpdatedAt > planSavedAt) {
    return entries;
  }

  const hasPlanContent = plan.intention.trim().length > 0 || plan.taskIds.length > 0;
  if (existingIndex < 0 && !hasPlanContent) return entries;

  const merged: JournalEntry = {
    ...existing,
    intention: plan.intention,
    priorityTaskIds: plan.taskIds
      .filter((id): id is string => typeof id === 'string')
      .slice(0, 3),
    updatedAt: plan.savedAt,
  };

  return existingIndex >= 0
    ? entries.map((entry, index) => (index === existingIndex ? merged : entry))
    : [...entries, merged];
};

const moodLabel = (mood: number | null) => MOODS.find((item) => item.value === mood)?.label ?? 'No mood yet';

const createTaskId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function Journal({ initialDate }: { initialDate?: string | null } = {}) {
  // The Journal tab only mounts on the client, so reading saved data in the
  // initializer cannot cause a hydration mismatch.
  const [data] = useState(() => ({
    entries: mergeMorningPlan(loadJournal(), loadMorningPlan()),
    history: loadHistory(),
    focus: loadFocusMinutes(),
    tasks: loadTasks(),
    interruptions: loadInterruptions(),
  }));
  const [entries, setEntries] = useState<JournalEntry[]>(data.entries);
  const [tasks, setTasks] = useState<TaskRecord[]>(data.tasks);
  const [selectedDate, setSelectedDate] = useState(() => initialDate ?? dayKey());
  const [hasSaved, setHasSaved] = useState(false);
  const [dayMode, setDayMode] = useState<'morning' | 'evening'>(() =>
    new Date().getHours() < 12 ? 'morning' : 'evening',
  );
  const [reflectionOverrides, setReflectionOverrides] = useState<Record<string, string>>({});
  const [newPriorityTitle, setNewPriorityTitle] = useState('');

  useEffect(() => {
    const reloadTasks = () => setTasks(loadTasks());
    return subscribeTasksChanged(reloadTasks);
  }, []);
  const [capsules, setCapsules] = useState<TimeCapsule[]>(() => loadTimeCapsules());
  const [capsuleOpen, setCapsuleOpen] = useState(false);

  const { history, focus } = data;
  const today = dayKey();
  const entry = entries.find((item) => item.date === selectedDate) ?? emptyEntry(selectedDate);
  const stats = getDayStats(history, selectedDate, focus);
  const dayInterruptions = data.interruptions.filter((event) => event.date === selectedDate).length;
  const thought = thoughtFor(selectedDate);
  const selectedMood = moodLabel(entry.mood);
  const selectedMorningMood = moodLabel(entry.morningMood);
  const reflectionQuestion =
    entry.reflectionQuestion ||
    reflectionOverrides[selectedDate] ||
    reflectionQuestionFor(selectedDate);
  const availableTodayTasks = tasks.filter(task =>
    !task.completed && (!task.scheduledDate || task.scheduledDate === today),
  );
  const activePriorityIds = entry.priorityTaskIds.filter(id =>
    availableTodayTasks.some(task => task.id === id),
  );
  const savedPriorityTasks = entry.priorityTaskIds
    .map(id => tasks.find(task => task.id === id))
    .filter((task): task is TaskRecord => Boolean(task));
  const tomorrow = dayKey(1);
  const tomorrowTitle = entry.tomorrow.trim();
  const tomorrowTaskExists =
    tomorrowTitle.length > 0 &&
    tasks.some((task) => task.title === tomorrowTitle && task.scheduledDate === tomorrow);

  const addTomorrowTask = () => {
    if (!tomorrowTitle) return;

    // Read the latest saved list so a hidden timer update is not overwritten.
    const currentTasks = loadTasks();
    if (currentTasks.some((task) => task.title === tomorrowTitle && task.scheduledDate === tomorrow)) {
      setTasks(currentTasks);
      return;
    }

    const newTask = {
      id: createTaskId(),
      title: tomorrowTitle,
      estPomos: 1,
      actPomos: 0,
      completed: false,
      scheduledDate: tomorrow,
      scheduledTime: '',
      project: 'personal',
      priority: 'medium',
      repeatEnabled: false,
      repeatType: 'none',
      repeatDays: [],
      reminderSent: false,
    };
    const nextTasks = [...currentTasks, newTask];

    setTasks(nextTasks);
    try {
      localStorage.setItem('optima-tasks', JSON.stringify(nextTasks));
      notifyTasksChanged();
    } catch (error) {
      console.error('Failed to save the task:', error);
    }
  };

  const persist = (nextEntries: JournalEntry[]) => {
    try {
      localStorage.setItem('optima-journal', JSON.stringify(nextEntries));
      setHasSaved(true);
    } catch (error) {
      console.error('Failed to save the journal:', error);
    }
  };

  const updateEntry = (patch: Partial<JournalEntry>) => {
    const nextEntry: JournalEntry = {
      ...entry,
      ...patch,
      date: selectedDate,
      updatedAt: new Date().toISOString(),
    };
    if (!nextEntry.reflectionQuestion) {
      nextEntry.reflectionQuestion = reflectionQuestion;
    }

    const isEmpty =
      !nextEntry.reflectionAnswer.trim() &&
      !nextEntry.intention.trim() &&
      !nextEntry.promise.trim() &&
      !nextEntry.lookingForward.trim() &&
      !nextEntry.accomplished.trim() &&
      !nextEntry.improve.trim() &&
      !nextEntry.tomorrow.trim() &&
      !nextEntry.notes.trim() &&
      nextEntry.priorityTaskIds.length === 0 &&
      nextEntry.mood === null &&
      nextEntry.morningMood === null;
    const exists = entries.some((item) => item.date === selectedDate);
    const nextEntries = isEmpty
      ? entries.filter((item) => item.date !== selectedDate)
      : exists
        ? entries.map((item) => (item.date === selectedDate ? nextEntry : item))
        : [...entries, nextEntry];

    setEntries(nextEntries);
    persist(nextEntries);

    if (
      selectedDate === today &&
      (patch.intention !== undefined || patch.priorityTaskIds !== undefined)
    ) {
      const plan: MorningPlan = {
        date: today,
        intention: nextEntry.intention.trim().slice(0, 120),
        taskIds: nextEntry.priorityTaskIds.slice(0, 3),
        savedAt: nextEntry.updatedAt,
      };
      saveMorningPlan(plan);
      notifyMorningPlanChanged();
    }
  };

  const cycleReflectionQuestion = () => {
    const nextQuestion = nextReflectionQuestion(reflectionQuestion);
    setReflectionOverrides((prev) => ({ ...prev, [selectedDate]: nextQuestion }));
    if (entries.some((item) => item.date === selectedDate) || entry.reflectionAnswer.trim()) {
      updateEntry({ reflectionQuestion: nextQuestion });
    }
  };

  const togglePriority = (taskId: string) => {
    if (selectedDate !== today) return;
    const next = activePriorityIds.includes(taskId)
      ? activePriorityIds.filter((id) => id !== taskId)
      : activePriorityIds.length >= 3
        ? activePriorityIds
        : [...activePriorityIds, taskId];
    if (next === activePriorityIds) return;
    updateEntry({ priorityTaskIds: next });
  };

  const addTodayPriorityTask = (event: React.FormEvent) => {
    event.preventDefault();
    const title = newPriorityTitle.trim();
    if (!title || selectedDate !== today) return;

    const currentTasks = loadTasks();
    const existing = currentTasks.find(task =>
      !task.completed &&
      task.title.toLowerCase() === title.toLowerCase() &&
      (!task.scheduledDate || task.scheduledDate === today),
    );
    const taskId = existing?.id ?? createTaskId();
    let nextTasks = currentTasks;

    if (!existing) {
      const newTask = {
        id: taskId,
        title,
        estPomos: 1,
        actPomos: 0,
        completed: false,
        scheduledDate: today,
        scheduledTime: '',
        project: 'personal',
        priority: 'medium',
        repeatEnabled: false,
        repeatType: 'none',
        repeatDays: [],
        reminderSent: false,
      };
      nextTasks = [...currentTasks, newTask];
      try {
        localStorage.setItem('optima-tasks', JSON.stringify(nextTasks));
        notifyTasksChanged();
      } catch (error) {
        console.error('Failed to save the task:', error);
        return;
      }
    }

    setTasks(nextTasks);
    const available = nextTasks.filter(task =>
      !task.completed && (!task.scheduledDate || task.scheduledDate === today),
    );
    const currentPriorities = entry.priorityTaskIds.filter(id =>
      available.some(task => task.id === id),
    );
    if (currentPriorities.length < 3 && !currentPriorities.includes(taskId)) {
      updateEntry({ priorityTaskIds: [...currentPriorities, taskId] });
    }
    setNewPriorityTitle('');
  };

  const persistCapsules = (next: TimeCapsule[]) => {
    setCapsules(next);
    saveTimeCapsules(next);
  };

  const addTimeCapsule = (capsule: TimeCapsule) => {
    persistCapsules([...capsules, capsule]);
  };

  const openTimeCapsule = (id: string) => {
    persistCapsules(
      capsules.map(capsule =>
        capsule.id === id
          ? { ...capsule, openedAt: new Date().toISOString() }
          : capsule,
      ),
    );
  };

  const deleteTimeCapsule = (id: string) => {
    persistCapsules(capsules.filter(capsule => capsule.id !== id));
  };

  const entryDates = Array.from(
    new Set([today, selectedDate, ...entries.map((item) => item.date)]),
  ).sort((a, b) => b.localeCompare(a));

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--foreground)] opacity-50">
              Daily Journal
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--foreground)] sm:text-4xl">
              A quiet place to start and close the day
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--foreground)] opacity-60">
              {entries.some((item) => item.date === selectedDate)
                ? 'Pick up where you left off. Every change saves on this device.'
                : 'No entry yet for this day. Start with one sentence.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="journal-date">
              Journal date
            </label>
            <input
              id="journal-date"
              type="date"
              value={selectedDate}
              max={today}
              onChange={(event) => setSelectedDate(event.target.value || today)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold text-[var(--foreground)]"
            />
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold uppercase tracking-widest text-[var(--foreground)] transition hover:bg-[var(--border)]"
            >
              Today
            </button>
            <span
              aria-live="polite"
              className="flex min-w-[58px] items-center gap-1 text-xs font-bold text-green-600 dark:text-green-400"
            >
              {hasSaved ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Saved
                </>
              ) : null}
            </span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="order-2 lg:order-1">
            <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center gap-2 px-1">
                <NotebookPen className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="text-xs font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
                  Entries
                </h2>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:max-h-[60vh] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pr-1">
                {entryDates.map((date) => {
                  const item = entries.find((candidate) => candidate.date === date);
                  const selected = date === selectedDate;
                  return (
                    <button
                      key={date}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      className={`min-w-[150px] rounded-2xl border p-3 text-left transition lg:min-w-0 ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--surface-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <span className="block text-xs font-bold text-[var(--foreground)]">
                        {formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                        <span>{item ? moodLabel(item.mood ?? item.morningMood) : 'Empty'}</span>
                        <ChevronRight className="h-3 w-3" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          <section className="order-1 space-y-6 lg:order-2">
            <div
              role="tablist"
              aria-label="Journal section"
              className="flex gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1"
            >
              <button
                type="button"
                role="tab"
                id="journal-tab-morning"
                aria-selected={dayMode === 'morning'}
                aria-controls="journal-panel-morning"
                onClick={() => setDayMode('morning')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[10px] font-black uppercase tracking-[0.12em] transition sm:gap-2 sm:px-3 sm:text-xs sm:tracking-widest ${
                  dayMode === 'morning'
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--foreground)] opacity-60 hover:opacity-100'
                }`}
              >
                <Sunrise className="h-4 w-4" aria-hidden="true" />
                Start my day
              </button>
              <button
                type="button"
                role="tab"
                id="journal-tab-evening"
                aria-selected={dayMode === 'evening'}
                aria-controls="journal-panel-evening"
                onClick={() => setDayMode('evening')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[10px] font-black uppercase tracking-[0.12em] transition sm:gap-2 sm:px-3 sm:text-xs sm:tracking-widest ${
                  dayMode === 'evening'
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--foreground)] opacity-60 hover:opacity-100'
                }`}
              >
                <Moon className="h-4 w-4" aria-hidden="true" />
                End my day
              </button>
            </div>

            <div
              id="journal-panel-morning"
              role="tabpanel"
              aria-labelledby="journal-tab-morning"
              hidden={dayMode !== 'morning'}
              className="space-y-4"
            >
              <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
                      A question for today
                    </p>
                    <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                      01. Today&apos;s reflection
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={cycleReflectionQuestion}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-70 transition hover:opacity-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Another question
                  </button>
                </div>
                <label
                  htmlFor="journal-reflection"
                  className="mt-4 block text-lg font-black leading-snug tracking-tight text-[var(--foreground)]"
                >
                  {reflectionQuestion}
                </label>
                <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
                  Write whatever comes to mind. There is no perfect answer.
                </p>
                <textarea
                  id="journal-reflection"
                  rows={4}
                  value={entry.reflectionAnswer}
                  onChange={(event) =>
                    updateEntry({
                      reflectionAnswer: event.target.value,
                      reflectionQuestion,
                    })
                  }
                  placeholder="Start writing..."
                  className="mt-3 w-full resize-y bg-transparent text-sm leading-relaxed text-[var(--foreground)] outline-none placeholder:text-[var(--foreground)] placeholder:opacity-30"
                />
              </div>

              <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  02. Mood check-in
                </p>
                <h3 className="mt-1 text-sm font-bold text-[var(--foreground)]">
                  How are you arriving today?
                </h3>
                <div
                  className="mt-3 flex flex-wrap gap-2"
                  role="group"
                  aria-label="How are you arriving today?"
                >
                  {MOODS.map((mood) => {
                    const active = entry.morningMood === mood.value;
                    return (
                      <button
                        key={mood.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateEntry({ morningMood: active ? null : mood.value })}
                        className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                          active
                            ? 'bg-[var(--accent)] text-white shadow-sm'
                            : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                        }`}
                      >
                        {mood.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-[var(--foreground)] opacity-40">{selectedMorningMood}</p>
              </div>

              <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  03. My intention
                </p>
                <label
                  htmlFor="journal-intention"
                  className="mt-1 block text-sm font-bold text-[var(--foreground)]"
                >
                  What kind of person do I want to be today?
                </label>
                <textarea
                  id="journal-intention"
                  rows={2}
                  maxLength={120}
                  value={entry.intention}
                  onChange={(event) => updateEntry({ intention: event.target.value.slice(0, 120) })}
                  placeholder="Today, I want to be more..."
                  className="mt-3 w-full resize-y bg-transparent text-sm leading-relaxed text-[var(--foreground)] outline-none placeholder:text-[var(--foreground)] placeholder:opacity-30"
                />
                <p className="mt-2 text-right text-[10px] font-bold text-[var(--foreground)] opacity-40">
                  {entry.intention.length}/120
                </p>
              </div>

              <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                      04. What matters today?
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--foreground)]">
                      Choose up to three priorities. You don&apos;t have to do everything.
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-40">
                    {activePriorityIds.length}/3
                  </span>
                </div>

                <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  Today&apos;s priorities
                </p>

                {selectedDate === today ? (
                  <>
                    {availableTodayTasks.length > 0 ? (
                      <div className="mt-2 flex max-h-48 flex-wrap gap-2 overflow-y-auto pr-1">
                        {availableTodayTasks.map((task) => {
                          const selected = activePriorityIds.includes(task.id);
                          const disabled = !selected && activePriorityIds.length >= 3;
                          return (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => togglePriority(task.id)}
                              aria-pressed={selected}
                              disabled={disabled}
                              className={`flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-bold transition ${
                                selected
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                  : 'border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                              } disabled:cursor-not-allowed disabled:opacity-30`}
                            >
                              {selected && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                              <span className="truncate">{task.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
                        Add a task to choose your first priority.
                      </p>
                    )}

                    <form
                      onSubmit={addTodayPriorityTask}
                      className="mt-3 flex flex-col gap-2 sm:flex-row"
                    >
                      <label className="sr-only" htmlFor="journal-new-priority">
                        Add a task
                      </label>
                      <input
                        id="journal-new-priority"
                        type="text"
                        value={newPriorityTitle}
                        onChange={(event) => setNewPriorityTitle(event.target.value)}
                        placeholder="Add a task"
                        className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] outline-none transition focus:border-[var(--accent)] placeholder:text-[var(--foreground)] placeholder:opacity-30"
                      />
                      <button
                        type="submit"
                        disabled={!newPriorityTitle.trim()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add a task
                      </button>
                    </form>
                    <p className="mt-2 text-[10px] text-[var(--foreground)] opacity-40">
                      Pick up to three. Your choices sync with Morning Setup.
                    </p>
                  </>
                ) : savedPriorityTasks.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {savedPriorityTasks.map((task) => (
                      <span
                        key={task.id}
                        className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--accent)]"
                      >
                        {task.title}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[var(--foreground)] opacity-50">
                    No priorities saved for this day.
                  </p>
                )}
              </div>

              <Prompt
                id="journal-promise"
                label="05. A promise to myself"
                placeholder="Today, I promise myself that..."
                value={entry.promise}
                onChange={(value) => updateEntry({ promise: value })}
              />
              <Prompt
                id="journal-looking-forward"
                label="06. Something to look forward to"
                placeholder="One little thing I'm looking forward to..."
                value={entry.lookingForward}
                onChange={(value) => updateEntry({ lookingForward: value })}
              />
            </div>

            <div
              id="journal-panel-evening"
              role="tabpanel"
              aria-labelledby="journal-tab-evening"
              hidden={dayMode !== 'evening'}
              className="space-y-4"
            >
              <p className="px-1 text-xs text-[var(--foreground)] opacity-50">
                Close the day honestly, then let it go.
              </p>
              <Prompt
                id="journal-accomplished"
                label="What did you accomplish?"
                placeholder="One thing is enough."
                value={entry.accomplished}
                onChange={(value) => updateEntry({ accomplished: value })}
              />
              <Prompt
                id="journal-improve"
                label="What could have gone better?"
                placeholder="Name it plainly, without judging the whole day."
                value={entry.improve}
                onChange={(value) => updateEntry({ improve: value })}
              />
              <Prompt
                id="journal-tomorrow"
                label="What should you focus on tomorrow?"
                placeholder="The next step, not the whole mountain."
                value={entry.tomorrow}
                onChange={(value) => updateEntry({ tomorrow: value })}
              >
                <button
                  type="button"
                  onClick={addTomorrowTask}
                  disabled={!tomorrowTitle || tomorrowTaskExists}
                  className={`mt-3 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    tomorrowTaskExists
                      ? 'bg-green-500/10 text-green-700 dark:text-green-400'
                      : 'bg-[var(--accent)] text-white shadow-sm hover:shadow-md'
                  }`}
                >
                  {tomorrowTaskExists ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Added for tomorrow
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Add to tomorrow&apos;s tasks
                    </>
                  )}
                </button>
              </Prompt>

              <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 transition focus-within:border-[var(--accent)]">
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  Anything else?
                </p>
                <textarea
                  rows={4}
                  aria-label="Anything else?"
                  value={entry.notes}
                  onChange={(event) => updateEntry({ notes: event.target.value })}
                  placeholder="A thought, a quote, something you want to remember."
                  className="mt-2 w-full resize-y bg-transparent text-sm leading-relaxed text-[var(--foreground)] outline-none placeholder:text-[var(--foreground)] placeholder:opacity-30"
                />
              </div>

              <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                  How did the day feel?
                </p>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="How did the day feel?">
                  {MOODS.map((mood) => {
                    const active = entry.mood === mood.value;
                    return (
                      <button
                        key={mood.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateEntry({ mood: active ? null : mood.value })}
                        className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                          active
                            ? 'bg-[var(--accent)] text-white shadow-sm'
                            : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                        }`}
                      >
                        {mood.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-[var(--foreground)] opacity-40">{selectedMood}</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-[var(--accent)]/20 bg-[var(--accent-soft)] p-6">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
                Daily thought
              </p>
              <p className="mt-3 text-lg font-bold leading-snug text-[var(--foreground)]">{thought}</p>
              <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[var(--foreground)] opacity-50">
                {formatDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>

            <TimeCapsuleCard capsules={capsules} onOpen={() => setCapsuleOpen(true)} />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatPill label="Focus" value={formatMinutes(stats.minutes)} />
              <StatPill label="Sessions" value={String(stats.sessions)} />
              <StatPill label="Tasks" value={String(stats.tasks)} />
              <StatPill label="Interruptions" value={String(dayInterruptions)} />
            </div>
          </section>
        </div>
      </div>

      {capsuleOpen && (
        <TimeCapsulePanel
          capsules={capsules}
          onSave={addTimeCapsule}
          onOpenLetter={openTimeCapsule}
          onDelete={deleteTimeCapsule}
          onClose={() => setCapsuleOpen(false)}
        />
      )}
    </main>
  );
}

function Prompt({
  id,
  label,
  placeholder,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="block rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 transition focus-within:border-[var(--accent)]">
      <label
        htmlFor={id}
        className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50"
      >
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full resize-y bg-transparent text-sm leading-relaxed text-[var(--foreground)] outline-none placeholder:text-[var(--foreground)] placeholder:opacity-30"
      />
      {children}
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center sm:p-4">
      <p className="text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
        {label}
      </p>
      <p className="mt-1 text-sm font-black text-[var(--foreground)] sm:text-lg">{value}</p>
    </div>
  );
}
