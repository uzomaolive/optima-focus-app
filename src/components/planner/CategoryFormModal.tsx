'use client';

import React, { useState } from 'react';
import PlannerModal from '@/components/planner/PlannerModal';
import { CATEGORY_COLORS, createPlannerId } from '@/lib/planner';
import type { PlannerCategory } from '@/lib/planner';

export default function CategoryFormModal({
  category,
  onSave,
  onClose,
}: {
  category?: PlannerCategory;
  onSave: (category: PlannerCategory) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLORS[0]);
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName) {
      setError('Give the category a name.');
      return;
    }
    onSave({
      id: category?.id ?? createPlannerId('category'),
      name: nextName,
      description: description.trim(),
      color,
    });
    onClose();
  };

  return (
    <PlannerModal
      title={category ? 'Edit Category' : 'Add Category'}
      subtitle="Categories keep your goals grouped and easy to scan."
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="planner-category-name" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            Category name
          </label>
          <input
            id="planner-category-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Speaking & Community"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)]"
          />
        </div>

        <div>
          <label htmlFor="planner-category-description" className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            Description
          </label>
          <textarea
            id="planner-category-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What belongs in this category?"
            className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--planner-accent)] placeholder:opacity-35"
          />
        </div>

        <fieldset>
          <legend className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
            Colour
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {CATEGORY_COLORS.map((swatch) => {
              const active = color === swatch;
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Use colour ${swatch}`}
                  aria-pressed={active}
                  className={`h-8 w-8 rounded-xl border-2 transition ${
                    active
                      ? 'scale-110 border-[var(--foreground)] shadow-sm'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              );
            })}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-xs font-bold text-[var(--foreground)] opacity-60 transition hover:opacity-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[var(--planner-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[var(--planner-accent-strong)]"
          >
            {category ? 'Save Changes' : 'Add Category'}
          </button>
        </div>
      </form>
    </PlannerModal>
  );
}
