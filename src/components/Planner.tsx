'use client';

import React, { useEffect, useState } from 'react';
import {
  Layers,
  LayoutDashboard,
  NotebookPen,
  Target,
} from 'lucide-react';
import PlannerDashboard from '@/components/planner/PlannerDashboard';
import PlannerPlanView from '@/components/planner/PlannerPlanView';
import PlannerReviewsView from '@/components/planner/PlannerReviewsView';
import PlannerCategoriesView from '@/components/planner/PlannerCategoriesView';
import GoalFormModal from '@/components/planner/GoalFormModal';
import GoalDetailModal from '@/components/planner/GoalDetailModal';
import CategoryFormModal from '@/components/planner/CategoryFormModal';
import QuickTaskModal from '@/components/planner/QuickTaskModal';
import { subscribeTasksChanged } from '@/lib/focusData';
import {
  createPlannerId,
  createTimestamp,
  loadPlannerData,
  loadPlannerTasks,
  loadRecentJournalPreviews,
  plannerToday,
  savePlannerData,
  savePlannerTasks,
} from '@/lib/planner';
import {
  GOAL_LEVEL_ORDER,
  defaultPeriodKey as getDefaultPeriodKey,
  goalLevelRank,
  periodKeysForYear,
  periodRange,
} from '@/lib/plannerPeriods';
import type {
  GoalLevel,
  PlannerCategory,
  PlannerData,
  PlannerGoal,
  PlannerReview,
  PlannerTask,
} from '@/lib/planner';

type PlannerView = 'dashboard' | 'plan' | 'reviews' | 'categories';

type GoalFormState = {
  goal?: PlannerGoal;
  defaultLevel?: GoalLevel;
  defaultPeriodKey?: string;
  defaultParentGoalId?: string | null;
};

const NAV_ITEMS: { id: PlannerView; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'plan', label: 'Plan', Icon: Target },
  { id: 'reviews', label: 'Reviews', Icon: NotebookPen },
  { id: 'categories', label: 'Categories', Icon: Layers },
];

const createPlanPeriods = (year: number): Record<GoalLevel, string> => {
  const today = plannerToday();
  return {
    annual: getDefaultPeriodKey('annual', year, today),
    quarterly: getDefaultPeriodKey('quarterly', year, today),
    monthly: getDefaultPeriodKey('monthly', year, today),
    weekly: getDefaultPeriodKey('weekly', year, today),
    daily: getDefaultPeriodKey('daily', year, today),
  };
};

export default function Planner({
  onOpenJournal,
  onOpenCalendar,
  onOpenPomodoro,
}: {
  onOpenJournal?: () => void;
  onOpenCalendar?: () => void;
  onOpenPomodoro?: () => void;
} = {}) {
  const [data, setData] = useState<PlannerData>(() => loadPlannerData());
  const [tasks, setTasks] = useState<PlannerTask[]>(() => loadPlannerTasks());
  const [journalEntries] = useState(() => loadRecentJournalPreviews(3));
  const [view, setView] = useState<PlannerView>('dashboard');
  const [planLevel, setPlanLevel] = useState<GoalLevel>('annual');
  const [planPeriods, setPlanPeriods] = useState<Record<GoalLevel, string>>(() =>
    createPlanPeriods(data.year),
  );
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [goalForm, setGoalForm] = useState<GoalFormState | null>(null);
  const [goalDetailId, setGoalDetailId] = useState<string | null>(null);
  const [categoryModal, setCategoryModal] = useState<{ category?: PlannerCategory } | null>(null);
  const [quickTask, setQuickTask] = useState<{
    defaultDate: string;
    defaultGoalId?: string | null;
  } | null>(null);

  useEffect(() => {
    savePlannerData(data);
  }, [data]);

  useEffect(() => {
    const reloadTasks = () => setTasks(loadPlannerTasks());
    return subscribeTasksChanged(reloadTasks);
  }, []);

  const selectedGoal = goalDetailId
    ? data.goals.find((goal) => goal.id === goalDetailId)
    : undefined;
  const categoryById = new Map(data.categories.map((category) => [category.id, category]));

  const switchView = (nextView: PlannerView) => {
    setView(nextView);
    if (nextView === 'plan') setCategoryFilter(null);
    window.scrollTo(0, 0);
  };

  const openCategory = (categoryId: string) => {
    setCategoryFilter(categoryId);
    setView('plan');
    window.scrollTo(0, 0);
  };

  const openPlanPeriod = (level: GoalLevel, periodKey: string) => {
    setPlanLevel(level);
    setPlanPeriods((prev) => ({ ...prev, [level]: periodKey }));
    setCategoryFilter(null);
    setView('plan');
    window.scrollTo(0, 0);
  };

  const openAddGoal = () => setGoalForm({});

  const openAddGoalFor = (level: GoalLevel, periodKey: string) =>
    setGoalForm({ defaultLevel: level, defaultPeriodKey: periodKey });

  const openQuickTask = (defaultDate: string = plannerToday(), defaultGoalId: string | null = null) =>
    setQuickTask({ defaultDate, defaultGoalId });

  const openEditGoal = (goal: PlannerGoal) => {
    setGoalDetailId(null);
    setGoalForm({ goal });
  };

  const openChildGoal = (parent: PlannerGoal) => {
    const rank = goalLevelRank(parent.level);
    const nextLevel = GOAL_LEVEL_ORDER[rank + 1];
    if (!nextLevel) return;
    const parentRange = periodRange(parent.level, parent.periodKey) ?? {
      start: parent.startDate,
      end: parent.endDate,
    };
    const childKeys = periodKeysForYear(nextLevel, data.year);
    const rangeFor = (key: string) => periodRange(nextLevel, key);
    const childPeriodKey =
      childKeys.find((key) => {
        const range = rangeFor(key);
        return range && range.start >= parentRange.start && range.end <= parentRange.end;
      }) ??
      childKeys.find((key) => {
        const range = rangeFor(key);
        return range && range.start <= parentRange.end && parentRange.start <= range.end;
      }) ??
      getDefaultPeriodKey(nextLevel, data.year);
    setGoalDetailId(null);
    setGoalForm({
      defaultLevel: nextLevel,
      defaultPeriodKey: childPeriodKey,
      defaultParentGoalId: parent.id,
    });
  };

  const archiveGoal = (goalId: string) => {
    const archivedAt = createTimestamp();
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((item) => {
        if (item.id === goalId && item.status === 'completed') {
          return { ...item, archivedAt, updatedAt: archivedAt };
        }
        if (item.parentGoalId === goalId) {
          return { ...item, parentGoalId: null, updatedAt: archivedAt };
        }
        return item;
      }),
    }));
  };

  const restoreGoal = (goalId: string) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((item) =>
        item.id === goalId
          ? { ...item, archivedAt: null, updatedAt: createTimestamp() }
          : item,
      ),
    }));
  };

  const saveGoal = (goal: PlannerGoal) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.some((item) => item.id === goal.id)
        ? prev.goals.map((item) => (item.id === goal.id ? goal : item))
        : [...prev.goals, goal],
    }));
    setPlanPeriods((prev) => ({ ...prev, [goal.level]: goal.periodKey }));
    setPlanLevel(goal.level);
    setGoalForm(null);
  };

  const updateGoal = (goal: PlannerGoal) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((item) => (item.id === goal.id ? goal : item)),
    }));
  };

  const saveReview = (review: PlannerReview) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.some(
        (item) =>
          item.cadence === review.cadence && item.periodKey === review.periodKey,
      )
        ? prev.reviews.map((item) =>
            item.cadence === review.cadence && item.periodKey === review.periodKey
              ? review
              : item,
          )
        : [...prev.reviews, review],
    }));
  };

  const deleteGoal = (goalId: string) => {
    const goal = data.goals.find((item) => item.id === goalId);
    if (!goal) return;
    const childCount = data.goals.filter((item) => item.parentGoalId === goalId).length;
    const childNote =
      childCount > 0
        ? ` Its ${childCount} ${childCount === 1 ? 'child goal' : 'child goals'} will stay and become unlinked.`
        : '';
    if (
      !window.confirm(
        `Delete "${goal.title}"?${childNote} Its milestones, updates, and task links will be removed from this goal.`,
      )
    ) {
      return;
    }

    const latestTasks = loadPlannerTasks().map((task) => ({
      ...task,
      goalIds: (task.goalIds ?? []).filter((id) => id !== goalId),
    }));
    setTasks(latestTasks);
    savePlannerTasks(latestTasks);

    setData((prev) => ({
      ...prev,
      goals: prev.goals
        .filter((item) => item.id !== goalId)
        .map((item) =>
          item.parentGoalId === goalId
            ? { ...item, parentGoalId: null, updatedAt: createTimestamp() }
            : item,
        ),
    }));
    setGoalDetailId(null);
    setGoalForm((current) => (current?.goal?.id === goalId ? null : current));
  };

  const saveCategory = (category: PlannerCategory) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.some((item) => item.id === category.id)
        ? prev.categories.map((item) => (item.id === category.id ? category : item))
        : [...prev.categories, category],
    }));
    setCategoryModal(null);
  };

  const deleteCategory = (category: PlannerCategory) => {
    if (data.categories.length <= 1) {
      window.alert('Keep at least one category.');
      return;
    }
    const affected = data.goals.filter((goal) => goal.categoryId === category.id).length;
    const fallback = data.categories.find((item) => item.id !== category.id);
    if (!fallback) return;
    const message =
      affected > 0
        ? `Delete "${category.name}"? Its ${affected} ${affected === 1 ? 'goal' : 'goals'} will move to "${fallback.name}".`
        : `Delete "${category.name}"?`;
    if (!window.confirm(message)) return;

    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((item) => item.id !== category.id),
      goals: prev.goals.map((goal) =>
        goal.categoryId === category.id
          ? { ...goal, categoryId: fallback.id, updatedAt: createTimestamp() }
          : goal,
      ),
    }));
    if (categoryFilter === category.id) setCategoryFilter(null);
    setCategoryModal((current) =>
      current?.category?.id === category.id ? null : current,
    );
  };

  const toggleTaskLink = (taskId: string, goalId: string, linked: boolean) => {
    const latestTasks = loadPlannerTasks().map((task) => {
      if (task.id !== taskId) return task;
      const goalIds = new Set(task.goalIds ?? []);
      if (linked) goalIds.add(goalId);
      else goalIds.delete(goalId);
      return { ...task, goalIds: Array.from(goalIds) };
    });
    setTasks(latestTasks);
    savePlannerTasks(latestTasks);
  };

  const addQuickTask = ({
    title,
    date,
    goalId,
  }: {
    title: string;
    date: string;
    goalId: string | null;
  }) => {
    const latestTasks = loadPlannerTasks();
    const newTask: PlannerTask = {
      id: createPlannerId('task'),
      title,
      estPomos: 1,
      actPomos: 0,
      completed: false,
      scheduledDate: date,
      scheduledTime: '',
      project: 'personal',
      priority: 'medium',
      repeatEnabled: false,
      repeatType: 'none',
      repeatDays: [],
      reminderSent: false,
      ...(goalId ? { goalIds: [goalId] } : {}),
    };
    const nextTasks = [...latestTasks, newTask];
    setTasks(nextTasks);
    savePlannerTasks(nextTasks);
  };

  return (
    <div className="planner-shell min-h-screen bg-[var(--background)] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[238px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <div className="hidden px-2 pb-4 lg:block">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--planner-accent)]">
                Digital planner
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-[var(--foreground)]">
                {data.year}
              </h1>
              <p className="mt-1 text-xs text-[var(--foreground)] opacity-50">
                Plan the year. Live the day.
              </p>
            </div>

            <nav
              aria-label="Planner sections"
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:flex lg:flex-col lg:gap-2"
            >
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = view === id;
                const count =
                  id === 'plan'
                    ? data.goals.filter((goal) => !goal.archivedAt).length
                    : id === 'reviews'
                      ? data.reviews.length
                      : id === 'categories'
                        ? data.categories.length
                        : null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => switchView(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center text-[10px] font-bold leading-tight transition lg:w-full lg:flex-row lg:justify-between lg:gap-3 lg:px-3 lg:text-left lg:text-xs ${
                      active
                        ? 'bg-[var(--planner-accent)] text-white shadow-sm'
                        : 'text-[var(--foreground)] opacity-65 hover:bg-[var(--surface-secondary)] hover:opacity-100'
                    }`}
                  >
                    <span className="flex flex-col items-center gap-1 lg:flex-row lg:gap-2">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {label}
                    </span>
                    {count !== null && (
                      <span
                        className={`hidden rounded-full px-2 py-0.5 text-[9px] font-black lg:inline-flex ${
                          active ? 'bg-white/20 text-white' : 'bg-[var(--surface-secondary)] opacity-70'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 hidden rounded-2xl bg-[var(--planner-accent-soft)] p-3 lg:block">
              <p className="text-[9px] font-black uppercase tracking-widest text-[var(--planner-accent)]">
                Saved on this device
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-[var(--foreground)] opacity-55">
                Export from Insights to back up your planner data.
              </p>
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          {view === 'dashboard' && (
            <PlannerDashboard
              data={data}
              tasks={tasks}
              journalEntries={journalEntries}
              onAddGoal={openAddGoal}
              onAddTask={() => openQuickTask(plannerToday())}
              onOpenGoals={() => openPlanPeriod('annual', String(data.year))}
              onOpenGoal={(goalId) => setGoalDetailId(goalId)}
              onOpenCategory={openCategory}
              onOpenJournal={onOpenJournal}
              onOpenCalendar={onOpenCalendar}
              onOpenPomodoro={onOpenPomodoro}
              onOpenPlan={openPlanPeriod}
            />
          )}

          {view === 'plan' && (
            <PlannerPlanView
              data={data}
              tasks={tasks}
              level={planLevel}
              onLevelChange={setPlanLevel}
              periodKey={planPeriods[planLevel]}
              onPeriodChange={(nextPeriod) =>
                setPlanPeriods((prev) => ({ ...prev, [planLevel]: nextPeriod }))
              }
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              onAddGoal={openAddGoalFor}
              onOpenGoal={(goalId) => setGoalDetailId(goalId)}
              onEditGoal={openEditGoal}
              onRestoreGoal={restoreGoal}
              onDeleteGoal={deleteGoal}
              onAddTask={(date) => openQuickTask(date)}
              onOpenJournal={onOpenJournal}
            />
          )}

          {view === 'reviews' && (
            <PlannerReviewsView
              data={data}
              tasks={tasks}
              onSaveReview={saveReview}
              onOpenJournal={onOpenJournal}
            />
          )}

          {view === 'categories' && (
            <PlannerCategoriesView
              data={data}
              onAddCategory={() => setCategoryModal({})}
              onEditCategory={(category) => setCategoryModal({ category })}
              onDeleteCategory={deleteCategory}
              onViewGoals={openCategory}
            />
          )}
        </section>
      </div>

      {selectedGoal && (
        <GoalDetailModal
          goal={selectedGoal}
          category={categoryById.get(selectedGoal.categoryId)}
          goals={data.goals}
          tasks={tasks}
          onUpdate={updateGoal}
          onDelete={deleteGoal}
          onEdit={openEditGoal}
          onToggleTaskLink={toggleTaskLink}
          onOpenGoal={(goalId) => setGoalDetailId(goalId)}
          onAddChild={openChildGoal}
          onArchive={archiveGoal}
          onRestore={restoreGoal}
          onClose={() => setGoalDetailId(null)}
        />
      )}

      {goalForm && (
        <GoalFormModal
          goal={goalForm.goal}
          categories={data.categories}
          goals={data.goals}
          year={data.year}
          defaultCategoryId={categoryFilter}
          defaultLevel={goalForm.defaultLevel}
          defaultPeriodKey={goalForm.defaultPeriodKey}
          defaultParentGoalId={goalForm.defaultParentGoalId}
          onSave={saveGoal}
          onClose={() => setGoalForm(null)}
        />
      )}

      {categoryModal && (
        <CategoryFormModal
          category={categoryModal.category}
          onSave={saveCategory}
          onClose={() => setCategoryModal(null)}
        />
      )}

      {quickTask && (
        <QuickTaskModal
          goals={data.goals.filter((goal) => !goal.archivedAt)}
          defaultDate={quickTask.defaultDate}
          defaultGoalId={quickTask.defaultGoalId}
          onSave={addQuickTask}
          onClose={() => setQuickTask(null)}
        />
      )}
    </div>
  );
}
