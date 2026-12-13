'use client';

import React, { useEffect, useState } from 'react';
import { CalendarClock, Lock, Mail, Plus, Unlock, X } from 'lucide-react';
import {
  TIME_CAPSULE_DAYS,
  isCapsuleReady,
} from '@/lib/timeCapsule';
import type { TimeCapsule, TimeCapsuleDays } from '@/lib/timeCapsule';

const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const displayTitle = (capsule: TimeCapsule) => capsule.title.trim() || 'A letter to future me';

export function TimeCapsuleCard({
  capsules,
  onOpen,
}: {
  capsules: TimeCapsule[];
  onOpen: () => void;
}) {
  const [now] = useState(() => Date.now());
  const sealed = capsules
    .filter((capsule) => !isCapsuleReady(capsule, now))
    .sort((a, b) => a.unlockAt.localeCompare(b.unlockAt));
  const ready = capsules.filter(
    (capsule) => isCapsuleReady(capsule, now) && !capsule.openedAt,
  );
  const next = sealed[0];

  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Time capsule
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)]">
            Letters to future you
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--foreground)] opacity-50">
            {capsules.length === 0
              ? 'Write a note to future you. Seal it for 7, 30, or 90 days.'
              : ready.length > 0
                ? `${ready.length} ${ready.length === 1 ? 'letter is' : 'letters are'} ready to open.`
                : sealed.length > 0
                  ? `${sealed.length} sealed ${sealed.length === 1 ? 'letter' : 'letters'} waiting.${next ? ` Next opens ${formatDate(next.unlockAt)}.` : ''}`
                  : 'All letters are opened. You can still read them.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
        >
          Open capsule
        </button>
      </div>
    </section>
  );
}

export function TimeCapsulePanel({
  capsules,
  onSave,
  onOpenLetter,
  onDelete,
  onClose,
}: {
  capsules: TimeCapsule[];
  onSave: (capsule: TimeCapsule) => void;
  onOpenLetter: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<'list' | 'compose'>('list');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [days, setDays] = useState<TimeCapsuleDays>(7);
  const [now] = useState(() => Date.now());
  const sorted = [...capsules].sort((a, b) => a.unlockAt.localeCompare(b.unlockAt));
  const canSeal = message.trim().length > 0;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const seal = () => {
    if (!canSeal) return;
    const createdAt = new Date();
    onSave({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim().slice(0, 80),
      message: message.trim().slice(0, 4000),
      createdAt: createdAt.toISOString(),
      unlockAt: new Date(createdAt.getTime() + days * 86_400_000).toISOString(),
    });
    setTitle('');
    setMessage('');
    setDays(7);
    setView('list');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Time capsule"
        className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
              Time capsule
            </p>
            <h2 className="mt-1 text-xl font-black text-[var(--foreground)]">
              {view === 'compose' ? 'Write to future you' : 'Letters to future you'}
            </h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
              {view === 'compose'
                ? 'Seal it now. It opens when the time is right.'
                : 'A quiet message from the person you were.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close time capsule"
            className="rounded-lg p-1 text-[var(--foreground)] opacity-50 transition hover:opacity-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {view === 'compose' ? (
          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="capsule-title"
                className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50"
              >
                Title (optional)
              </label>
              <input
                id="capsule-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value.slice(0, 80))}
                maxLength={80}
                placeholder="A note for the next version of me"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label
                htmlFor="capsule-message"
                className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50"
              >
                Message
              </label>
              <textarea
                id="capsule-message"
                value={message}
                onChange={(event) => setMessage(event.target.value.slice(0, 4000))}
                maxLength={4000}
                rows={7}
                placeholder="What do you want future you to remember?"
                className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                Unlock after
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TIME_CAPSULE_DAYS.map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setDays(choice)}
                    aria-pressed={days === choice}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                      days === choice
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                    }`}
                  >
                    {choice} days
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={seal}
                disabled={!canSeal}
                className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
              >
                Seal letter
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2.5 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--border)]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setView('compose')}
              className="flex items-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-bold text-white shadow-md transition hover:shadow-lg"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Write a letter
            </button>

            {sorted.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[var(--border)] p-6 text-center">
                <Mail className="mx-auto h-8 w-8 text-[var(--accent)] opacity-60" />
                <p className="mt-2 text-sm font-bold text-[var(--foreground)]">
                  No letters yet.
                </p>
                <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
                  Write one now and let future you find it.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {sorted.map((capsule) => {
                  const ready = isCapsuleReady(capsule, now);
                  return (
                    <div
                      key={capsule.id}
                      className={`rounded-2xl border p-4 ${
                        ready && !capsule.openedAt
                          ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--surface-secondary)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--foreground)]">
                            {displayTitle(capsule)}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-40">
                            <CalendarClock className="h-3 w-3" aria-hidden="true" />
                            Sealed {formatDate(capsule.createdAt)}
                            <span aria-hidden="true">·</span>
                            {capsule.openedAt
                              ? `Opened ${formatDate(capsule.openedAt)}`
                              : ready
                                ? 'Ready to open'
                                : `Opens ${formatDate(capsule.unlockAt)}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDelete(capsule.id)}
                          aria-label="Delete letter"
                          className="shrink-0 text-[var(--foreground)] opacity-30 transition hover:text-red-500 hover:opacity-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {capsule.openedAt ? (
                        <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[var(--surface)] p-3 text-sm leading-relaxed text-[var(--foreground)]">
                          {capsule.message}
                        </p>
                      ) : ready ? (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                            <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                            The seal is ready.
                          </p>
                          <button
                            type="button"
                            onClick={() => onOpenLetter(capsule.id)}
                            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-white transition hover:shadow-md"
                          >
                            Open letter
                          </button>
                        </div>
                      ) : (
                        <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[var(--foreground)] opacity-50">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          Still sealed.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-5 text-[11px] leading-relaxed text-[var(--foreground)] opacity-40">
              Letters are stored on this device. The message stays hidden until you
              open it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
