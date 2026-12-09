export type KitchenWord = 'bowl' | 'plate' | 'glass' | 'cup' | 'bottle';

export type GameGroupId = 'group1' | 'group2' | 'mix';

export type PromptMode = 'listen_only' | 'listen_and_word';

export interface VocabItem {
  id: KitchenWord;
  word: string;
  phonetic: string;
  zhHint: string;
  groupLabel: string;
  sentence: string;
  accentColor: string;
  bgTint: string;
}

export const VOCAB_ITEMS: Record<KitchenWord, VocabItem> = {
  bowl: {
    id: 'bowl',
    word: 'bowl',
    phonetic: '/bəʊl/',
    zhHint: '碗',
    groupLabel: 'Group 1',
    sentence: 'A round bowl for soup and cereal.',
    accentColor: '#E14B32',
    bgTint: '#FFF1EE',
  },
  plate: {
    id: 'plate',
    word: 'plate',
    phonetic: '/pleɪt/',
    zhHint: '盘子',
    groupLabel: 'Group 1',
    sentence: 'A flat plate for fruit and cake.',
    accentColor: '#2563EB',
    bgTint: '#EFF6FF',
  },
  glass: {
    id: 'glass',
    word: 'glass',
    phonetic: '/ɡlɑːs/',
    zhHint: '玻璃杯',
    groupLabel: 'Group 2',
    sentence: 'A clear glass for cold water or juice.',
    accentColor: '#0284C7',
    bgTint: '#F0F9FF',
  },
  cup: {
    id: 'cup',
    word: 'cup',
    phonetic: '/kʌp/',
    zhHint: '带柄茶杯',
    groupLabel: 'Group 2',
    sentence: 'A cozy cup with a handle for warm milk.',
    accentColor: '#059669',
    bgTint: '#ECFDF5',
  },
  bottle: {
    id: 'bottle',
    word: 'bottle',
    phonetic: '/ˈbɒtl/',
    zhHint: '瓶子 (扩展道具)',
    groupLabel: 'Bonus Prop',
    sentence: 'A tall bottle for water or fresh milk.',
    accentColor: '#D97706',
    bgTint: '#FFFBEB',
  },
};

export interface GameGroupConfig {
  id: GameGroupId;
  title: string;
  subtitle: string;
  targets: KitchenWord[];
  shelfItems: KitchenWord[];
  defaultDurationSec: number;
}

export const GAME_GROUPS: Record<GameGroupId, GameGroupConfig> = {
  group1: {
    id: 'group1',
    title: 'Group 1 · Bowl & Plate',
    subtitle: 'Listen closely and knock down the bowl or plate within 60 seconds.',
    targets: ['bowl', 'plate'],
    shelfItems: ['bowl', 'plate', 'bottle'],
    defaultDurationSec: 60,
  },
  group2: {
    id: 'group2',
    title: 'Group 2 · Glass & Cup',
    subtitle: 'Distinguish glass and cup by sound and aim your kitchen bird.',
    targets: ['glass', 'cup'],
    shelfItems: ['glass', 'cup', 'bottle'],
    defaultDurationSec: 60,
  },
  mix: {
    id: 'mix',
    title: 'All-Star Mix · All 4 Words',
    subtitle: 'Full kitchen challenge with bowl, plate, glass, cup, and bonus bottle.',
    targets: ['bowl', 'plate', 'glass', 'cup'],
    shelfItems: ['bowl', 'plate', 'glass', 'cup', 'bottle'],
    defaultDurationSec: 60,
  },
};

export interface CollectedHit {
  uid: string;
  word: KitchenWord;
  matchedTarget: boolean;
  timestamp: number;
}

export interface LeaderboardEntry {
  id: string;
  studentName: string;
  groupId: GameGroupId;
  slingshotScore: number;
  readAloudScore: number;
  totalScore: number;
  hitsCount: number;
  spokenCount: number;
  accuracyPct: number;
  createdAt: string;
}

const LEADERBOARD_KEY = 'kitchen_bird_leaderboard_v1';

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => b.totalScore - a.totalScore);
  } catch {
    return [];
  }
}

export function saveLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const existing = loadLeaderboard();
  const updated = [...existing, entry]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 50);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota failures
  }
  return updated;
}

export function removeLeaderboardEntry(id: string): LeaderboardEntry[] {
  const existing = loadLeaderboard();
  const updated = existing.filter((e) => e.id !== id);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function clearLeaderboard(): LeaderboardEntry[] {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    // ignore
  }
  return [];
}
