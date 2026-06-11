// Weekly Quest Roulette - one big rotating quest per ISO-week per character.
// Generated deterministically from (level, weekKey) so re-rolls don't game it.
// Higher player level = harder & more rewarding quest. Each week of a year
// also nudges difficulty so long-term players don't stagnate on the same target.

import { MONSTERS } from './Monsters';

export interface WeeklyQuest {
  id: string;
  weekKey: string;
  monsterType: string;
  monsterName: string;
  monsterEmoji: string;
  qtyRequired: number;
  rewardKamas: number;
  rewardXp: number;
  rewardPrestigeTokens: number;
  rewardSpellShards: number;
  difficultyTier: 'Apprentice' | 'Veteran' | 'Master' | 'Legendary';
}

/** ISO week key like "2026-W23" derived from a Date in UTC. */
export const getWeekKey = (now: Date = new Date()): string => {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

const HASH = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
};

/** Generate this week's quest deterministically for the given player level. */
export const getWeeklyQuest = (playerLevel: number, weekKey: string): WeeklyQuest => {
  // Eligible monsters: within ±20 levels of player but never below 1, never above 200.
  const lvlBand = Math.max(1, playerLevel);
  const minLvl = Math.max(1, lvlBand - 15);
  const maxLvl = Math.min(200, lvlBand + 15);
  const eligible = MONSTERS.filter(m => m.level >= minLvl && m.level <= maxLvl && m.type !== 'treasure_chest');
  const pool = eligible.length > 0 ? eligible : MONSTERS.slice(0, 10);

  const seed = HASH(`${weekKey}|${Math.floor(lvlBand / 5)}`);
  const monster = pool[seed % pool.length];

  // Difficulty tier ramps with level
  const tier: WeeklyQuest['difficultyTier'] =
    playerLevel >= 150 ? 'Legendary' :
    playerLevel >= 100 ? 'Master' :
    playerLevel >= 50 ? 'Veteran' : 'Apprentice';

  const tierMult = { Apprentice: 1, Veteran: 1.5, Master: 2.2, Legendary: 3.2 }[tier];

  const qtyRequired = Math.round((40 + Math.floor(playerLevel * 0.6)) * (tierMult * 0.6 + 0.4));
  const rewardKamas = Math.round((5000 + playerLevel * 250) * tierMult);
  const rewardXp = Math.round((20000 + playerLevel * 1500) * tierMult);
  const rewardPrestigeTokens = tier === 'Legendary' ? 5 : tier === 'Master' ? 3 : tier === 'Veteran' ? 2 : 1;
  const rewardSpellShards = tier === 'Legendary' ? 25 : tier === 'Master' ? 15 : tier === 'Veteran' ? 8 : 3;

  return {
    id: `weekly_${weekKey}_${monster.type}`,
    weekKey,
    monsterType: monster.type,
    monsterName: monster.name,
    monsterEmoji: monster.avatar || '👹',
    qtyRequired,
    rewardKamas,
    rewardXp,
    rewardPrestigeTokens,
    rewardSpellShards,
    difficultyTier: tier,
  };
};

/** Time until the next weekly reset (Monday 00:00 UTC). */
export const getWeeklyResetIn = (now: Date = new Date()): string => {
  const d = new Date(now.getTime());
  const dayNum = d.getUTCDay() || 7; // Monday = 1, Sunday = 7
  const daysUntilMon = ((8 - dayNum) % 7) || 7;
  const next = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + daysUntilMon));
  const ms = next.getTime() - d.getTime();
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
};
