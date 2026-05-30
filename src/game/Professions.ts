// New profession skills - Fishing, Cooking, Brewing - plus profession-synergy
// helpers (N8, N9, N10, N11). Each skill has its own resource nodes and recipes.
//
// All data is keyed for easy import. App.tsx wires up the Gathering and
// Crafting tabs to render whichever subset of these the player has unlocked.

// ============= FISHING =============

export interface FishingNode {
  id: string;
  name: string;
  emoji: string;
  zone: string;        // matches treasure-hunt zone IDs
  fishItemId: string;  // resource granted on success
  duration: number;    // seconds per attempt
  levelReq: number;
  rareDropId?: string; // small chance for a rare fish
  rareDropChance?: number;
}

export const FISHING_NODES: FishingNode[] = [
  { id: 'astrub_pond',     name: 'Astrub Pond',     emoji: '🎣', zone: 'astrub_fields',     fishItemId: 'fish',           duration: 6.5, levelReq: 1 },
  { id: 'jelly_shore',     name: 'Jelly Shore',     emoji: '🌊', zone: 'jelly_peninsula',   fishItemId: 'jellyfish',      duration: 9.0, levelReq: 25, rareDropId: 'rune_chance', rareDropChance: 0.04 },
  { id: 'pandala_stream',  name: 'Pandala Stream',  emoji: '🐟', zone: 'pandala_pagoda',    fishItemId: 'pandala_carp',   duration: 11.0, levelReq: 60, rareDropId: 'sparkling_pebble', rareDropChance: 0.05 },
  { id: 'sufokia_reef',    name: 'Sufokia Reef',    emoji: '🐠', zone: 'sufokia_reef',      fishItemId: 'reef_clam',      duration: 13.0, levelReq: 100, rareDropId: 'kralove_scale', rareDropChance: 0.03 },
  { id: 'frigost_lake',    name: 'Frigost Lake',    emoji: '🥶', zone: 'frigost_village',   fishItemId: 'ice_fish',       duration: 16.0, levelReq: 130, rareDropId: 'frosty_pelt', rareDropChance: 0.05 },
];

// ============= COOKING =============

export interface CookingRecipe {
  id: string;
  name: string;
  emoji: string;
  ingredients: Record<string, number>;
  output: string;       // item id of cooked meal
  outputQty: number;
  hpRestore: number;
  xpGain: number;       // cooking XP
  levelReq: number;
}

export const COOKING_RECIPES: CookingRecipe[] = [
  { id: 'gudgeon_stew',  name: 'Gudgeon Stew',  emoji: '🥣', ingredients: { fish: 3, wheat: 2 },           output: 'meal_stew',     outputQty: 1, hpRestore: 80,    xpGain: 50,  levelReq: 1 },
  { id: 'bouftou_skewer', name: 'Bouftou Skewer', emoji: '🍖', ingredients: { gobball_leather: 2, wheat: 1 }, output: 'meal_skewer',   outputQty: 1, hpRestore: 200,   xpGain: 120, levelReq: 10 },
  { id: 'jelly_pudding', name: 'Jelly Pudding', emoji: '🍮', ingredients: { jellyfish: 4, blop_petal: 2 }, output: 'meal_pudding',  outputQty: 1, hpRestore: 500,   xpGain: 280, levelReq: 25 },
  { id: 'pandala_sushi', name: 'Pandala Sushi', emoji: '🍣', ingredients: { pandala_carp: 3, pandala_silk: 1 }, output: 'meal_sushi', outputQty: 2, hpRestore: 1200,  xpGain: 700, levelReq: 60 },
  { id: 'sufokia_paella', name: 'Sufokia Paella', emoji: '🥘', ingredients: { reef_clam: 4, coconut: 2 },  output: 'meal_paella',   outputQty: 1, hpRestore: 2200,  xpGain: 1500, levelReq: 100 },
  { id: 'frigost_roast', name: 'Frigost Roast', emoji: '🔥🥩', ingredients: { ice_fish: 3, frosty_pelt: 1 }, output: 'meal_roast',  outputQty: 1, hpRestore: 4500,  xpGain: 3500, levelReq: 130 },
];

// ============= BREWING / ALCHEMY =============

export interface BrewingRecipe {
  id: string;
  name: string;
  emoji: string;
  ingredients: Record<string, number>;
  output: string;
  outputQty: number;
  effect: BrewingEffect;
  durationSec: number;     // how long the buff lasts
  xpGain: number;
  levelReq: number;
}

export interface BrewingEffect {
  kind: 'hp_pct' | 'mp_regen' | 'xp_boost' | 'drop_boost' | 'damage_boost';
  magnitude: number;       // e.g. 0.20 = +20%, or absolute HP for hp_pct
}

export const BREWING_RECIPES: BrewingRecipe[] = [
  { id: 'minor_hp_potion', name: 'Minor HP Potion', emoji: '🧪', ingredients: { wheat: 5, blop_petal: 1 }, output: 'potion_hp_minor', outputQty: 2, effect: { kind: 'hp_pct', magnitude: 0.30 }, durationSec: 0, xpGain: 80, levelReq: 1 },
  { id: 'mp_tonic',        name: 'MP Tonic',         emoji: '🟦', ingredients: { sunflower_seed: 3, blop_petal: 2 }, output: 'potion_mp_tonic', outputQty: 1, effect: { kind: 'mp_regen', magnitude: 1 }, durationSec: 300, xpGain: 200, levelReq: 15 },
  { id: 'xp_elixir',       name: 'XP Elixir',        emoji: '⚗️', ingredients: { mangrove_resin: 3, sparkling_pebble: 1 }, output: 'potion_xp_boost', outputQty: 1, effect: { kind: 'xp_boost', magnitude: 0.25 }, durationSec: 1800, xpGain: 800, levelReq: 75 },
  { id: 'drop_brew',       name: "Prospector's Brew", emoji: '🔮', ingredients: { mangrove_resin: 2, venomtail_ivy: 3 }, output: 'potion_drop_boost', outputQty: 1, effect: { kind: 'drop_boost', magnitude: 0.20 }, durationSec: 1800, xpGain: 900, levelReq: 90 },
  { id: 'wrath_potion',    name: 'Wrath Potion',     emoji: '🔥', ingredients: { venomtail_ivy: 4, serpent_fang: 1 }, output: 'potion_damage_boost', outputQty: 1, effect: { kind: 'damage_boost', magnitude: 0.15 }, durationSec: 600, xpGain: 1500, levelReq: 110 },
  { id: 'shadow_brew',     name: 'Shadow Brew',      emoji: '🌑', ingredients: { shadow_essence: 2, brakmar_silver: 1 }, output: 'potion_damage_boost', outputQty: 2, effect: { kind: 'damage_boost', magnitude: 0.20 }, durationSec: 900, xpGain: 4500, levelReq: 145 },
];

// ============= PROFESSION SYNERGIES (N11) =============

export interface ProfessionSynergyRule {
  /** Profession that triggers the bonus. */
  profession: 'farming' | 'mining' | 'lumberjack' | 'fishing' | 'cooking' | 'brewing';
  /** Profession that benefits. */
  benefits: 'farming' | 'mining' | 'lumberjack' | 'fishing' | 'cooking' | 'brewing' | 'crafting';
  /** Threshold level on `profession` for the bonus to kick in. */
  thresholdLevel: number;
  /** Bonus magnitude (0.05 = +5%). */
  bonus: number;
  /** What the bonus does. */
  bonusKind: 'xp' | 'speed' | 'yield';
  /** Player-facing description. */
  description: string;
}

export const PROFESSION_SYNERGIES: ProfessionSynergyRule[] = [
  { profession: 'lumberjack', benefits: 'crafting', thresholdLevel: 50, bonus: 0.05, bonusKind: 'xp',
    description: 'Lumberjack 50: +5% Crafting XP' },
  { profession: 'mining',     benefits: 'farming', thresholdLevel: 50, bonus: 0.05, bonusKind: 'yield',
    description: 'Mining 50: +5% Farming yield' },
  { profession: 'farming',    benefits: 'cooking', thresholdLevel: 30, bonus: 0.10, bonusKind: 'xp',
    description: 'Farming 30: +10% Cooking XP' },
  { profession: 'fishing',    benefits: 'cooking', thresholdLevel: 30, bonus: 0.10, bonusKind: 'xp',
    description: 'Fishing 30: +10% Cooking XP' },
  { profession: 'cooking',    benefits: 'brewing', thresholdLevel: 50, bonus: 0.05, bonusKind: 'speed',
    description: 'Cooking 50: -5% Brewing brew time' },
  { profession: 'brewing',    benefits: 'fishing', thresholdLevel: 50, bonus: 0.05, bonusKind: 'speed',
    description: 'Brewing 50: -5% Fishing duration' },
  { profession: 'lumberjack', benefits: 'mining', thresholdLevel: 75, bonus: 0.05, bonusKind: 'yield',
    description: 'Lumberjack 75: +5% Mining yield' },
  { profession: 'mining',     benefits: 'lumberjack', thresholdLevel: 75, bonus: 0.05, bonusKind: 'yield',
    description: 'Mining 75: +5% Lumberjack yield' },
];

/** Aggregate the active synergy bonuses for a given target profession. */
export const getActiveSynergyBonuses = (
  target: ProfessionSynergyRule['benefits'],
  professionLevels: Record<string, number>
): { xp: number; speed: number; yield: number; activeRules: ProfessionSynergyRule[] } => {
  const totals = { xp: 0, speed: 0, yield: 0 };
  const activeRules: ProfessionSynergyRule[] = [];
  for (const rule of PROFESSION_SYNERGIES) {
    if (rule.benefits !== target) continue;
    const lvl = professionLevels[rule.profession] || 0;
    if (lvl < rule.thresholdLevel) continue;
    totals[rule.bonusKind] += rule.bonus;
    activeRules.push(rule);
  }
  return { ...totals, activeRules };
};
