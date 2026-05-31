// Weekly Server Tournament
//
// A Sunday-to-Sunday rotating challenge (most gobball kills, biggest dungeon
// clear, etc). Scores are tracked per character in localStorage; an optional
// Supabase write is attempted if the multiplayer plumbing is configured, but
// the feature degrades gracefully to a single-player leaderboard otherwise.
//
// Pure module: no React imports.

import { getSupabase } from './Multiplayer';

export interface TournamentChallenge {
  id: string;
  title: string;
  description: string;
  emoji: string;
  /** Stat key used by App.tsx to detect what to increment when an event fires. */
  metric:
    | 'gobball_kills'
    | 'crackler_kills'
    | 'frigost_kills'
    | 'dungeon_clears'
    | 'crafts_completed'
    | 'tofu_kills'
    | 'gold_earned';
  /** Reward tiers ordered by descending score required. */
  rewards: { atLeast: number; kolossokens: number; titleId?: string; label: string }[];
}

/** Rotating challenges; one is active per ISO week. */
export const TOURNAMENT_CHALLENGES: TournamentChallenge[] = [
  {
    id: 'gobball_rush',
    title: 'Gobball Rush',
    description: 'Most Gobball kills this week wins.',
    emoji: '🐑',
    metric: 'gobball_kills',
    rewards: [
      { atLeast: 500, kolossokens: 250, titleId: 'tournament_champion', label: 'Champion' },
      { atLeast: 250, kolossokens: 120, label: 'Finalist' },
      { atLeast: 100, kolossokens: 50, label: 'Competitor' },
    ],
  },
  {
    id: 'crackler_quarry',
    title: 'Crackler Quarry',
    description: 'Crack the most Cracklers this week.',
    emoji: '🪨',
    metric: 'crackler_kills',
    rewards: [
      { atLeast: 250, kolossokens: 250, titleId: 'tournament_champion', label: 'Champion' },
      { atLeast: 120, kolossokens: 120, label: 'Finalist' },
      { atLeast: 50, kolossokens: 50, label: 'Competitor' },
    ],
  },
  {
    id: 'frigost_purge',
    title: 'Frigost Purge',
    description: 'Most Frigost monsters slain this week.',
    emoji: '❄️',
    metric: 'frigost_kills',
    rewards: [
      { atLeast: 200, kolossokens: 250, titleId: 'tournament_champion', label: 'Champion' },
      { atLeast: 100, kolossokens: 120, label: 'Finalist' },
      { atLeast: 40, kolossokens: 50, label: 'Competitor' },
    ],
  },
  {
    id: 'dungeon_master',
    title: 'Dungeon Master',
    description: 'Most dungeon clears this week.',
    emoji: '🏰',
    metric: 'dungeon_clears',
    rewards: [
      { atLeast: 25, kolossokens: 250, titleId: 'tournament_champion', label: 'Champion' },
      { atLeast: 12, kolossokens: 120, label: 'Finalist' },
      { atLeast: 4, kolossokens: 50, label: 'Competitor' },
    ],
  },
  {
    id: 'crafting_spree',
    title: 'Crafting Spree',
    description: 'Most successful crafts this week.',
    emoji: '⚒️',
    metric: 'crafts_completed',
    rewards: [
      { atLeast: 100, kolossokens: 250, titleId: 'tournament_champion', label: 'Champion' },
      { atLeast: 40, kolossokens: 120, label: 'Finalist' },
      { atLeast: 12, kolossokens: 50, label: 'Competitor' },
    ],
  },
];

/** UTC weeks since epoch — keeps the rotation deterministic. */
const utcWeekIndex = (now: Date = new Date()): number => {
  const epoch = Date.UTC(1970, 0, 5);
  return Math.floor((now.getTime() - epoch) / (7 * 24 * 60 * 60 * 1000));
};

export const getCurrentTournamentChallenge = (now: Date = new Date()): TournamentChallenge => {
  const w = utcWeekIndex(now);
  return TOURNAMENT_CHALLENGES[w % TOURNAMENT_CHALLENGES.length];
};

export const getCurrentTournamentWeekKey = (now: Date = new Date()): string => {
  return `week_${utcWeekIndex(now)}`;
};

const scoreStorageKey = (charId: string, weekKey: string): string =>
  `astrubian_tournament_${charId}_${weekKey}`;

export const loadTournamentScore = (charId: string, weekKey: string): number => {
  try {
    return parseInt(localStorage.getItem(scoreStorageKey(charId, weekKey)) || '0', 10) || 0;
  } catch { return 0; }
};

export const saveTournamentScore = (charId: string, weekKey: string, score: number): void => {
  try {
    localStorage.setItem(scoreStorageKey(charId, weekKey), String(Math.max(0, score)));
  } catch { /* localStorage unavailable */ }
};

export const incrementTournamentScore = (charId: string, weekKey: string, delta: number): number => {
  const current = loadTournamentScore(charId, weekKey);
  const next = current + delta;
  saveTournamentScore(charId, weekKey, next);
  return next;
};

/** Sync this character's current-week score to Supabase if configured. The
 *  table is created on demand; failures are swallowed and the local board
 *  remains the source of truth. */
export const postTournamentScore = async (
  charId: string,
  charName: string,
  weekKey: string,
  challengeId: string,
  score: number
): Promise<void> => {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    await supabase.from('tournament_scores').upsert({
      character_id: charId,
      character_name: charName,
      week_key: weekKey,
      challenge_id: challengeId,
      score,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'character_id,week_key' });
  } catch { /* network/table missing — silent fallback */ }
};

export interface TournamentEntry {
  rank: number;
  name: string;
  score: number;
  isYou?: boolean;
}

/** Fetch the top 10 leaderboard. Falls back to a single-row [you] board if
 *  Supabase is unavailable. */
export const fetchTournamentLeaderboard = async (
  charId: string,
  charName: string,
  weekKey: string,
  challengeId: string
): Promise<TournamentEntry[]> => {
  const supabase = getSupabase();
  const yourScore = loadTournamentScore(charId, weekKey);
  if (!supabase) {
    return [{ rank: 1, name: charName || 'You', score: yourScore, isYou: true }];
  }
  try {
    const { data, error } = await supabase
      .from('tournament_scores')
      .select('character_id, character_name, score')
      .eq('week_key', weekKey)
      .eq('challenge_id', challengeId)
      .order('score', { ascending: false })
      .limit(10);
    if (error || !data) {
      return [{ rank: 1, name: charName || 'You', score: yourScore, isYou: true }];
    }
    return data.map((row, idx) => ({
      rank: idx + 1,
      name: row.character_name || 'Anonymous',
      score: row.score,
      isYou: row.character_id === charId,
    }));
  } catch {
    return [{ rank: 1, name: charName || 'You', score: yourScore, isYou: true }];
  }
};

/** Compute the highest tier the player qualifies for given their score. */
export const computeTournamentReward = (
  challenge: TournamentChallenge,
  score: number
): TournamentChallenge['rewards'][number] | null => {
  for (const tier of challenge.rewards) {
    if (score >= tier.atLeast) return tier;
  }
  return null;
};

/** Mailbox-style claim record stored in localStorage so we don't double-grant. */
const claimedKey = (charId: string, weekKey: string): string =>
  `astrubian_tournament_claimed_${charId}_${weekKey}`;

export const isRewardClaimed = (charId: string, weekKey: string): boolean => {
  try { return !!localStorage.getItem(claimedKey(charId, weekKey)); }
  catch { return false; }
};

export const markRewardClaimed = (charId: string, weekKey: string, tierLabel: string): void => {
  try { localStorage.setItem(claimedKey(charId, weekKey), tierLabel); }
  catch { /* ignore */ }
};
