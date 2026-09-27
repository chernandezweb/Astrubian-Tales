// The Idol System — Risk vs. Reward multipliers inspired by Dofus idols
// Players equip idols before battle: monsters gain combat buffs, but XP, Drops & Score increase.

export interface Idol {
  id: string;
  name: string;
  tier: 'minor' | 'standard' | 'major' | 'legendary';
  score: number;
  icon: string;
  description: string;
  monsterBuffText: string;
  // Multipliers
  xpMultiplier: number;        // e.g. 0.25 = +25%
  dropMultiplier: number;      // e.g. 0.30 = +30%
  // Combat modifiers for monster
  monsterDamageBoost: number;  // percentage, e.g. 25 = +25%
  monsterHpBoost: number;      // percentage, e.g. 20 = +20%
  monsterLifestealPct: number; // percentage of damage converted to monster heal
  reflectDamagePct: number;    // percentage of player damage reflected
  critShieldPct: number;       // shield monster gains when player crits
  priceKamas: number;
}

export const IDOLS_DATABASE: Idol[] = [
  {
    id: 'dynamo_minor',
    name: 'Dynamo Mineure',
    tier: 'minor',
    score: 25,
    icon: '⚡',
    description: 'Increases monster offensive power moderately.',
    monsterBuffText: 'Monsters deal +20% Damage',
    xpMultiplier: 0.15,
    dropMultiplier: 0.20,
    monsterDamageBoost: 20,
    monsterHpBoost: 0,
    monsterLifestealPct: 0,
    reflectDamagePct: 0,
    critShieldPct: 0,
    priceKamas: 250,
  },
  {
    id: 'dynamo_standard',
    name: 'Dynamo',
    tier: 'standard',
    score: 50,
    icon: '⚡⚡',
    description: 'Increases monster offensive power significantly.',
    monsterBuffText: 'Monsters deal +45% Damage',
    xpMultiplier: 0.35,
    dropMultiplier: 0.40,
    monsterDamageBoost: 45,
    monsterHpBoost: 0,
    monsterLifestealPct: 0,
    reflectDamagePct: 0,
    critShieldPct: 0,
    priceKamas: 1200,
  },
  {
    id: 'dynamo_major',
    name: 'Dynamo Majeure',
    tier: 'major',
    score: 95,
    icon: '⚡💥',
    description: 'Monsters deal colossal damage. High risk, immense reward.',
    monsterBuffText: 'Monsters deal +85% Damage',
    xpMultiplier: 0.70,
    dropMultiplier: 0.80,
    monsterDamageBoost: 85,
    monsterHpBoost: 0,
    monsterLifestealPct: 0,
    reflectDamagePct: 0,
    critShieldPct: 0,
    priceKamas: 5000,
  },
  {
    id: 'oaf_minor',
    name: 'Oaf Mineure',
    tier: 'minor',
    score: 20,
    icon: '🛡️',
    description: 'Hardens monsters, making them tougher to take down.',
    monsterBuffText: 'Monsters gain +25% Max HP',
    xpMultiplier: 0.15,
    dropMultiplier: 0.15,
    monsterDamageBoost: 0,
    monsterHpBoost: 25,
    monsterLifestealPct: 0,
    reflectDamagePct: 0,
    critShieldPct: 0,
    priceKamas: 200,
  },
  {
    id: 'oaf_major',
    name: 'Oaf Majeure',
    tier: 'major',
    score: 75,
    icon: '🛡️🏰',
    description: 'Transforms monsters into hulking defensive fortresses.',
    monsterBuffText: 'Monsters gain +65% Max HP',
    xpMultiplier: 0.55,
    dropMultiplier: 0.60,
    monsterDamageBoost: 0,
    monsterHpBoost: 65,
    monsterLifestealPct: 0,
    reflectDamagePct: 0,
    critShieldPct: 0,
    priceKamas: 3500,
  },
  {
    id: 'peho',
    name: 'Pého',
    tier: 'standard',
    score: 45,
    icon: '🩸',
    description: 'Enemies siphon life force upon hitting you.',
    monsterBuffText: 'Monsters heal 20% of damage dealt',
    xpMultiplier: 0.30,
    dropMultiplier: 0.35,
    monsterDamageBoost: 10,
    monsterHpBoost: 10,
    monsterLifestealPct: 20,
    reflectDamagePct: 0,
    critShieldPct: 0,
    priceKamas: 1800,
  },
  {
    id: 'dakid',
    name: 'Dakid',
    tier: 'standard',
    score: 55,
    icon: '✨',
    description: 'Whenever you land a critical hit, the monster hardens its shell.',
    monsterBuffText: 'Player Crits grant monster 15% armor shield',
    xpMultiplier: 0.40,
    dropMultiplier: 0.45,
    monsterDamageBoost: 0,
    monsterHpBoost: 20,
    monsterLifestealPct: 0,
    reflectDamagePct: 0,
    critShieldPct: 15,
    priceKamas: 2200,
  },
  {
    id: 'petunia',
    name: 'Pétunia',
    tier: 'major',
    score: 80,
    icon: '🪞',
    description: 'A thorn-covered idol that repays wounds in kind.',
    monsterBuffText: 'Reflects 12% of received damage back to player',
    xpMultiplier: 0.60,
    dropMultiplier: 0.65,
    monsterDamageBoost: 15,
    monsterHpBoost: 15,
    monsterLifestealPct: 0,
    reflectDamagePct: 12,
    critShieldPct: 0,
    priceKamas: 4500,
  },
  {
    id: 'ultram',
    name: 'Ultram Suprême',
    tier: 'legendary',
    score: 130,
    icon: '🔥👑',
    description: 'The pinnacle of peril. Combines lethal fury with monstrous endurance.',
    monsterBuffText: 'Monsters deal +60% Damage, +40% HP & 10% Lifesteal',
    xpMultiplier: 1.10,
    dropMultiplier: 1.25,
    monsterDamageBoost: 60,
    monsterHpBoost: 40,
    monsterLifestealPct: 10,
    reflectDamagePct: 0,
    critShieldPct: 0,
    priceKamas: 12000,
  },
];

export const MAX_ACTIVE_IDOLS = 6;

export interface IdolModifiers {
  totalScore: number;
  xpBonusPct: number;
  dropBonusPct: number;
  monsterDamageBoostPct: number;
  monsterHpBoostPct: number;
  monsterLifestealPct: number;
  reflectDamagePct: number;
  critShieldPct: number;
}

export function computeIdolModifiers(activeIdolIds: string[]): IdolModifiers {
  let totalScore = 0;
  let xpBonusPct = 0;
  let dropBonusPct = 0;
  let monsterDamageBoostPct = 0;
  let monsterHpBoostPct = 0;
  let monsterLifestealPct = 0;
  let reflectDamagePct = 0;
  let critShieldPct = 0;

  activeIdolIds.forEach(id => {
    const idol = IDOLS_DATABASE.find(item => item.id === id);
    if (!idol) return;
    totalScore += idol.score;
    xpBonusPct += idol.xpMultiplier * 100;
    dropBonusPct += idol.dropMultiplier * 100;
    monsterDamageBoostPct += idol.monsterDamageBoost;
    monsterHpBoostPct += idol.monsterHpBoost;
    monsterLifestealPct = Math.max(monsterLifestealPct, idol.monsterLifestealPct);
    reflectDamagePct += idol.reflectDamagePct;
    critShieldPct = Math.max(critShieldPct, idol.critShieldPct);
  });

  return {
    totalScore,
    xpBonusPct: Math.round(xpBonusPct),
    dropBonusPct: Math.round(dropBonusPct),
    monsterDamageBoostPct,
    monsterHpBoostPct,
    monsterLifestealPct,
    reflectDamagePct,
    critShieldPct,
  };
}

export function getInitialUnlockedIdols(): string[] {
  // Free starters to test out the mechanic
  return ['dynamo_minor', 'oaf_minor'];
}
