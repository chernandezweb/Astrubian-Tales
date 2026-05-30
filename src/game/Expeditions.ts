// Idle Expeditions - long-timer (1h-12h) excursions sent from a "Map" button.
// Pick a hireling/hero, lock them out for the timer, and roll for rare loot
// or a failure. Persists offline via timestamps stored in the save.

export interface ExpeditionTemplate {
  id: string;
  name: string;
  emoji: string;
  description: string;
  durationSec: number;        // total time the hireling is locked out
  minLevel: number;
  successChance: number;      // 0-1, base chance of a successful return
  rewards: {
    goldMin: number;
    goldMax: number;
    xpMin: number;
    xpMax: number;
    rareDrops: { item: string; chance: number; qty: [number, number] }[];
  };
  failurePenalty: { goldLost: number };
}

export const EXPEDITIONS: ExpeditionTemplate[] = [
  {
    id: 'astrub_sewers',
    name: 'Astrub Sewers',
    emoji: '🚪',
    description: 'Send a hireling to scout the foul Astrub sewers. Common loot, very safe.',
    durationSec: 60 * 60, // 1h
    minLevel: 5,
    successChance: 0.95,
    rewards: {
      goldMin: 800,
      goldMax: 2000,
      xpMin: 1500,
      xpMax: 3500,
      rareDrops: [
        { item: 'rune_hp', chance: 0.30, qty: [1, 2] },
        { item: 'gobball_wool', chance: 0.20, qty: [1, 3] },
      ],
    },
    failurePenalty: { goldLost: 100 },
  },
  {
    id: 'gobball_meadow_patrol',
    name: 'Gobball Meadow Patrol',
    emoji: '🐑',
    description: 'A four-hour patrol through the great Gobball pasture.',
    durationSec: 4 * 60 * 60,
    minLevel: 15,
    successChance: 0.85,
    rewards: {
      goldMin: 4000,
      goldMax: 10000,
      xpMin: 8000,
      xpMax: 18000,
      rareDrops: [
        { item: 'royal_gobball_horn', chance: 0.25, qty: [1, 2] },
        { item: 'rune_strength', chance: 0.40, qty: [1, 3] },
      ],
    },
    failurePenalty: { goldLost: 500 },
  },
  {
    id: 'pandala_lost_temple',
    name: 'Pandala Lost Temple',
    emoji: '🏯',
    description: 'A long expedition to a forgotten Pandala temple. Risk is real.',
    durationSec: 8 * 60 * 60,
    minLevel: 80,
    successChance: 0.70,
    rewards: {
      goldMin: 25000,
      goldMax: 60000,
      xpMin: 80000,
      xpMax: 180000,
      rareDrops: [
        { item: 'dragon_pig_dofus', chance: 0.005, qty: [1, 1] },
        { item: 'pandala_silk', chance: 0.40, qty: [2, 4] },
        { item: 'sparkling_pebble', chance: 0.55, qty: [3, 6] },
      ],
    },
    failurePenalty: { goldLost: 5000 },
  },
  {
    id: 'frigost_glacier_dive',
    name: 'Frigost Glacier Dive',
    emoji: '❄️',
    description: 'A long, frozen exploration. The hireling may freeze. Generous payouts.',
    durationSec: 10 * 60 * 60,
    minLevel: 130,
    successChance: 0.60,
    rewards: {
      goldMin: 60000,
      goldMax: 150000,
      xpMin: 250000,
      xpMax: 500000,
      rareDrops: [
        { item: 'ice_dofus', chance: 0.003, qty: [1, 1] },
        { item: 'frosty_pelt', chance: 0.55, qty: [3, 6] },
        { item: 'frigost_dungeon_key', chance: 0.20, qty: [1, 1] },
      ],
    },
    failurePenalty: { goldLost: 15000 },
  },
  {
    id: 'mount_zinit_ascent',
    name: 'Mount Zinit Ascent',
    emoji: '🏔️',
    description: 'A 12-hour solo climb. The longest expedition in the game.',
    durationSec: 12 * 60 * 60,
    minLevel: 100,
    successChance: 0.55,
    rewards: {
      goldMin: 100000,
      goldMax: 250000,
      xpMin: 500000,
      xpMax: 1000000,
      rareDrops: [
        { item: 'zinit_floor_token', chance: 0.95, qty: [3, 8] },
        { item: 'zinit_blessing_stone', chance: 0.45, qty: [1, 2] },
      ],
    },
    failurePenalty: { goldLost: 30000 },
  },
];

export interface ExpeditionInstance {
  templateId: string;
  hirelingId?: string;
  startedAt: number; // ms epoch
  finishesAt: number;
  resolved: boolean;
}

/** Resolve an expedition deterministically based on a seed (e.g., startedAt). */
export const resolveExpedition = (
  template: ExpeditionTemplate,
  seed: number
): { success: boolean; gold: number; xp: number; drops: Record<string, number> } => {
  const rng = mulberry32(seed);
  const success = rng() < template.successChance;
  if (!success) {
    return { success: false, gold: -template.failurePenalty.goldLost, xp: 0, drops: {} };
  }
  const goldRange = template.rewards.goldMax - template.rewards.goldMin;
  const xpRange = template.rewards.xpMax - template.rewards.xpMin;
  const gold = template.rewards.goldMin + Math.floor(rng() * goldRange);
  const xp = template.rewards.xpMin + Math.floor(rng() * xpRange);
  const drops: Record<string, number> = {};
  for (const r of template.rewards.rareDrops) {
    if (rng() < r.chance) {
      const qty = r.qty[0] + Math.floor(rng() * (r.qty[1] - r.qty[0] + 1));
      drops[r.item] = (drops[r.item] || 0) + qty;
    }
  }
  return { success: true, gold, xp, drops };
};

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
