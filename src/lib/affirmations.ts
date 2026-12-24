export type Affirmation = {
  id: string;
  text: string;
};

export const AFFIRMATIONS: Affirmation[] = [
  { id: 'affirmation-1', text: 'I can do hard things one small step at a time.' },
  { id: 'affirmation-2', text: 'My pace is enough for today.' },
  { id: 'affirmation-3', text: 'I am allowed to begin again.' },
  { id: 'affirmation-4', text: 'What I do with care matters.' },
  { id: 'affirmation-5', text: 'I can hold both effort and ease.' },
  { id: 'affirmation-6', text: 'I choose progress over perfection.' },
  { id: 'affirmation-7', text: 'My attention is mine to protect.' },
  { id: 'affirmation-8', text: 'I am becoming someone I can rely on.' },
  { id: 'affirmation-9', text: 'Small, steady steps still move me forward.' },
  { id: 'affirmation-10', text: 'I do not have to earn rest.' },
  { id: 'affirmation-11', text: 'I can be kind to myself while I grow.' },
  { id: 'affirmation-12', text: 'Today, I will meet myself with patience.' },
  { id: 'affirmation-13', text: 'I have done difficult things before.' },
  { id: 'affirmation-14', text: 'I can make room for one meaningful thing.' },
  { id: 'affirmation-15', text: 'I am learning to trust my own rhythm.' },
];

const STORAGE_KEY = 'optima-affirmations';
const knownIds = new Set(AFFIRMATIONS.map((affirmation) => affirmation.id));

export const loadFavouriteAffirmations = (): string[] => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (id): id is string => typeof id === 'string' && knownIds.has(id),
        ),
      ),
    );
  } catch (error) {
    console.error('Failed to load affirmation favourites:', error);
    return [];
  }
};

export const saveFavouriteAffirmations = (ids: string[]) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (error) {
    console.error('Failed to save affirmation favourites:', error);
  }
};
