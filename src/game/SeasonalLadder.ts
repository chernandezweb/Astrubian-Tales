// Seasonal Ladder helpers - season calculation, weekly rotating objectives, and rewards.
import { getWeekKey } from './WeeklyQuests';

export interface SeasonalObjective {
  id: string;
  description: string;
  type: 'combat' | 'gather' | 'kolossium' | 'dungeon' | 'hunt';
  targetKey?: string; // e.g. monster type or resource item ID
  qtyNeeded: number;
  xpReward: number;
}

export interface SeasonInfo {
  seasonNumber: number;
  seasonWeek: number; // 1 to 4
  daysRemaining: number;
  hoursRemaining: number;
  percentElapsed: number;
  endsAt: Date;
}

const BASE_SEASON_DATE = new Date('2026-01-01T00:00:00Z');
const FOUR_WEEKS_MS = 4 * 7 * 24 * 3600 * 1000;

export function getSeasonInfo(now: Date = new Date()): SeasonInfo {
  const diffMs = Math.max(0, now.getTime() - BASE_SEASON_DATE.getTime());
  const seasonNumber = Math.floor(diffMs / FOUR_WEEKS_MS) + 1;
  const elapsedMs = diffMs % FOUR_WEEKS_MS;
  const remainingMs = FOUR_WEEKS_MS - elapsedMs;

  const daysRemaining = Math.floor(remainingMs / (24 * 3600 * 1000));
  const hoursRemaining = Math.floor((remainingMs % (24 * 3600 * 1000)) / (3600 * 1000));
  const percentElapsed = Math.round((elapsedMs / FOUR_WEEKS_MS) * 100);

  // Derived season week (1, 2, 3, or 4)
  const oneWeekMs = 7 * 24 * 3600 * 1000;
  const seasonWeek = Math.min(4, Math.floor(elapsedMs / oneWeekMs) + 1);

  const endsAt = new Date(now.getTime() + remainingMs);

  return {
    seasonNumber,
    seasonWeek,
    daysRemaining,
    hoursRemaining,
    percentElapsed,
    endsAt
  };
}

const HASH = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
};

export function getSeasonalObjectives(weekKey: string): SeasonalObjective[] {
  const seed = HASH(weekKey);
  
  // Rotating objective lists
  const monsterOptions = [
    { key: 'gobball', name: 'Gobballs', qty: 250 },
    { key: 'tofu', name: 'Tofus', qty: 300 },
    { key: 'prespic', name: 'Prespics', qty: 150 },
    { key: 'bwork', name: 'Bwork Scouts', qty: 100 },
    { key: 'blop', name: 'Blops', qty: 80 },
    { key: 'kaniger', name: 'Kanigers', qty: 50 },
  ];

  const gatherOptions = [
    { key: 'wheat', name: 'Wheat', qty: 350 },
    { key: 'fish', name: 'Fish', qty: 200 },
    { key: 'wood', name: 'Wood', qty: 250 },
    { key: 'iron', name: 'Iron Ore', qty: 150 },
    { key: 'sunflower_seed', name: 'Sunflower Seeds', qty: 180 },
  ];

  const miscOptions = [
    { type: 'kolossium', desc: 'Win 8 Kolossium Matches', qty: 8 },
    { type: 'dungeon', desc: 'Complete 3 Dungeon Runs', qty: 3 },
    { type: 'hunt', desc: 'Complete 5 Treasure Hunts', qty: 5 },
    { type: 'kolossium_rating', desc: 'Reach 1100 Kolossium Rating', qty: 1100, isRating: true },
  ];

  const mob = monsterOptions[seed % monsterOptions.length];
  const gather = gatherOptions[(seed + 2) % gatherOptions.length];
  const misc = miscOptions[(seed + 4) % miscOptions.length];

  return [
    {
      id: `${weekKey}_obj_combat`,
      description: `Defeat ${mob.qty}x ${mob.name}`,
      type: 'combat',
      targetKey: mob.key,
      qtyNeeded: mob.qty,
      xpReward: 500
    },
    {
      id: `${weekKey}_obj_gather`,
      description: `Gather ${gather.qty}x ${gather.name}`,
      type: 'gather',
      targetKey: gather.key,
      qtyNeeded: gather.qty,
      xpReward: 500
    },
    {
      id: `${weekKey}_obj_misc`,
      description: misc.desc,
      type: misc.isRating ? 'kolossium' : (misc.type as any),
      qtyNeeded: misc.qty,
      xpReward: 500
    }
  ];
}

export interface SeasonReward {
  level: number;
  type: 'title' | 'cosmetic' | 'mount';
  rewardId: string;
  rewardName: string;
  emoji: string;
  description: string;
}

export function getSeasonRewards(seasonNumber: number): SeasonReward[] {
  return [
    {
      level: 5,
      type: 'title',
      rewardId: `title_season_${seasonNumber}_recruit`,
      rewardName: `« Season ${seasonNumber} Initiate »`,
      emoji: '🎖️',
      description: 'Permanent Title: grants +5 to All Stats!'
    },
    {
      level: 10,
      type: 'cosmetic',
      rewardId: `skin_seasonal_hat_${seasonNumber}`,
      rewardName: `Laurel of Season ${seasonNumber}`,
      emoji: '👑',
      description: 'Exclusive cosmetic skin overlay for your Head slot!'
    },
    {
      level: 15,
      type: 'mount',
      rewardId: `drago_season_${seasonNumber}`,
      rewardName: `Silver Dragoturkey (S${seasonNumber})`,
      emoji: '🐴',
      description: 'Exclusive Mount: grants +15 Wisdom and speed scaling!'
    },
    {
      level: 20,
      type: 'title',
      rewardId: `title_season_${seasonNumber}_conqueror`,
      rewardName: `« Season ${seasonNumber} Conqueror 👑 »`,
      emoji: '👑',
      description: 'Permanent Title: grants +20 to All Stats and +5% global Damage!'
    }
  ];
}
