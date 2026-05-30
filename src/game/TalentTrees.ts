// Class talent trees - one tree per class, 20 nodes each, branching by tier.
// One talent point per character level (suggested). Talents stack with the
// existing prestige upgrades; they don't replace them.
//
// Pure data + helpers. UI lives in a future Mastery tab panel.

export type ClassId = 'iop' | 'cra' | 'eniripsa' | 'sacrier' | 'enutrof';

export type TalentEffectKey =
  | 'flatStrength' | 'flatIntelligence' | 'flatAgility' | 'flatChance' | 'flatWisdom'
  | 'maxHpPct' | 'damagePct' | 'critChancePct' | 'apFlat' | 'mpFlat'
  | 'spellDamagePct' | 'healPct' | 'lifestealPct' | 'dropChancePct'
  | 'kamasPct' | 'xpPct' | 'cooldownReductionPct' | 'pierceResistPct';

export interface TalentNode {
  id: string;
  name: string;
  tier: number;          // 1..5
  effects: Partial<Record<TalentEffectKey, number>>;
  prerequisites: string[]; // node IDs
  description: string;
}

export type TalentTree = TalentNode[];

const T = (
  id: string, tier: number, name: string,
  effects: Partial<Record<TalentEffectKey, number>>,
  description: string,
  prerequisites: string[] = []
): TalentNode => ({ id, tier, name, effects, prerequisites, description });

// ===================== IOP (damage burst) =====================
const IOP_TREE: TalentTree = [
  T('iop_t1_str_a', 1, 'Brute Force I', { flatStrength: 10 }, '+10 Strength'),
  T('iop_t1_str_b', 1, 'Brute Force II', { flatStrength: 15 }, '+15 Strength', ['iop_t1_str_a']),
  T('iop_t1_dmg', 1, 'Hammer Blow', { damagePct: 0.05 }, '+5% damage'),
  T('iop_t1_hp', 1, 'Battle Toughness', { maxHpPct: 0.05 }, '+5% Max HP'),

  T('iop_t2_crit', 2, 'Sharp Edge', { critChancePct: 0.05 }, '+5% crit chance', ['iop_t1_str_a']),
  T('iop_t2_burst', 2, 'Burst', { spellDamagePct: 0.10 }, '+10% spell damage', ['iop_t1_dmg']),
  T('iop_t2_hp_pct', 2, 'Iron Skin', { maxHpPct: 0.10 }, '+10% Max HP', ['iop_t1_hp']),
  T('iop_t2_kamas', 2, 'Loot Wargear', { kamasPct: 0.10 }, '+10% Kamas from kills'),

  T('iop_t3_ap', 3, 'Iop Stride', { apFlat: 1 }, '+1 AP', ['iop_t2_crit', 'iop_t2_burst']),
  T('iop_t3_xp', 3, 'Hardened Veteran', { xpPct: 0.10 }, '+10% Combat XP', ['iop_t2_hp_pct']),
  T('iop_t3_str', 3, 'Earthshaker', { flatStrength: 30 }, '+30 Strength', ['iop_t2_burst']),
  T('iop_t3_pierce', 3, 'Armor Piercing', { pierceResistPct: 0.10 }, 'Ignore 10% target resist', ['iop_t2_crit']),

  T('iop_t4_dmg', 4, 'Wrath Embodied', { damagePct: 0.15 }, '+15% damage', ['iop_t3_ap', 'iop_t3_str']),
  T('iop_t4_crit', 4, 'Lethal Edge', { critChancePct: 0.10 }, '+10% crit chance', ['iop_t3_pierce']),
  T('iop_t4_lifesteal', 4, 'Bloodthirst', { lifestealPct: 0.05 }, '5% lifesteal', ['iop_t3_str']),
  T('iop_t4_xp', 4, 'Glory Seeker', { xpPct: 0.20 }, '+20% Combat XP', ['iop_t3_xp']),

  T('iop_t5_capstone_dmg', 5, 'God of War', { damagePct: 0.30, flatStrength: 50 }, 'Capstone: +30% dmg, +50 Strength', ['iop_t4_dmg']),
  T('iop_t5_capstone_burst', 5, 'Battle Frenzy', { critChancePct: 0.15, spellDamagePct: 0.25 }, 'Capstone: +15% crit, +25% spell dmg', ['iop_t4_crit']),
  T('iop_t5_capstone_lifesteal', 5, 'Vampirism', { lifestealPct: 0.15, maxHpPct: 0.15 }, 'Capstone: +15% lifesteal, +15% Max HP', ['iop_t4_lifesteal']),
  T('iop_t5_capstone_econ', 5, 'Spoils of War', { kamasPct: 0.30, xpPct: 0.30 }, 'Capstone: +30% Kamas & XP', ['iop_t4_xp']),
];

// ===================== CRA (range / crit) =====================
const CRA_TREE: TalentTree = [
  T('cra_t1_agi_a', 1, 'Quick Shot I', { flatAgility: 10 }, '+10 Agility'),
  T('cra_t1_agi_b', 1, 'Quick Shot II', { flatAgility: 15 }, '+15 Agility', ['cra_t1_agi_a']),
  T('cra_t1_crit', 1, 'Eagle Eye', { critChancePct: 0.05 }, '+5% crit'),
  T('cra_t1_drop', 1, 'Hunter\'s Mark', { dropChancePct: 0.05 }, '+5% drop chance'),

  T('cra_t2_crit', 2, 'Lethal Aim', { critChancePct: 0.10 }, '+10% crit', ['cra_t1_crit']),
  T('cra_t2_dmg', 2, 'Powershot', { spellDamagePct: 0.10 }, '+10% spell damage', ['cra_t1_agi_a']),
  T('cra_t2_drop', 2, 'Sharp Eye', { dropChancePct: 0.10 }, '+10% drop chance', ['cra_t1_drop']),
  T('cra_t2_kamas', 2, 'Trophy Hunter', { kamasPct: 0.10 }, '+10% Kamas'),

  T('cra_t3_ap', 3, 'Steady Hand', { apFlat: 1 }, '+1 AP', ['cra_t2_crit', 'cra_t2_dmg']),
  T('cra_t3_mp', 3, 'Light Step', { mpFlat: 1 }, '+1 MP', ['cra_t1_agi_b']),
  T('cra_t3_xp', 3, 'Veteran Marksman', { xpPct: 0.10 }, '+10% XP', ['cra_t2_kamas']),
  T('cra_t3_pierce', 3, 'Armor Piercer', { pierceResistPct: 0.10 }, 'Ignore 10% resist', ['cra_t2_crit']),

  T('cra_t4_crit', 4, 'Headshot', { critChancePct: 0.15 }, '+15% crit', ['cra_t3_ap', 'cra_t3_pierce']),
  T('cra_t4_dmg', 4, 'Anatomy', { damagePct: 0.15 }, '+15% damage', ['cra_t3_ap']),
  T('cra_t4_drop', 4, 'Master Hunter', { dropChancePct: 0.20 }, '+20% drop chance', ['cra_t3_xp']),
  T('cra_t4_lifesteal', 4, 'Vital Strike', { lifestealPct: 0.05 }, '5% lifesteal', ['cra_t3_mp']),

  T('cra_t5_capstone_crit', 5, 'Apex Sniper', { critChancePct: 0.20, damagePct: 0.20 }, 'Capstone: +20% crit & +20% damage', ['cra_t4_crit']),
  T('cra_t5_capstone_drop', 5, 'Kingsblood', { dropChancePct: 0.40, kamasPct: 0.30 }, 'Capstone: +40% drop, +30% Kamas', ['cra_t4_drop']),
  T('cra_t5_capstone_burst', 5, 'Volley', { spellDamagePct: 0.30, apFlat: 1 }, 'Capstone: +30% spell dmg, +1 AP', ['cra_t4_dmg']),
  T('cra_t5_capstone_speed', 5, 'Wind Walker', { mpFlat: 1, flatAgility: 50 }, 'Capstone: +1 MP, +50 Agility', ['cra_t4_lifesteal']),
];

// ===================== ENIRIPSA (healing) =====================
const ENIRIPSA_TREE: TalentTree = [
  T('eni_t1_int', 1, 'Healing Words I', { flatIntelligence: 10 }, '+10 Intelligence'),
  T('eni_t1_int_b', 1, 'Healing Words II', { flatIntelligence: 15 }, '+15 Intelligence', ['eni_t1_int']),
  T('eni_t1_heal', 1, 'Soft Word', { healPct: 0.10 }, '+10% healing done'),
  T('eni_t1_hp', 1, 'Inner Peace', { maxHpPct: 0.05 }, '+5% Max HP'),

  T('eni_t2_heal', 2, 'Powerful Word', { healPct: 0.15 }, '+15% healing done', ['eni_t1_heal']),
  T('eni_t2_dmg', 2, 'Holy Spear', { spellDamagePct: 0.10 }, '+10% spell damage', ['eni_t1_int']),
  T('eni_t2_wis', 2, 'Wise Word', { flatWisdom: 15 }, '+15 Wisdom'),
  T('eni_t2_hp', 2, 'Fortified', { maxHpPct: 0.10 }, '+10% Max HP', ['eni_t1_hp']),

  T('eni_t3_ap', 3, 'Nimble Tongue', { apFlat: 1 }, '+1 AP', ['eni_t2_heal', 'eni_t2_dmg']),
  T('eni_t3_xp', 3, 'Patient Healer', { xpPct: 0.10 }, '+10% XP', ['eni_t2_wis']),
  T('eni_t3_int', 3, 'Sermon', { flatIntelligence: 30 }, '+30 Intelligence', ['eni_t2_dmg']),
  T('eni_t3_lifesteal', 3, 'Recovery', { lifestealPct: 0.05 }, '5% lifesteal', ['eni_t2_heal']),

  T('eni_t4_heal', 4, 'Final Word', { healPct: 0.30 }, '+30% healing done', ['eni_t3_ap', 'eni_t3_lifesteal']),
  T('eni_t4_dmg', 4, 'Wrathful Spear', { spellDamagePct: 0.20 }, '+20% spell damage', ['eni_t3_int']),
  T('eni_t4_kamas', 4, 'Tithed Wages', { kamasPct: 0.20 }, '+20% Kamas', ['eni_t3_xp']),
  T('eni_t4_dropxp', 4, 'Devoted Scholar', { dropChancePct: 0.10, xpPct: 0.10 }, '+10% drop & XP', ['eni_t3_xp']),

  T('eni_t5_capstone_heal', 5, 'Saint of Words', { healPct: 0.50, lifestealPct: 0.10 }, 'Capstone: +50% heal, +10% lifesteal', ['eni_t4_heal']),
  T('eni_t5_capstone_dmg', 5, 'Wrath of Eniripsa', { spellDamagePct: 0.40, flatIntelligence: 50 }, 'Capstone: +40% spell dmg, +50 Int', ['eni_t4_dmg']),
  T('eni_t5_capstone_xp', 5, 'Loremaster', { xpPct: 0.40, dropChancePct: 0.20 }, 'Capstone: +40% XP, +20% drop', ['eni_t4_dropxp']),
  T('eni_t5_capstone_econ', 5, 'Pulpit Profits', { kamasPct: 0.40, healPct: 0.20 }, 'Capstone: +40% Kamas, +20% heal', ['eni_t4_kamas']),
];

// ===================== SACRIER (berserker) =====================
const SACRIER_TREE: TalentTree = [
  T('sac_t1_str', 1, 'Vital Fury', { flatStrength: 10 }, '+10 Strength'),
  T('sac_t1_hp', 1, 'Iron Body', { maxHpPct: 0.10 }, '+10% Max HP'),
  T('sac_t1_lifesteal', 1, 'Bloodlust', { lifestealPct: 0.03 }, '3% lifesteal'),
  T('sac_t1_dmg', 1, 'Punishment', { damagePct: 0.05 }, '+5% damage'),

  T('sac_t2_lifesteal', 2, 'Ravenous', { lifestealPct: 0.07 }, '+7% lifesteal', ['sac_t1_lifesteal']),
  T('sac_t2_str', 2, 'Berserk', { flatStrength: 20 }, '+20 Strength', ['sac_t1_str']),
  T('sac_t2_hp', 2, 'Stalwart', { maxHpPct: 0.15 }, '+15% Max HP', ['sac_t1_hp']),
  T('sac_t2_dmg', 2, 'Fury', { damagePct: 0.10 }, '+10% damage', ['sac_t1_dmg']),

  T('sac_t3_ap', 3, 'Sacrificial Will', { apFlat: 1 }, '+1 AP', ['sac_t2_lifesteal', 'sac_t2_dmg']),
  T('sac_t3_str', 3, 'Cataclysm', { flatStrength: 40 }, '+40 Strength', ['sac_t2_str']),
  T('sac_t3_hp', 3, 'Unbreakable', { maxHpPct: 0.20 }, '+20% Max HP', ['sac_t2_hp']),
  T('sac_t3_xp', 3, 'Battle Hardened', { xpPct: 0.15 }, '+15% XP', ['sac_t2_dmg']),

  T('sac_t4_lifesteal', 4, 'Vampire', { lifestealPct: 0.15 }, '+15% lifesteal', ['sac_t3_ap']),
  T('sac_t4_dmg', 4, 'Demonic Fury', { damagePct: 0.20 }, '+20% damage', ['sac_t3_str']),
  T('sac_t4_hp', 4, 'Titan', { maxHpPct: 0.30 }, '+30% Max HP', ['sac_t3_hp']),
  T('sac_t4_kamas', 4, 'Rampage Reward', { kamasPct: 0.20, xpPct: 0.10 }, '+20% Kamas, +10% XP', ['sac_t3_xp']),

  T('sac_t5_capstone_lifesteal', 5, 'Bloodfeast', { lifestealPct: 0.30, flatStrength: 50 }, 'Capstone: +30% lifesteal, +50 Str', ['sac_t4_lifesteal']),
  T('sac_t5_capstone_hp', 5, 'Living Fortress', { maxHpPct: 0.50 }, 'Capstone: +50% Max HP', ['sac_t4_hp']),
  T('sac_t5_capstone_dmg', 5, 'Annihilator', { damagePct: 0.40 }, 'Capstone: +40% damage', ['sac_t4_dmg']),
  T('sac_t5_capstone_econ', 5, 'War Tithe', { kamasPct: 0.40, xpPct: 0.30 }, 'Capstone: +40% Kamas, +30% XP', ['sac_t4_kamas']),
];

// ===================== ENUTROF (greed / prospecting) =====================
const ENUTROF_TREE: TalentTree = [
  T('enu_t1_chance', 1, 'Lucky Coin', { flatChance: 10 }, '+10 Chance'),
  T('enu_t1_drop', 1, 'Prospector', { dropChancePct: 0.05 }, '+5% drop chance'),
  T('enu_t1_kamas', 1, 'Pickpocket', { kamasPct: 0.10 }, '+10% Kamas'),
  T('enu_t1_wis', 1, 'Old Sage', { flatWisdom: 10 }, '+10 Wisdom'),

  T('enu_t2_drop', 2, 'Treasure Sense', { dropChancePct: 0.10 }, '+10% drop chance', ['enu_t1_drop']),
  T('enu_t2_kamas', 2, 'Greedy Hands', { kamasPct: 0.20 }, '+20% Kamas', ['enu_t1_kamas']),
  T('enu_t2_chance', 2, 'Dorado Dream', { flatChance: 25 }, '+25 Chance', ['enu_t1_chance']),
  T('enu_t2_xp', 2, 'Old Wisdom', { xpPct: 0.10 }, '+10% XP', ['enu_t1_wis']),

  T('enu_t3_drop', 3, 'Dousing Rod', { dropChancePct: 0.20 }, '+20% drop chance', ['enu_t2_drop']),
  T('enu_t3_kamas', 3, 'Mound of Gold', { kamasPct: 0.30 }, '+30% Kamas', ['enu_t2_kamas']),
  T('enu_t3_ap', 3, 'Old Bones, Quick Shovel', { apFlat: 1 }, '+1 AP', ['enu_t2_chance']),
  T('enu_t3_xp', 3, 'Veteran Digger', { xpPct: 0.15 }, '+15% XP', ['enu_t2_xp']),

  T('enu_t4_drop', 4, 'Treasure Mage', { dropChancePct: 0.30 }, '+30% drop chance', ['enu_t3_drop']),
  T('enu_t4_chance', 4, 'Eldorado', { flatChance: 50 }, '+50 Chance', ['enu_t3_ap']),
  T('enu_t4_dmg', 4, 'Greed Sting', { spellDamagePct: 0.15 }, '+15% spell damage', ['enu_t3_kamas']),
  T('enu_t4_xp', 4, 'Sage of the Mines', { xpPct: 0.25 }, '+25% XP', ['enu_t3_xp']),

  T('enu_t5_capstone_drop', 5, 'King Midas', { dropChancePct: 0.50, kamasPct: 0.30 }, 'Capstone: +50% drop, +30% Kamas', ['enu_t4_drop']),
  T('enu_t5_capstone_kamas', 5, 'Liquid Gold', { kamasPct: 0.60, dropChancePct: 0.20 }, 'Capstone: +60% Kamas, +20% drop', ['enu_t4_chance']),
  T('enu_t5_capstone_dmg', 5, 'Greed Incarnate', { spellDamagePct: 0.30, flatChance: 50 }, 'Capstone: +30% spell dmg, +50 Chance', ['enu_t4_dmg']),
  T('enu_t5_capstone_xp', 5, 'Library of Aurum', { xpPct: 0.50 }, 'Capstone: +50% XP', ['enu_t4_xp']),
];

export const TALENT_TREES: Record<ClassId, TalentTree> = {
  iop: IOP_TREE,
  cra: CRA_TREE,
  eniripsa: ENIRIPSA_TREE,
  sacrier: SACRIER_TREE,
  enutrof: ENUTROF_TREE,
};

/** How many talent points the player has at a given level + prestige.
 *  Suggested: 1 per level past 5, +5 per prestige. */
export function totalTalentPointsAt(level: number, prestige: number): number {
  return Math.max(0, level - 5) + prestige * 5;
}

/** Are the prerequisites of a node satisfied by the unlocked set? */
export function canUnlockTalent(
  classId: ClassId,
  nodeId: string,
  unlocked: Set<string>
): boolean {
  const tree = TALENT_TREES[classId];
  const node = tree.find(n => n.id === nodeId);
  if (!node) return false;
  return node.prerequisites.every(p => unlocked.has(p));
}

/** Aggregate the effects of all unlocked talents into a single bonuses object. */
export function aggregateTalentEffects(
  classId: ClassId,
  unlocked: Set<string>
): Partial<Record<TalentEffectKey, number>> {
  const tree = TALENT_TREES[classId];
  const totals: Partial<Record<TalentEffectKey, number>> = {};
  for (const node of tree) {
    if (!unlocked.has(node.id)) continue;
    for (const [k, v] of Object.entries(node.effects)) {
      const key = k as TalentEffectKey;
      totals[key] = (totals[key] || 0) + (v as number);
    }
  }
  return totals;
}
