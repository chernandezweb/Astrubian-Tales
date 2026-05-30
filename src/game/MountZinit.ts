// Mount Zinit infinite-tower runtime helpers.
//
// The tower is procedurally generated: each floor picks a room type, scales
// monster HP / damage by 1.07^floor, and drops a milestone Dofus at floors
// 50, 100, and 150. The static dungeon entries in Dungeons.ts represent the
// milestone fights at those floors; everything else is generated at runtime.

import type { MonsterTemplate } from './types';
import { MONSTERS } from './Monsters';

export type ZinitRoomType = 'combat' | 'elite' | 'treasure' | 'merchant' | 'blessing';

export interface ZinitFloor {
  floor: number;
  roomType: ZinitRoomType;
  monster?: MonsterTemplate;
  /** Treasure-room reward. Drop weighted by floor depth. */
  goldReward?: number;
  xpReward?: number;
  /** Blessing rooms grant temporary stat buffs that last until the next combat fail. */
  blessingLabel?: string;
  blessingStat?: 'hp' | 'damage' | 'crit' | 'dropRate';
  blessingValue?: number;
  /** Floor 50/100/150 milestone Dofus drop. */
  milestoneDofusId?: string;
}

const ROOM_WEIGHTS: { type: ZinitRoomType; weight: number }[] = [
  { type: 'combat', weight: 60 },
  { type: 'elite', weight: 12 },
  { type: 'treasure', weight: 12 },
  { type: 'merchant', weight: 8 },
  { type: 'blessing', weight: 8 },
];

const pickWeighted = <T extends { weight: number }>(items: T[], rng: () => number): T => {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
};

/**
 * Scale a base monster template up to a given Zinit floor.
 * Monster HP and damage scale by 1.07^floor so the tower always eventually
 * kills you. XP/gold scale a bit slower (1.05^floor) so the early floors stay
 * worth farming.
 */
export const scaleMonsterToFloor = (base: MonsterTemplate, floor: number): MonsterTemplate => {
  const hpMult = Math.pow(1.07, floor);
  const dmgMult = Math.pow(1.07, floor);
  const rewardMult = Math.pow(1.05, floor);
  return {
    ...base,
    name: `${base.name} (Zinit F${floor})`,
    maxHp: Math.round(base.maxHp * hpMult),
    damageMin: Math.round(base.damageMin * dmgMult),
    damageMax: Math.round(base.damageMax * dmgMult),
    xpReward: Math.round(base.xpReward * rewardMult),
    goldReward: Math.round(base.goldReward * rewardMult),
    level: base.level + floor,
  };
};

const candidateMonstersForFloor = (floor: number, elite: boolean): MonsterTemplate[] => {
  // Pull a slice of the monster list whose level roughly matches the floor.
  // Elite floors pick from boss-tier monsters.
  const targetLevel = 100 + floor * 0.3;
  return MONSTERS.filter(m => {
    const isBoss = m.name.includes('Boss') || m.name.includes('Ultimate');
    if (elite) return isBoss && Math.abs(m.level - targetLevel) < 60;
    return !isBoss && Math.abs(m.level - targetLevel) < 80;
  });
};

const milestoneDofusForFloor = (floor: number): string | undefined => {
  if (floor === 50) return 'zinit_floor_token'; // Floor 50 grants tokens, not a dofus
  if (floor === 100) return 'zinit_dofus';
  if (floor === 150) return 'zinit_summit_dofus';
  return undefined;
};

/**
 * Generate the next Mount Zinit floor procedurally.
 * Pass `seed` to make floor generation deterministic (e.g. for daily resets).
 */
export const generateZinitFloor = (floor: number, seed?: number): ZinitFloor => {
  // Seedable PRNG (tiny LCG) so daily/weekly leaderboard resets produce the
  // same floor sequence for every player on the same day.
  let s = (seed ?? Math.floor(Math.random() * 1e9)) + floor * 2654435761;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  // Force milestone fights at 50/100/150 regardless of room weighting.
  if (floor === 50 || floor === 100 || floor === 150) {
    const candidates = candidateMonstersForFloor(floor, true);
    const base = candidates[Math.floor(rng() * candidates.length)] || MONSTERS[0];
    return {
      floor,
      roomType: 'elite',
      monster: scaleMonsterToFloor(base, floor),
      milestoneDofusId: milestoneDofusForFloor(floor),
    };
  }

  const room = pickWeighted(ROOM_WEIGHTS, rng);

  if (room.type === 'combat' || room.type === 'elite') {
    const elite = room.type === 'elite';
    const candidates = candidateMonstersForFloor(floor, elite);
    const base = candidates[Math.floor(rng() * candidates.length)] || MONSTERS[0];
    return {
      floor,
      roomType: room.type,
      monster: scaleMonsterToFloor(base, floor),
    };
  }

  if (room.type === 'treasure') {
    return {
      floor,
      roomType: 'treasure',
      goldReward: Math.round(500 * Math.pow(1.06, floor) * (0.8 + rng() * 0.4)),
      xpReward: Math.round(2000 * Math.pow(1.06, floor) * (0.8 + rng() * 0.4)),
    };
  }

  if (room.type === 'merchant') {
    // Merchants are cosmetic in the data layer - the App.tsx room renderer
    // shows a small shop with random items at floor-scaled prices.
    return {
      floor,
      roomType: 'merchant',
    };
  }

  // Blessing
  const blessings: { label: string; stat: ZinitFloor['blessingStat']; value: number }[] = [
    { label: 'Vitality of the Mountain', stat: 'hp', value: Math.round(50 + floor * 5) },
    { label: 'Edge of the Cliff', stat: 'damage', value: Math.round(5 + floor * 0.4) },
    { label: 'Eye of the Sage', stat: 'crit', value: Math.round(3 + floor * 0.1) },
    { label: 'Fortune of the Climb', stat: 'dropRate', value: Math.round(5 + floor * 0.2) },
  ];
  const b = blessings[Math.floor(rng() * blessings.length)];
  return {
    floor,
    roomType: 'blessing',
    blessingLabel: b.label,
    blessingStat: b.stat,
    blessingValue: b.value,
  };
};

/** Convenience: precompute the next N floors. */
export const generateZinitRun = (startFloor: number, count: number, seed?: number): ZinitFloor[] => {
  const floors: ZinitFloor[] = [];
  for (let i = 0; i < count; i++) {
    floors.push(generateZinitFloor(startFloor + i, seed));
  }
  return floors;
};
