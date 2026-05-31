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
  tier: number;          // 1..8
  effects: Partial<Record<TalentEffectKey, number>>;
  prerequisites: string[]; // node IDs
  description: string;
  minPrestige?: number;  // optional prestige requirement (T6=1, T7=3, T8=5)
}

export type TalentTree = TalentNode[];

const T = (
  id: string, tier: number, name: string,
  effects: Partial<Record<TalentEffectKey, number>>,
  description: string,
  prerequisites: string[] = [],
  minPrestige?: number,
): TalentNode => ({ id, tier, name, effects, prerequisites, description, minPrestige });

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

  // ----- Tier 6 (Prestige >= 1) -----
  T('iop_t6_str', 6, 'War Banner', { flatStrength: 60, damagePct: 0.10 }, '+60 Strength, +10% damage', ['iop_t5_capstone_dmg'], 1),
  T('iop_t6_crit', 6, 'Killing Edge', { critChancePct: 0.15, pierceResistPct: 0.10 }, '+15% crit, ignore 10% resist', ['iop_t5_capstone_burst'], 1),
  T('iop_t6_hp', 6, 'Warrior\'s Heart', { maxHpPct: 0.20, lifestealPct: 0.05 }, '+20% Max HP, +5% lifesteal', ['iop_t5_capstone_lifesteal'], 1),
  T('iop_t6_econ', 6, 'Plunderer', { kamasPct: 0.25, dropChancePct: 0.10 }, '+25% Kamas, +10% drops', ['iop_t5_capstone_econ'], 1),

  // ----- Tier 7 (Prestige >= 3) -----
  T('iop_t7_dmg', 7, 'World Breaker', { damagePct: 0.30, apFlat: 1 }, '+30% damage, +1 AP', ['iop_t6_str', 'iop_t6_crit'], 3),
  T('iop_t7_lifesteal', 7, 'Crimson Bond', { lifestealPct: 0.20, maxHpPct: 0.20 }, '+20% lifesteal, +20% Max HP', ['iop_t6_hp'], 3),
  T('iop_t7_xp', 7, 'Mythic Conqueror', { xpPct: 0.40, kamasPct: 0.30 }, '+40% XP, +30% Kamas', ['iop_t6_econ'], 3),
  T('iop_t7_pierce', 7, 'Soulrend', { pierceResistPct: 0.20, critChancePct: 0.10 }, 'Ignore 20% resist, +10% crit', ['iop_t6_crit'], 3),

  // ----- Tier 8 (Prestige >= 5) MYTHIC -----
  T('iop_t8_mythic_dmg', 8, '⚡ Avatar of War', { damagePct: 0.50, flatStrength: 100, critChancePct: 0.10 }, 'MYTHIC: +50% dmg, +100 Strength, +10% crit', ['iop_t7_dmg'], 5),
  T('iop_t8_mythic_drain', 8, '🩸 Eternal Hunger', { lifestealPct: 0.35, maxHpPct: 0.30 }, 'MYTHIC: +35% lifesteal, +30% Max HP', ['iop_t7_lifesteal'], 5),
  T('iop_t8_mythic_legend', 8, '👑 Living Legend', { xpPct: 0.75, kamasPct: 0.50, dropChancePct: 0.20 }, 'MYTHIC: +75% XP, +50% Kamas, +20% drops', ['iop_t7_xp'], 5),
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

  // ----- Tier 6 (Prestige >= 1) -----
  T('cra_t6_crit', 6, 'Hawk Eye', { critChancePct: 0.20, damagePct: 0.10 }, '+20% crit, +10% damage', ['cra_t5_capstone_crit'], 1),
  T('cra_t6_drop', 6, 'Loot Hunter', { dropChancePct: 0.30, kamasPct: 0.20 }, '+30% drops, +20% Kamas', ['cra_t5_capstone_drop'], 1),
  T('cra_t6_burst', 6, 'Triple Shot', { spellDamagePct: 0.25, apFlat: 1 }, '+25% spell dmg, +1 AP', ['cra_t5_capstone_burst'], 1),
  T('cra_t6_speed', 6, 'Phantom Step', { mpFlat: 1, flatAgility: 60 }, '+1 MP, +60 Agility', ['cra_t5_capstone_speed'], 1),

  // ----- Tier 7 (Prestige >= 3) -----
  T('cra_t7_pierce', 7, 'Heaven\'s Arrow', { pierceResistPct: 0.25, critChancePct: 0.10 }, 'Ignore 25% resist, +10% crit', ['cra_t6_crit'], 3),
  T('cra_t7_drop', 7, 'Treasure Vault', { dropChancePct: 0.40, kamasPct: 0.30 }, '+40% drops, +30% Kamas', ['cra_t6_drop'], 3),
  T('cra_t7_dmg', 7, 'Storm of Arrows', { spellDamagePct: 0.35, damagePct: 0.20 }, '+35% spell dmg, +20% damage', ['cra_t6_burst'], 3),
  T('cra_t7_xp', 7, 'Forest Guide', { xpPct: 0.40, mpFlat: 1 }, '+40% XP, +1 MP', ['cra_t6_speed'], 3),

  // ----- Tier 8 (Prestige >= 5) MYTHIC -----
  T('cra_t8_mythic_apex', 8, '🏹 Apex Predator', { critChancePct: 0.30, damagePct: 0.40, flatAgility: 100 }, 'MYTHIC: +30% crit, +40% dmg, +100 Agi', ['cra_t7_pierce', 'cra_t7_dmg'], 5),
  T('cra_t8_mythic_loot', 8, '💰 Kingmaker', { dropChancePct: 0.60, kamasPct: 0.60 }, 'MYTHIC: +60% drops, +60% Kamas', ['cra_t7_drop'], 5),
  T('cra_t8_mythic_wind', 8, '🌪️ Cyclone', { mpFlat: 2, apFlat: 1, xpPct: 0.50 }, 'MYTHIC: +2 MP, +1 AP, +50% XP', ['cra_t7_xp'], 5),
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

  // ----- Tier 6 (Prestige >= 1) -----
  T('eni_t6_heal', 6, 'Word of Mercy', { healPct: 0.30, lifestealPct: 0.05 }, '+30% heal, +5% lifesteal', ['eni_t5_capstone_heal'], 1),
  T('eni_t6_dmg', 6, 'Smite', { spellDamagePct: 0.25, flatIntelligence: 40 }, '+25% spell dmg, +40 Int', ['eni_t5_capstone_dmg'], 1),
  T('eni_t6_xp', 6, 'Sage', { xpPct: 0.30, dropChancePct: 0.15 }, '+30% XP, +15% drops', ['eni_t5_capstone_xp'], 1),
  T('eni_t6_econ', 6, 'Tithed Word', { kamasPct: 0.30, healPct: 0.10 }, '+30% Kamas, +10% heal', ['eni_t5_capstone_econ'], 1),

  // ----- Tier 7 (Prestige >= 3) -----
  T('eni_t7_heal', 7, 'Divine Word', { healPct: 0.50, maxHpPct: 0.20 }, '+50% heal, +20% Max HP', ['eni_t6_heal'], 3),
  T('eni_t7_dmg', 7, 'Holy Inferno', { spellDamagePct: 0.40, flatIntelligence: 60 }, '+40% spell dmg, +60 Int', ['eni_t6_dmg'], 3),
  T('eni_t7_kamas', 7, 'Cathedral Fund', { kamasPct: 0.40, dropChancePct: 0.20 }, '+40% Kamas, +20% drops', ['eni_t6_econ', 'eni_t6_xp'], 3),
  T('eni_t7_ap', 7, 'Whisper of Time', { apFlat: 1, mpFlat: 1 }, '+1 AP, +1 MP', ['eni_t6_heal'], 3),

  // ----- Tier 8 (Prestige >= 5) MYTHIC -----
  T('eni_t8_mythic_saint', 8, '✨ Living Saint', { healPct: 0.80, maxHpPct: 0.30, lifestealPct: 0.20 }, 'MYTHIC: +80% heal, +30% Max HP, +20% lifesteal', ['eni_t7_heal'], 5),
  T('eni_t8_mythic_wrath', 8, '🔥 Voice of God', { spellDamagePct: 0.60, flatIntelligence: 100, critChancePct: 0.15 }, 'MYTHIC: +60% spell dmg, +100 Int, +15% crit', ['eni_t7_dmg'], 5),
  T('eni_t8_mythic_oracle', 8, '📚 Oracle', { xpPct: 0.75, kamasPct: 0.50, dropChancePct: 0.30 }, 'MYTHIC: +75% XP, +50% Kamas, +30% drops', ['eni_t7_kamas'], 5),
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

  // ----- Tier 6 (Prestige >= 1) -----
  T('sac_t6_lifesteal', 6, 'Sanguine Pact', { lifestealPct: 0.15, flatStrength: 40 }, '+15% lifesteal, +40 Strength', ['sac_t5_capstone_lifesteal'], 1),
  T('sac_t6_hp', 6, 'Mountain', { maxHpPct: 0.25, damagePct: 0.05 }, '+25% Max HP, +5% damage', ['sac_t5_capstone_hp'], 1),
  T('sac_t6_dmg', 6, 'Berserk Roar', { damagePct: 0.25, critChancePct: 0.05 }, '+25% damage, +5% crit', ['sac_t5_capstone_dmg'], 1),
  T('sac_t6_econ', 6, 'Reaper\'s Tax', { kamasPct: 0.30, dropChancePct: 0.10 }, '+30% Kamas, +10% drops', ['sac_t5_capstone_econ'], 1),

  // ----- Tier 7 (Prestige >= 3) -----
  T('sac_t7_lifesteal', 7, 'Eternal Bloodbond', { lifestealPct: 0.25, maxHpPct: 0.20 }, '+25% lifesteal, +20% Max HP', ['sac_t6_lifesteal'], 3),
  T('sac_t7_hp', 7, 'Bulwark', { maxHpPct: 0.35, pierceResistPct: 0.10 }, '+35% Max HP, ignore 10% resist', ['sac_t6_hp'], 3),
  T('sac_t7_dmg', 7, 'Demon Form', { damagePct: 0.35, critChancePct: 0.10 }, '+35% damage, +10% crit', ['sac_t6_dmg'], 3),
  T('sac_t7_xp', 7, 'War Veteran', { xpPct: 0.40, kamasPct: 0.20 }, '+40% XP, +20% Kamas', ['sac_t6_econ'], 3),

  // ----- Tier 8 (Prestige >= 5) MYTHIC -----
  T('sac_t8_mythic_blood', 8, '🩸 Lord of Blood', { lifestealPct: 0.40, flatStrength: 80, maxHpPct: 0.20 }, 'MYTHIC: +40% lifesteal, +80 Str, +20% Max HP', ['sac_t7_lifesteal'], 5),
  T('sac_t8_mythic_titan', 8, '🛡️ Immortal Titan', { maxHpPct: 0.60, damagePct: 0.20 }, 'MYTHIC: +60% Max HP, +20% damage', ['sac_t7_hp'], 5),
  T('sac_t8_mythic_demon', 8, '👹 Avatar of Sacrier', { damagePct: 0.50, critChancePct: 0.20, flatStrength: 100 }, 'MYTHIC: +50% damage, +20% crit, +100 Str', ['sac_t7_dmg'], 5),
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

  // ----- Tier 6 (Prestige >= 1) -----
  T('enu_t6_drop', 6, 'Eldritch Compass', { dropChancePct: 0.30, flatChance: 30 }, '+30% drops, +30 Chance', ['enu_t5_capstone_drop'], 1),
  T('enu_t6_kamas', 6, 'Dragon\'s Hoard', { kamasPct: 0.40, dropChancePct: 0.10 }, '+40% Kamas, +10% drops', ['enu_t5_capstone_kamas'], 1),
  T('enu_t6_dmg', 6, 'Coin Blast', { spellDamagePct: 0.20, flatChance: 40 }, '+20% spell dmg, +40 Chance', ['enu_t5_capstone_dmg'], 1),
  T('enu_t6_xp', 6, 'Antique Collector', { xpPct: 0.30, kamasPct: 0.20 }, '+30% XP, +20% Kamas', ['enu_t5_capstone_xp'], 1),

  // ----- Tier 7 (Prestige >= 3) -----
  T('enu_t7_drop', 7, 'Treasure Magnet', { dropChancePct: 0.50, kamasPct: 0.20 }, '+50% drops, +20% Kamas', ['enu_t6_drop'], 3),
  T('enu_t7_kamas', 7, 'Vault Lord', { kamasPct: 0.60, dropChancePct: 0.20 }, '+60% Kamas, +20% drops', ['enu_t6_kamas'], 3),
  T('enu_t7_dmg', 7, 'Aurum Beam', { spellDamagePct: 0.40, flatChance: 60 }, '+40% spell dmg, +60 Chance', ['enu_t6_dmg'], 3),
  T('enu_t7_xp', 7, 'Cosmic Scholar', { xpPct: 0.50, dropChancePct: 0.20 }, '+50% XP, +20% drops', ['enu_t6_xp'], 3),

  // ----- Tier 8 (Prestige >= 5) MYTHIC -----
  T('enu_t8_mythic_midas', 8, '👑 Eternal Midas', { dropChancePct: 0.80, kamasPct: 0.50, flatChance: 100 }, 'MYTHIC: +80% drops, +50% Kamas, +100 Chance', ['enu_t7_drop'], 5),
  T('enu_t8_mythic_dragon', 8, '🐉 Goldwyrm', { kamasPct: 1.00, dropChancePct: 0.30 }, 'MYTHIC: +100% Kamas, +30% drops', ['enu_t7_kamas'], 5),
  T('enu_t8_mythic_aurum', 8, '✨ Avatar of Aurum', { spellDamagePct: 0.60, xpPct: 0.50, flatChance: 100 }, 'MYTHIC: +60% spell dmg, +50% XP, +100 Chance', ['enu_t7_dmg', 'enu_t7_xp'], 5),
];

export const TALENT_TREES: Record<ClassId, TalentTree> = {
  iop: IOP_TREE,
  cra: CRA_TREE,
  eniripsa: ENIRIPSA_TREE,
  sacrier: SACRIER_TREE,
  enutrof: ENUTROF_TREE,
};

/** How many talent points the player has at a given level + prestige.
 *  Formula: 1 point per 3 levels past 5, +4 per prestige, capped at 31 (full tree).
 *  Examples:
 *   - lvl 47 prestige 0  → 14 points (forces real choices among 20 T1-T5 nodes)
 *   - lvl 65 prestige 0  → 20 points (can fill T1-T5 if all are taken)
 *   - lvl 100 prestige 5 → 31 points (can fill the entire 31-node tree)
 */
export function totalTalentPointsAt(level: number, prestige: number): number {
  const earned = Math.floor(Math.max(0, level - 5) / 3) + prestige * 4;
  return Math.min(31, earned);
}

/** Are the prerequisites + prestige requirement of a node satisfied? */
export function canUnlockTalent(
  classId: ClassId,
  nodeId: string,
  unlocked: Set<string>,
  prestige: number = 0,
): boolean {
  const tree = TALENT_TREES[classId];
  const node = tree.find(n => n.id === nodeId);
  if (!node) return false;
  if (node.minPrestige && prestige < node.minPrestige) return false;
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
