'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Moon,
  Package,
  Palette,
  ShoppingBag,
  Sparkles,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import type { CompanionState } from '@/components/Companion';
import { AMBIENCE_OPTIONS, SEASON_OPTIONS } from '@/lib/decor';
import type { Ambience, Season } from '@/lib/decor';
import RoomScene from '@/components/world/RoomScene';
import WorldCharacter from '@/components/world/WorldCharacter';
import WorldStudioPanel from '@/components/world/WorldStudioPanel';
import type { StudioTab } from '@/components/world/WorldStudioPanel';
import { dayKey, formatMinutes } from '@/lib/focusData';
import type { HistoryEntry, TaskRecord } from '@/lib/focusData';
import type { AchievementStats } from '@/lib/achievements';
import {
  AVATAR_OUTFITS,
  AVATAR_POSES,
  ROOM_ITEMS,
  WINDOW_VIEW_LABELS,
  applyTheme,
  buildWorldProgress,
  buyItem,
  equipItem,
  getActiveTheme,
  itemById,
  itemOwned,
  loadWorldState,
  saveWorldState,
  themeUnlocked,
} from '@/lib/worldRoom';
import type {
  AvatarProfile,
  RoomItem,
  RoomTheme,
  TimeOfDay,
  WindowView,
  WorldState,
} from '@/lib/worldRoom';
import type { WorldMemory, WorldPlannerSummary } from '@/lib/world';

type HotspotId = 'character' | 'bookshelf' | 'plant' | 'window' | 'lamp' | 'pet' | 'desk';

const HOTSPOTS: {
  id: HotspotId;
  label: string;
  style: React.CSSProperties;
}[] = [
  { id: 'bookshelf', label: 'Bookshelf', style: { left: '4.8%', top: '15%', width: '23.5%', height: '60%' } },
  { id: 'window', label: 'Window', style: { left: '65.5%', top: '6%', width: '29.5%', height: '50%' } },
  { id: 'plant', label: 'Plant', style: { left: '85%', top: '50%', width: '13%', height: '46%' } },
  { id: 'character', label: 'Character', style: { left: '50%', top: '36%', width: '20%', height: '33%' } },
  { id: 'desk', label: 'Laptop', style: { left: '34%', top: '48%', width: '17%', height: '21%' } },
  { id: 'lamp', label: 'Lamp', style: { left: '77%', top: '52%', width: '8%', height: '17%' } },
  { id: 'pet', label: 'Pet', style: { left: '14%', top: '77%', width: '15%', height: '18%' } },
];

const PLANT_STAGES = [
  { name: 'Seedling', minMinutes: 0 },
  { name: 'Sprout', minMinutes: 25 },
  { name: 'Sapling', minMinutes: 120 },
  { name: 'Blooming', minMinutes: 300 },
  { name: 'Flourishing', minMinutes: 750 },
  { name: 'Tree', minMinutes: 1500 },
];

const WINDOW_VIEWS: WindowView[] = ['garden', 'city', 'forest', 'lake', 'mountains'];
const TIME_OPTIONS: { id: TimeOfDay; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'day', label: 'Day' },
  { id: 'night', label: 'Night' },
];

const PET_LINES: Record<string, string> = {
  momo: 'Momo is keeping an eye on your focus stack.',
  cat: 'Biscuit is curled up on the rug, purring softly.',
  bunny: 'Pebble is resting by the rug with twitching ears.',
  fox: 'Rusty is dozing in a warm patch of light.',
};

export default function FocusRoom({
  history,
  focusMinutes,
  tasks,
  journalEntries,
  journalMemories,
  achievementStats,
  plannerSummary,
  companionState,
  onStartFocus,
  onOpenGarden,
  onOpenCabinet,
  onOpenLibrary,
}: {
  history: HistoryEntry[];
  focusMinutes: number;
  tasks: TaskRecord[];
  journalEntries: number;
  journalMemories: WorldMemory[];
  achievementStats: AchievementStats;
  plannerSummary: WorldPlannerSummary;
  companionState: CompanionState;
  onStartFocus: () => void;
  onOpenGarden: () => void;
  onOpenCabinet: () => void;
  onOpenLibrary: () => void;
}) {
  const [state, setState] = useState<WorldState>(() => loadWorldState());
  const [studioTab, setStudioTab] = useState<StudioTab | null>(null);
  const [previewItem, setPreviewItem] = useState<RoomItem | null>(null);
  const [hotspot, setHotspot] = useState<HotspotId | null>(null);
  const [watered, setWatered] = useState(false);
  const roomScrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = roomScrollerRef.current;
    if (scroller && scroller.scrollWidth > scroller.clientWidth + 4) {
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
    }
  }, []);

  const progress = buildWorldProgress({
    history,
    focusMinutes,
    journalEntries,
    achievementStats,
    plannerSummary,
    spentCoins: state.spentCoins,
  });
  const activeTheme = getActiveTheme(state, progress);
  const sceneState: WorldState = previewItem
    ? {
        ...state,
        equip: { ...state.equip, [previewItem.category]: previewItem.id },
      }
    : state;
  const sceneTheme = getActiveTheme(sceneState, progress);
  const characterPose =
    companionState === 'celebrating'
      ? 'celebrate'
      : companionState === 'focusing'
        ? 'desk'
        : companionState === 'break'
          ? 'relaxing'
          : state.avatar.pose;
  const characterExpression =
    companionState === 'celebrating'
      ? 'happy'
      : companionState === 'focusing'
        ? 'focused'
        : state.avatar.expression;

  const todayKey = dayKey();
  const todayDeskTasks = tasks
    .filter(
      (task) =>
        !task.completed && (!task.scheduledDate || task.scheduledDate === todayKey),
    )
    .sort((a, b) => a.title.localeCompare(b.title));

  const stageIndex = PLANT_STAGES.reduce(
    (current, stage, index) =>
      progress.totalMinutes >= stage.minMinutes ? index : current,
    0,
  );
  const stage = PLANT_STAGES[stageIndex];
  const nextStage = PLANT_STAGES[stageIndex + 1];
  const plantMinutesToNext = nextStage
    ? Math.max(0, nextStage.minMinutes - progress.totalMinutes)
    : 0;
  const flowers =
    progress.activeDays >= 7
      ? 3
      : progress.streak >= 5
        ? 2
        : progress.streak >= 3
          ? 1
          : 0;

  const petItem = itemById(state.equip.pet) ?? itemById('momo')!;
  const ownedPets = ROOM_ITEMS.filter(
    (item) => item.category === 'pet' && itemOwned(item, state, progress),
  );
  const ownedShelfItems = ROOM_ITEMS.filter(
    (item) => item.category === 'shelf' && itemOwned(item, state, progress),
  );
  const shelfItem = itemById(state.equip.shelf) ?? itemById('books')!;
  const outfitLabel =
    AVATAR_OUTFITS.find((outfit) => outfit.id === state.avatar.outfit)?.label ?? 'outfit';

  const commit = (next: WorldState) => {
    setState(next);
    saveWorldState(next);
  };

  const openStudio = (tab: StudioTab) => {
    setHotspot(null);
    setPreviewItem(null);
    setStudioTab(tab);
  };

  const handleApplyTheme = (theme: RoomTheme) => {
    if (!themeUnlocked(theme, progress)) return;
    commit(applyTheme(state, theme));
  };

  const handleEquip = (item: RoomItem) => {
    const next = equipItem(state, item, progress);
    if (next) commit(next);
  };

  const handleBuy = (item: RoomItem) => {
    const next = buyItem(state, item, progress);
    if (next) commit(next);
  };

  const updateAvatar = (patch: Partial<AvatarProfile>) => {
    commit({ ...state, avatar: { ...state.avatar, ...patch } });
  };

  const updateWindowView = (windowView: WindowView) => {
    commit({ ...state, windowView });
  };

  const updateTimeOfDay = (timeOfDay: TimeOfDay) => {
    commit({ ...state, timeOfDay });
  };

  const updateSeason = (season: Season) => {
    commit({ ...state, season });
  };

  const updateAmbience = (ambience: Ambience) => {
    commit({ ...state, ambience });
  };

  const toggleLamp = () => {
    commit({ ...state, lampOn: !state.lampOn });
  };

  const togglePet = (petId: string) => {
    commit({ ...state, equip: { ...state.equip, pet: petId } });
  };

  const renderHotspotCard = () => {
    if (!hotspot) return null;
    const close = () => setHotspot(null);
    if (hotspot === 'character') {
      return (
        <div className="absolute bottom-[76px] left-3 right-3 z-30 sm:bottom-24 rounded-2xl border border-white/15 bg-black/70 p-4 text-white shadow-xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-80">
          <HotspotHeader title="Your character" onClose={close} />
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            {companionState === 'focusing'
              ? 'Focused at the desk with you.'
              : companionState === 'celebrating'
                ? 'Celebrating a finished session!'
                : companionState === 'break'
                  ? 'Taking a gentle break in the room.'
                  : 'Taking a quiet moment in the room.'}{' '}
            Wearing {outfitLabel.toLowerCase()}.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {AVATAR_POSES.map((pose) => (
              <button
                key={pose.id}
                type="button"
                onClick={() => updateAvatar({ pose: pose.id })}
                aria-pressed={state.avatar.pose === pose.id}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                  state.avatar.pose === pose.id
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {pose.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => openStudio('avatar')}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-900 transition hover:bg-white/90"
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            Customise character
          </button>
        </div>
      );
    }
    if (hotspot === 'bookshelf') {
      return (
        <div className="absolute bottom-[76px] left-3 right-3 z-30 sm:bottom-24 rounded-2xl border border-white/15 bg-black/70 p-4 text-white shadow-xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-80">
          <HotspotHeader title="Your bookshelf" onClose={close} />
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            Showing <span className="font-bold text-white">{shelfItem.name}</span>. You have collected{' '}
            {ownedShelfItems.length} shelf {ownedShelfItems.length === 1 ? 'style' : 'styles'} so far.
          </p>
          {journalMemories.length > 0 ? (
            <ul className="mt-2 space-y-1.5">
              {journalMemories.slice(0, 2).map((memory) => (
                <li key={memory.date} className="rounded-lg bg-white/10 px-2.5 py-2 text-[10px] leading-snug text-white/75">
                  <span className="font-bold text-white/90">{memory.date}</span>: {memory.excerpt || 'A quiet page.'}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[10px] text-white/55">
              Write in the Journal to add memories to your library shelf.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              close();
              onOpenLibrary();
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-900 transition hover:bg-white/90"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Open My Library
          </button>
        </div>
      );
    }
    if (hotspot === 'plant') {
      return (
        <div className="absolute bottom-[76px] left-3 right-3 z-30 sm:bottom-24 rounded-2xl border border-white/15 bg-black/70 p-4 text-white shadow-xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-80">
          <HotspotHeader title="Your focus plant" onClose={close} />
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            Your plant is a <span className="font-bold text-white">{stage.name}</span> after{' '}
            {formatMinutes(progress.totalMinutes)} of focused work.
            {nextStage
              ? ` ${formatMinutes(plantMinutesToNext)} until it becomes a ${nextStage.name}.`
              : ' It has reached its full height.'}
          </p>
          {watered && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-400/15 px-2.5 py-1.5 text-[10px] font-bold text-emerald-200">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              A little water, a little shine.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setWatered(true)}
              className="rounded-lg bg-emerald-300/15 px-2.5 py-1.5 text-[10px] font-bold text-emerald-100 transition hover:bg-emerald-300/25"
            >
              Water plant
            </button>
            <button
              type="button"
              onClick={() => {
                close();
                onOpenGarden();
              }}
              className="rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-900 transition hover:bg-white/90"
            >
              Visit My Garden
            </button>
          </div>
        </div>
      );
    }
    if (hotspot === 'window') {
      return (
        <div className="absolute bottom-[76px] left-3 right-3 z-30 sm:bottom-24 max-h-[calc(100%-6rem)] overflow-y-auto rounded-2xl border border-white/15 bg-black/70 p-4 text-white shadow-xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-80">
          <HotspotHeader title="Window view" onClose={close} />
          <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-white/50">
            Look outside
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {WINDOW_VIEWS.map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => updateWindowView(view)}
                aria-pressed={state.windowView === view}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                  state.windowView === view
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {WINDOW_VIEW_LABELS[view]}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-white/50">
            Light
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {TIME_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => updateTimeOfDay(option.id)}
                aria-pressed={state.timeOfDay === option.id}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                  state.timeOfDay === option.id
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {option.id === 'day' ? (
                  <Sun className="h-3 w-3" aria-hidden="true" />
                ) : option.id === 'night' ? (
                  <Moon className="h-3 w-3" aria-hidden="true" />
                ) : null}
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-white/50">
            Season
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {SEASON_OPTIONS.map((season) => (
              <button
                key={season.id}
                type="button"
                onClick={() => updateSeason(season.id)}
                aria-pressed={state.season === season.id}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                  state.season === season.id
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: season.color }}
                  aria-hidden="true"
                />
                {season.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-white/50">
            Weather
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {AMBIENCE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => updateAmbience(option.id)}
                aria-pressed={state.ambience === option.id}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                  state.ambience === option.id
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      );
    }
    if (hotspot === 'lamp') {
      return (
        <div className="absolute bottom-[76px] left-3 right-3 z-30 sm:bottom-24 rounded-2xl border border-white/15 bg-black/70 p-4 text-white shadow-xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-80">
          <HotspotHeader title="Desk light" onClose={close} />
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            {state.lampOn
              ? 'The lamp is casting a warm pool of light across the desk.'
              : 'The lamp is off. The room rests in softer light.'}
          </p>
          <button
            type="button"
            onClick={toggleLamp}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-900 transition hover:bg-white/90"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {state.lampOn ? 'Turn lamp off' : 'Turn lamp on'}
          </button>
        </div>
      );
    }
    if (hotspot === 'pet') {
      return (
        <div className="absolute bottom-[76px] left-3 right-3 z-30 sm:bottom-24 rounded-2xl border border-white/15 bg-black/70 p-4 text-white shadow-xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-80">
          <HotspotHeader title={petItem.name} onClose={close} />
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            {PET_LINES[petItem.variant] ?? petItem.description}
          </p>
          <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-white/50">
            Pets you own
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ownedPets.map((pet) => (
              <button
                key={pet.id}
                type="button"
                onClick={() => togglePet(pet.id)}
                aria-pressed={state.equip.pet === pet.id}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                  state.equip.pet === pet.id
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {pet.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => openStudio('shop')}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-white/20"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            More pets in the shop
          </button>
        </div>
      );
    }
    return (
      <div className="absolute bottom-[76px] left-3 right-3 z-30 sm:bottom-24 rounded-2xl border border-white/15 bg-black/70 p-4 text-white shadow-xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-80">
        <HotspotHeader title="On the desk today" onClose={close} />
        {todayDeskTasks.length === 0 ? (
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            A clear desk. Add a task in Pomodoro when you are ready.
          </p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {todayDeskTasks.slice(0, 3).map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-2 text-[10px] font-bold text-white/85"
              >
                <span className="h-2 w-2 shrink-0 rounded-full border border-white/60" />
                <span className="truncate">{task.title}</span>
              </li>
            ))}
            {todayDeskTasks.length > 3 && (
              <li className="text-[10px] font-bold text-white/50">
                +{todayDeskTasks.length - 3} more on the desk
              </li>
            )}
          </ul>
        )}
        <button
          type="button"
          onClick={() => {
            close();
            onStartFocus();
          }}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-900 transition hover:bg-white/90"
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          Open Pomodoro
        </button>
      </div>
    );
  };

  const profileChip = (mobile = false) => (
    <button
      type="button"
      onClick={() => openStudio('avatar')}
      className={`${
        mobile
          ? 'rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-2 text-[var(--foreground)] hover:border-[var(--accent)]/40'
          : 'pointer-events-auto rounded-2xl border border-white/15 bg-black/45 px-2.5 py-2 text-white shadow-lg backdrop-blur-md hover:bg-black/60'
      } flex min-w-0 items-center gap-2.5 text-left transition`}
      aria-label={`Open character profile. Level ${progress.level}, ${progress.xpInLevel} of 100 XP.`}
    >
      <span
        className={`flex h-10 w-9 shrink-0 items-end justify-center overflow-hidden rounded-xl ${
          mobile ? 'bg-[var(--surface)]' : 'bg-white/10'
        }`}
      >
        <WorldCharacter avatar={state.avatar} pose={state.avatar.pose} className="h-11 w-9" />
      </span>
      <span className="min-w-0">
        <span
          className={`block text-[10px] font-black uppercase tracking-widest ${
            mobile ? 'text-[var(--foreground)]' : 'text-white/90'
          }`}
        >
          Level {progress.level}
        </span>
        <span
          className={`mt-1 block h-1.5 w-20 overflow-hidden rounded-full ${
            mobile ? 'bg-[var(--border)]' : 'bg-white/20'
          }`}
        >
          <span
            className="block h-full rounded-full bg-amber-400 transition-all duration-700"
            style={{ width: `${progress.xpInLevel}%` }}
          />
        </span>
        <span
          className={`mt-1 block text-[8px] font-bold uppercase tracking-widest ${
            mobile ? 'text-[var(--foreground)] opacity-45' : 'text-white/50'
          }`}
        >
          {progress.xpInLevel}/100 XP
        </span>
      </span>
    </button>
  );

  const coinChip = (mobile = false) => (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3 py-2 text-[10px] font-black uppercase tracking-widest ${
        mobile
          ? 'border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300'
          : 'pointer-events-auto border border-white/15 bg-black/45 text-amber-200 shadow-lg backdrop-blur-md'
      }`}
      title={`Earned ${progress.coinsEarned} coins, spent ${progress.coinsSpent}`}
    >
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      {progress.coinsBalance}
    </span>
  );

  const dock = (
    <>
      <DockButton
        label="Customise"
        Icon={Palette}
        onClick={() => openStudio('themes')}
        ariaLabel="Customise room themes and avatar"
      />
      <DockButton
        label="Shop"
        Icon={ShoppingBag}
        onClick={() => openStudio('shop')}
        ariaLabel="Open decoration shop"
      />
      <DockButton
        label="Inventory"
        Icon={Package}
        onClick={() => openStudio('inventory')}
        ariaLabel="Open decoration inventory"
      />
      <DockButton
        label="Cabinet"
        Icon={Trophy}
        onClick={onOpenCabinet}
        ariaLabel="Open Achievement Cabinet"
      />
      <DockButton
        label="Focus"
        Icon={Clock}
        onClick={onStartFocus}
        ariaLabel="Start a focus session"
        accent
      />
    </>
  );

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="flex items-center justify-between gap-2 px-3 py-3 sm:hidden">
        {profileChip(true)}
        {coinChip(true)}
      </div>

      <div ref={roomScrollerRef} className="world-room-scroll overflow-x-auto">
        <div className="relative min-w-[700px] sm:min-w-0">
          <RoomScene
            state={sceneState}
            theme={sceneTheme}
            avatar={state.avatar}
            characterPose={characterPose}
            characterExpression={characterExpression}
            stage={stageIndex}
            flowers={flowers}
            deskTasks={todayDeskTasks.map((task) => task.title)}
            deskTaskCount={todayDeskTasks.length}
            companionState={companionState}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10" />

          {/* Interactive room hotspots */}
          {HOTSPOTS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${item.label}: interact with your room`}
              aria-pressed={hotspot === item.id}
              onClick={() => setHotspot((current) => (current === item.id ? null : item.id))}
              style={item.style}
              className="group absolute z-10 rounded-2xl border border-transparent transition hover:border-white/55 hover:bg-white/5 focus-visible:border-white/80 focus-visible:bg-white/10"
            >
              <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 group-focus-visible:opacity-100">
                {item.label}
              </span>
            </button>
          ))}

          {/* Desktop profile and coin HUD */}
          <div className="pointer-events-none absolute inset-x-4 top-4 z-20 hidden items-start justify-between gap-2 sm:flex">
            {profileChip(false)}
            {coinChip(false)}
          </div>

          {/* Desktop floating action dock */}
          <div className="absolute bottom-4 left-1/2 z-20 hidden max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-2xl border border-white/15 bg-black/50 p-2 text-white shadow-lg backdrop-blur-md sm:flex">
            {dock}
          </div>
        </div>
      </div>

      {/* Mobile action dock */}
      <div className="flex items-center justify-center gap-0.5 overflow-x-auto border-t border-slate-800 bg-slate-900 px-2 py-2 text-white sm:hidden">
        {dock}
      </div>

      {renderHotspotCard()}

      {studioTab && (
        <WorldStudioPanel
          key={studioTab}
          initialTab={studioTab}
          state={state}
          previewItem={previewItem}
          progress={progress}
          activeThemeId={activeTheme.id}
          onClose={() => {
            setStudioTab(null);
            setPreviewItem(null);
          }}
          onTabChange={() => {}}
          onPreview={setPreviewItem}
          onApplyTheme={handleApplyTheme}
          onEquip={handleEquip}
          onBuy={handleBuy}
          onUpdateAvatar={updateAvatar}
        />
      )}
    </section>
  );
}

function HotspotHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <h3 className="text-xs font-black uppercase tracking-widest text-white/90">{title}</h3>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close room interaction"
        className="-mr-1 -mt-1 rounded-lg p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function DockButton({
  label,
  Icon,
  onClick,
  ariaLabel,
  accent = false,
}: {
  label: string;
  Icon: typeof Palette;
  onClick: () => void;
  ariaLabel: string;
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[8px] font-black uppercase tracking-widest transition sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-[9px] ${
        accent
          ? 'bg-[var(--accent)] text-white hover:bg-[var(--accent)]/90'
          : 'text-white/80 hover:bg-white/15 hover:text-white'
      }`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  );
}
