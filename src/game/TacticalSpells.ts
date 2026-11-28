// Tactical spell metadata, summons, and monster AI spellbooks for Dofus-style PvE combat.
import type { Spell, MonsterTemplate } from './types';

export type ElementType = 'earth' | 'fire' | 'air' | 'water' | 'neutral';
export type AoEShape = 'single' | 'cross' | 'circle' | 'line' | 'ring';
export type TargetType = 'enemy' | 'ally' | 'empty' | 'any' | 'self';

export interface SummonTemplate {
  id: string;
  name: string;
  emoji: string;
  color: string;
  hpPct: number; // fraction of caster maxHp
  ap: number;
  mp: number;
  role: 'melee' | 'ranged' | 'support' | 'pusher';
  damageMin: number;
  damageMax: number;
  healMin?: number;
  healMax?: number;
  push?: number;
  range: number;
}

export interface TacticalSpellEffect {
  push?: number;
  pull?: number;
  teleport?: boolean;
  swap?: boolean;
  apDrain?: number;
  mpDrain?: number;
  poison?: { damagePct: number; duration: number; element: ElementType };
  shield?: { amountPct: number; duration: number }; // % of caster maxHp
  buff?: { stat: 'damagePct' | 'ap' | 'mp' | 'dodge' | 'lock'; value: number; duration: number };
  debuff?: { stat: 'damagePct'; value: number; duration: number };
  lifeStealPct?: number;
  summon?: SummonTemplate;
}

export interface TacticalSpellMeta {
  apCost: number;
  minRange: number;
  maxRange: number;
  lineOfSight: boolean;
  castInLine: boolean;
  aoe: { shape: AoEShape; size: number };
  maxCastsPerTurn: number;
  cooldown: number;
  targetType: TargetType;
  effects?: TacticalSpellEffect;
  description: string;
}

export interface ResolvedTacticalSpell extends Spell, TacticalSpellMeta {
  id: string;
  element: ElementType;
  isBasicWeapon?: boolean;
}

export function scalingStatToElement(stat?: string): ElementType {
  switch (stat) {
    case 'strength': return 'earth';
    case 'intelligence': return 'fire';
    case 'agility': return 'air';
    case 'chance': return 'water';
    default: return 'neutral';
  }
}

export const ELEMENT_COLORS: Record<ElementType, string> = {
  earth: '#d97706',
  fire: '#ef4444',
  air: '#10b981',
  water: '#3b82f6',
  neutral: '#94a3b8',
};

export const ELEMENT_EMOJI: Record<ElementType, string> = {
  earth: '🪨',
  fire: '🔥',
  air: '💨',
  water: '💧',
  neutral: '⚔️',
};

// Reusable summons
const LIVING_SHOVEL: SummonTemplate = {
  id: 'living_shovel',
  name: 'Living Shovel',
  emoji: '🪏',
  color: '#eab308',
  hpPct: 0.35,
  ap: 4,
  mp: 4,
  role: 'pusher',
  damageMin: 8,
  damageMax: 14,
  push: 2,
  range: 1,
};

const CONEY_SUMMON: SummonTemplate = {
  id: 'coney',
  name: 'Healing Coney',
  emoji: '🐇',
  color: '#34d399',
  hpPct: 0.30,
  ap: 4,
  mp: 4,
  role: 'support',
  damageMin: 4,
  damageMax: 8,
  healMin: 12,
  healMax: 22,
  range: 4,
};

const FLYING_SWORD: SummonTemplate = {
  id: 'flying_sword',
  name: 'Flying Sword',
  emoji: '🗡️',
  color: '#f43f5e',
  hpPct: 0.32,
  ap: 4,
  mp: 5,
  role: 'melee',
  damageMin: 12,
  damageMax: 20,
  range: 1,
};

const TACTICAL_BEACON: SummonTemplate = {
  id: 'tactical_beacon',
  name: 'Tactical Beacon',
  emoji: '🎯',
  color: '#38bdf8',
  hpPct: 0.28,
  ap: 4,
  mp: 0,
  role: 'ranged',
  damageMin: 10,
  damageMax: 16,
  range: 5,
};

// Tactical definitions keyed by exact spell name from Classes.ts
const SPELL_META_BY_NAME: Record<string, TacticalSpellMeta> = {
  // ================= IOP =================
  'Pressure': {
    apCost: 3, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    description: 'Heavy close-combat Earth strike.',
  },
  'Cut': {
    apCost: 3, minRange: 1, maxRange: 2, lineOfSight: true, castInLine: true,
    aoe: { shape: 'line', size: 2 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'any',
    effects: { mpDrain: 1 },
    description: 'Slashes 2 cells in a line and removes 1 MP.',
  },
  'Divine Sword': {
    apCost: 3, minRange: 0, maxRange: 0, lineOfSight: false, castInLine: false,
    aoe: { shape: 'cross', size: 2 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'self',
    effects: { buff: { stat: 'damagePct', value: 20, duration: 2 }, shield: { amountPct: 0.12, duration: 2 } },
    description: 'Hits enemies in a 2-cell cross around you, grants +20% Damage & Shield.',
  },
  "Iop's Wrath": {
    apCost: 5, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 3, targetType: 'enemy',
    effects: { push: 2 },
    description: 'Devastating melee nuke that knocks the target back 2 cells.',
  },
  'Sword of Iop': {
    apCost: 4, minRange: 1, maxRange: 4, lineOfSight: false, castInLine: true,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'any',
    description: 'Ranged linear Earth sword strike in a small cross (no LoS required).',
  },
  'Jump Blast': {
    apCost: 4, minRange: 1, maxRange: 5, lineOfSight: false, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'empty',
    effects: { teleport: true, buff: { stat: 'damagePct', value: 15, duration: 1 } },
    description: 'Teleports to an empty cell up to 5 tiles away and empowers your next attacks (+15%).',
  },
  'Sword of Fate': {
    apCost: 4, minRange: 1, maxRange: 3, lineOfSight: true, castInLine: true,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
    effects: { push: 2 },
    description: 'Linear fiery strike that pushes the enemy back 2 cells.',
  },
  'Blow': {
    apCost: 2, minRange: 1, maxRange: 2, lineOfSight: true, castInLine: false,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 2, cooldown: 1, targetType: 'any',
    effects: { push: 2 },
    description: 'Low-cost shockwave that pushes enemies back 2 cells.',
  },
  'Celestial Sword': {
    apCost: 4, minRange: 1, maxRange: 3, lineOfSight: true, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    description: 'Calls down an Air sword dealing massive AoE damage in a 2-cell circle.',
  },
  'Strength Storm': {
    apCost: 3, minRange: 1, maxRange: 4, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    description: 'Rapid mid-range Fire burst.',
  },
  'Concentration': {
    apCost: 2, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 3, cooldown: 0, targetType: 'enemy',
    description: 'Ultra-efficient 2 AP close-range Earth combo filler.',
  },
  'Sword of Judgment': {
    apCost: 4, minRange: 1, maxRange: 3, lineOfSight: true, castInLine: true,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { shield: { amountPct: 0.14, duration: 2 } },
    description: 'Water blade strike that grants a protective shield.',
  },
  'Destructive Sword': {
    apCost: 4, minRange: 1, maxRange: 3, lineOfSight: true, castInLine: true,
    aoe: { shape: 'line', size: 3 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { debuff: { stat: 'damagePct', value: -20, duration: 2 } },
    description: 'Cleaves 3 cells in a line and weakens enemy damage by 20%.',
  },
  'Outrage': {
    apCost: 3, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 1, targetType: 'enemy',
    effects: { buff: { stat: 'ap', value: 2, duration: 1 } },
    description: 'Furious melee strike granting +2 AP next turn.',
  },
  'Wrath of the Gods': {
    apCost: 5, minRange: 1, maxRange: 3, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 3, targetType: 'any',
    effects: { push: 3, shield: { amountPct: 0.2, duration: 2 } },
    description: 'Ultimate divine cataclysm: huge AoE, 3-cell knockback & shield.',
  },

  // ================= CRA =================
  'Magic Arrow': {
    apCost: 3, minRange: 2, maxRange: 7, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    description: 'Reliable long-range Fire arrow.',
  },
  'Frozen Arrow': {
    apCost: 3, minRange: 2, maxRange: 6, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { mpDrain: 2 },
    description: 'Chilling Water arrow that drains 2 MP to kite enemies.',
  },
  'Retreat Arrow': {
    apCost: 3, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: true,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { push: 3 },
    description: 'Linear Air arrow that knocks targets back 3 cells (triggers wall collision!).',
  },
  'Explosive Arrow': {
    apCost: 4, minRange: 2, maxRange: 7, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    description: 'Lobbed Fire AoE arrow hitting a 2-cell circle (no LoS needed).',
  },
  'Destructive Arrow': {
    apCost: 4, minRange: 2, maxRange: 7, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    effects: { debuff: { stat: 'damagePct', value: -25, duration: 2 } },
    description: 'Heavy Earth arrow that reduces enemy damage by 25%.',
  },
  'Plaguing Arrow': {
    apCost: 3, minRange: 2, maxRange: 8, lineOfSight: false, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { poison: { damagePct: 0.65, duration: 2, element: 'air' } },
    description: 'No-LoS venomous arrow that poisons the target for 2 turns.',
  },
  'Punitive Arrow': {
    apCost: 4, minRange: 2, maxRange: 8, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
    description: 'High-crit Earth sniper shot.',
  },
  'Slow Down Arrow': {
    apCost: 3, minRange: 2, maxRange: 7, lineOfSight: true, castInLine: false,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { apDrain: 2 },
    description: 'Small cross AoE Water arrow that drains 2 AP.',
  },
  'Burning Arrow': {
    apCost: 4, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: true,
    aoe: { shape: 'line', size: 3 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { push: 2 },
    description: 'Piercing 3-cell Fire line that pushes enemies back 2 cells.',
  },
  'Lethal Arrow': {
    apCost: 4, minRange: 2, maxRange: 8, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    description: 'Deadly long-range Earth execution arrow.',
  },
  'Lashing Arrow': {
    apCost: 3, minRange: 2, maxRange: 7, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    effects: { mpDrain: 3 },
    description: 'Water arrow that roots enemies by draining 3 MP.',
  },
  'Blazing Arrow': {
    apCost: 4, minRange: 2, maxRange: 7, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'any',
    effects: { poison: { damagePct: 0.5, duration: 2, element: 'fire' } },
    description: 'Incendiary 2-cell circle AoE that leaves enemies burning.',
  },
  'Absorptive Arrow': {
    apCost: 4, minRange: 2, maxRange: 7, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { lifeStealPct: 0.45 },
    description: 'Air arrow that steals 45% of damage dealt as HP.',
  },
  'Wind Arrow': {
    apCost: 3, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'empty',
    effects: { summon: TACTICAL_BEACON },
    description: 'Deploys a Tactical Beacon that fires arrows at enemies each turn.',
  },
  'Atonement Arrow': {
    apCost: 5, minRange: 3, maxRange: 9, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 3, targetType: 'enemy',
    effects: { mpDrain: 2 },
    description: 'Ultimate extreme-range Water nuke with massive crit chance.',
  },

  // ================= ENIRIPSA =================
  'Forbidden Word': {
    apCost: 3, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    description: 'Standard mid-range Fire incantation.',
  },
  'Chafing Word': {
    apCost: 3, minRange: 1, maxRange: 4, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { push: 2 },
    description: 'Pushes an enemy back 2 cells to keep melee foes away.',
  },
  'Revitalizing Word': {
    apCost: 3, minRange: 0, maxRange: 4, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { shield: { amountPct: 0.14, duration: 2 } },
    description: 'Heals you & allies in a 2-cell circle and grants Shield (also damages enemies!).',
  },
  'Wounding Word': {
    apCost: 3, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    description: 'Crisp long-range Air word.',
  },
  'Word of Youth': {
    apCost: 3, minRange: 1, maxRange: 4, lineOfSight: false, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 3, targetType: 'empty',
    effects: { summon: CONEY_SUMMON },
    description: 'Summons a Healing Coney that heals you every turn.',
  },
  'Paralyzing Word': {
    apCost: 3, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    effects: { apDrain: 2, mpDrain: 1 },
    description: 'Cripples an enemy by draining 2 AP and 1 MP.',
  },
  'Vampiric Word': {
    apCost: 4, minRange: 1, maxRange: 4, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { lifeStealPct: 0.5 },
    description: 'Water spell that drains 50% of damage dealt as health.',
  },
  'Gerrymander Word': {
    apCost: 3, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { debuff: { stat: 'damagePct', value: -20, duration: 2 } },
    description: 'Cross AoE Earth word that lowers enemy damage by 20%.',
  },
  'Regenerating Word': {
    apCost: 3, minRange: 0, maxRange: 5, lineOfSight: false, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'any',
    effects: { buff: { stat: 'ap', value: 2, duration: 2 }, shield: { amountPct: 0.18, duration: 2 } },
    description: 'Restores health, shields you, and grants +2 AP for 2 turns.',
  },
  'Whispering Word': {
    apCost: 3, minRange: 1, maxRange: 6, lineOfSight: false, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { push: 1 },
    description: 'No-LoS Air whisper that nudges enemies back 1 cell.',
  },
  'Draining Word': {
    apCost: 4, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'circle', size: 1 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { lifeStealPct: 0.4, apDrain: 1 },
    description: 'AoE Water siphon that steals HP and drains 1 AP.',
  },
  'Lifting Word': {
    apCost: 4, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { push: 2 },
    description: 'Radiant cross AoE that heals you and knocks foes back 2 cells.',
  },
  'Turbulent Word': {
    apCost: 3, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { mpDrain: 2 },
    description: 'Gale AoE that slows all enemies in range by 2 MP.',
  },
  'Words of Doom': {
    apCost: 4, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
    effects: { poison: { damagePct: 0.75, duration: 2, element: 'earth' } },
    description: 'Curses an enemy with heavy Earth poison for 2 turns.',
  },
  'Healing Word': {
    apCost: 4, minRange: 0, maxRange: 5, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'any',
    effects: { shield: { amountPct: 0.25, duration: 2 } },
    description: 'Ultimate Eniripsa radiance: massive heal, shield, and AoE damage.',
  },

  // ================= SACRIER =================
  "Sacrier's Foot": {
    apCost: 3, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { lifeStealPct: 0.30, buff: { stat: 'lock', value: 15, duration: 2 } },
    description: 'Melee Earth strike with 30% life-steal and +15 Lock.',
  },
  'Bloodthirsty Fury': {
    apCost: 3, minRange: 1, maxRange: 2, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { lifeStealPct: 0.25, buff: { stat: 'damagePct', value: 15, duration: 2 } },
    description: 'Water strike that steals HP and boosts your damage by 15%.',
  },
  'Attraction': {
    apCost: 3, minRange: 2, maxRange: 7, lineOfSight: true, castInLine: true,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    effects: { pull: 5, lifeStealPct: 0.15 },
    description: 'Iconic Sacrier pull: yanks a distant enemy up to 5 cells straight into melee!',
  },
  'Assault': {
    apCost: 3, minRange: 1, maxRange: 4, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    effects: { swap: true },
    description: 'Air strike that swaps positions with the target!',
  },
  'Punishment': {
    apCost: 4, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
    description: 'Deals huge bonus Earth damage when your HP is near 50% or lower.',
  },
  'Strangle': {
    apCost: 3, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'empty',
    effects: { summon: FLYING_SWORD },
    description: 'Summons a Flying Sword to chase and slash enemies.',
  },
  'Fury': {
    apCost: 3, minRange: 1, maxRange: 2, lineOfSight: true, castInLine: false,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'any',
    effects: { lifeStealPct: 0.25 },
    description: 'Cleave around target in a cross with 25% life-steal.',
  },
  'Torture': {
    apCost: 4, minRange: 1, maxRange: 2, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { lifeStealPct: 0.35, mpDrain: 1 },
    description: 'Air life-steal strike that drains 1 MP.',
  },
  'Blood Bath': {
    apCost: 4, minRange: 0, maxRange: 0, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'self',
    effects: { lifeStealPct: 0.50 },
    description: 'Drains blood from all enemies within 2 cells of you (50% life-steal).',
  },
  'Immolation': {
    apCost: 4, minRange: 1, maxRange: 3, lineOfSight: true, castInLine: false,
    aoe: { shape: 'circle', size: 1 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { poison: { damagePct: 0.6, duration: 2, element: 'fire' } },
    description: 'Fiery AoE burst that ignites enemies.',
  },
  'Decimation': {
    apCost: 4, minRange: 1, maxRange: 1, lineOfSight: true, castInLine: false,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { lifeStealPct: 0.35 },
    description: 'Heavy Earth cleave with 35% life-steal.',
  },
  'Abyssal Grip': {
    apCost: 4, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: true,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    effects: { pull: 3, lifeStealPct: 0.3 },
    description: 'Water lash that pulls the enemy 3 cells closer and steals HP.',
  },
  'Sacrifice Punishment': {
    apCost: 4, minRange: 1, maxRange: 2, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
    effects: { shield: { amountPct: 0.25, duration: 2 } },
    description: 'Massive Air strike granting a thick blood shield.',
  },
  'Death Gaze': {
    apCost: 3, minRange: 1, maxRange: 4, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
    effects: { apDrain: 2, debuff: { stat: 'damagePct', value: -25, duration: 2 } },
    description: 'Terrifies an enemy, draining 2 AP and cutting their damage by 25%.',
  },
  'Bloodlust Fury': {
    apCost: 5, minRange: 0, maxRange: 0, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 3, targetType: 'self',
    effects: { lifeStealPct: 0.6, buff: { stat: 'damagePct', value: 30, duration: 2 } },
    description: 'Ultimate crimson nova: huge AoE drain & +30% damage.',
  },

  // ================= ENUTROF =================
  'Pickaxe Throw': {
    apCost: 3, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    description: 'Reliable Water pickaxe toss.',
  },
  'Sand Shovel': {
    apCost: 3, minRange: 1, maxRange: 4, lineOfSight: true, castInLine: true,
    aoe: { shape: 'line', size: 2 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'any',
    effects: { push: 1 },
    description: 'Linear Earth shovel sweep that pushes enemies back 1 cell.',
  },
  'Coin Toss': {
    apCost: 2, minRange: 2, maxRange: 8, lineOfSight: false, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 3, cooldown: 0, targetType: 'enemy',
    description: 'Iconic 2 AP no-LoS long-range coin poke! Can cast 3x/turn.',
  },
  'Living Shovel': {
    apCost: 4, minRange: 1, maxRange: 4, lineOfSight: false, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 3, targetType: 'empty',
    effects: { summon: LIVING_SHOVEL },
    description: 'Summons an autonomous Living Shovel that knocks enemies back 2 cells!',
  },
  'Wealth Aura': {
    apCost: 3, minRange: 0, maxRange: 0, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'self',
    effects: { shield: { amountPct: 0.16, duration: 2 }, buff: { stat: 'mp', value: 2, duration: 2 } },
    description: 'Golden aura granting +2 MP and Shield while scorching nearby foes.',
  },
  'Mine Dust': {
    apCost: 3, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: false,
    aoe: { shape: 'cross', size: 1 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    effects: { mpDrain: 2 },
    description: 'Blinding cross AoE that drains 2 MP from enemies.',
  },
  'Avalanche of Coins': {
    apCost: 4, minRange: 2, maxRange: 6, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'any',
    description: 'Rains Water coins in a 2-cell circle (no LoS required).',
  },
  'Unsummoning': {
    apCost: 3, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { debuff: { stat: 'damagePct', value: -20, duration: 2 } },
    description: 'Dispels enemy momentum, cutting their damage by 20%.',
  },
  'Exhausting Slap': {
    apCost: 3, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 1, cooldown: 1, targetType: 'enemy',
    effects: { apDrain: 2, mpDrain: 1 },
    description: 'Drains 2 AP and 1 MP from a target.',
  },
  'Peat Toss': {
    apCost: 4, minRange: 1, maxRange: 5, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { mpDrain: 2 },
    description: 'Heavy Earth clod that slows enemies by 2 MP.',
  },
  'Greed': {
    apCost: 3, minRange: 0, maxRange: 0, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'self',
    effects: { buff: { stat: 'damagePct', value: 30, duration: 2 } },
    description: 'Surges with golden greed: +30% damage for 2 turns.',
  },
  'Prime Prospecting': {
    apCost: 4, minRange: 2, maxRange: 7, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    effects: { lifeStealPct: 0.25 },
    description: 'High-damage Water spell that siphons 25% HP.',
  },
  'Mass Mining': {
    apCost: 4, minRange: 1, maxRange: 4, lineOfSight: true, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 2, targetType: 'any',
    effects: { push: 2 },
    description: 'Seismic 2-cell circle that knocks enemies back 2 cells.',
  },
  'Silver Strike': {
    apCost: 3, minRange: 1, maxRange: 6, lineOfSight: true, castInLine: false,
    aoe: { shape: 'single', size: 0 }, maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
    description: 'Swift high-crit Air strike.',
  },
  'Wealth of Enutrof': {
    apCost: 5, minRange: 2, maxRange: 7, lineOfSight: false, castInLine: false,
    aoe: { shape: 'circle', size: 2 }, maxCastsPerTurn: 1, cooldown: 3, targetType: 'any',
    effects: { apDrain: 2, mpDrain: 2, shield: { amountPct: 0.2, duration: 2 } },
    description: 'Ultimate golden deluge: massive AoE, drains 2 AP & 2 MP, shields caster.',
  },
};

const DEFAULT_SPELL_META: TacticalSpellMeta = {
  apCost: 3,
  minRange: 1,
  maxRange: 4,
  lineOfSight: true,
  castInLine: false,
  aoe: { shape: 'single', size: 0 },
  maxCastsPerTurn: 2,
  cooldown: 0,
  targetType: 'enemy',
  description: 'Tactical class spell.',
};

export function resolveClassTacticalSpells(
  classSpells: Spell[],
  playerLevel: number,
  weaponBonusDmg: number = 0
): ResolvedTacticalSpell[] {
  // In Dofus tactical combat, every class starts with a rich 6-spell tactical kit
  // right from Level 1 (movement, ranged/linear, AoE, buff/shield, control, nuke),
  // and unlocks higher-tier spells as they level up.
  const unlocked = classSpells.filter((s, idx) => idx < 6 || playerLevel >= s.levelRequired);
  // Keep up to 9 most recent unlocked spells on the hotbar (plus Weapon Strike = 10 total)
  const activeSlice = unlocked.length > 9 ? unlocked.slice(unlocked.length - 9) : unlocked;

  const resolved: ResolvedTacticalSpell[] = activeSlice.map((s, idx) => {
    const meta = SPELL_META_BY_NAME[s.name] || DEFAULT_SPELL_META;
    return {
      ...s,
      ...meta,
      id: `spell_${idx}_${s.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      element: scalingStatToElement(s.scalingStat),
    };
  });

  // Always include Close Combat Weapon Strike as slot 0 / fallback
  const baseWeaponMin = Math.max(6, Math.round(8 + playerLevel * 1.1 + weaponBonusDmg * 0.4));
  const baseWeaponMax = Math.max(10, Math.round(13 + playerLevel * 1.5 + weaponBonusDmg * 0.6));
  resolved.push({
    id: 'basic_weapon_strike',
    name: 'Weapon Strike',
    emoji: '🗡️',
    damageMin: baseWeaponMin,
    damageMax: baseWeaponMax,
    critChance: 0.2,
    color: '#cbd5e1',
    levelRequired: 1,
    scalingStat: 'strength',
    element: 'neutral',
    apCost: 3,
    minRange: 1,
    maxRange: 1,
    lineOfSight: true,
    castInLine: false,
    aoe: { shape: 'single', size: 0 },
    maxCastsPerTurn: 2,
    cooldown: 0,
    targetType: 'enemy',
    description: 'Close-combat weapon attack (3 AP, Melee).',
    isBasicWeapon: true,
  });

  return resolved;
}

// ================= MONSTER AI PROFILES & SPELLBOOKS =================

export type MonsterRole = 'melee' | 'ranged' | 'skirmisher' | 'tank' | 'boss';

export interface MonsterTacticalProfile {
  role: MonsterRole;
  ap: number;
  mp: number;
  lock: number;
  dodge: number;
  initiative: number;
  spells: ResolvedTacticalSpell[];
}

export function buildMonsterTacticalProfile(mob: MonsterTemplate, isBossOrArch: boolean = false): MonsterTacticalProfile {
  const t = mob.type.toLowerCase();
  const n = mob.name.toLowerCase();
  const isBoss = isBossOrArch || n.includes('boss') || n.includes('royal') || n.includes('alpha') ||
    n.includes('chief') || n.includes('king') || n.includes('lord') || n.includes('count') ||
    ['moon', 'kimbo', 'dark_vlad', 'soft_oak', 'kralove', 'kralamoure', 'grozilla', 'dragon_pig', 'minotoror', 'wa_wabbit'].includes(t);

  let role: MonsterRole = 'melee';
  if (isBoss) {
    role = 'boss';
  } else if (t.includes('tofu') || t.includes('wabbit') || t.includes('wolf') || t.includes('bandit') || t.includes('shadow')) {
    role = 'skirmisher';
  } else if (t.includes('sunflower') || t.includes('mage') || t.includes('prespic') || t.includes('blop') || t.includes('imp') || t.includes('priest') || t.includes('firefoux') || t.includes('kitsou')) {
    role = 'ranged';
  } else if (t.includes('crackler') || t.includes('gobball') || t.includes('bouftou') || t.includes('yeti') || t.includes('warden') || t.includes('knight')) {
    role = 'tank';
  }

  const ap = isBoss ? 8 : mob.level >= 60 ? 7 : 6;
  const mp = role === 'skirmisher' ? 5 : role === 'tank' ? 3 : isBoss ? 4 : 4;
  const baseAgility = Math.round(mob.level * 1.4);
  const lock = role === 'tank' ? Math.round(baseAgility * 0.25 + 6) : role === 'boss' ? Math.round(baseAgility * 0.2 + 8) : Math.round(baseAgility * 0.12 + 2);
  const dodge = role === 'skirmisher' ? Math.round(baseAgility * 0.25 + 6) : Math.round(baseAgility * 0.14 + 2);
  const initiative = 80 + mob.level * 6 + (role === 'skirmisher' ? 40 : 0) + (isBoss ? 30 : 0);

  const dMin = Math.max(2, mob.damageMin);
  const dMax = Math.max(4, mob.damageMax);

  const spells: ResolvedTacticalSpell[] = [];

  if (role === 'skirmisher') {
    spells.push({
      id: `${t}_peck`, name: 'Swift Strike', emoji: '💨',
      damageMin: dMin, damageMax: dMax, critChance: 0.15, color: '#34d399',
      levelRequired: 1, element: 'air', apCost: 3, minRange: 1, maxRange: 1,
      lineOfSight: true, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
      description: 'Quick melee strike.',
    });
    spells.push({
      id: `${t}_gust`, name: 'Feather Gust', emoji: '🌪️',
      damageMin: Math.round(dMin * 0.8), damageMax: Math.round(dMax * 0.85), critChance: 0.1, color: '#a78bfa',
      levelRequired: 1, element: 'air', apCost: 3, minRange: 1, maxRange: 3,
      lineOfSight: true, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
      effects: { push: 1 },
      description: 'Mid-range wind push.',
    });
  } else if (role === 'ranged') {
    spells.push({
      id: `${t}_bolt`, name: 'Arcane Bolt', emoji: '✨',
      damageMin: dMin, damageMax: dMax, critChance: 0.15, color: '#60a5fa',
      levelRequired: 1, element: 'fire', apCost: 3, minRange: 1, maxRange: 6,
      lineOfSight: true, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
      description: 'Ranged elemental projectile.',
    });
    spells.push({
      id: `${t}_hex`, name: t.includes('prespic') ? 'Quill Drain' : 'Venom Spore', emoji: t.includes('prespic') ? '⏳' : '☠️',
      damageMin: Math.round(dMin * 0.75), damageMax: Math.round(dMax * 0.85), critChance: 0.1, color: '#a855f7',
      levelRequired: 1, element: 'water', apCost: 3, minRange: 2, maxRange: 6,
      lineOfSight: false, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
      effects: t.includes('prespic')
        ? { apDrain: 1, mpDrain: 1 }
        : { poison: { damagePct: 0.45, duration: 2, element: 'earth' } },
      description: t.includes('prespic') ? 'Drains 1 AP and 1 MP.' : 'Poisons the target for 2 turns.',
    });
  } else if (role === 'tank') {
    spells.push({
      id: `${t}_crush`, name: 'Heavy Slam', emoji: '🪨',
      damageMin: dMin, damageMax: dMax, critChance: 0.12, color: '#d97706',
      levelRequired: 1, element: 'earth', apCost: 3, minRange: 1, maxRange: 1,
      lineOfSight: true, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
      description: 'Crushing close-combat blow.',
    });
    spells.push({
      id: `${t}_guard`, name: 'Stone Carapace', emoji: '🛡️',
      damageMin: 0, damageMax: 0, critChance: 0, color: '#94a3b8',
      levelRequired: 1, element: 'earth', apCost: 3, minRange: 0, maxRange: 0,
      lineOfSight: false, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 1, cooldown: 3, targetType: 'self',
      effects: { shield: { amountPct: 0.18, duration: 2 }, buff: { stat: 'lock', value: 12, duration: 2 } },
      description: 'Raises a sturdy shield and increases Lock.',
    });
  } else if (role === 'boss') {
    spells.push({
      id: `${t}_boss_strike`, name: 'Sovereign Blow', emoji: '💥',
      damageMin: dMin, damageMax: dMax, critChance: 0.2, color: '#ef4444',
      levelRequired: 1, element: 'earth', apCost: 3, minRange: 1, maxRange: 2,
      lineOfSight: true, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
      effects: { push: 2 },
      description: 'Heavy boss strike that knocks targets back 2 cells.',
    });
    spells.push({
      id: `${t}_boss_nova`, name: 'Cataclysm Wave', emoji: '🔥',
      damageMin: Math.round(dMin * 1.1), damageMax: Math.round(dMax * 1.2), critChance: 0.2, color: '#f97316',
      levelRequired: 1, element: 'fire', apCost: 4, minRange: 1, maxRange: 5,
      lineOfSight: false, castInLine: false, aoe: { shape: 'circle', size: 2 },
      maxCastsPerTurn: 1, cooldown: 2, targetType: 'any',
      effects: { mpDrain: 1 },
      description: 'Massive 2-cell AoE shockwave that drains 1 MP.',
    });
    spells.push({
      id: `${t}_boss_aegis`, name: 'Royal Aegis', emoji: '👑',
      damageMin: 0, damageMax: 0, critChance: 0, color: '#fbbf24',
      levelRequired: 1, element: 'neutral', apCost: 3, minRange: 0, maxRange: 0,
      lineOfSight: false, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 1, cooldown: 3, targetType: 'self',
      effects: { shield: { amountPct: 0.16, duration: 2 }, buff: { stat: 'damagePct', value: 20, duration: 2 } },
      description: 'Grants the boss a protective shield and +20% damage.',
    });
  } else {
    // Standard melee
    spells.push({
      id: `${t}_bite`, name: 'Fierce Bite', emoji: '⚔️',
      damageMin: dMin, damageMax: dMax, critChance: 0.12, color: '#ef4444',
      levelRequired: 1, element: 'earth', apCost: 3, minRange: 1, maxRange: 1,
      lineOfSight: true, castInLine: false, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 2, cooldown: 0, targetType: 'enemy',
      description: 'Standard melee attack.',
    });
    spells.push({
      id: `${t}_charge`, name: 'Wild Rush', emoji: '💨',
      damageMin: Math.round(dMin * 0.85), damageMax: Math.round(dMax * 0.9), critChance: 0.1, color: '#f59e0b',
      levelRequired: 1, element: 'neutral', apCost: 3, minRange: 1, maxRange: 3,
      lineOfSight: true, castInLine: true, aoe: { shape: 'single', size: 0 },
      maxCastsPerTurn: 1, cooldown: 2, targetType: 'enemy',
      effects: { pull: 1 },
      description: 'Linear strike that pulls the target 1 cell closer.',
    });
  }

  return { role, ap, mp, lock, dodge, initiative, spells };
}
