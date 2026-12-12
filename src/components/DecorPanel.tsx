'use client';

import React, { useEffect, useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import {
  DECOR_SLOTS,
  SEASON_OPTIONS,
  isUnlocked,
  itemsForSlot,
  unlockLabel,
} from '@/lib/decor';
import type { DecorSettings, DecorSlot, DecorStats, Season } from '@/lib/decor';

type PanelTab = DecorSlot | 'season';

export default function DecorPanel({
  decor,
  stats,
  onChange,
  onClose,
}: {
  decor: DecorSettings;
  stats: DecorStats;
  onChange: (next: DecorSettings) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<PanelTab>('wall');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const items = tab === 'season' ? [] : itemsForSlot(tab);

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
        aria-label="Decorate your room"
        className="relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
              Decorate
            </p>
            <h2 className="mt-1 text-xl font-black text-[var(--foreground)]">Make the room yours</h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
              Unlocks come from focus you already did.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close decor panel"
            className="rounded-lg p-1 text-[var(--foreground)] opacity-50 transition hover:opacity-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {DECOR_SLOTS.map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setTab(slot.id)}
              aria-pressed={tab === slot.id}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                tab === slot.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
              }`}
            >
              {slot.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTab('season')}
            aria-pressed={tab === 'season'}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
              tab === 'season'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
            }`}
          >
            Season
          </button>
        </div>

        {tab === 'season' ? (
          <div className="mt-5">
            <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-50">
              Auto follows the real month. Choose a season to set the window mood.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SEASON_OPTIONS.map((season) => {
                const active = decor.season === season.id;
                return (
                  <button
                    key={season.id}
                    type="button"
                    onClick={() => onChange({ ...decor, season: season.id as Season })}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: season.color }}
                    />
                    {season.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {items.map((item) => {
              const unlocked = isUnlocked(item.rule, stats);
              const equipped = decor[item.slot] === item.id;
              return (
                <button
                  key={`${item.slot}-${item.id}`}
                  type="button"
                  disabled={!unlocked}
                  aria-pressed={equipped}
                  onClick={() => onChange({ ...decor, [item.slot]: item.id })}
                  className={`rounded-2xl border p-3 text-left transition ${
                    equipped
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)]'
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-9 w-9 shrink-0 rounded-lg border border-black/5 shadow-inner"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[var(--foreground)]">
                          {item.name}
                        </span>
                        {equipped ? (
                          <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        ) : !unlocked ? (
                          <Lock className="h-4 w-4 shrink-0 opacity-40" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[var(--foreground)] opacity-50">
                        {unlocked ? item.description : unlockLabel(item.rule)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <p className="mt-5 text-[11px] leading-relaxed text-[var(--foreground)] opacity-40">
          Changes save automatically. The free item in each slot is always available.
        </p>
      </div>
    </div>
  );
}
