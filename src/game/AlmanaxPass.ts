// Almanax Season Pass - 30-day mission track with free + premium rewards.
// Pure data + helper functions. UI lives in a future Almanax Pass panel.

export interface AlmanaxMission {
  id: string;
  description: string;
  almapointsReward: number;
  missionType: 'kill' | 'gather' | 'craft' | 'spend' | 'login';
  target?: string;
  qty: number;
}

export interface AlmanaxPassReward {
  level: number;          // 1..30
  almapointsRequired: number;
  freeReward?: { gold?: number; xp?: number; item?: string; qty?: number };
  premiumReward?: { gold?: number; xp?: number; item?: string; qty?: number };
}

const DAILY_MISSION_POOL: AlmanaxMission[] = [
  { id: 'almapass_kill_anything', description: 'Defeat 50 monsters of any kind', almapointsReward: 100, missionType: 'kill', qty: 50 },
  { id: 'almapass_gather_wheat', description: 'Gather 30 Golden Wheat', almapointsReward: 80, missionType: 'gather', target: 'wheat', qty: 30 },
  { id: 'almapass_gather_iron', description: 'Mine 20 Iron Ore', almapointsReward: 80, missionType: 'gather', target: 'iron', qty: 20 },
  { id: 'almapass_kill_gobball', description: 'Defeat 15 Gobballs', almapointsReward: 90, missionType: 'kill', target: 'gobball', qty: 15 },
  { id: 'almapass_kill_crackler', description: 'Defeat 10 Cracklers', almapointsReward: 110, missionType: 'kill', target: 'crackler', qty: 10 },
  { id: 'almapass_kill_kaniger', description: 'Defeat 8 Kanigers', almapointsReward: 130, missionType: 'kill', target: 'kaniger', qty: 8 },
  { id: 'almapass_craft_anything', description: 'Craft 10 items', almapointsReward: 100, missionType: 'craft', qty: 10 },
  { id: 'almapass_spend_kamas', description: 'Spend 50,000 Kamas at any vendor', almapointsReward: 120, missionType: 'spend', qty: 50000 },
  { id: 'almapass_login', description: 'Log in today', almapointsReward: 50, missionType: 'login', qty: 1 },
];

/** Pick today's 3 missions deterministically. */
export const getTodaysAlmanaxMissions = (now: Date = new Date()): AlmanaxMission[] => {
  const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const picks: AlmanaxMission[] = [];
  for (let i = 0; i < 3; i++) {
    picks.push(DAILY_MISSION_POOL[(dayOfYear * 5 + i * 11) % DAILY_MISSION_POOL.length]);
  }
  // Login is always one of the picks.
  if (!picks.find(p => p.id === 'almapass_login')) {
    picks[0] = DAILY_MISSION_POOL.find(p => p.id === 'almapass_login')!;
  }
  return picks;
};

/** The 30-level reward track. Free track gives utility, premium gives rare drops. */
export const ALMANAX_PASS_REWARDS: AlmanaxPassReward[] = Array.from({ length: 30 }, (_, i) => {
  const level = i + 1;
  return {
    level,
    almapointsRequired: 250 * level,
    freeReward: level % 5 === 0
      ? { gold: 5000 * level, item: 'rune_hp', qty: 3 }
      : { gold: 1000 * level },
    premiumReward: level % 5 === 0
      ? { item: 'almatoken', qty: 5, xp: 50000 * level }
      : level % 3 === 0
        ? { item: 'almatoken', qty: 2, gold: 5000 * level }
        : { gold: 5000 * level, xp: 5000 * level },
  };
});

/** Special gating: premium track requires a Premium Almanax Pass token. */
export const PREMIUM_PASS_COST_KAMAS = 200000;
export const PREMIUM_PASS_COST_ALMATOKENS = 30;

/** Compute current pass level from total almapoints earned. */
export const almanaxPassLevel = (almapointsTotal: number): number => {
  let lvl = 0;
  for (const r of ALMANAX_PASS_REWARDS) {
    if (almapointsTotal >= r.almapointsRequired) lvl = r.level;
    else break;
  }
  return lvl;
};
