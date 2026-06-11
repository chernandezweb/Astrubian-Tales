// Spell Variants - once a spell hits its level cap, the player can fork it
// into one of two variant forms by spending Spell Shards. Each variant
// shifts the spell's identity (e.g. AoE vs lifesteal vs raw damage) without
// changing its slot in the rotation.
//
// Variants are stored as `Record<spellName, 'A' | 'B'>` on the character.
// Combat code applies the variant's modifiers when resolving the spell.

export type SpellVariantKey = 'A' | 'B';

export interface SpellVariantDef {
  key: SpellVariantKey;
  name: string;
  emoji: string;
  description: string;
  /** Multiplier applied to spell damage. 1.0 = no change. */
  damageMult: number;
  /** Lifesteal % (0..1) added to the spell's resolution. */
  lifestealAdd: number;
  /** AoE: deals % of damage as splash to a "phantom" extra target.
   *  We model this in the combat tick as bonus damage carry-over. */
  aoeSplashPct: number;
  /** Crit chance flat addition (0.10 = +10%). */
  critFlat: number;
}

export interface SpellVariantPair {
  spellName: string;
  shardCost: number;
  variants: Record<SpellVariantKey, SpellVariantDef>;
}

// Variant pairs are keyed by spell name. The cost ramps mildly with the spell's
// position in the class spellbook so endgame spell forks cost a little more.
// Spells without an entry simply don't have variants yet.
export const SPELL_VARIANTS: Record<string, SpellVariantPair> = {
  // ============ IOP ============
  "Iop's Wrath": {
    spellName: "Iop's Wrath",
    shardCost: 50,
    variants: {
      A: { key: 'A', name: 'Crushing Wrath', emoji: '💢', description: '+30% damage. Pure single-target devastation.', damageMult: 1.3, lifestealAdd: 0, aoeSplashPct: 0, critFlat: 0 },
      B: { key: 'B', name: 'Splintering Wrath', emoji: '💥', description: '20% AoE splash. Cleaves through ranks.', damageMult: 1.0, lifestealAdd: 0, aoeSplashPct: 0.20, critFlat: 0 },
    },
  },
  "Sword of Iop": {
    spellName: "Sword of Iop",
    shardCost: 75,
    variants: {
      A: { key: 'A', name: 'Vampiric Sword', emoji: '🩸', description: '+8% lifesteal on every hit.', damageMult: 1.0, lifestealAdd: 0.08, aoeSplashPct: 0, critFlat: 0 },
      B: { key: 'B', name: 'Razor Sword', emoji: '⚔️', description: '+15% crit chance, +10% damage.', damageMult: 1.10, lifestealAdd: 0, aoeSplashPct: 0, critFlat: 0.15 },
    },
  },
  // ============ CRA ============
  "Explosive Arrow": {
    spellName: "Explosive Arrow",
    shardCost: 50,
    variants: {
      A: { key: 'A', name: 'Pyroclastic Arrow', emoji: '🌋', description: '+30% damage. Concentrated firepower.', damageMult: 1.3, lifestealAdd: 0, aoeSplashPct: 0, critFlat: 0 },
      B: { key: 'B', name: 'Fragmentation Arrow', emoji: '🎇', description: '25% AoE splash.', damageMult: 1.0, lifestealAdd: 0, aoeSplashPct: 0.25, critFlat: 0 },
    },
  },
  "Burning Arrow": {
    spellName: "Burning Arrow",
    shardCost: 75,
    variants: {
      A: { key: 'A', name: 'Solar Arrow', emoji: '☀️', description: '+15% crit, +10% damage.', damageMult: 1.10, lifestealAdd: 0, aoeSplashPct: 0, critFlat: 0.15 },
      B: { key: 'B', name: 'Vampiric Arrow', emoji: '🩸', description: '+8% lifesteal.', damageMult: 1.0, lifestealAdd: 0.08, aoeSplashPct: 0, critFlat: 0 },
    },
  },
  // ============ ENIRIPSA ============
  "Healing Word": {
    spellName: "Healing Word",
    shardCost: 50,
    variants: {
      A: { key: 'A', name: 'Word of Vigor', emoji: '✨', description: '+30% damage on the punisher tick.', damageMult: 1.3, lifestealAdd: 0, aoeSplashPct: 0, critFlat: 0 },
      B: { key: 'B', name: 'Word of Mercy', emoji: '🕊️', description: '+12% lifesteal.', damageMult: 1.0, lifestealAdd: 0.12, aoeSplashPct: 0, critFlat: 0 },
    },
  },
  // ============ SACRIER ============
  "Punishment": {
    spellName: "Punishment",
    shardCost: 50,
    variants: {
      A: { key: 'A', name: 'Bloody Punishment', emoji: '🩸', description: '+12% lifesteal.', damageMult: 1.0, lifestealAdd: 0.12, aoeSplashPct: 0, critFlat: 0 },
      B: { key: 'B', name: 'Shattering Punishment', emoji: '💥', description: '+25% damage and 15% AoE splash.', damageMult: 1.25, lifestealAdd: 0, aoeSplashPct: 0.15, critFlat: 0 },
    },
  },
  // ============ ENUTROF ============
  "Pickaxe Throw": {
    spellName: "Pickaxe Throw",
    shardCost: 50,
    variants: {
      A: { key: 'A', name: 'Golden Pickaxe', emoji: '🪙', description: '+15% crit, +10% damage.', damageMult: 1.10, lifestealAdd: 0, aoeSplashPct: 0, critFlat: 0.15 },
      B: { key: 'B', name: 'Earthquake Pickaxe', emoji: '🌍', description: '20% AoE splash.', damageMult: 1.0, lifestealAdd: 0, aoeSplashPct: 0.20, critFlat: 0 },
    },
  },
};

/** Aggregate net stat modifiers from chosen variants for the player's spell list. */
export const aggregateSpellVariantBonus = (
  spellVariants: Record<string, SpellVariantKey>
): { extraDamagePct: number; extraLifestealPct: number; extraAoeSplashPct: number; extraCritFlat: number } => {
  let dmg = 0, life = 0, aoe = 0, crit = 0;
  for (const [spellName, variantKey] of Object.entries(spellVariants)) {
    const pair = SPELL_VARIANTS[spellName];
    if (!pair) continue;
    const v = pair.variants[variantKey];
    if (!v) continue;
    dmg += (v.damageMult - 1);
    life += v.lifestealAdd;
    aoe += v.aoeSplashPct;
    crit += v.critFlat;
  }
  return { extraDamagePct: dmg, extraLifestealPct: life, extraAoeSplashPct: aoe, extraCritFlat: crit };
};
