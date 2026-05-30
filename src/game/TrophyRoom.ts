// Trophy Room - aggregates the player's unique boss-kill achievements into a
// "trophy" list to display in a Home/Trophy tab. Pure read-only derivation
// from the existing monstersKilled map; no new state.

import type { MonsterTemplate } from './types';
import { MONSTERS } from './Monsters';

export interface Trophy {
  monsterType: string;
  monster: MonsterTemplate;
  killCount: number;
  rank: TrophyRank;
}

export type TrophyRank = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export const TROPHY_THRESHOLDS: { rank: TrophyRank; kills: number }[] = [
  { rank: 'bronze',   kills: 1 },
  { rank: 'silver',   kills: 25 },
  { rank: 'gold',     kills: 100 },
  { rank: 'platinum', kills: 500 },
  { rank: 'diamond',  kills: 2000 },
];

const TROPHY_RANK_EMOJI: Record<TrophyRank, string> = {
  none: '',
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  platinum: 'Platinum',
  diamond: 'Diamond',
};

export const trophyRankFor = (killCount: number): TrophyRank => {
  let best: TrophyRank = 'none';
  for (const t of TROPHY_THRESHOLDS) {
    if (killCount >= t.kills) best = t.rank;
  }
  return best;
};

export const trophyRankLabel = (rank: TrophyRank): string => TROPHY_RANK_EMOJI[rank];

/** All bosses (and ultimate bosses) the player has at least 1 kill of. */
export const computeTrophies = (
  monstersKilled: Record<string, number>
): Trophy[] => {
  const bosses = MONSTERS.filter(m =>
    m.name.includes('Boss') ||
    m.name.includes('Ultimate') ||
    m.name.includes('Mythical')
  );
  const trophies: Trophy[] = [];
  for (const boss of bosses) {
    const count = monstersKilled[boss.type] || 0;
    if (count <= 0) continue;
    trophies.push({
      monsterType: boss.type,
      monster: boss,
      killCount: count,
      rank: trophyRankFor(count),
    });
  }
  return trophies.sort((a, b) => b.monster.level - a.monster.level);
};

/** Total trophies awarded across all rank tiers - one for the home banner. */
export const computeTrophyScore = (trophies: Trophy[]): number => {
  const RANK_VALUE: Record<TrophyRank, number> = {
    none: 0, bronze: 1, silver: 3, gold: 7, platinum: 15, diamond: 35
  };
  return trophies.reduce((s, t) => s + RANK_VALUE[t.rank], 0);
};
