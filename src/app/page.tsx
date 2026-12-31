'use client';

import { useState, useEffect } from 'react';
import Pomodoro from '@/components/Pomodoro';
import Calendar from '@/components/Calendar';
import World from '@/components/World';
import Journal from '@/components/Journal';
import Planner from '@/components/Planner';
import SoundStudio from '@/components/SoundStudio';
import { Clock, Calendar as CalendarIcon, Moon, Sun, Sprout, NotebookPen, Target } from 'lucide-react';

type View = 'world' | 'pomodoro' | 'calendar' | 'journal' | 'planner';

const NAV_ITEMS = [
  { id: 'world', label: 'World', Icon: Sprout },
  { id: 'pomodoro', label: 'Pomodoro', Icon: Clock },
  { id: 'calendar', label: 'Calendar', Icon: CalendarIcon },
  { id: 'journal', label: 'Journal', Icon: NotebookPen },
  { id: 'planner', label: 'Planner', Icon: Target },
] as const;

export default function Home() {
  const [activeView, setActiveView] = useState<View>('pomodoro');
  const [calendarDate, setCalendarDate] = useState<string | null>(null);
  const [journalDate, setJournalDate] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize dark mode from system preference
  useEffect(() => {
    const savedMode = localStorage.getItem('optima-darkMode');
    if (savedMode !== null) {
      const isDark = JSON.parse(savedMode);
      setIsDarkMode(isDark);
      if (isDark) {
        document.documentElement.classList.add('dark');
      }
    } else {
      // Default to system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkMode(prefersDark);
      if (prefersDark) {
        document.documentElement.classList.add('dark');
      }
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('optima-darkMode', JSON.stringify(newMode));
    
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const themeButton = (
    <button
      onClick={toggleDarkMode}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      className="flex items-center justify-center rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--foreground)] transition hover:bg-[var(--border)] sm:px-4"
    >
      {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );

  const openView = (view: View) => {
    if (view === 'calendar') setCalendarDate(null);
    if (view === 'journal') setJournalDate(null);
    setActiveView(view);
    window.scrollTo(0, 0);
  };

  const openJournalAt = (date?: string) => {
    setJournalDate(date ?? null);
    setActiveView('journal');
    window.scrollTo(0, 0);
  };

  const openCalendarAt = (date: string) => {
    setCalendarDate(date);
    setActiveView('calendar');
    window.scrollTo(0, 0);
  };

  const navButtons = NAV_ITEMS.map(({ id, label, Icon }) => (
    <button
      key={id}
      onClick={() => openView(id)}
      className={`flex items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-medium transition sm:px-6 sm:text-base ${
        id === 'planner' ? 'col-span-2 sm:col-span-1' : ''
      } ${
        activeView === id
          ? 'bg-[var(--accent)] text-white shadow-lg'
          : 'bg-[var(--surface-secondary)] text-[var(--foreground)] hover:bg-[var(--border)]'
      }`}
    >
      <Icon size={20} />
      {label}
    </button>
  ));

  return (
    <main className="min-h-screen bg-[var(--background)] transition-colors duration-300">
      <div className="border-b border-[var(--border)] bg-[var(--surface)] shadow-sm sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">Optima Focus</h1>
              <SoundStudio />
            </div>
            <div className="flex items-center gap-2 sm:hidden">{themeButton}</div>
            <div className="hidden items-center gap-2 sm:flex">
              {navButtons}
              <div className="ml-2">{themeButton}</div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">{navButtons}</div>
        </div>
      </div>

      <div className={activeView === 'pomodoro' ? 'block' : 'hidden'}>
        <Pomodoro />
      </div>
      {activeView === 'world' && (
        <World
          onStartFocus={() => openView('pomodoro')}
          onOpenJournal={openJournalAt}
          onOpenCalendar={openCalendarAt}
        />
      )}
      {activeView === 'calendar' && <Calendar initialDate={calendarDate} />}
      {activeView === 'journal' && <Journal initialDate={journalDate} />}
      {activeView === 'planner' && (
        <Planner
          onOpenJournal={() => openView('journal')}
          onOpenCalendar={() => openView('calendar')}
          onOpenPomodoro={() => openView('pomodoro')}
        />
      )}
    </main>
  );
}
