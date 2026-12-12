import { formatMinutes } from '@/lib/focusData';

export type JourneyMetric = 'minutes' | 'level' | 'activeDays' | 'journalEntries';

export type JourneyStats = {
  minutes: number;
  level: number;
  activeDays: number;
  journalEntries: number;
};

export type JourneyGoal = {
  id: string;
  title: string;
  description: string;
  metric: JourneyMetric;
  target: number;
  reward: string;
  chapter: number;
  order: number;
  kind: 'goal' | 'destination' | 'mastery';
};

export type JourneyChapter = {
  id: number;
  title: string;
  startHours: number;
  endHours: number;
  description: string;
};

export type DestinationScene =
  | 'paris'
  | 'tokyo'
  | 'iceland'
  | 'switzerland'
  | 'kyoto'
  | 'lisbon'
  | 'newyork'
  | 'alexandria';

export type Destination = {
  id: string;
  name: string;
  country: string;
  hours: number;
  tagline: string;
  facts: string[];
  scene: DestinationScene;
  palette: { sky: string; ground: string; accent: string; detail: string };
};

export const CHAPTERS: JourneyChapter[] = [
  {
    id: 1,
    title: 'The Room',
    startHours: 0,
    endHours: 25,
    description: 'A place of your own. The plant grows and Momo settles in.',
  },
  {
    id: 2,
    title: 'The Window',
    startHours: 25,
    endHours: 50,
    description: 'The view starts to widen. The first postcards arrive.',
  },
  {
    id: 3,
    title: 'The Studio',
    startHours: 50,
    endHours: 100,
    description: 'A room for deeper work. Two more journeys open.',
  },
  {
    id: 4,
    title: 'The Garden',
    startHours: 100,
    endHours: 200,
    description: 'Something grows beyond the desk. The map keeps expanding.',
  },
  {
    id: 5,
    title: 'The World',
    startHours: 200,
    endHours: 500,
    description: 'The long horizon. Postcards from far away.',
  },
  {
    id: 6,
    title: 'Legacy',
    startHours: 500,
    endHours: Number.POSITIVE_INFINITY,
    description: 'Mastery goals for the years ahead.',
  },
];

export const DESTINATIONS: Destination[] = [
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    hours: 25,
    tagline: 'A window seat and a notebook.',
    facts: [
      'The Eiffel Tower was completed for the 1889 World Fair.',
      'Paris has more than 400 parks and gardens.',
      'The city is divided into 20 arrondissements.',
    ],
    scene: 'paris',
    palette: { sky: '#c7e9ff', ground: '#dbeafe', accent: '#334155', detail: '#f59e0b' },
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    hours: 50,
    tagline: 'Neon, quiet corners, and vending machine coffee.',
    facts: [
      'Tokyo was called Edo until 1868.',
      'The city has one of the busiest rail networks in the world.',
      'Cherry blossom season usually peaks in late March or early April.',
    ],
    scene: 'tokyo',
    palette: { sky: '#fde7f3', ground: '#e2e8f0', accent: '#ef4444', detail: '#1e293b' },
  },
  {
    id: 'iceland',
    name: 'Iceland',
    country: 'Iceland',
    hours: 75,
    tagline: 'Black sand, hot springs, and long light.',
    facts: [
      'Iceland gets almost all of its electricity from renewable sources.',
      'The country has no native mosquitoes.',
      'Reykjavik is the northernmost capital of a sovereign state.',
    ],
    scene: 'iceland',
    palette: { sky: '#dbeafe', ground: '#cbd5e1', accent: '#0f172a', detail: '#38bdf8' },
  },
  {
    id: 'switzerland',
    name: 'Switzerland',
    country: 'Switzerland',
    hours: 100,
    tagline: 'A train through the Alps and a thermos of tea.',
    facts: [
      'Switzerland has four national languages.',
      'The Alps cover roughly 60 percent of the country.',
      'Swiss trains are known for their punctuality.',
    ],
    scene: 'switzerland',
    palette: { sky: '#bfdbfe', ground: '#e2e8f0', accent: '#ef4444', detail: '#475569' },
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    hours: 150,
    tagline: 'Stone paths, small gardens, slow mornings.',
    facts: [
      "Kyoto was Japan's capital for more than 1,000 years.",
      'The city has over 1,600 temples.',
      "The Philosopher's Path is lined with cherry trees.",
    ],
    scene: 'kyoto',
    palette: { sky: '#fce7f3', ground: '#e7e5e4', accent: '#b91c1c', detail: '#4d7c0f' },
  },
  {
    id: 'lisbon',
    name: 'Lisbon',
    country: 'Portugal',
    hours: 200,
    tagline: 'Seven hills, yellow trams, and the river.',
    facts: [
      'Lisbon is one of the oldest cities in Europe.',
      'The city is built on seven hills.',
      'Tram 28 winds through the old neighborhoods.',
    ],
    scene: 'lisbon',
    palette: { sky: '#fde68a', ground: '#fed7aa', accent: '#f59e0b', detail: '#1e293b' },
  },
  {
    id: 'newyork',
    name: 'New York',
    country: 'United States',
    hours: 300,
    tagline: 'A skyline, a diner, and a late train.',
    facts: [
      'New York City has five boroughs.',
      'Central Park is larger than the country of Monaco.',
      'The subway has more than 400 stations.',
    ],
    scene: 'newyork',
    palette: { sky: '#c7e9ff', ground: '#cbd5e1', accent: '#0f172a', detail: '#f59e0b' },
  },
  {
    id: 'alexandria',
    name: 'Alexandria',
    country: 'Egypt',
    hours: 500,
    tagline: 'A library, a sea wall, and a long history.',
    facts: [
      'Alexandria was founded by Alexander the Great.',
      'The ancient Library of Alexandria was one of the largest in the world.',
      'The city sits on the Mediterranean coast.',
    ],
    scene: 'alexandria',
    palette: { sky: '#fde68a', ground: '#e7d3b3', accent: '#0e7490', detail: '#f59e0b' },
  },
];

export const GOALS: JourneyGoal[] = [
  {
    id: 'sprout',
    title: 'Reach the Sprout stage',
    description: 'Focus for 25 minutes.',
    metric: 'minutes',
    target: 25,
    reward: 'Plant: Sprout',
    chapter: 1,
    order: 1,
    kind: 'goal',
  },
  {
    id: 'first-journal',
    title: 'Write your first journal entry',
    description: 'Open the journal and close the day once.',
    metric: 'journalEntries',
    target: 1,
    reward: 'Shelf: Little plant',
    chapter: 1,
    order: 2,
    kind: 'goal',
  },
  {
    id: 'three-days',
    title: 'Focus on three days',
    description: 'Consistency beats a single long day.',
    metric: 'activeDays',
    target: 3,
    reward: 'Lamp: Amber glow',
    chapter: 1,
    order: 3,
    kind: 'goal',
  },
  {
    id: 'sapling',
    title: 'Reach the Sapling stage',
    description: 'Focus for two hours.',
    metric: 'minutes',
    target: 120,
    reward: 'Plant: Sapling',
    chapter: 1,
    order: 4,
    kind: 'goal',
  },
  {
    id: 'warm-wall',
    title: 'Reach level 2',
    description: 'One hundred lifetime focus minutes.',
    metric: 'level',
    target: 2,
    reward: 'Wall: Warm clay',
    chapter: 1,
    order: 5,
    kind: 'goal',
  },
  {
    id: 'blooming',
    title: 'Reach the Blooming stage',
    description: 'Focus for five hours.',
    metric: 'minutes',
    target: 300,
    reward: 'Plant: Blooming',
    chapter: 1,
    order: 6,
    kind: 'goal',
  },
  {
    id: 'five-entries',
    title: 'Write five journal entries',
    description: 'Five days of reflection.',
    metric: 'journalEntries',
    target: 5,
    reward: 'Shelf: Postcards',
    chapter: 1,
    order: 7,
    kind: 'goal',
  },
  {
    id: 'seven-days',
    title: 'Focus on seven days',
    description: 'A full week of showing up.',
    metric: 'activeDays',
    target: 7,
    reward: 'Lamp: Mint glow',
    chapter: 1,
    order: 8,
    kind: 'goal',
  },
  {
    id: 'sand-rug',
    title: 'Reach level 3',
    description: 'Two hundred lifetime focus minutes.',
    metric: 'level',
    target: 3,
    reward: 'Rug: Sand',
    chapter: 1,
    order: 9,
    kind: 'goal',
  },
  {
    id: 'flourishing',
    title: 'Reach the Flourishing stage',
    description: 'Focus for twelve and a half hours.',
    metric: 'minutes',
    target: 750,
    reward: 'Plant: Flourishing',
    chapter: 1,
    order: 10,
    kind: 'goal',
  },
  {
    id: 'sage-wall',
    title: 'Reach level 4',
    description: 'Three hundred lifetime focus minutes.',
    metric: 'level',
    target: 4,
    reward: 'Wall: Sage studio',
    chapter: 1,
    order: 11,
    kind: 'goal',
  },
  {
    id: 'fourteen-days',
    title: 'Focus on fourteen days',
    description: 'Two full weeks of showing up.',
    metric: 'activeDays',
    target: 14,
    reward: 'Lamp: Rose glow',
    chapter: 1,
    order: 12,
    kind: 'goal',
  },
  {
    id: 'tree',
    title: 'Grow the Tree',
    description: 'Focus for twenty five hours.',
    metric: 'minutes',
    target: 1500,
    reward: 'Plant: Tree',
    chapter: 1,
    order: 13,
    kind: 'goal',
  },
  {
    id: 'moss-trophy',
    title: 'Reach level 5',
    description: 'Four hundred lifetime focus minutes.',
    metric: 'level',
    target: 5,
    reward: 'Rug: Moss and shelf Trophy',
    chapter: 1,
    order: 14,
    kind: 'goal',
  },
  {
    id: 'midnight-wall',
    title: 'Reach level 6',
    description: 'Five hundred lifetime focus minutes.',
    metric: 'level',
    target: 6,
    reward: 'Wall: Midnight blue',
    chapter: 1,
    order: 15,
    kind: 'goal',
  },
  {
    id: 'dusk-rug',
    title: 'Reach level 8',
    description: 'Seven hundred lifetime focus minutes.',
    metric: 'level',
    target: 8,
    reward: 'Rug: Dusk',
    chapter: 1,
    order: 16,
    kind: 'goal',
  },
];

export const MASTERY_GOALS: JourneyGoal[] = [
  {
    id: 'legacy-750',
    title: 'Focus for 750 hours',
    description: 'The long road.',
    metric: 'minutes',
    target: 750 * 60,
    reward: 'Legacy: Cartographer',
    chapter: 6,
    order: 100,
    kind: 'mastery',
  },
  {
    id: 'legacy-1000',
    title: 'Focus for 1,000 hours',
    description: 'A thousand hours of deliberate work.',
    metric: 'minutes',
    target: 1000 * 60,
    reward: 'Legacy: Thousand Hours',
    chapter: 6,
    order: 101,
    kind: 'mastery',
  },
  {
    id: 'legacy-constant',
    title: 'Focus on 365 days',
    description: 'A year of showing up.',
    metric: 'activeDays',
    target: 365,
    reward: 'Legacy: Constant',
    chapter: 6,
    order: 102,
    kind: 'mastery',
  },
  {
    id: 'legacy-chronicler',
    title: 'Write 100 journal entries',
    description: 'A hundred days of reflection.',
    metric: 'journalEntries',
    target: 100,
    reward: 'Legacy: Chronicler',
    chapter: 6,
    order: 103,
    kind: 'mastery',
  },
];

const destinationGoals: JourneyGoal[] = DESTINATIONS.map((destination, index) => ({
  id: `destination-${destination.id}`,
  title: `Reach ${destination.name}`,
  description: `Focus for ${destination.hours} hours to unlock the ${destination.name} postcard.`,
  metric: 'minutes',
  target: destination.hours * 60,
  reward: `Postcard: ${destination.name}`,
  chapter:
    destination.hours < 25
      ? 1
      : destination.hours < 50
        ? 2
        : destination.hours < 100
          ? 3
          : destination.hours < 200
            ? 4
            : 5,
  order: 50 + index,
  kind: 'destination',
}));

export const ALL_GOALS = [...GOALS, ...destinationGoals, ...MASTERY_GOALS];

export const goalValue = (goal: JourneyGoal, stats: JourneyStats) => {
  if (goal.metric === 'minutes') return stats.minutes;
  if (goal.metric === 'level') return stats.level;
  if (goal.metric === 'activeDays') return stats.activeDays;
  return stats.journalEntries;
};

export const goalProgress = (goal: JourneyGoal, stats: JourneyStats) =>
  Math.min(1, Math.max(0, goalValue(goal, stats) / goal.target));

export const isGoalComplete = (goal: JourneyGoal, stats: JourneyStats) =>
  goalValue(goal, stats) >= goal.target;

export const getNextGoals = (stats: JourneyStats, count = 3) => {
  const incomplete = ALL_GOALS.filter((goal) => !isGoalComplete(goal, stats)).sort(
    (a, b) => a.order - b.order,
  );
  return incomplete.slice(0, count);
};

export const goalTargetLabel = (goal: JourneyGoal) => {
  if (goal.metric === 'minutes') return formatMinutes(goal.target);
  if (goal.metric === 'level') return `Level ${goal.target}`;
  if (goal.metric === 'activeDays') return `${goal.target} days`;
  return `${goal.target} ${goal.target === 1 ? 'entry' : 'entries'}`;
};

export const goalValueLabel = (goal: JourneyGoal, stats: JourneyStats) => {
  const value = goalValue(goal, stats);
  if (goal.metric === 'minutes') return formatMinutes(value);
  if (goal.metric === 'level') return `Level ${value}`;
  if (goal.metric === 'activeDays') return `${value} ${value === 1 ? 'day' : 'days'}`;
  return `${value} ${value === 1 ? 'entry' : 'entries'}`;
};

export const getCurrentChapter = (minutes: number) =>
  CHAPTERS.find((chapter) => minutes < chapter.endHours * 60) ?? CHAPTERS[CHAPTERS.length - 1];

export const getChapterProgress = (minutes: number, chapter: JourneyChapter) => {
  if (!Number.isFinite(chapter.endHours)) return 1;
  const start = chapter.startHours * 60;
  const end = chapter.endHours * 60;
  return Math.min(1, Math.max(0, (minutes - start) / (end - start)));
};

export const isDestinationUnlocked = (destination: Destination, minutes: number) =>
  minutes >= destination.hours * 60;

export const nextDestination = (minutes: number) =>
  DESTINATIONS.find((destination) => !isDestinationUnlocked(destination, minutes)) ?? null;

export const destinationProgress = (destination: Destination, minutes: number) =>
  Math.min(1, Math.max(0, minutes / (destination.hours * 60)));

export const goalChapter = (goal: JourneyGoal) =>
  CHAPTERS.find((chapter) => chapter.id === goal.chapter) ?? CHAPTERS[0];
