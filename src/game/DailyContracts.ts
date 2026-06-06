// Daily Contracts - rotating "kill X of Y for Z kamas" contracts available
// alongside Alignment Daily Orders. Free to abandon, complete to claim.
//
// The contract pool rotates by date so every player on the same day sees the
// same 4 contracts. Each player can complete each contract once per day.

export interface DailyContract {
  id: string;
  title: string;
  npcName: string;
  npcEmoji: string;
  monsterType: string; // matches MonsterTemplate.type
  qtyRequired: number;
  rewardKamas: number;
  rewardXp: number;
  rewardItems?: Record<string, number>;
  minLevel: number;
}

export const CONTRACT_POOL: DailyContract[] = [
  // Astrub starter contracts
  {
    id: 'tofu_pest_control',
    title: 'Tofu Pest Control',
    npcName: 'Astrub Farmer',
    npcEmoji: '👨‍🌾',
    monsterType: 'tofu',
    qtyRequired: 50,
    rewardKamas: 1500,
    rewardXp: 4000,
    minLevel: 1,
  },
  {
    id: 'gobball_sweep',
    title: 'Gobball Sweep',
    npcName: 'Astrub Constable',
    npcEmoji: '🛡️',
    monsterType: 'gobball',
    qtyRequired: 30,
    rewardKamas: 3500,
    rewardXp: 9000,
    minLevel: 8,
  },
  {
    id: 'prespic_thinning',
    title: 'Prespic Thinning',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    monsterType: 'prespic',
    qtyRequired: 20,
    rewardKamas: 2500,
    rewardXp: 6000,
    minLevel: 10,
  },
  // Mid-level
  {
    id: 'bouftou_round_up',
    title: 'Bouftou Round-Up',
    npcName: 'Astrub Shepherd',
    npcEmoji: '🐑',
    monsterType: 'bouftou',
    qtyRequired: 25,
    rewardKamas: 4500,
    rewardXp: 10000,
    minLevel: 12,
  },
  {
    id: 'crackler_cleanup',
    title: 'Crackler Cleanup',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    monsterType: 'crackler',
    qtyRequired: 15,
    rewardKamas: 12000,
    rewardXp: 28000,
    minLevel: 35,
  },
  {
    id: 'bwork_camp_raid',
    title: 'Bwork Camp Raid',
    npcName: 'Astrub Constable',
    npcEmoji: '🛡️',
    monsterType: 'bwork',
    qtyRequired: 20,
    rewardKamas: 16000,
    rewardXp: 36000,
    minLevel: 30,
  },
  // Mid-late
  {
    id: 'kaniger_safari',
    title: 'Kaniger Safari',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    monsterType: 'kaniger',
    qtyRequired: 12,
    rewardKamas: 28000,
    rewardXp: 80000,
    minLevel: 65,
  },
  {
    id: 'kokoko_clearcut',
    title: 'Kokoko Clearcut',
    npcName: 'Sora the Silk Merchant',
    npcEmoji: '🧵',
    monsterType: 'kokoko',
    qtyRequired: 10,
    rewardKamas: 32000,
    rewardXp: 95000,
    minLevel: 70,
  },
  // Late
  {
    id: 'pandikaze_balance',
    title: 'Restore Pandala Balance',
    npcName: 'Master Pandawa',
    npcEmoji: '🐼',
    monsterType: 'pandikaze',
    qtyRequired: 12,
    rewardKamas: 50000,
    rewardXp: 180000,
    minLevel: 80,
  },
  {
    id: 'frostmane_cull',
    title: 'Frostmane Cull',
    npcName: 'Frigost Captain',
    npcEmoji: '❄️',
    monsterType: 'frostmane_wolf',
    qtyRequired: 8,
    rewardKamas: 80000,
    rewardXp: 280000,
    minLevel: 145,
  },
  {
    id: 'wabbit_pest',
    title: 'Wabbit Pest Control',
    npcName: 'Astrub Farmer',
    npcEmoji: '👨‍🌾',
    monsterType: 'wabbit',
    qtyRequired: 25,
    rewardKamas: 8500,
    rewardXp: 22000,
    minLevel: 60,
  },
  {
    id: 'mangrove_jelly_clear',
    title: 'Mangrove Jelly Clear',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    monsterType: 'mangrove_jelly',
    qtyRequired: 15,
    rewardKamas: 42000,
    rewardXp: 140000,
    minLevel: 95,
  },
];

/** Pick today's 4 contracts deterministically based on UTC day-of-year. */
export const getTodaysDailyContracts = (now: Date = new Date()): DailyContract[] => {
  const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const picks: DailyContract[] = [];
  // Pick 4 contracts via modular indexing so today's set is stable for the day.
  for (let i = 0; i < 4; i++) {
    picks.push(CONTRACT_POOL[(dayOfYear * 7 + i * 3) % CONTRACT_POOL.length]);
  }
  // De-duplicate (in rare cases of collision).
  const unique: DailyContract[] = [];
  for (const c of picks) {
    if (!unique.find(u => u.id === c.id)) unique.push(c);
  }
  // Top up if dedupe shrunk the list.
  let i = 0;
  while (unique.length < 4 && i < CONTRACT_POOL.length) {
    if (!unique.find(u => u.id === CONTRACT_POOL[i].id)) {
      unique.push(CONTRACT_POOL[i]);
    }
    i++;
  }
  return unique.slice(0, 4);
};

/** Time until tomorrow's contract refresh, formatted "Xh Ym". */
export const getDailyContractRefreshIn = (now: Date = new Date()): string => {
  const tomorrow = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1
  ));
  const ms = tomorrow.getTime() - now.getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m`;
};
