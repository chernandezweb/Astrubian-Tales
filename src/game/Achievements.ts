// Achievement system - cross-stat achievements with title and stat rewards.
// Layers on top of TITLES_DATABASE (in App.tsx); achievement rewards reference
// title ids and item ids. Pure data + pure check helpers.

export type AchievementCriterionKind =
  | 'monsters_killed_total'
  | 'monsters_killed_of_type'
  | 'level_reached'
  | 'prestige_reached'
  | 'gold_earned_lifetime'
  | 'dofus_owned_count'
  | 'bosses_defeated_count'
  | 'almanax_offerings_made'
  | 'time_played_hours'
  | 'quests_completed'
  | 'sets_completed';

export interface AchievementCriterion {
  kind: AchievementCriterionKind;
  /** Threshold to compare against. */
  threshold: number;
  /** Optional target string used by typed-criteria like monsters_killed_of_type. */
  target?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: 'combat' | 'wealth' | 'collection' | 'mastery' | 'social' | 'meta';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  criterion: AchievementCriterion;
  reward: AchievementReward;
}

export interface AchievementReward {
  kamas?: number;
  xp?: number;
  itemId?: string;
  itemQty?: number;
  titleId?: string; // existing title key in App.tsx TITLES_DATABASE
}

export const ACHIEVEMENTS_DATABASE: Achievement[] = [
  // Combat
  { id: 'first_blood',     name: 'First Blood',      description: 'Defeat your first monster.',    emoji: '🩸', category: 'combat', rarity: 'common',
    criterion: { kind: 'monsters_killed_total', threshold: 1 }, reward: { kamas: 200 } },
  { id: 'kill_100',        name: 'Hundred Down',     description: 'Defeat 100 monsters.',          emoji: '⚔️', category: 'combat', rarity: 'common',
    criterion: { kind: 'monsters_killed_total', threshold: 100 }, reward: { kamas: 2000, xp: 5000 } },
  { id: 'kill_1k',         name: 'Battle-Scarred',   description: 'Defeat 1000 monsters.',         emoji: '🛡️', category: 'combat', rarity: 'rare',
    criterion: { kind: 'monsters_killed_total', threshold: 1000 }, reward: { kamas: 25000, titleId: 'unstoppable' } },
  { id: 'kill_10k',        name: 'War Machine',      description: 'Defeat 10,000 monsters.',       emoji: '💀', category: 'combat', rarity: 'epic',
    criterion: { kind: 'monsters_killed_total', threshold: 10000 }, reward: { kamas: 250000, xp: 500000 } },
  { id: 'kill_100k',       name: 'Astrub Apocalypse', description: 'Defeat 100,000 monsters.',     emoji: '☠️', category: 'combat', rarity: 'legendary',
    criterion: { kind: 'monsters_killed_total', threshold: 100000 }, reward: { kamas: 2000000 } },

  // Bosses
  { id: 'boss_5',          name: 'Boss Hunter',      description: 'Defeat 5 bosses.',              emoji: '👹', category: 'combat', rarity: 'rare',
    criterion: { kind: 'bosses_defeated_count', threshold: 5 }, reward: { kamas: 15000, titleId: 'bounty_hunter' } },
  { id: 'boss_25',         name: 'Boss Slayer',      description: 'Defeat 25 bosses.',             emoji: '💎', category: 'combat', rarity: 'epic',
    criterion: { kind: 'bosses_defeated_count', threshold: 25 }, reward: { kamas: 100000, xp: 200000 } },

  // Wealth
  { id: 'pocket_change',   name: 'Pocket Change',    description: 'Earn 10,000 Kamas total.',      emoji: '💰', category: 'wealth', rarity: 'common',
    criterion: { kind: 'gold_earned_lifetime', threshold: 10000 }, reward: { xp: 1500 } },
  { id: 'savings',         name: 'Savings Plan',     description: 'Earn 100,000 Kamas total.',     emoji: '💎', category: 'wealth', rarity: 'rare',
    criterion: { kind: 'gold_earned_lifetime', threshold: 100000 }, reward: { xp: 15000 } },
  { id: 'millionaire_ach', name: 'Millionaire',      description: 'Earn 1,000,000 Kamas total.',   emoji: '🏦', category: 'wealth', rarity: 'epic',
    criterion: { kind: 'gold_earned_lifetime', threshold: 1000000 }, reward: { titleId: 'millionaire', kamas: 100000 } },
  { id: 'midas',           name: 'Midas Touch',      description: 'Earn 10,000,000 Kamas total.',  emoji: '👑', category: 'wealth', rarity: 'legendary',
    criterion: { kind: 'gold_earned_lifetime', threshold: 10000000 }, reward: { kamas: 1000000 } },

  // Mastery
  { id: 'level_25',        name: 'Adventurer',       description: 'Reach level 25.',               emoji: '⚡', category: 'mastery', rarity: 'common',
    criterion: { kind: 'level_reached', threshold: 25 }, reward: { kamas: 2500 } },
  { id: 'level_50',        name: 'Veteran',          description: 'Reach level 50.',               emoji: '🌟', category: 'mastery', rarity: 'rare',
    criterion: { kind: 'level_reached', threshold: 50 }, reward: { kamas: 10000, xp: 25000 } },
  { id: 'level_100',       name: 'Centurion',        description: 'Reach level 100.',              emoji: '🌠', category: 'mastery', rarity: 'epic',
    criterion: { kind: 'level_reached', threshold: 100 }, reward: { kamas: 100000, titleId: 'sovereign' } },
  { id: 'level_200',       name: 'Demigod',          description: 'Reach level 200.',              emoji: '👁️', category: 'mastery', rarity: 'legendary',
    criterion: { kind: 'level_reached', threshold: 200 }, reward: { kamas: 1000000 } },

  // Prestige
  { id: 'prestige_1',      name: 'First Rebirth',    description: 'Reach prestige 1.',             emoji: '✨', category: 'mastery', rarity: 'rare',
    criterion: { kind: 'prestige_reached', threshold: 1 }, reward: { kamas: 25000 } },
  { id: 'prestige_5',      name: 'Reborn',           description: 'Reach prestige 5.',             emoji: '💫', category: 'mastery', rarity: 'epic',
    criterion: { kind: 'prestige_reached', threshold: 5 }, reward: { kamas: 200000, xp: 500000 } },
  { id: 'prestige_10',     name: 'Eternal',          description: 'Reach prestige 10.',            emoji: '🌌', category: 'mastery', rarity: 'legendary',
    criterion: { kind: 'prestige_reached', threshold: 10 }, reward: { kamas: 2000000 } },

  // Collection
  { id: 'dofus_3',         name: 'Egg Collector',    description: 'Own 3 different dofus.',        emoji: '🥚', category: 'collection', rarity: 'rare',
    criterion: { kind: 'dofus_owned_count', threshold: 3 }, reward: { kamas: 30000 } },
  { id: 'dofus_6',         name: 'Dofus Connoisseur', description: 'Own 6 different dofus.',       emoji: '🟢', category: 'collection', rarity: 'epic',
    criterion: { kind: 'dofus_owned_count', threshold: 6 }, reward: { titleId: 'dofus_collector', kamas: 100000 } },
  { id: 'dofus_12',        name: 'Hatchery Master',  description: 'Own all 12 known dofus.',       emoji: '🐉', category: 'collection', rarity: 'legendary',
    criterion: { kind: 'dofus_owned_count', threshold: 12 }, reward: { kamas: 500000 } },

  // Set completion
  { id: 'sets_3',          name: 'Set Collector',    description: 'Complete 3 equipment sets.',    emoji: '🎽', category: 'collection', rarity: 'rare',
    criterion: { kind: 'sets_completed', threshold: 3 }, reward: { kamas: 25000 } },
  { id: 'sets_10',         name: 'Wardrobe Master',  description: 'Complete 10 equipment sets.',   emoji: '👗', category: 'collection', rarity: 'epic',
    criterion: { kind: 'sets_completed', threshold: 10 }, reward: { kamas: 200000 } },

  // Quests
  { id: 'quests_5',        name: 'Quest Starter',    description: 'Complete 5 quests.',            emoji: '📜', category: 'social', rarity: 'common',
    criterion: { kind: 'quests_completed', threshold: 5 }, reward: { kamas: 5000 } },
  { id: 'quests_25',       name: 'Quest Veteran',    description: 'Complete 25 quests.',           emoji: '🗒️', category: 'social', rarity: 'rare',
    criterion: { kind: 'quests_completed', threshold: 25 }, reward: { titleId: 'questing_pioneer', kamas: 30000 } },

  // Almanax
  { id: 'almanax_30',      name: 'Almanax Devotee',  description: 'Make 30 Almanax offerings.',    emoji: '📅', category: 'social', rarity: 'rare',
    criterion: { kind: 'almanax_offerings_made', threshold: 30 }, reward: { titleId: 'almanax_devotee' } },
  { id: 'almanax_100',     name: 'Almanax Saint',    description: 'Make 100 Almanax offerings.',   emoji: '🙏', category: 'social', rarity: 'epic',
    criterion: { kind: 'almanax_offerings_made', threshold: 100 }, reward: { kamas: 200000, itemId: 'dimensional_shard', itemQty: 5 } },

  // Time-played
  { id: 'time_10',         name: 'Just Visiting',    description: 'Play for 10 hours.',            emoji: '⏰', category: 'meta', rarity: 'common',
    criterion: { kind: 'time_played_hours', threshold: 10 }, reward: { kamas: 5000 } },
  { id: 'time_100',        name: 'Dedicated',        description: 'Play for 100 hours.',           emoji: '⏳', category: 'meta', rarity: 'rare',
    criterion: { kind: 'time_played_hours', threshold: 100 }, reward: { kamas: 50000 } },
  { id: 'time_500',        name: 'Astrubian Lifer',  description: 'Play for 500 hours.',           emoji: '🌅', category: 'meta', rarity: 'legendary',
    criterion: { kind: 'time_played_hours', threshold: 500 }, reward: { kamas: 500000 } },
];

export interface AchievementProgressInput {
  monstersKilled: Record<string, number>;
  level: number;
  prestige: number;
  goldEarnedLifetime: number;
  dofusOwnedCount: number;
  bossesDefeatedCount: number;
  almanaxOfferingsMade: number;
  timePlayedSec: number;
  questsCompleted: number;
  setsCompleted: number;
}

export interface AchievementProgress {
  id: string;
  current: number;
  target: number;
  unlocked: boolean;
}

const totalKills = (m: Record<string, number>): number => {
  let s = 0;
  for (const v of Object.values(m)) s += v;
  return s;
};

const evaluateCriterion = (
  c: AchievementCriterion,
  state: AchievementProgressInput
): { current: number; target: number } => {
  switch (c.kind) {
    case 'monsters_killed_total':
      return { current: totalKills(state.monstersKilled), target: c.threshold };
    case 'monsters_killed_of_type':
      return { current: state.monstersKilled[c.target || ''] || 0, target: c.threshold };
    case 'level_reached':
      return { current: state.level, target: c.threshold };
    case 'prestige_reached':
      return { current: state.prestige, target: c.threshold };
    case 'gold_earned_lifetime':
      return { current: state.goldEarnedLifetime, target: c.threshold };
    case 'dofus_owned_count':
      return { current: state.dofusOwnedCount, target: c.threshold };
    case 'bosses_defeated_count':
      return { current: state.bossesDefeatedCount, target: c.threshold };
    case 'almanax_offerings_made':
      return { current: state.almanaxOfferingsMade, target: c.threshold };
    case 'time_played_hours':
      return { current: Math.floor(state.timePlayedSec / 3600), target: c.threshold };
    case 'quests_completed':
      return { current: state.questsCompleted, target: c.threshold };
    case 'sets_completed':
      return { current: state.setsCompleted, target: c.threshold };
  }
};

export const computeAchievementProgress = (
  state: AchievementProgressInput
): AchievementProgress[] => {
  return ACHIEVEMENTS_DATABASE.map(a => {
    const { current, target } = evaluateCriterion(a.criterion, state);
    return { id: a.id, current, target, unlocked: current >= target };
  });
};

/** Find newly unlocked achievements between two progress snapshots. Returns
 *  the achievements that flipped from locked -> unlocked. */
export const newlyUnlockedAchievements = (
  before: AchievementProgress[],
  after: AchievementProgress[]
): Achievement[] => {
  const result: Achievement[] = [];
  for (const a of after) {
    if (!a.unlocked) continue;
    const prev = before.find(p => p.id === a.id);
    if (prev && prev.unlocked) continue;
    const def = ACHIEVEMENTS_DATABASE.find(d => d.id === a.id);
    if (def) result.push(def);
  }
  return result;
};
