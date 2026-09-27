// Companions (Multiman) System — Iconic sidekicks that assist the player in battles
// Providing passive stat scaling, periodic automated abilities, and synergy bonuses.

export interface Companion {
  id: string;
  name: string;
  title: string;
  element: 'light' | 'dark' | 'earth' | 'water' | 'fire';
  role: 'Healer' | 'Assassin' | 'Tank' | 'Tactician' | 'Sniper';
  icon: string;
  description: string;
  unlockCostKamas: number;
  // Base stats that scale per level
  baseBonusHp: number;
  baseBonusDamage: number;
  baseBonusWisdom: number;
  baseBonusProspecting: number;
  // Combat ability
  skillName: string;
  skillIntervalTurns: number;
  skillDescription: string;
}

export const COMPANIONS_DATABASE: Companion[] = [
  {
    id: 'lumino',
    name: 'Lumino',
    title: 'Knight of Light',
    element: 'light',
    role: 'Healer',
    icon: '✨🧚',
    description: 'A benevolent celestial entity wielding purifying solar rays to mend wounds in combat.',
    unlockCostKamas: 1000,
    baseBonusHp: 40,
    baseBonusDamage: 5,
    baseBonusWisdom: 15,
    baseBonusProspecting: 5,
    skillName: 'Solar Radiance',
    skillIntervalTurns: 3,
    skillDescription: 'Restores 12% (+0.2% per companion level) of Max HP every 3 turns in combat.',
  },
  {
    id: 'shadow',
    name: 'Shadow',
    title: 'The Dark Blade',
    element: 'dark',
    role: 'Assassin',
    icon: '🌑🗡️',
    description: 'Forged in abyssal shadows, strikes critical targets with armor-piercing lethality.',
    unlockCostKamas: 2500,
    baseBonusHp: 15,
    baseBonusDamage: 25,
    baseBonusWisdom: 5,
    baseBonusProspecting: 10,
    skillName: 'Abyssal Rend',
    skillIntervalTurns: 2,
    skillDescription: 'Strikes the monster every 2 turns for heavy dark damage equal to 40% of character strength.',
  },
  {
    id: 'trank',
    name: 'Trank',
    title: 'Ancient Treant',
    element: 'earth',
    role: 'Tank',
    icon: '🪵🛡️',
    description: 'A massive living bulwark of elder roots absorbing hostile strikes intended for you.',
    unlockCostKamas: 2000,
    baseBonusHp: 80,
    baseBonusDamage: 5,
    baseBonusWisdom: 5,
    baseBonusProspecting: 0,
    skillName: 'Barkskin Aegis',
    skillIntervalTurns: 1,
    skillDescription: 'Passively intercepts 20% (+0.1% per lvl) of all incoming monster damage.',
  },
  {
    id: 'skale',
    name: 'Skale',
    title: 'Aquatic Strategist',
    element: 'water',
    role: 'Tactician',
    icon: '🌊🧠',
    description: 'Manipulates tactical battlefield flows to enhance critical fortune and spell momentum.',
    unlockCostKamas: 3500,
    baseBonusHp: 20,
    baseBonusDamage: 12,
    baseBonusWisdom: 20,
    baseBonusProspecting: 15,
    skillName: 'Tidal Surging',
    skillIntervalTurns: 4,
    skillDescription: 'Grants +1 AP and +15% Critical Chance every 4 turns in combat.',
  },
  {
    id: 'beelzebug',
    name: 'Beelzebug',
    title: 'Pyre Bombardier',
    element: 'fire',
    role: 'Sniper',
    icon: '🔥🏹',
    description: 'Inflicts blistering long-range fiery barrage while scouting exceptional loot drops.',
    unlockCostKamas: 4000,
    baseBonusHp: 20,
    baseBonusDamage: 22,
    baseBonusWisdom: 10,
    baseBonusProspecting: 25,
    skillName: 'Volcanic Salvo',
    skillIntervalTurns: 1,
    skillDescription: 'Deals persistent burning damage each turn, increasing drop chance by +15%.',
  },
];

export interface CompanionState {
  level: number;
  xp: number;
}

export function getCompanionXpNeeded(level: number): number {
  return Math.round(100 * Math.pow(level, 1.8));
}

export function computeCompanionStats(companion: Companion, level: number) {
  const scale = 1 + (level - 1) * 0.1;
  return {
    bonusHp: Math.round(companion.baseBonusHp * scale),
    bonusDamage: Math.round(companion.baseBonusDamage * scale),
    bonusWisdom: Math.round(companion.baseBonusWisdom * scale),
    bonusProspecting: Math.round(companion.baseBonusProspecting * scale),
  };
}
