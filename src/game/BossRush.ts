// Boss Rush - 10 bosses back-to-back. Each cycle scales harder. Cycle 5 grants
// a permanent stat token; cycle 10 a unique mount.
//
// Pure data + helpers. App.tsx wires this to a Boss Rush panel that resolves
// each stage as a normal combat using the materialized monster.

import type { MonsterTemplate } from './types';
import { MONSTERS } from './Monsters';

export const BOSS_RUSH_ROSTER: string[] = [
  'royal_gobball',
  'royal_crackler',
  'kimbo',
  'dragon_pig',
  'count_harebourg',
  'kralamoure',
  'minotoror',
  'wa_wabbit',
  'aurora_bright',
  'karadek_eclipse',
];

export interface BossRushStage {
  /** 1-indexed stage number within the current cycle. */
  index: number;
  /** Materialized monster (HP and damage scaled to the cycle). */
  monster: MonsterTemplate;
  /** Cycle number this stage belongs to (1, 2, 3...). */
  cycle: number;
}

const cycleHpMult = (cycle: number) => 1 + (cycle - 1) * 0.4;     // +40% per cycle
const cycleDamageMult = (cycle: number) => 1 + (cycle - 1) * 0.25; // +25% per cycle
const cycleRewardMult = (cycle: number) => 1 + (cycle - 1) * 0.5;

/** Build a stage by materializing the base monster scaled to this cycle. */
export const buildBossRushStage = (stageIndex: number, cycle: number): BossRushStage | null => {
  const id = BOSS_RUSH_ROSTER[(stageIndex - 1) % BOSS_RUSH_ROSTER.length];
  const base = MONSTERS.find(m => m.type === id);
  if (!base) return null;
  const hpMult = cycleHpMult(cycle);
  const dmgMult = cycleDamageMult(cycle);
  const rewardMult = cycleRewardMult(cycle);
  const scaled: MonsterTemplate = {
    ...base,
    type: `${base.type}_rush_c${cycle}`,
    name: `${base.name} (Boss Rush C${cycle})`,
    maxHp: Math.round(base.maxHp * hpMult),
    damageMin: Math.round(base.damageMin * dmgMult),
    damageMax: Math.round(base.damageMax * dmgMult),
    xpReward: Math.round(base.xpReward * rewardMult),
    goldReward: Math.round(base.goldReward * rewardMult),
  };
  return { index: stageIndex, monster: scaled, cycle };
};

/** Cycle reward returned to the player upon clearing all 10 stages. */
export interface BossRushCycleReward {
  kamas: number;
  xp: number;
  items: Record<string, number>;
}

export const cycleClearReward = (cycle: number): BossRushCycleReward => {
  const base: BossRushCycleReward = {
    kamas: 25000 * cycle,
    xp: 75000 * cycle,
    items: {},
  };
  // Cycle 5: permanent stat token. Cycle 10: unique mount voucher.
  if (cycle >= 5 && cycle < 10) {
    base.items['boss_rush_token'] = 1;
  }
  if (cycle >= 10) {
    base.items['boss_rush_token'] = 2;
    base.items['boss_rush_mount_voucher'] = 1;
  }
  return base;
};

/** Min level to enter Boss Rush. */
export const BOSS_RUSH_MIN_LEVEL = 100;
export const BOSS_RUSH_STAGES_PER_CYCLE = 10;

export interface BossRushRunState {
  active: boolean;
  cycle: number;
  stageIndex: number;       // 1..10 within current cycle
  totalKamasEarned: number;
  totalXpEarned: number;
  startedAt: number;
}

export const startBossRush = (now: number = Date.now()): BossRushRunState => ({
  active: true,
  cycle: 1,
  stageIndex: 1,
  totalKamasEarned: 0,
  totalXpEarned: 0,
  startedAt: now,
});

export const advanceBossRush = (
  state: BossRushRunState,
  earnedKamas: number,
  earnedXp: number
): { state: BossRushRunState; cycleCleared: boolean } => {
  const next: BossRushRunState = {
    ...state,
    totalKamasEarned: state.totalKamasEarned + earnedKamas,
    totalXpEarned: state.totalXpEarned + earnedXp,
    stageIndex: state.stageIndex + 1,
  };
  if (next.stageIndex > BOSS_RUSH_STAGES_PER_CYCLE) {
    return { state: { ...next, stageIndex: 1, cycle: next.cycle + 1 }, cycleCleared: true };
  }
  return { state: next, cycleCleared: false };
};

export const endBossRush = (state: BossRushRunState): BossRushRunState => ({
  ...state,
  active: false,
});
