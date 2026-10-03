// Temporis Seasonal System — Fast-paced seasonal rushes inspired by Dofus Temporis
// Features: Isolated temporary characters, turbo multipliers (XP, Drops, Kamas, Gathering),
// Tempoton pass & milestones, Hall of Fame archival, historical leaderboards, and countdowns.

export interface TemporisMultipliers {
  xp: number; // e.g. 4.0 = 4x combat and quest XP
  dropRate: number; // e.g. 3.0 = 3x item & dofus drop chances
  kamas: number; // e.g. 2.5 = 2.5x gold rewards
  gathering: number; // e.g. 2.5 = 2.5x gathering yields and profession XP
  crafting: number; // e.g. 2.0 = 2x crafting XP
  combatPower: number; // e.g. 30 = +30% combat damage bonus
}

export interface TemporisEdition {
  editionNumber: number;
  id: string;
  name: string;
  subtitle: string;
  theme: string;
  themeEmoji: string;
  accentColor: string;
  bgGradient: string;
  startDateStr: string;
  endDateStr: string;
  multipliers: TemporisMultipliers;
  specialRules: string[];
  bannerHighlight: string;
}

export interface TemporisScheduleInfo {
  phase: 'active' | 'upcoming';
  currentEdition: TemporisEdition;
  nextEdition: TemporisEdition;
  remainingMs: number;
  formattedCountdown: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  percentElapsed: number;
  endsAt: Date;
  startsAt: Date;
}

export interface TempotonMilestone {
  id: string;
  title: string;
  description: string;
  tempotons: number;
  category: 'level' | 'boss' | 'wealth' | 'activity';
  icon: string;
  target: number;
}

export interface TemporisProgressContext {
  level: number;
  gold: number;
  completedAchievements: string[];
  achievementStats?: {
    monstersKilled?: Record<string, number>;
    resourcesGathered?: Record<string, number>;
    itemsCrafted?: number;
    bestKillStreak?: number;
  };
  colosseumRating?: number;
  hasDofus?: boolean;
}

export interface TemporisLegacyReward {
  id: string;
  title: string;
  cost: number;
  emoji: string;
  description: string;
  type: 'title' | 'potion' | 'kamas_crate' | 'cosmetic';
  effectText: string;
}

export interface TemporisHallOfFameEntry {
  id: string;
  charName: string;
  className: string;
  editionNumber: number;
  seasonName: string;
  finalLevel: number;
  tempotonsEarned: number;
  goldEarned: number;
  achievementsCount: number;
  isPlayerCharacter: boolean;
  avatarColor: string;
  rank: number;
  badge: string;
  dateArchived: string;
}

// Pre-configured Temporis editions
export const TEMPORIS_EDITIONS: TemporisEdition[] = [
  {
    editionNumber: 1,
    id: 'temporis_ed_1',
    name: 'Temporis I: Parchomancia',
    subtitle: 'The Rush of the Spellcasters',
    theme: 'Scrolls & Magic Surge',
    themeEmoji: '📜',
    accentColor: '#f59e0b',
    bgGradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(180, 83, 9, 0.4) 100%)',
    startDateStr: '2026-09-15T00:00:00Z',
    endDateStr: '2026-10-15T23:59:59Z',
    multipliers: {
      xp: 4.0, // 4x XP
      dropRate: 3.0, // 3x Drops
      kamas: 2.5, // 2.5x Kamas
      gathering: 2.5, // 2.5x Gathering
      crafting: 2.0, // 2x Craft XP
      combatPower: 35 // +35% Power
    },
    specialRules: [
      '⚡ 4x Combat & Quest XP progression',
      '🍀 3x Item Drop Rate & Rare Dofus pity boost',
      '🪙 2.5x Kamas dropped by all monsters',
      '🌾 2.5x Gathering harvest yield & profession speed',
      '🏆 Exclusive Tempoton milestones & permanent Hall of Fame archival'
    ],
    bannerHighlight: 'Parchomancia spell frenzy is live! Turbo charge your way to level 200.'
  },
  {
    editionNumber: 2,
    id: 'temporis_ed_2',
    name: 'Temporis II: Osatopia',
    subtitle: 'The Beastmaster League',
    theme: 'Creature Tamers & Wild Beasts',
    themeEmoji: '🐾',
    accentColor: '#10b981',
    bgGradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(4, 120, 87, 0.4) 100%)',
    startDateStr: '2026-10-22T00:00:00Z',
    endDateStr: '2026-11-12T23:59:59Z',
    multipliers: {
      xp: 4.5,
      dropRate: 3.5,
      kamas: 3.0,
      gathering: 3.0,
      crafting: 2.5,
      combatPower: 40
    },
    specialRules: [
      '🐾 4.5x XP and instant Pet egg hatching',
      '🍀 3.5x Drop Multiplier across all Dungeons',
      '🪙 3.0x Monster gold drops',
      '🛡️ Summoner blessing: +40% Combat Damage'
    ],
    bannerHighlight: 'Next Edition: Osatopia launches soon! Prepare your beastmaster strategies.'
  },
  {
    editionNumber: 3,
    id: 'temporis_ed_3',
    name: 'Temporis III: The Twelve Gods',
    subtitle: 'Clash of Divine Pantheons',
    theme: 'Divine Trials & Relic Hunts',
    themeEmoji: '⚡',
    accentColor: '#8b5cf6',
    bgGradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(109, 40, 217, 0.4) 100%)',
    startDateStr: '2026-11-20T00:00:00Z',
    endDateStr: '2026-12-15T23:59:59Z',
    multipliers: {
      xp: 5.0,
      dropRate: 4.0,
      kamas: 3.0,
      gathering: 3.0,
      crafting: 2.5,
      combatPower: 50
    },
    specialRules: [
      '⚡ 5x Supreme XP multiplier',
      '🌟 4x Drop Rate on all Legendary Sets',
      '⚔️ Divine Power: +50% Combat Power'
    ],
    bannerHighlight: 'Ascend to godhood with maximum speed and epic seasonal challenges.'
  }
];

// Historical Hall of Fame presets for past rush legends
export const HISTORICAL_HALL_OF_FAME: TemporisHallOfFameEntry[] = [
  {
    id: 'legend_1',
    charName: 'Iop-Tacleur',
    className: 'iop',
    editionNumber: 1,
    seasonName: 'Temporis I: Parchomancia',
    finalLevel: 200,
    tempotonsEarned: 2450,
    goldEarned: 8450000,
    achievementsCount: 42,
    isPlayerCharacter: false,
    avatarColor: '#ef4444',
    rank: 1,
    badge: '👑 Rank 1 Grandmaster',
    dateArchived: '2026-10-15'
  },
  {
    id: 'legend_2',
    charName: 'Cra-Sniper',
    className: 'cra',
    editionNumber: 1,
    seasonName: 'Temporis I: Parchomancia',
    finalLevel: 200,
    tempotonsEarned: 2280,
    goldEarned: 6720000,
    achievementsCount: 39,
    isPlayerCharacter: false,
    avatarColor: '#10b981',
    rank: 2,
    badge: '🥈 Rank 2 Elite',
    dateArchived: '2026-10-15'
  },
  {
    id: 'legend_3',
    charName: 'Eni-Bliss',
    className: 'eniripsa',
    editionNumber: 1,
    seasonName: 'Temporis I: Parchomancia',
    finalLevel: 198,
    tempotonsEarned: 2110,
    goldEarned: 5410000,
    achievementsCount: 36,
    isPlayerCharacter: false,
    avatarColor: '#ec4899',
    rank: 3,
    badge: '🥉 Rank 3 Champion',
    dateArchived: '2026-10-15'
  },
  {
    id: 'legend_4',
    charName: 'Sacri-Frenzy',
    className: 'sacrieur',
    editionNumber: 1,
    seasonName: 'Temporis I: Parchomancia',
    finalLevel: 195,
    tempotonsEarned: 1950,
    goldEarned: 4890000,
    achievementsCount: 33,
    isPlayerCharacter: false,
    avatarColor: '#f97316',
    rank: 4,
    badge: '🎖️ Top 10 Rusher',
    dateArchived: '2026-10-15'
  },
  {
    id: 'legend_5',
    charName: 'Feca-Bulwark',
    className: 'feca',
    editionNumber: 1,
    seasonName: 'Temporis I: Parchomancia',
    finalLevel: 192,
    tempotonsEarned: 1820,
    goldEarned: 4200000,
    achievementsCount: 31,
    isPlayerCharacter: false,
    avatarColor: '#3b82f6',
    rank: 5,
    badge: '🎖️ Top 10 Rusher',
    dateArchived: '2026-10-15'
  }
];

// 15 exciting Tempoton Milestones
export const TEMPOTON_MILESTONES: TempotonMilestone[] = [
  {
    id: 'tm_lvl_20',
    title: 'First Steps of the Rush',
    description: 'Reach Level 20 in Temporis',
    tempotons: 50,
    category: 'level',
    icon: '⚡',
    target: 20
  },
  {
    id: 'tm_lvl_50',
    title: 'Rising Contender',
    description: 'Reach Level 50 in Temporis',
    tempotons: 100,
    category: 'level',
    icon: '🔥',
    target: 50
  },
  {
    id: 'tm_lvl_100',
    title: 'Century Rusher',
    description: 'Reach Level 100 (Unlock End-game Spells)',
    tempotons: 250,
    category: 'level',
    icon: '🌟',
    target: 100
  },
  {
    id: 'tm_lvl_150',
    title: 'Highborn Veteran',
    description: 'Reach Level 150 in Temporis',
    tempotons: 400,
    category: 'level',
    icon: '⚔️',
    target: 150
  },
  {
    id: 'tm_lvl_200',
    title: 'Pinnacle of the Twelve',
    description: 'Reach the ultimate Level 200 in Temporis!',
    tempotons: 800,
    category: 'level',
    icon: '👑',
    target: 200
  },
  {
    id: 'tm_boss_tofu',
    title: 'Feathered Menace',
    description: 'Defeat Royal Tofu or clear Tofu Dungeon',
    tempotons: 75,
    category: 'boss',
    icon: '🐣',
    target: 1
  },
  {
    id: 'tm_boss_gobball',
    title: 'Royal Wool Slayer',
    description: 'Defeat the Royal Gobball',
    tempotons: 120,
    category: 'boss',
    icon: '🐏',
    target: 1
  },
  {
    id: 'tm_boss_blop',
    title: 'Jelly Kingdom Cleanser',
    description: 'Defeat Royal Blop or Blop Dungeon Boss',
    tempotons: 180,
    category: 'boss',
    icon: '🍧',
    target: 1
  },
  {
    id: 'tm_boss_soft_oak',
    title: 'Bough Breaker',
    description: 'Defeat Soft Oak or High Tier Boss',
    tempotons: 300,
    category: 'boss',
    icon: '🌳',
    target: 1
  },
  {
    id: 'tm_wealth_100k',
    title: 'Kamas Initiate',
    description: 'Accumulate 100,000 Kamas in your pouch',
    tempotons: 100,
    category: 'wealth',
    icon: '🪙',
    target: 100000
  },
  {
    id: 'tm_wealth_1m',
    title: 'Temporis Millionaire',
    description: 'Amass 1,000,000 Kamas in Temporis',
    tempotons: 250,
    category: 'wealth',
    icon: '💰',
    target: 1000000
  },
  {
    id: 'tm_dofus_discovery',
    title: 'Dragon Egg Attunement',
    description: 'Drop or equip any genuine Dofus egg',
    tempotons: 500,
    category: 'activity',
    icon: '🥚',
    target: 1
  },
  {
    id: 'tm_kolossium_1000',
    title: 'Arena Gladiator',
    description: 'Achieve 1,050+ Kolossium Rating in Temporis',
    tempotons: 150,
    category: 'activity',
    icon: '🥊',
    target: 1050
  },
  {
    id: 'tm_gather_500',
    title: 'Bountiful Harvester',
    description: 'Gather 500 total resources from the fields & mines',
    tempotons: 120,
    category: 'activity',
    icon: '🌾',
    target: 500
  },
  {
    id: 'tm_monsters_250',
    title: 'World Cleaner',
    description: 'Defeat 250 monsters during the rush',
    tempotons: 150,
    category: 'activity',
    icon: '💀',
    target: 250
  }
];

// Legacy rewards redeemable with Tempotons (available account-wide for standard characters)
export const TEMPORIS_LEGACY_REWARDS: TemporisLegacyReward[] = [
  {
    id: 'title_temporis_pioneer',
    title: 'Title: « Temporis Pioneer »',
    cost: 150,
    emoji: '🎖️',
    description: 'Permanent prestige title for all your standard characters.',
    type: 'title',
    effectText: '+5 All Stats to your profile'
  },
  {
    id: 'title_temporis_grandmaster',
    title: 'Title: « Master of the Rush »',
    cost: 500,
    emoji: '👑',
    description: 'Glowing legendary title demonstrating mastery over the seasonal clock.',
    type: 'title',
    effectText: '+15 All Stats & Golden aura glow'
  },
  {
    id: 'potion_classic_xp_boost',
    title: 'Grandmaster XP Potion (Classic)',
    cost: 300,
    emoji: '🧪',
    description: 'Transfer your hard-earned Temporis hustle into 250,000 instant XP on a standard character!',
    type: 'potion',
    effectText: '+250,000 XP granted to any Classic character'
  },
  {
    id: 'kamas_transmute_cache',
    title: 'Temporis Transmutation Cache',
    cost: 250,
    emoji: '📦',
    description: 'A fortified cache containing 150,000 Kamas & crafting materials for your standard character.',
    type: 'kamas_crate',
    effectText: '+150,000 Kamas & 50x High Tier resources'
  },
  {
    id: 'cosmetic_tempoton_laurel',
    title: 'Laurel of the Tempoton God',
    cost: 750,
    emoji: '⚜️',
    description: 'Magnificent golden laurels cosmetic overlay for any hat slot.',
    type: 'cosmetic',
    effectText: 'Cosmetic headgear with swirling golden runes'
  }
];

/**
 * Calculates current schedule, phase, active edition, next edition, and live countdown timers.
 * Allows user/dev debug override via localStorage `temporis_override_phase`: 'active' | 'upcoming'.
 */
export function getTemporisScheduleInfo(now: Date = new Date()): TemporisScheduleInfo {
  // Check debug override in localStorage if present
  let overridePhase: string | null = null;
  try {
    overridePhase = localStorage.getItem('temporis_override_phase');
  } catch {}

  const currentEdition = TEMPORIS_EDITIONS[0]; // Edition 1
  const nextEdition = TEMPORIS_EDITIONS[1]; // Edition 2

  const startMs = new Date(currentEdition.startDateStr).getTime();
  const endMs = new Date(currentEdition.endDateStr).getTime();
  const nowMs = now.getTime();

  let phase: 'active' | 'upcoming' = 'active';

  if (overridePhase === 'upcoming') {
    phase = 'upcoming';
  } else if (overridePhase === 'active') {
    phase = 'active';
  } else {
    // Normal calendar check
    if (nowMs < startMs) {
      phase = 'upcoming';
    } else if (nowMs > endMs) {
      phase = 'upcoming'; // Waiting for next edition
    } else {
      phase = 'active';
    }
  }

  let remainingMs = 0;
  let targetDate = new Date();

  if (phase === 'active') {
    // Target is end of current edition
    targetDate = new Date(currentEdition.endDateStr);
    remainingMs = Math.max(0, targetDate.getTime() - nowMs);
    // If testing or time passed, give a friendly 10-day active timer
    if (remainingMs <= 0 && overridePhase === 'active') {
      remainingMs = 12 * 24 * 3600 * 1000 + 14 * 3600 * 1000 + 42 * 60 * 1000;
      targetDate = new Date(nowMs + remainingMs);
    }
  } else {
    // Target is launch of next edition
    targetDate = new Date(nextEdition.startDateStr);
    remainingMs = Math.max(0, targetDate.getTime() - nowMs);
    // If past or testing, give a 4-day hype countdown
    if (remainingMs <= 0) {
      remainingMs = 4 * 24 * 3600 * 1000 + 18 * 3600 * 1000 + 35 * 60 * 1000;
      targetDate = new Date(nowMs + remainingMs);
    }
  }

  const totalDurationMs = phase === 'active' 
    ? (endMs - startMs > 0 ? endMs - startMs : 30 * 24 * 3600 * 1000)
    : 7 * 24 * 3600 * 1000;
  const elapsedMs = Math.max(0, totalDurationMs - remainingMs);
  const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsedMs / totalDurationMs) * 100)));

  const days = Math.floor(remainingMs / (24 * 3600 * 1000));
  const hours = Math.floor((remainingMs % (24 * 3600 * 1000)) / (3600 * 1000));
  const minutes = Math.floor((remainingMs % (3600 * 1000)) / (60 * 1000));
  const seconds = Math.floor((remainingMs % (60 * 1000)) / 1000);

  const pad = (n: number) => n.toString().padStart(2, '0');
  const formattedCountdown = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

  return {
    phase,
    currentEdition,
    nextEdition,
    remainingMs,
    formattedCountdown,
    days,
    hours,
    minutes,
    seconds,
    percentElapsed,
    endsAt: targetDate,
    startsAt: new Date(nextEdition.startDateStr)
  };
}

/**
 * Checks milestone completion status against context
 */
export function checkMilestoneStatus(
  milestone: TempotonMilestone,
  ctx: TemporisProgressContext
): { current: number; max: number; completed: boolean } {
  let current = 0;
  const max = milestone.target;

  switch (milestone.id) {
    case 'tm_lvl_20':
    case 'tm_lvl_50':
    case 'tm_lvl_100':
    case 'tm_lvl_150':
    case 'tm_lvl_200':
      current = ctx.level;
      break;

    case 'tm_boss_tofu':
      current = (ctx.achievementStats?.monstersKilled?.['royal_tofu'] || 0) > 0 ||
        ctx.completedAchievements.includes('boss_tofu') ? 1 : 0;
      break;

    case 'tm_boss_gobball':
      current = (ctx.achievementStats?.monstersKilled?.['royal_gobball'] || 0) > 0 ||
        ctx.completedAchievements.includes('boss_gobball') ? 1 : 0;
      break;

    case 'tm_boss_blop':
      current = (ctx.achievementStats?.monstersKilled?.['royal_blop'] || 0) > 0 ||
        ctx.completedAchievements.includes('boss_blop') ? 1 : 0;
      break;

    case 'tm_boss_soft_oak':
      current = (ctx.achievementStats?.monstersKilled?.['soft_oak'] || 0) > 0 ||
        ctx.completedAchievements.includes('boss_soft_oak') ? 1 : 0;
      break;

    case 'tm_wealth_100k':
    case 'tm_wealth_1m':
      current = ctx.gold;
      break;

    case 'tm_dofus_discovery':
      current = ctx.hasDofus ? 1 : 0;
      break;

    case 'tm_kolossium_1000':
      current = ctx.colosseumRating || 1000;
      break;

    case 'tm_gather_500': {
      let totalGather = 0;
      if (ctx.achievementStats?.resourcesGathered) {
        Object.values(ctx.achievementStats.resourcesGathered).forEach(q => { totalGather += q; });
      }
      current = totalGather;
      break;
    }

    case 'tm_monsters_250': {
      let totalKills = 0;
      if (ctx.achievementStats?.monstersKilled) {
        Object.values(ctx.achievementStats.monstersKilled).forEach(q => { totalKills += q; });
      }
      current = totalKills;
      break;
    }

    default:
      current = 0;
  }

  return {
    current: Math.min(current, max),
    max,
    completed: current >= max
  };
}

/**
 * Account-wide bank storing legacy Tempotons and unlocked rewards for standard characters.
 */
export interface TemporisAccountData {
  totalBankedTempotons: number;
  unlockedLegacyRewardIds: string[];
  lastRegisteredHypeEdition?: number;
  claimedPacks?: string[];
}

export function getTemporisAccountData(userId: string): TemporisAccountData {
  try {
    const raw = localStorage.getItem(`dofus_temporis_account_${userId}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}
  return {
    totalBankedTempotons: 0,
    unlockedLegacyRewardIds: [],
    claimedPacks: []
  };
}

export function saveTemporisAccountData(userId: string, data: TemporisAccountData): void {
  try {
    localStorage.setItem(`dofus_temporis_account_${userId}`, JSON.stringify(data));
  } catch {}
}

/**
 * Generates an aggregated Hall of Fame combining historical legends with player's archived Temporis characters.
 */
export function getCombinedHallOfFame(playerArchivedChars: any[] = []): TemporisHallOfFameEntry[] {
  const playerEntries: TemporisHallOfFameEntry[] = playerArchivedChars.map((c, idx) => ({
    id: c.id || `player_archived_${idx}`,
    charName: c.name || 'Temporis Hero',
    className: c.class_name || 'iop',
    editionNumber: c.friends?.temporisSeason || 1,
    seasonName: `Temporis ${c.friends?.temporisSeason || 1}`,
    finalLevel: c.level || 1,
    tempotonsEarned: c.friends?.tempotons || 0,
    goldEarned: c.gold || 0,
    achievementsCount: c.friends?.completedAchievements?.length || 0,
    isPlayerCharacter: true,
    avatarColor: '#f59e0b',
    rank: 0,
    badge: '⭐ Your Hall of Fame Character',
    dateArchived: c.updated_at ? c.updated_at.split('T')[0] : '2026-10-03'
  }));

  const all = [...HISTORICAL_HALL_OF_FAME, ...playerEntries];
  // Sort descending by Level, then Tempotons, then Gold
  all.sort((a, b) => {
    if (b.finalLevel !== a.finalLevel) return b.finalLevel - a.finalLevel;
    if (b.tempotonsEarned !== a.tempotonsEarned) return b.tempotonsEarned - a.tempotonsEarned;
    return b.goldEarned - a.goldEarned;
  });

  return all.map((entry, idx) => ({
    ...entry,
    rank: idx + 1
  }));
}
