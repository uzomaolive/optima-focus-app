'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  Lock,
  Package,
  Palette,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import WorldCharacter from '@/components/world/WorldCharacter';
import {
  AVATAR_ACCESSORIES,
  AVATAR_EXPRESSIONS,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIR_STYLES,
  AVATAR_OUTFITS,
  AVATAR_POSES,
  AVATAR_SHOES,
  AVATAR_SKINS,
  ITEM_CATEGORIES,
  ROOM_ITEMS,
  THEMES,
  itemOwned,
  itemPrice,
  itemRuleLabel,
  itemsForCategory,
  themeUnlockLabel,
  themeUnlocked,
} from '@/lib/worldRoom';
import type {
  AvatarProfile,
  EquippedItems,
  ItemCategory,
  RoomItem,
  RoomTheme,
  ThemeId,
  WorldProgress,
  WorldState,
} from '@/lib/worldRoom';

export type StudioTab = 'themes' | 'shop' | 'inventory' | 'avatar';

function ItemThumb({ item }: { item: RoomItem }) {
  const { primary, secondary, accent } = item.colors;
  return (
    <svg viewBox="0 0 56 56" className="h-14 w-14 shrink-0" aria-hidden="true">
      <rect width="56" height="56" rx="14" fill={primary} />
      {item.category === 'wallpaper' && (
        <g opacity="0.6">
          <rect width="56" height="56" rx="14" fill={secondary} opacity="0.5" />
          {item.variant === 'stripe' && [12, 24, 36, 48].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="56" stroke={accent} strokeWidth="3" />)}
          {item.variant === 'stars' && <g fill={accent}>{[[12, 14], [30, 10], [44, 22], [18, 36], [38, 42], [26, 26]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />)}</g>}
          {item.variant === 'botanical' && <g fill={accent}><ellipse cx="20" cy="22" rx="8" ry="3" transform="rotate(-28 20 22)" /><ellipse cx="38" cy="38" rx="8" ry="3" transform="rotate(28 38 38)" /></g>}
        </g>
      )}
      {item.category === 'rug' && (
        <>
          <ellipse cx="28" cy="34" rx="22" ry="12" fill={secondary} />
          <ellipse cx="28" cy="31" rx="18" ry="9" fill={accent} opacity="0.7" />
          <ellipse cx="28" cy="31" rx="10" ry="5" fill={primary} />
        </>
      )}
      {item.category === 'desk' && (
        <>
          <rect x="8" y="26" width="40" height="6" rx="3" fill={primary} />
          <rect x="8" y="31" width="40" height="3" rx="1.5" fill={secondary} />
          <rect x="13" y="34" width="4" height="14" rx="2" fill={accent} />
          <rect x="39" y="34" width="4" height="14" rx="2" fill={accent} />
        </>
      )}
      {item.category === 'lighting' && (
        <>
          <circle cx="28" cy="30" r="18" fill={accent} opacity="0.35" />
          <path d="M17 26 H39 L34 14 H22 Z" fill={primary} />
          <rect x="26" y="26" width="4" height="18" rx="2" fill={secondary} />
          <rect x="20" y="42" width="16" height="4" rx="2" fill={secondary} />
        </>
      )}
      {item.category === 'shelf' && (
        <>
          <rect x="10" y="16" width="7" height="26" rx="1.5" fill={primary} />
          <rect x="19" y="20" width="6" height="22" rx="1.5" fill={secondary} />
          <rect x="27" y="14" width="8" height="28" rx="1.5" fill={accent} />
          <circle cx="43" cy="32" r="7" fill={accent} opacity="0.8" />
        </>
      )}
      {item.category === 'plant' && (
        <>
          <path d="M19 36 H37 L34 48 H22 Z" fill={accent} />
          <path d="M28 36 Q20 24 28 12 Q34 22 31 36 Z" fill={secondary} />
          <ellipse cx="19" cy="26" rx="8" ry="4" fill={primary} transform="rotate(-30 19 26)" />
          <ellipse cx="37" cy="24" rx="8" ry="4" fill={primary} transform="rotate(30 37 24)" />
        </>
      )}
      {item.category === 'art' && (
        <>
          <rect x="12" y="10" width="32" height="36" rx="3" fill={accent} />
          <rect x="16" y="14" width="24" height="28" fill={primary} />
          <circle cx="28" cy="26" r="7" fill={secondary} opacity="0.75" />
          <path d="M18 40 L28 28 L38 40 Z" fill={secondary} opacity="0.5" />
        </>
      )}
      {item.category === 'curtain' && (
        <>
          <rect x="14" y="10" width="28" height="36" rx="12" fill={primary} />
          <path d="M22 12 Q18 28 22 44 M34 12 Q38 28 34 44" stroke={secondary} strokeWidth="3" fill="none" opacity="0.7" />
        </>
      )}
      {item.category === 'pet' && (
        <>
          <ellipse cx="28" cy="34" rx="16" ry="11" fill={primary} />
          <circle cx="28" cy="22" r="10" fill={primary} />
          <path d="M19 15 L21 7 L27 13 Z M29 13 L35 7 L37 15 Z" fill={primary} />
          <circle cx="24" cy="22" r="1.6" fill="#1f2937" />
          <circle cx="32" cy="22" r="1.6" fill="#1f2937" />
          <ellipse cx="28" cy="36" rx="6" ry="3" fill={secondary} opacity="0.6" />
        </>
      )}
      {item.category === 'seasonal' && (
        <>
          <circle cx="28" cy="28" r="16" fill={accent} opacity="0.4" />
          <path d="M12 22 Q28 34 44 20" stroke={secondary} strokeWidth="3" fill="none" />
          {[17, 25, 33, 41].map((x, index) => (
            <circle key={x} cx={x} cy={24 + (index % 2 === 0 ? 4 : 1)} r="3" fill={primary} />
          ))}
        </>
      )}
    </svg>
  );
}

function ThemeThumb({ theme, active }: { theme: RoomTheme; active: boolean }) {
  const p = theme.palette;
  return (
    <svg viewBox="0 0 160 100" className="h-24 w-full" aria-hidden="true">
      <rect width="160" height="100" rx="12" fill={p.wall} />
      <rect y="66" width="160" height="34" fill={p.floor} />
      <rect y="64" width="160" height="4" fill={p.trim} />
      <rect x="104" y="14" width="42" height="46" rx="4" fill={p.trim} />
      <rect x="108" y="18" width="34" height="38" rx="3" fill={p.skyDayTop} />
      <rect x="108" y="38" width="34" height="18" rx="3" fill={p.skyDayBottom} opacity="0.8" />
      <rect x="124" y="18" width="2.5" height="38" fill={p.trim} />
      <rect x="108" y="36" width="34" height="2.5" fill={p.trim} />
      <rect x="18" y="26" width="34" height="44" rx="2" fill={p.wallShade} stroke={p.trim} strokeWidth="2" />
      <rect x="23" y="31" width="6" height="34" fill={p.accent} />
      <rect x="31" y="36" width="6" height="29" fill={p.outsideDay} />
      <rect x="39" y="29" width="6" height="36" fill={p.glow} opacity="0.75" />
      <rect x="58" y="48" width="42" height="4" rx="2" fill={p.accent} />
      <rect x="63" y="52" width="4" height="18" fill={p.accent} opacity="0.65" />
      <rect x="91" y="52" width="4" height="18" fill={p.accent} opacity="0.65" />
      <rect x="68" y="38" width="16" height="11" rx="2" fill={p.trim} />
      <circle cx="76" cy="43" r="2" fill={p.glow} />
      <ellipse cx="70" cy="78" rx="30" ry="8" fill={p.accent} opacity="0.4" />
      {active && <rect x="1" y="1" width="158" height="98" rx="11" fill="none" stroke="var(--accent)" strokeWidth="3" />}
    </svg>
  );
}

export default function WorldStudioPanel({
  initialTab,
  state,
  previewItem,
  progress,
  activeThemeId,
  onClose,
  onTabChange,
  onPreview,
  onApplyTheme,
  onEquip,
  onBuy,
  onUpdateAvatar,
}: {
  initialTab: StudioTab;
  state: WorldState;
  previewItem: RoomItem | null;
  progress: WorldProgress;
  activeThemeId: ThemeId;
  onClose: () => void;
  onTabChange: (tab: StudioTab) => void;
  onPreview: (item: RoomItem | null) => void;
  onApplyTheme: (theme: RoomTheme) => void;
  onEquip: (item: RoomItem) => void;
  onBuy: (item: RoomItem) => void;
  onUpdateAvatar: (patch: Partial<AvatarProfile>) => void;
}) {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [category, setCategory] = useState<'all' | ItemCategory>('all');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const changeTab = (next: StudioTab) => {
    setTab(next);
    setCategory('all');
    onPreview(null);
    onTabChange(next);
  };

  const visibleItems = ROOM_ITEMS.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (tab === 'inventory') {
      return itemOwned(item, state, progress);
    }
    return true;
  });

  const tabs: { id: StudioTab; label: string; Icon: typeof Palette }[] = [
    { id: 'themes', label: 'Themes', Icon: Palette },
    { id: 'shop', label: 'Shop', Icon: ShoppingBag },
    { id: 'inventory', label: 'Inventory', Icon: Package },
    { id: 'avatar', label: 'Avatar', Icon: Sparkles },
  ];

  const renderItemCard = (item: RoomItem) => {
    const owned = itemOwned(item, state, progress);
    const equipped = state.equip[item.category] === item.id;
    const previewing = previewItem?.category === item.category && previewItem.id === item.id;
    const price = itemPrice(item);
    const canBuy = !owned && Boolean(item.price) && progress.coinsBalance >= price;
    const lockedByRule = !owned && !item.price;
    return (
      <article
        key={item.id}
        className={`flex flex-col rounded-2xl border p-3 transition ${
          equipped
            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
            : previewing
              ? 'border-[var(--accent)]/60 bg-[var(--surface-secondary)]'
              : 'border-[var(--border)] bg-[var(--surface)]'
        }`}
      >
        <button
          type="button"
          onClick={() => onPreview(previewing ? null : item)}
          aria-pressed={previewing}
          className="flex items-start gap-3 text-left"
        >
          <ItemThumb item={item} />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-black tracking-tight text-[var(--foreground)]">
                {item.name}
              </span>
              {equipped && (
                <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-white">
                  Equipped
                </span>
              )}
              {previewing && (
                <span className="rounded-full border border-[var(--border)] px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-60">
                  Preview
                </span>
              )}
            </span>
            <span className="mt-1 block text-[10px] leading-snug text-[var(--foreground)] opacity-50">
              {item.description}
            </span>
          </span>
        </button>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
            {owned
              ? 'Owned'
              : item.price
                ? `${item.price} coins`
                : itemRuleLabel(item, progress)}
          </span>
          {owned ? (
            <button
              type="button"
              onClick={() => {
                onPreview(null);
                onEquip(item);
              }}
              disabled={equipped}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] transition hover:border-[var(--accent)]/50 disabled:cursor-default disabled:opacity-45"
            >
              {equipped ? 'In room' : 'Equip'}
            </button>
          ) : item.price ? (
            <button
              type="button"
              onClick={() => {
                onPreview(null);
                onBuy(item);
              }}
              disabled={!canBuy}
              className="rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-[9px] font-black uppercase tracking-widest text-white transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
            >
              {canBuy ? `Buy · ${price}` : `Need ${price - progress.coinsBalance} more`}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[var(--border)] px-2 py-1 text-[9px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-45">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Reward
            </span>
          )}
        </div>
        {lockedByRule && (
          <p className="mt-2 text-[9px] font-bold leading-snug text-[var(--foreground)] opacity-40">
            {itemRuleLabel(item, progress)}
          </p>
        )}
      </article>
    );
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <button
        type="button"
        aria-label="Close customisation panel"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/30 backdrop-blur-[2px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Customise your focus room"
        className="relative z-10 flex h-full w-full max-w-xl min-w-0 flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] p-5 sm:p-6">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
              Your sanctuary
            </p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-[var(--foreground)]">
              Customise your room
            </h2>
            <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
              Pick a theme, decorate, or make your character your own.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[10px] font-black text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {progress.coinsBalance}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customisation panel"
              className="rounded-lg p-1.5 text-[var(--foreground)] opacity-50 transition hover:bg-[var(--surface-secondary)] hover:opacity-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Customisation sections"
          className="flex gap-1.5 overflow-x-auto border-b border-[var(--border)] px-5 py-3 sm:px-6"
        >
          {tabs.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => changeTab(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest transition ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-65 hover:opacity-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {tab === 'themes' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-55">
                Themes change the light, walls, floor, and window mood. Each one unlocks as your focus practice grows.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {THEMES.map((theme) => {
                  const unlocked = themeUnlocked(theme, progress);
                  const active = activeThemeId === theme.id;
                  return (
                    <article
                      key={theme.id}
                      className={`rounded-2xl border p-3 ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--surface)]'
                      }`}
                    >
                      <ThemeThumb theme={theme} active={active} />
                      <div className="mt-3 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-black tracking-tight text-[var(--foreground)]">
                            {theme.name}
                          </h3>
                          <p className="mt-1 text-[10px] leading-snug text-[var(--foreground)] opacity-50">
                            {theme.tagline}
                          </p>
                        </div>
                        {active && <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />}
                      </div>
                      <p className="mt-2 text-[10px] leading-snug text-[var(--foreground)] opacity-45">
                        {theme.description}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--foreground)] opacity-45">
                          {themeUnlockLabel(theme, progress)}
                        </span>
                        <button
                          type="button"
                          disabled={!unlocked || active}
                          onClick={() => onApplyTheme(theme)}
                          className="rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-[9px] font-black uppercase tracking-widest text-white transition hover:shadow-md disabled:cursor-default disabled:bg-[var(--surface-secondary)] disabled:text-[var(--foreground)] disabled:opacity-50"
                        >
                          {active ? 'Applied' : unlocked ? 'Apply' : 'Locked'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {(tab === 'shop' || tab === 'inventory') && (
            <div
              className={`${tab === 'shop' ? 'space-y-4' : 'space-y-4'} ${tab === 'inventory' ? '' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-55">
                  {tab === 'shop'
                    ? 'Earn coins by focusing, finishing tasks, and writing reflections. Tap an item to preview it in your room.'
                    : 'Everything you own. Tap an item to preview, then equip what fits your mood.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  aria-pressed={category === 'all'}
                  className={`rounded-lg px-2.5 py-1.5 text-[9px] font-black uppercase tracking-widest transition ${
                    category === 'all'
                      ? 'bg-[var(--foreground)] text-[var(--surface)]'
                      : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-60 hover:opacity-100'
                  }`}
                >
                  All
                </button>
                {ITEM_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={category === cat.id}
                    className={`rounded-lg px-2.5 py-1.5 text-[9px] font-black uppercase tracking-widest transition ${
                      category === cat.id
                        ? 'bg-[var(--foreground)] text-[var(--surface)]'
                        : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-60 hover:opacity-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {visibleItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center">
                  <p className="text-sm font-bold text-[var(--foreground)]">
                    {tab === 'inventory'
                      ? 'Nothing in this category yet.'
                      : 'Nothing matches this category.'}
                  </p>
                  <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
                    {tab === 'inventory'
                      ? 'Visit the shop or keep focusing to unlock more items.'
                      : 'Try another category.'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {visibleItems.map((item) => renderItemCard(item))}
                </div>
              )}
              {previewItem && tab !== 'inventory' && (
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--accent)]">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Previewing {previewItem.name} in your room
                </p>
              )}
            </div>
          )}

          {tab === 'avatar' && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--accent-soft)] via-[var(--surface-secondary)] to-[var(--surface)] p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-44 w-36 shrink-0 items-end justify-center rounded-2xl bg-[var(--surface)] p-2 shadow-inner">
                    <WorldCharacter
                      avatar={state.avatar}
                      className="h-full w-full"
                      label={`Character preview: ${state.avatar.hairStyle} hair, ${state.avatar.outfit} outfit, ${state.avatar.expression} expression`}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">
                      Your character
                    </p>
                    <p className="mt-1 text-sm font-black tracking-tight text-[var(--foreground)]">
                      {state.avatar.hairStyle === 'bob'
                        ? 'Soft bob'
                        : state.avatar.hairStyle === 'waves'
                          ? 'Loose waves'
                          : state.avatar.hairStyle === 'short'
                            ? 'Cropped cut'
                            : state.avatar.hairStyle === 'bun'
                              ? 'Top bun'
                              : state.avatar.hairStyle === 'braids'
                                ? 'Braids'
                                : 'Curls'}
                      {' · '}
                      {AVATAR_OUTFITS.find((outfit) => outfit.id === state.avatar.outfit)?.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--foreground)] opacity-55">
                      Your character sits with you while you focus, reads during breaks, and celebrates finished sessions.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                  Skin tone
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {AVATAR_SKINS.map((item) => {
                    const active = state.avatar.skin === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ skin: item.id })}
                        aria-pressed={active}
                        aria-label={item.label}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[10px] font-bold transition ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border)] bg-[var(--surface-secondary)]'
                        }`}
                      >
                        <span className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: item.skin }} />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    Hairstyle
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {AVATAR_HAIR_STYLES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ hairStyle: item.id })}
                        aria-pressed={state.avatar.hairStyle === item.id}
                        className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                          state.avatar.hairStyle === item.id
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    Hair colour
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {AVATAR_HAIR_COLORS.map((item) => {
                      const active = state.avatar.hairColor === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onUpdateAvatar({ hairColor: item.id })}
                          aria-pressed={active}
                          aria-label={item.label}
                          title={item.label}
                          className={`h-8 w-8 rounded-full border-2 transition ${
                            active ? 'border-[var(--accent)] scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: item.color }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    Outfit
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {AVATAR_OUTFITS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ outfit: item.id })}
                        aria-pressed={state.avatar.outfit === item.id}
                        className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${
                          state.avatar.outfit === item.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border)] bg-[var(--surface-secondary)] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ backgroundColor: item.main }} />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    Accessories
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {AVATAR_ACCESSORIES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ accessory: item.id })}
                        aria-pressed={state.avatar.accessory === item.id}
                        className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                          state.avatar.accessory === item.id
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    Shoes
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {AVATAR_SHOES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ shoes: item.id })}
                        aria-pressed={state.avatar.shoes === item.id}
                        className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${
                          state.avatar.shoes === item.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border)] bg-[var(--surface-secondary)] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ backgroundColor: item.main }} />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    Expression
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {AVATAR_EXPRESSIONS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ expression: item.id })}
                        aria-pressed={state.avatar.expression === item.id}
                        className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                          state.avatar.expression === item.id
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-55">
                    Idle pose
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {AVATAR_POSES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ pose: item.id })}
                        aria-pressed={state.avatar.pose === item.id}
                        className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                          state.avatar.pose === item.id
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-[var(--foreground)] opacity-40">
                Changes save automatically. When a focus session starts, your character sits at the desk. During a break they relax, and finished sessions make them celebrate.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export const itemCategoryLabel = (category: ItemCategory) =>
  ITEM_CATEGORIES.find((item) => item.id === category)?.label ?? category;
export const itemsInCategory = (category: ItemCategory) => itemsForCategory(category);

// Keep type import used for consumers that pass equipped state.
export type { EquippedItems };
