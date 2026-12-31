# Spec: Planner Foundation, Annual Goals, and Dashboard

Map: `SPEC-planner-capability-map.md`

Modules: `planner-core`, `planner-goals`, `planner-dashboard`

## Objective

Build the first real stage of the 2027 Digital Planner inside the existing app. The planner must feel like a premium personal planning system with purple accents, soft neutral surfaces, rounded cards, and clear hierarchy, while staying consistent with the existing light and dark themes.

Stage 1 gives the user a working annual planning system:

- A Planner section in the main navigation.
- A year dashboard with real goal, task, and journal data.
- Annual goals for 2027 with full create, read, update, and delete.
- Custom categories with their own views.
- Milestones, notes, deadlines, priorities, statuses, and progress.
- Goal alignment through linked tasks.
- Local persistence and backup support.

Monthly, weekly, daily, opportunity, habit, project, calendar, analytics, and review modules are planned in later stages.

## Assumptions

1. The app stays local-first in Stage 1 because no database, Supabase project, or auth exists.
2. No paid service or new dependency is added.
3. The planner is configured for 2027 in the UI, while all data records carry a year and goal level so future years and cascading can be added without migration.
4. Existing `optima-tasks` entries can carry an optional `goalIds` field without changing the Pomodoro or Calendar UI. Spread-based updates preserve it.
5. The planner navigation shows only implemented modules in Stage 1.

## Tech Stack

- Next.js 16.1.7 app router, static export.
- React 19.2.3 with TypeScript strict mode.
- Tailwind CSS v4 and existing CSS tokens.
- Framer Motion for subtle modal entrance and progress transitions.
- Lucide React icons.
- localStorage persistence under `optima-planner`.
- Existing task store `optima-tasks`, history, journal, and backup system.

## Commands

```bash
# Development
npm run dev

# Type check
./node_modules/.bin/tsc --noEmit

# Lint
npm run lint

# Static production build
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build

# Verify the exported app
python3 -m http.server 4173 --bind 127.0.0.1
```

## Project Structure

```text
src/lib/planner.ts                  Types, defaults, storage, goal helpers
src/components/Planner.tsx          Shell, state, views, handlers, quick task modal
src/components/planner/             Reusable planner components
src/app/page.tsx                    Adds the Planner top-level navigation item
src/app/globals.css                 Planner purple accent tokens
src/components/Pomodoro.tsx         Backup key and import validation
SPEC-planner-capability-map.md      Module map for the full planner
SPEC-planner-foundation.md          This stage spec
tasks/plan.md                       Implementation plan
tasks/todo.md                       Task checklist
```

## Code Style

- Full TypeScript types for stored records.
- Top-level helpers for defaults, normalization, progress, and IDs.
- Event handlers update state and persist through the planner save effect.
- No static placeholder buttons.
- No `console.log`.
- Comments explain why, not what.
- Tailwind utility classes use existing surface and border tokens; planner accents use `--planner-accent`.

Example:

```ts
export const goalProgress = (goal: PlannerGoal) => {
  if (goal.status === 'completed') return 100;
  if (goal.milestones.length > 0) {
    const done = goal.milestones.filter((milestone) => milestone.completed).length;
    return Math.round((done / goal.milestones.length) * 100);
  }
  return Math.max(0, Math.min(100, Math.round(goal.progress)));
};
```

## Data Model

### `optima-planner`

```ts
type PlannerData = {
  version: 1;
  year: number; // 2027 by default
  categories: PlannerCategory[];
  goals: PlannerGoal[];
};
```

### Category

```ts
type PlannerCategory = {
  id: string;
  name: string;
  description: string;
  color: string;
};
```

Default categories:

- Career & Professional Development
- Education & School
- German Language Learning
- Relocation & International Opportunities
- Content Creation & Personal Branding
- Financial Growth & Independence
- Personal Projects & Entrepreneurship
- Health & Fitness
- Spiritual Growth
- Personal Development
- Relationships & Social Life
- Travel & Experiences

Users can add, edit, and delete categories. Each category gets a color. Deleting the last category is blocked. Deleting a category with goals asks for confirmation and moves its goals to the first remaining category.

### Goal

```ts
type GoalLevel = 'annual' | 'monthly' | 'weekly' | 'daily';
type GoalStatus = 'not-started' | 'in-progress' | 'paused' | 'completed';
type GoalPriority = 'low' | 'medium' | 'high';

type GoalMilestone = {
  id: string;
  title: string;
  dueDate?: string;
  completed: boolean;
};

type GoalNote = {
  id: string;
  body: string;
  createdAt: string;
};

type PlannerGoal = {
  id: string;
  year: number;
  level: GoalLevel;
  parentGoalId: string | null;
  periodKey: string | null;
  title: string;
  description: string;
  categoryId: string;
  target: string;
  deadline: string;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
  milestones: GoalMilestone[];
  notes: GoalNote[];
  createdAt: string;
  updatedAt: string;
};
```

Stage 1 creates `level: 'annual'`, `parentGoalId: null`, `periodKey: '2027'`. The fields prepare future cascading without a migration.

Milestones:

- Add with title and optional due date.
- Toggle complete.
- Delete.
- When any milestone exists, goal completion is the completed milestone percentage.
- When no milestones exist, manual progress 0 to 100 is used.
- Status completed shows 100 percent.

Notes/updates:

- Add a note with timestamp.
- List newest first.
- Delete a note.

### Task alignment

Existing tasks loaded from `optima-tasks` are treated as having optional `goalIds?: string[]`. No migration is required.

- Adding a task from the planner can link it to one goal.
- Goal detail can link or unlink existing tasks.
- The goal card and detail show linked task count and completed count.
- Deleting a goal removes its id from linked tasks.
- Goal progress and task alignment are displayed separately so a user can see goal completion and follow-through.

## Planner Shell

- Add a Planner item to the main app navigation.
- Planner mounts only when selected and reads local data in a client initializer.
- Desktop: left sidebar with Dashboard, Annual Goals, Categories, a 2027 badge, and a link back to the focus app context through main nav.
- Mobile: horizontal section tabs.
- Purple planner accent tokens are scoped to the planner shell in light and dark themes.
- No links to unbuilt modules.

## Dashboard

The dashboard shows only real data:

- Welcome message with local time-of-day greeting and current date.
- Quick actions:
  - Add a goal.
  - Add a task.
  - Open Journal.
  - Open Calendar.
  - Open Pomodoro.
- Annual goal summary:
  - Total goals.
  - Average progress across goals.
  - Completed goals.
  - Upcoming or overdue deadlines.
- Overall goal progress ring.
- Goal status breakdown with bars.
- Category progress bars for categories with goals.
- Active goal list with progress bars and deadlines.
- Upcoming goal deadlines and next milestones.
- Today's priorities from incomplete existing tasks that are undated or scheduled today.
- Upcoming tasks from existing tasks with a future scheduled date.
- Recent journal entries with date, mood, and a short excerpt.
- Goal alignment summary: linked tasks and completed linked tasks.

Quick task modal:

- Title required.
- Defaults to today.
- Optional date.
- Optional goal link.
- Writes a full task record to `optima-tasks` and notifies other views.

## Annual Goals View

- Heading for 2027 goals and Add Goal action.
- Search by title, description, target, or note.
- Filter by category and status.
- Sort by deadline, priority, progress, or title.
- Category banner when opened from a category.
- Goal cards showing category color, title, description snippet, status, priority, deadline, target, progress, milestone count, linked task alignment.
- Open details, edit, delete with confirmation.
- Empty state with Add Goal.

Goal form:

- Title required.
- Description.
- Category.
- Target or measurable outcome.
- Deadline default `2027-12-31`.
- Priority.
- Status.
- Manual progress when no milestones exist.
- Inline error message.
- Create and edit.

Goal detail:

- Full goal information.
- Progress bar and percentage.
- Edit and delete actions.
- Milestone add/toggle/delete.
- Notes add/delete.
- Linked tasks with link/unlink.

## Categories View

- Category cards with color, name, description, goal count, average progress.
- Add Category.
- Edit Category: name, description, color swatches.
- Delete Category with confirmation and goal reassignment.
- View Goals opens Annual Goals filtered to that category.
- Category form validation for required name.

## Persistence and Backups

- Planner data saves to `optima-planner`.
- Corrupt or missing data falls back to defaults.
- Data validation normalizes categories, goals, milestones, notes, and statuses.
- `optima-planner` is added to `BACKUP_KEYS` and import validation.
- No Supabase or auth is added in Stage 1.

## Accessibility

- Buttons have text or accessible labels.
- Modals use `role="dialog"`, `aria-modal`, labels, close buttons, and scroll on short screens.
- Focus states use visible rings.
- Progress bars have text percentages.
- Form fields have labels.
- Status, priority, and category meaning are not color-only.

## Testing Strategy

- Type check with `tsc --noEmit`.
- Static build with the GitHub Pages base path.
- ESLint must not increase the existing baseline.
- Browser verification at 390 px, 320 px, and 1280 px:
  - Dashboard empty state and after data exists.
  - Add/edit goal, milestone, note, progress.
  - Add task linked to a goal.
  - Link and unlink an existing task.
  - Search, filter, and sort goals.
  - Category create/edit/delete and category view.
  - Reload persistence.
  - Backup key presence.
- No hydration or console errors.

## Boundaries

- Always: inspect existing code, preserve existing features, add backup support, verify mobile and desktop, update README.
- Ask first: adding dependencies, adding a backend/auth provider, changing existing task history semantics.
- Never: fake login, store secrets, add placeholder buttons for unbuilt modules, deploy unmerged work.

## Success Criteria

- Planner appears in top navigation and opens without overflow.
- User can create, edit, and delete goals and categories; data survives reload.
- Milestones update progress; notes and alignment display.
- Dashboard shows live goals, tasks, deadlines, and recent journal entries.
- Adding a task from planner persists in `optima-tasks` and links to a chosen goal.
- Goal detail can link and unlink existing tasks.
- Category view shows only that category's goals.
- Backup includes `optima-planner`.
- Existing Pomodoro, Calendar, Journal, World, and timer flows still build and work.

## Open Questions

- Authentication and cross-device sync remain open until the user chooses and configures a free backend. Stage 1 is local-first.
- Monthly, weekly, and daily planner structures are defined in the capability map and follow in later stages.
