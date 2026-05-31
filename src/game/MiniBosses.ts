// Mini-boss rare spawns + Nightmare boss promotions.
//
// Mini-bosses are an "elite" variant rolled stochastically on every Nth kill of
// a base monster. Nightmare bosses are permanent-unlock super-versions of any
// existing boss after killing it 100 times. Both pull their templates from
// existing MONSTERS to keep art reuse tight.

import type { MonsterTemplate } from './types';
import { MONSTERS } from './Monsters';

export interface MiniBossTemplate {
  id: string;
  baseMonsterType: string; // e.g. 'tofu' - the base from which it spawns
  spawnEveryNKills: number; // e.g. 100 - one mini-boss per N kills of base
  hpMult: number;          // base monster hp x this
  damageMult: number;      // base monster damage x this
  rewardMult: number;      // xp/gold mult
  uniqueDrop?: { item: string; chance: number; qty: [number, number] };
  nameOverride: string;
  avatarOverride: string;
  colorOverride: string;
}

export const MINI_BOSSES: MiniBossTemplate[] = [
  {
    id: 'albino_tofu',
    baseMonsterType: 'tofu',
    spawnEveryNKills: 100,
    hpMult: 8,
    damageMult: 2.5,
    rewardMult: 6,
    uniqueDrop: { item: 'rune_chance', chance: 0.50, qty: [1, 2] },
    nameOverride: 'Albino Tofu',
    avatarOverride: '🦢',
    colorOverride: '#f1f5f9'
  },
  {
    id: 'ironback_gobball',
    baseMonsterType: 'gobball',
    spawnEveryNKills: 100,
    hpMult: 7,
    damageMult: 2.0,
    rewardMult: 5,
    uniqueDrop: { item: 'rune_strength', chance: 0.55, qty: [1, 2] },
    nameOverride: 'Ironback Gobball',
    avatarOverride: '🐏',
    colorOverride: '#475569'
  },
  {
    id: 'thornlord_prespic',
    baseMonsterType: 'prespic',
    spawnEveryNKills: 100,
    hpMult: 7,
    damageMult: 2.2,
    rewardMult: 5,
    uniqueDrop: { item: 'rune_agility', chance: 0.55, qty: [1, 2] },
    nameOverride: 'Thornlord Prespic',
    avatarOverride: '🌵',
    colorOverride: '#7c2d12'
  },
  {
    id: 'glacier_crackler',
    baseMonsterType: 'crackler',
    spawnEveryNKills: 100,
    hpMult: 8,
    damageMult: 2.4,
    rewardMult: 6,
    uniqueDrop: { item: 'sparkling_pebble', chance: 0.85, qty: [2, 4] },
    nameOverride: 'Glacier Crackler',
    avatarOverride: '🧊',
    colorOverride: '#bae6fd'
  },
  {
    id: 'crimson_kaniger',
    baseMonsterType: 'kaniger',
    spawnEveryNKills: 100,
    hpMult: 7,
    damageMult: 2.4,
    rewardMult: 7,
    uniqueDrop: { item: 'crimson_pebble', chance: 0.65, qty: [1, 2] },
    nameOverride: 'Crimson Kaniger',
    avatarOverride: '🔥🐅',
    colorOverride: '#dc2626'
  },
  {
    id: 'aurora_blop',
    baseMonsterType: 'blop',
    spawnEveryNKills: 100,
    hpMult: 8,
    damageMult: 2.0,
    rewardMult: 6,
    uniqueDrop: { item: 'rune_intelligence', chance: 0.55, qty: [1, 2] },
    nameOverride: 'Aurora Blop',
    avatarOverride: '🌈',
    colorOverride: '#a78bfa'
  },
];

/** Build the live MonsterTemplate for a mini-boss spawn at runtime. */
export const materializeMiniBoss = (mini: MiniBossTemplate): MonsterTemplate | null => {
  const base = MONSTERS.find(m => m.type === mini.baseMonsterType);
  if (!base) return null;
  return {
    ...base,
    type: mini.id,
    name: mini.nameOverride,
    avatar: mini.avatarOverride,
    color: mini.colorOverride,
    maxHp: Math.round(base.maxHp * mini.hpMult),
    damageMin: Math.round(base.damageMin * mini.damageMult),
    damageMax: Math.round(base.damageMax * mini.damageMult),
    xpReward: Math.round(base.xpReward * mini.rewardMult),
    goldReward: Math.round(base.goldReward * mini.rewardMult),
    drops: mini.uniqueDrop
      ? [...base.drops, mini.uniqueDrop]
      : base.drops,
  };
};

/** Should a mini-boss spawn on this kill? Pure / deterministic on killCount. */
export const shouldRollMiniBoss = (
  baseType: string,
  killCount: number
): MiniBossTemplate | null => {
  const candidate = MINI_BOSSES.find(m => m.baseMonsterType === baseType);
  if (!candidate) return null;
  if (killCount > 0 && killCount % candidate.spawnEveryNKills === 0) return candidate;
  return null;
};

/** UTC weeks since epoch — used to rotate the weekly featured mini-boss. */
const utcWeekIndex = (now: Date = new Date()): number => {
  const epoch = Date.UTC(1970, 0, 5); // a Monday: keeps weeks Mon-Sun
  const ms = now.getTime() - epoch;
  return Math.floor(ms / (7 * 24 * 60 * 60 * 1000));
};

/** This week's rotating mini-boss feature. 2x drop multiplier and a title
 *  reward are granted by App.tsx when its base monster is killed. Uses the
 *  same UTC pattern as getDailyFeaturedMonster (Monsters.ts). */
export const getWeeklyFeaturedMiniBoss = (now: Date = new Date()): MiniBossTemplate => {
  const w = utcWeekIndex(now);
  return MINI_BOSSES[w % MINI_BOSSES.length];
};

/** ISO-style week key ("2026-W22") used to scope the per-week kill counter
 *  for the weekly mini-boss title reward. */
export const getCurrentWeekKey = (now: Date = new Date()): string => {
  const w = utcWeekIndex(now);
  return `week_${w}`;
};

/** Cosmetic title id awarded once per week to a player who lands enough kills
 *  on the featured mini-boss's base monster. */
export const WEEKLY_MINIBOSS_TITLE_ID = 'weekly_miniboss_hunter';
/** Threshold of base-monster kills in the current week to earn the title. */
export const WEEKLY_MINIBOSS_TITLE_THRESHOLD = 25;

// =====================================================================
// NIGHTMARE BOSSES
// =====================================================================

export interface NightmareBossTemplate {
  id: string;
  basebossType: string;     // e.g. 'royal_gobball'
  unlockKillsRequired: number; // 100
  hpMult: number;             // 10
  damageMult: number;         // 3
  rewardMult: number;         // 8
  uniqueDrop: { item: string; chance: number; qty: [number, number] };
  nameOverride: string;
}

export const NIGHTMARE_BOSSES: NightmareBossTemplate[] = [
  {
    id: 'nightmare_royal_gobball',
    basebossType: 'royal_gobball',
    unlockKillsRequired: 100,
    hpMult: 10,
    damageMult: 3,
    rewardMult: 8,
    uniqueDrop: { item: 'turquoise_dofus', chance: 0.01, qty: [1, 1] },
    nameOverride: 'Nightmare Royal Gobball',
  },
  {
    id: 'nightmare_royal_crackler',
    basebossType: 'royal_crackler',
    unlockKillsRequired: 100,
    hpMult: 10,
    damageMult: 3,
    rewardMult: 8,
    uniqueDrop: { item: 'crimson_dofus', chance: 0.01, qty: [1, 1] },
    nameOverride: 'Nightmare Royal Crackler',
  },
  {
    id: 'nightmare_moon',
    basebossType: 'moon',
    unlockKillsRequired: 100,
    hpMult: 10,
    damageMult: 3,
    rewardMult: 9,
    uniqueDrop: { item: 'moon_dofus', chance: 0.015, qty: [1, 1] },
    nameOverride: 'Nightmare Moon',
  },
  {
    id: 'nightmare_kimbo',
    basebossType: 'kimbo',
    unlockKillsRequired: 100,
    hpMult: 12,
    damageMult: 3.5,
    rewardMult: 10,
    uniqueDrop: { item: 'ochre_dofus', chance: 0.012, qty: [1, 1] },
    nameOverride: 'Nightmare Kimbo',
  },
  {
    id: 'nightmare_dragon_pig',
    basebossType: 'dragon_pig',
    unlockKillsRequired: 100,
    hpMult: 12,
    damageMult: 3.5,
    rewardMult: 10,
    uniqueDrop: { item: 'dragon_pig_dofus', chance: 0.01, qty: [1, 1] },
    nameOverride: 'Nightmare Dragon Pig',
  },
  {
    id: 'nightmare_count_harebourg',
    basebossType: 'count_harebourg',
    unlockKillsRequired: 100,
    hpMult: 15,
    damageMult: 4,
    rewardMult: 12,
    uniqueDrop: { item: 'ice_dofus', chance: 0.01, qty: [1, 1] },
    nameOverride: 'Nightmare Count Harebourg',
  },
];

/** Build the live MonsterTemplate for a nightmare boss. */
export const materializeNightmareBoss = (nm: NightmareBossTemplate): MonsterTemplate | null => {
  const base = MONSTERS.find(m => m.type === nm.basebossType);
  if (!base) return null;
  return {
    ...base,
    type: nm.id,
    name: nm.nameOverride,
    avatar: '😈' + base.avatar,
    maxHp: Math.round(base.maxHp * nm.hpMult),
    damageMin: Math.round(base.damageMin * nm.damageMult),
    damageMax: Math.round(base.damageMax * nm.damageMult),
    xpReward: Math.round(base.xpReward * nm.rewardMult),
    goldReward: Math.round(base.goldReward * nm.rewardMult),
    drops: [...base.drops, nm.uniqueDrop],
  };
};

/** Has the player unlocked the nightmare version of a boss? */
export const isNightmareUnlocked = (
  bossType: string,
  monstersKilled: Record<string, number>
): boolean => {
  const nm = NIGHTMARE_BOSSES.find(n => n.basebossType === bossType);
  if (!nm) return false;
  return (monstersKilled[bossType] || 0) >= nm.unlockKillsRequired;
};
