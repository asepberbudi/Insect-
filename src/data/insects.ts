export type InsectId =
  | 'honeybee'
  | 'cricket'
  | 'mosquito'
  | 'grasshopper'
  | 'cicada';

export interface InsectTheme {
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  titleColor: string;
  accentBg: string;
  accentText: string;
}

export interface InsectInfo {
  id: InsectId;
  name: string;
  soundWord: string;
  soundClue: string;
  funFact: string;
  imagePath: string;
  theme: InsectTheme;
}

export const HERO_BANNER_PATH =
  '/src/assets/images/garden_meadow_hero_1796285440154.jpg';

export const INSECTS: InsectInfo[] = [
  {
    id: 'honeybee',
    name: 'Honeybee',
    soundWord: 'Bzzz-bzzz!',
    soundClue: 'A warm, steady humming buzz near flowers.',
    funFact: 'Honeybees flap their wings super fast to fly from flower to flower!',
    imagePath: '/src/assets/images/insect_honeybee_1796285439098.jpg',
    theme: {
      cardBg: 'bg-amber-50/75',
      cardBorder: 'border-amber-300',
      cardShadow: 'shadow-[0_6px_0_0_#FCD34D]',
      titleColor: 'text-amber-950',
      accentBg: 'bg-amber-400',
      accentText: 'text-amber-950',
    },
  },
  {
    id: 'cricket',
    name: 'Cricket',
    soundWord: 'Chirp-chirp-chirp!',
    soundClue: 'Three bright musical chirps like a tiny flute.',
    funFact: 'Crickets make cheerful chirping music by rubbing their wings together!',
    imagePath: '/src/assets/images/insect_cricket_1796285439043.jpg',
    theme: {
      cardBg: 'bg-orange-50/75',
      cardBorder: 'border-orange-300',
      cardShadow: 'shadow-[0_6px_0_0_#FDBA74]',
      titleColor: 'text-orange-950',
      accentBg: 'bg-orange-400',
      accentText: 'text-orange-950',
    },
  },
  {
    id: 'mosquito',
    name: 'Mosquito',
    soundWord: 'Eeeee-zzzz!',
    soundClue: 'A tiny high-pitched whining sound zooming past.',
    funFact: 'Mosquitoes beat their tiny wings hundreds of times every second!',
    imagePath: '/src/assets/images/insect_mosquito_1796285440995.jpg',
    theme: {
      cardBg: 'bg-sky-50/80',
      cardBorder: 'border-sky-300',
      cardShadow: 'shadow-[0_6px_0_0_#7DD3FC]',
      titleColor: 'text-sky-950',
      accentBg: 'bg-sky-400',
      accentText: 'text-sky-950',
    },
  },
  {
    id: 'grasshopper',
    name: 'Grasshopper',
    soundWord: 'Tick-tick-zzt!',
    soundClue: 'Crisp snappy clicks hopping through tall grass.',
    funFact: 'Grasshoppers have super strong back legs made for giant leaps!',
    imagePath: '/src/assets/images/insect_grasshopper_1796285439610.jpg',
    theme: {
      cardBg: 'bg-emerald-50/75',
      cardBorder: 'border-emerald-300',
      cardShadow: 'shadow-[0_6px_0_0_#6EE7B7]',
      titleColor: 'text-emerald-950',
      accentBg: 'bg-emerald-400',
      accentText: 'text-emerald-950',
    },
  },
  {
    id: 'cicada',
    name: 'Cicada',
    soundWord: 'Zzz-zaaa-zzz!',
    soundClue: 'A loud waving rattle-hum high up in sunny trees.',
    funFact: 'Cicadas love warm sunny days and sing loudly from tree branches!',
    imagePath: '/src/assets/images/insect_cicada_1796285439878.jpg',
    theme: {
      cardBg: 'bg-violet-50/75',
      cardBorder: 'border-violet-300',
      cardShadow: 'shadow-[0_6px_0_0_#C4B5FD]',
      titleColor: 'text-violet-950',
      accentBg: 'bg-violet-400',
      accentText: 'text-violet-950',
    },
  },
];

export const INSECT_BY_ID: Record<InsectId, InsectInfo> = INSECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<InsectId, InsectInfo>,
);

export interface QuizQuestion {
  questionNumber: number;
  targetId: InsectId;
  choices: InsectId[];
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates exactly 5 questions (one for each insect) with 3 big visual choices each.
 */
export function buildFiveQuestionQuiz(): QuizQuestion[] {
  const orderedTargets = shuffleArray(INSECTS.map((insect) => insect.id));
  return orderedTargets.map((targetId, index) => {
    const distractors = shuffleArray(
      INSECTS.map((insect) => insect.id).filter((id) => id !== targetId),
    ).slice(0, 2);
    const choices = shuffleArray([targetId, ...distractors]);
    return {
      questionNumber: index + 1,
      targetId,
      choices,
    };
  });
}
