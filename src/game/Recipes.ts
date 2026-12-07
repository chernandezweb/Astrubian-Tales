// Craftable item recipes.
import type { EquipmentItem } from './types';

export const RECIPES: EquipmentItem[] = [
  {
    id: 'adventurer_hat',
    name: 'Adventurer Hat',
    slot: 'hat',
    rarity: 'common',
    stats: { hp: 10, wisdom: 3, strength: 3, intelligence: 3, agility: 3, chance: 3 },
    cost: { wheat: 15, wood: 5 },
    setName: 'adventurer_set'
  },
  {
    id: 'gobball_headgear',
    name: 'Gobball Headgear',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 30, strength: 15 },
    cost: { gobball_leather: 20, wood: 15 },
    setName: 'gobball_set'
  },
  {
    id: 'toady_hat',
    name: 'Toady Hat',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 35, agility: 10 },
    cost: { tofu_feather: 30, sunflower_seed: 10 },
    setName: 'tofu_set'
  },
  {
    id: 'tofu_cloak',
    name: 'Tofu Cloak',
    slot: 'cloak',
    rarity: 'common',
    stats: { hp: 20, agility: 4, mp: 1 },
    cost: { tofu_feather: 15, wheat: 10 },
    setName: 'tofu_set'
  },
  {
    id: 'gobball_cape',
    name: 'Gobball Cloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 20, strength: 10 },
    cost: { gobball_leather: 18, iron: 5 },
    setName: 'gobball_set'
  },
  {
    id: 'mad_tofu_cloak',
    name: 'Mad Tofu Cloak',
    slot: 'cloak',
    rarity: 'legendary',
    stats: { hp: 30, agility: 18, mp: 1 },
    cost: { tofu_feather: 60, iron: 15 }
  },
  {
    id: 'iop_wooden_sword',
    name: "Iop's Practice Sword",
    slot: 'weapon',
    rarity: 'common',
    stats: { strength: 5, damage: 4 },
    cost: { wood: 15, iron: 2 }
  },
  {
    id: 'cra_wooden_bow',
    name: "Cra's Hunting Bow",
    slot: 'weapon',
    rarity: 'common',
    stats: { agility: 5, critChance: 0.05 },
    cost: { wood: 15, sunflower_seed: 5 }
  },
  {
    id: 'eniripsa_wand',
    name: 'Healer Wand',
    slot: 'weapon',
    rarity: 'common',
    stats: { intelligence: 6, hp: 15 },
    cost: { wood: 10, sunflower_seed: 10 }
  },
  {
    id: 'royal_gobball_sword',
    name: 'Royal Gobball Sword',
    slot: 'weapon',
    rarity: 'legendary',
    stats: { hp: 80, strength: 16, damage: 14, ap: 1 },
    cost: { royal_horn: 4, gobball_leather: 35, iron: 20 }
  },
  {
    id: 'crackler_blade',
    name: 'Crackler Stone Blade',
    slot: 'weapon',
    rarity: 'epic',
    stats: { hp: 50, strength: 35, wisdom: 10 },
    cost: { iron: 40, wood: 30 }
  },
  {
    id: 'ring_brave',
    name: 'Ring of the Brave',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 25, wisdom: 6 },
    cost: { iron: 15, sunflower_seed: 15 }
  },
  {
    id: 'amulet_luck',
    name: 'Amulet of Luck',
    slot: 'amulet',
    rarity: 'rare',
    stats: { hp: 20, wisdom: 10 },
    cost: { iron: 12, wheat: 20 }
  },
  {
    id: 'crackler_amulet',
    name: 'Royal Crackler Amulet',
    slot: 'amulet',
    rarity: 'epic',
    stats: { hp: 80, wisdom: 15 },
    cost: { royal_horn: 5, iron: 30 }
  },
  {
    id: 'dark_vlad_cape',
    name: 'Dark Vlad Cape',
    slot: 'cloak',
    rarity: 'legendary',
    stats: { hp: 120, strength: 20, agility: 20, wisdom: 15 },
    cost: { royal_horn: 10, sunflower_seed: 50, gobball_leather: 50 }
  },
  {
    id: 'boots_speed',
    name: 'Boots of Speed',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 40, mp: 1, agility: 5 },
    cost: { gobball_leather: 22, tofu_feather: 25 }
  },
  {
    id: 'bread',
    name: 'Astrubian Bread',
    slot: 'food',
    rarity: 'common',
    stats: {},
    consumableEffect: 'Heals 35% Max HP',
    cost: { wheat: 10 }
  },
  {
    id: 'gudgeon_soup',
    name: 'Astrubian Gudgeon Soup',
    slot: 'food',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Heals 45% Max HP',
    cost: { fish: 5, wheat: 5 }
  },
  {
    id: 'fried_gudgeon',
    name: 'Fried Gudgeon',
    slot: 'food',
    rarity: 'common',
    stats: {},
    consumableEffect: 'Heals 25% Max HP',
    cost: { fish: 3 }
  },
  {
    id: 'tofu_omelette',
    name: 'Tofu Omelette',
    slot: 'food',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Heals 55% Max HP',
    cost: { tofu_feather: 5, wheat: 8 }
  },
  {
    id: 'prespic_bristle_stew',
    name: 'Prespic Bristle Stew',
    slot: 'food',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Heals 65% Max HP & +5% damage on your next fight',
    cost: { prespic_bristle: 8, fish: 4, wheat: 6 }
  },
  {
    id: 'fish_scale_ring',
    name: 'Gudgeon Scale Ring',
    slot: 'ring',
    rarity: 'rare',
    stats: { chance: 8, wisdom: 3 },
    cost: { fish: 12, iron: 5 }
  },
  {
    id: 'gobball_dungeon_key',
    name: 'Gobball Dungeon Key',
    slot: 'key',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Opens the Gobball Dungeon',
    cost: { gobball_leather: 15, tofu_feather: 10 }
  },
  {
    id: 'tofu_dungeon_key',
    name: 'Tofu Dungeon Key',
    slot: 'key',
    rarity: 'common',
    stats: {},
    consumableEffect: 'Opens the Tofu Dungeon',
    cost: { tofu_feather: 12, wheat: 8 }
  },
  {
    id: 'prespic_dungeon_key',
    name: 'Prespic Dungeon Key',
    slot: 'key',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Opens the Prespic Thicket Dungeon',
    cost: { prespic_bristle: 20, gobball_leather: 5 }
  },
  {
    id: 'crackler_dungeon_key',
    name: 'Crackler Dungeon Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Opens the Crackler Dungeon',
    cost: { iron: 25, wood: 10 }
  },
  {
    id: 'cawwot_dofus',
    name: 'Cawwot Dofus',
    slot: 'dofus',
    rarity: 'rare',
    stats: { wisdom: 20 },
    cost: { sunflower_seed: 9999 }
  },
  {
    id: 'turquoise_dofus',
    name: 'Turquoise Dofus',
    slot: 'dofus',
    rarity: 'epic',
    stats: { critChance: 0.10 },
    cost: { wheat: 9999 }
  },
  {
    id: 'crimson_dofus',
    name: 'Crimson Dofus',
    slot: 'dofus',
    rarity: 'legendary',
    stats: { strength: 25, damage: 5 },
    cost: { iron: 9999 }
  },
  {
    id: 'emerald_dofus',
    name: 'Emerald Dofus',
    slot: 'dofus',
    rarity: 'legendary',
    stats: { hp: 100 },
    cost: { royal_horn: 9999 }
  },
  {
    id: 'moon_dungeon_key',
    name: 'Moon Canopy Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Opens the Moon Canopy Dungeon',
    cost: { coconut: 15, wood: 20 }
  },
  {
    id: 'bouftou_dungeon_key',
    name: 'Gobball Pastures Key',
    slot: 'key',
    rarity: 'common',
    stats: {},
    consumableEffect: 'Opens the Gobball Pastures Dungeon',
    cost: { gobball_leather: 15, wheat: 5 }
  },
  {
    id: 'bwork_dungeon_key',
    name: 'Bwork Stronghold Key',
    slot: 'key',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Opens the Bwork Stronghold',
    cost: { bwork_tooth: 15, iron: 10 }
  },
  {
    id: 'kimbo_dungeon_key',
    name: 'Kimbo Pagoda Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Opens the Kimbo Pagoda',
    cost: { kimbo_fur: 5, wood: 20 }
  },
  {
    id: 'kitsou_dungeon_key',
    name: 'Kitsou Shrine Key',
    slot: 'key',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Opens the Kitsou Nakatomi Shrine',
    cost: { tanuki_pelt: 12, pandala_silk: 8 }
  },
  {
    id: 'dragon_pig_dungeon_key',
    name: 'Dragon Pig Sanctuary Key',
    slot: 'key',
    rarity: 'legendary',
    stats: {},
    consumableEffect: 'Opens the Dragon Pig Sanctuary',
    cost: { tanuki_pelt: 15, pandala_silk: 10, iron: 10 }
  },
  {
    id: 'srambad_portal_key',
    name: 'Srambad Portal Key',
    slot: 'key',
    rarity: 'legendary',
    stats: {},
    consumableEffect: 'Opens the Srambad shadow dimension',
    cost: { dimensional_shard: 50, iron: 25 }
  },
  {
    id: 'enutrosor_portal_key',
    name: 'Enutrosor Portal Key',
    slot: 'key',
    rarity: 'legendary',
    stats: {},
    consumableEffect: 'Opens the Enutrosor greed dimension',
    cost: { dimensional_shard: 50, wheat: 50 }
  },
  {
    id: 'xelorium_portal_key',
    name: 'Xelorium Portal Key',
    slot: 'key',
    rarity: 'legendary',
    stats: {},
    consumableEffect: 'Opens the Xelorium time dimension',
    cost: { dimensional_shard: 50, wood: 30 }
  },
  {
    id: 'ecaflipus_portal_key',
    name: 'Ecaflipus Portal Key',
    slot: 'key',
    rarity: 'legendary',
    stats: {},
    consumableEffect: 'Opens the Ecaflipus fortune dimension',
    cost: { dimensional_shard: 50, fish: 30 }
  },
  {
    id: 'inglorium_portal_key',
    name: 'Inglorium Portal Key',
    slot: 'key',
    rarity: 'legendary',
    stats: {},
    consumableEffect: 'Opens the Inglorium light dimension',
    cost: { dimensional_shard: 50, sunflower_seed: 30 }
  },
  {
    id: 'brutas_portal_key',
    name: 'Brutas Portal Key',
    slot: 'key',
    rarity: 'legendary',
    stats: {},
    consumableEffect: 'Opens the Brutas wrath dimension',
    cost: { dimensional_shard: 50, iron: 40 }
  },
  {
    id: 'frigost_dungeon_key',
    name: 'Frigost Castle Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: "Opens Count Harebourg's Castle",
    cost: { glacial_shard: 15, iron: 30 }
  },
  {
    id: 'kralamoure_dungeon_key',
    name: 'Kralamoure Abyssal Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Opens the Kralamoure Abyssal Pit',
    cost: { kralove_scale: 8, iron: 20 }
  },
  {
    id: 'minotoror_dungeon_key',
    name: 'Minotoror Labyrinth Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Opens the Minotoror Labyrinth',
    cost: { coconut: 20, wood: 30 }
  },
  {
    id: 'wa_wabbit_dungeon_key',
    name: 'Wa Wabbit Castle Key',
    slot: 'key',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Opens the Wa Wabbit Castle',
    cost: { sunflower_seed: 50, wheat: 50 }
  },
  {
    id: 'brakmar_dungeon_key',
    name: 'Brakmar Shadow Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Opens the Brakmar Shadow Palace',
    cost: { brakmar_silver: 15, iron: 30 }
  },
  {
    id: 'bonta_dungeon_key',
    name: 'Bonta Sky Temple Key',
    slot: 'key',
    rarity: 'epic',
    stats: {},
    consumableEffect: 'Opens the Bonta Sky Temple',
    cost: { bonta_gold: 15, iron: 30 }
  },
  {
    id: 'frigost_pass_key',
    name: 'Frigost Pass Key',
    slot: 'key',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Opens the Frigost Pass gate',
    cost: { iron: 20, wood: 20 }
  },
  {
    id: 'blop_ring',
    name: 'Blop Ring',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 45, intelligence: 8 },
    cost: { blop_petal: 15, fish: 10 }
  },
  {
    id: 'kaniger_boots',
    name: 'Kaniger Leather Boots',
    slot: 'boots',
    rarity: 'rare',
    stats: { hp: 75, strength: 10 },
    cost: { kaniger_fur: 20, iron: 15 }
  },
  {
    id: 'moon_amulet',
    name: 'Moon Amulet',
    slot: 'amulet',
    rarity: 'legendary',
    stats: { hp: 150, ap: 1, agility: 10 },
    cost: { moon_comb: 5, kaniger_fur: 30, royal_horn: 5 }
  },
  {
    id: 'moon_dofus',
    name: 'Moon Dofus',
    slot: 'dofus',
    rarity: 'legendary',
    stats: { mp: 1, agility: 15 },
    cost: { coconut: 9999 }
  },
  {
    id: 'vulbis_dofus',
    name: 'Vulbis Dofus',
    slot: 'dofus',
    rarity: 'legendary',
    stats: { mp: 1, wisdom: 20 },
    cost: { blop_petal: 9999 }
  },
  {
    id: 'ochre_dofus',
    name: 'Ochre Dofus',
    slot: 'dofus',
    rarity: 'legendary',
    stats: { ap: 1 },
    cost: { kaniger_fur: 9999 }
  },
  {
    id: 'prespic_hat',
    name: 'Prespic Hair Hat',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 20, wisdom: 15 },
    cost: { tofu_feather: 40, sunflower_seed: 12 },
    setName: 'prespic_set'
  },
  {
    id: 'prespic_cloak',
    name: 'Prespic Cloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { wisdom: 10, damage: 3 },
    cost: { gobball_leather: 30, iron: 15 },
    setName: 'prespic_set'
  },
  {
    id: 'ancestral_hat',
    name: 'Ancestral Tree Hat',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 120, chance: 25, strength: 20 },
    cost: { soft_oak_bark: 15, blop_petal: 30 },
    setName: 'ancestral_set'
  },
  {
    id: 'ancestral_boots',
    name: 'Ancestral Bark Boots',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 100, mp: 1, chance: 15, strength: 15 },
    cost: { soft_oak_bark: 10, kaniger_fur: 20 },
    setName: 'ancestral_set'
  },
  {
    id: 'soft_oak_hat',
    name: 'Soft Oak Crown',
    slot: 'hat',
    rarity: 'legendary',
    stats: { hp: 180, intelligence: 35, strength: 30, wisdom: 20 },
    cost: { soft_oak_bark: 30, royal_horn: 10 },
    setName: 'soft_oak_set'
  },
  {
    id: 'soft_oak_boots',
    name: 'Soft Oak Slippers',
    slot: 'boots',
    rarity: 'legendary',
    stats: { hp: 150, mp: 1, intelligence: 25, strength: 25, wisdom: 15 },
    cost: { soft_oak_bark: 20, kimbo_fur: 5 },
    setName: 'soft_oak_set'
  },
  {
    id: 'scroll_vitality',
    name: 'Vitality Scroll',
    slot: 'scroll',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Permanently +2 Vitality',
    cost: { bread: 50, gudgeon_soup: 20 }
  },
  {
    id: 'scroll_strength',
    name: 'Strength Scroll',
    slot: 'scroll',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Permanently +1 Strength',
    cost: { wood: 100, gobball_leather: 20 }
  },
  {
    id: 'scroll_intelligence',
    name: 'Intelligence Scroll',
    slot: 'scroll',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Permanently +1 Intelligence',
    cost: { sunflower_seed: 100, tofu_feather: 20 }
  },
  {
    id: 'scroll_agility',
    name: 'Agility Scroll',
    slot: 'scroll',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Permanently +1 Agility',
    cost: { fried_gudgeon: 50, blop_petal: 20 }
  },
  {
    id: 'scroll_chance',
    name: 'Chance Scroll',
    slot: 'scroll',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Permanently +1 Chance',
    cost: { coconut: 50, moon_comb: 10 }
  },
  {
    id: 'scroll_wisdom',
    name: 'Wisdom Scroll',
    slot: 'scroll',
    rarity: 'rare',
    stats: {},
    consumableEffect: 'Permanently +1 Wisdom',
    cost: { wheat: 100, iron: 20 }
  },
  {
    id: 'gladiator_greatsword',
    name: 'Gladiator Greatsword',
    slot: 'weapon',
    rarity: 'epic',
    stats: { strength: 40, hp: 120, wisdom: 5 },
    cost: { wood: 40, iron: 30, sparkling_pebble: 4 }
  },
  {
    id: 'overlord_cloak',
    name: 'Overlord Cloak',
    slot: 'cloak',
    rarity: 'legendary',
    stats: { hp: 300, strength: 75, wisdom: 35 },
    cost: { kaniger_fur: 30, moon_comb: 10, crimson_pebble: 6 }
  },

  // ===================== GLACIAL SET (Frigost Pass, lvl 65-90) =====================
  // First gear that actually uses frostResist. Crafted from drops in Monsters.ts
  // Frigost block. Hits a defensive niche with chunky HP + frostResist.
  {
    id: 'glacial_helm',
    name: 'Glacial Helm',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 220, intelligence: 25, frostResist: 12 },
    cost: { rimed_wool: 18, glacial_shard: 6, iron: 10 },
    setName: 'glacial_set'
  },
  {
    id: 'glacial_cloak',
    name: 'Glacial Mantle',
    slot: 'cloak',
    rarity: 'epic',
    stats: { hp: 260, wisdom: 18, frostResist: 14 },
    cost: { frigost_pelt: 1, rimed_wool: 22, frozen_quill: 10 },
    setName: 'glacial_set'
  },
  {
    id: 'glacial_boots',
    name: 'Glacial Boots',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 180, agility: 22, frostResist: 10 },
    cost: { frigost_pelt: 1, glacial_shard: 8, gobball_leather: 12 },
    setName: 'glacial_set'
  },
  {
    id: 'glacial_amulet',
    name: 'Glacial Amulet',
    slot: 'amulet',
    rarity: 'epic',
    stats: { hp: 200, wisdom: 25, frostResist: 8 },
    cost: { frostbitten_core: 2, glacial_shard: 10, iron: 20 },
    setName: 'glacial_set'
  },
  {
    id: 'icebreaker_sword',
    name: 'Icebreaker Sword',
    slot: 'weapon',
    rarity: 'legendary',
    stats: { strength: 75, damage: 38, frostResist: 15, hp: 150 },
    cost: { frostbitten_core: 4, harebourg_crown: 1, iron: 25 },
    setName: 'glacial_set'
  },
  {
    id: 'solomonk',
    name: 'Solomonk',
    slot: 'hat',
    rarity: 'legendary',
    stats: { hp: 150, strength: 30, agility: 35, wisdom: 20 },
    cost: { soft_oak_bark: 10, tanuki_pelt: 15, jade: 5 }
  },
  {
    id: 'kitsou_hat',
    name: 'Kitsou Hat',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 100 },
    cost: { tanuki_pelt: 12, pandala_silk: 8 },
    setName: 'kitsou_set'
  },
  {
    id: 'kitsou_cape',
    name: 'Kitsou Cloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 120, wisdom: 10 },
    cost: { tanuki_pelt: 10, pandala_silk: 12 },
    setName: 'kitsou_set'
  },
  {
    id: 'moowolf_hat',
    name: 'Moowolf Headgear',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 200, strength: 40, wisdom: 20 },
    cost: { kaniger_fur: 30, soft_oak_bark: 15, iron: 40 },
    setName: 'moowolf_set'
  },
  {
    id: 'moowolf_cape',
    name: 'Moowolf Cloak',
    slot: 'cloak',
    rarity: 'epic',
    stats: { hp: 250, strength: 35 },
    cost: { kaniger_fur: 25, soft_oak_bark: 12, iron: 35 },
    setName: 'moowolf_set'
  },
  {
    id: 'ring_of_ap',
    name: 'Gelano',
    slot: 'ring',
    rarity: 'epic',
    stats: { ap: 1 },
    cost: { blop_petal: 30, iron: 50 }
  },
  {
    id: 'adventurer_cape',
    name: 'Adventurer Cloak',
    slot: 'cloak',
    rarity: 'common',
    stats: { hp: 10, wisdom: 3, strength: 3, intelligence: 3, agility: 3, chance: 3 },
    cost: { wheat: 15, wood: 10 },
    setName: 'adventurer_set'
  },
  {
    id: 'adventurer_boots',
    name: 'Adventurer Boots',
    slot: 'boots',
    rarity: 'common',
    stats: { hp: 8, wisdom: 2, strength: 2, intelligence: 2, agility: 2, chance: 2 },
    cost: { wheat: 10, wood: 12 },
    setName: 'adventurer_set'
  },
  {
    id: 'adventurer_ring',
    name: 'Adventurer Ring',
    slot: 'ring',
    rarity: 'common',
    stats: { hp: 5, wisdom: 1, strength: 1, intelligence: 1, agility: 1, chance: 1 },
    cost: { wheat: 8, wood: 8 },
    setName: 'adventurer_set'
  },
  {
    id: 'adventurer_amulet',
    name: 'Adventurer Amulet',
    slot: 'amulet',
    rarity: 'common',
    stats: { hp: 6, wisdom: 1, strength: 1, intelligence: 1, agility: 1, chance: 1 },
    cost: { wheat: 12, wood: 8 },
    setName: 'adventurer_set'
  },
  {
    id: 'adventurer_wand',
    name: 'Adventurer Wand',
    slot: 'weapon',
    rarity: 'common',
    stats: { wisdom: 2, intelligence: 2, strength: 2, agility: 2, chance: 2 },
    cost: { wheat: 20, wood: 10 },
    setName: 'adventurer_set'
  },
  {
    id: 'gobball_boots',
    name: 'Gobball Boots',
    slot: 'boots',
    rarity: 'rare',
    stats: { hp: 15, strength: 5 },
    cost: { gobball_leather: 22, iron: 5 },
    setName: 'gobball_set'
  },
  {
    id: 'gobball_ring',
    name: 'Gobball Ring',
    slot: 'ring',
    rarity: 'rare',
    stats: { strength: 8, hp: 10 },
    cost: { gobball_leather: 15, iron: 4 },
    setName: 'gobball_set'
  },
  {
    id: 'gobball_amulet',
    name: 'Gobball Amulet',
    slot: 'amulet',
    rarity: 'rare',
    stats: { hp: 20, strength: 8 },
    cost: { gobball_leather: 25, iron: 10 },
    setName: 'gobball_set'
  },
  {
    id: 'gobball_hammer',
    name: 'Gobball Hammer',
    slot: 'weapon',
    rarity: 'rare',
    stats: { strength: 12, hp: 15 },
    cost: { gobball_leather: 30, iron: 15 },
    setName: 'gobball_set'
  },
  {
    id: 'tofu_boots',
    name: 'Tofu Boots',
    slot: 'boots',
    rarity: 'rare',
    stats: { hp: 20, agility: 6 },
    cost: { tofu_feather: 25, wheat: 15 },
    setName: 'tofu_set'
  },
  {
    id: 'tofu_ring',
    name: 'Tofu Ring',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 15, agility: 5 },
    cost: { tofu_feather: 20, wheat: 12 },
    setName: 'tofu_set'
  },
  {
    id: 'tofu_amulet',
    name: 'Tofu Amulet',
    slot: 'amulet',
    rarity: 'rare',
    stats: { hp: 25, agility: 8, wisdom: 5 },
    cost: { tofu_feather: 30, sunflower_seed: 8 },
    setName: 'tofu_set'
  },
  {
    id: 'tofu_staff',
    name: 'Tofu Staff',
    slot: 'weapon',
    rarity: 'rare',
    stats: { agility: 12, wisdom: 8 },
    cost: { tofu_feather: 35, wood: 15 },
    setName: 'tofu_set'
  },
  {
    id: 'red_scararing',
    name: 'Red Scararing',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 30, intelligence: 15 },
    cost: { iron: 25, sunflower_seed: 15 },
    setName: 'red_scara_set'
  },
  {
    id: 'red_scaracloak',
    name: 'Red Scaracloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 50, intelligence: 20, wisdom: 8 },
    cost: { gobball_leather: 35, sunflower_seed: 20 },
    setName: 'red_scara_set'
  },
  {
    id: 'red_scaramahelm',
    name: 'Red Scaramahelm',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 45, intelligence: 22 },
    cost: { tofu_feather: 45, sunflower_seed: 25 },
    setName: 'red_scara_set'
  },
  {
    id: 'feudala_hat',
    name: 'Feudala Hat',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 120, intelligence: 45, wisdom: 15 },
    cost: { kaniger_fur: 30, sunflower_seed: 40 },
    setName: 'feudala_set'
  },
  {
    id: 'feudala_cloak',
    name: 'Feudala Cloak',
    slot: 'cloak',
    rarity: 'epic',
    stats: { hp: 100, intelligence: 40, wisdom: 15 },
    cost: { kaniger_fur: 35, moon_comb: 5 },
    setName: 'feudala_set'
  },
  {
    id: 'feudala_geta',
    name: 'Feudala Geta',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 90, intelligence: 35, mp: 1 },
    cost: { kaniger_fur: 25, sunflower_seed: 35 },
    setName: 'feudala_set'
  },
  {
    id: 'god_rod',
    name: 'God Rod',
    slot: 'weapon',
    rarity: 'rare',
    stats: { intelligence: 35, hp: 50, ap: 1 },
    cost: { wood: 100, iron: 50, sunflower_seed: 50 }
  },
  {
    id: 'toy_hammer',
    name: 'Toy Hammer',
    slot: 'weapon',
    rarity: 'epic',
    stats: { intelligence: 55, hp: 80 },
    cost: { iron: 80, coconut: 15, blop_petal: 30 }
  },
  {
    id: 'bwork_helm',
    name: 'Bwork Helm',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 60, strength: 15 },
    cost: { bwork_tooth: 25, iron: 25 },
    setName: 'bwork_set'
  },
  {
    id: 'bwork_belt',
    name: 'Bwork Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { hp: 50, strength: 12 },
    cost: { bwork_tooth: 20, wood: 20 },
    setName: 'bwork_set'
  },
  {
    id: 'bwork_boots',
    name: 'Bwork Boots',
    slot: 'boots',
    rarity: 'rare',
    stats: { hp: 45, strength: 10, mp: 1 },
    cost: { bwork_tooth: 20, gobball_leather: 15, iron: 15 },
    setName: 'bwork_set'
  },
  {
    id: 'bwork_cloak',
    name: 'Bwork Cloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 45, strength: 10 },
    cost: { bwork_tooth: 15, gobball_leather: 15, wood: 15 },
    setName: 'bwork_set'
  },
  {
    id: 'bwork_axe_recipe',
    name: 'Bwork Axe',
    slot: 'weapon',
    rarity: 'rare',
    stats: { strength: 25 },
    cost: { bwork_axe: 5, iron: 30 },
    setName: 'bwork_set'
  },
  {
    id: 'moowolf_ring',
    name: 'Moowolf Ring',
    slot: 'ring',
    rarity: 'epic',
    stats: { hp: 120, strength: 25 },
    cost: { kaniger_fur: 40, iron: 50, bwork_chief_skull: 3 },
    setName: 'moowolf_set'
  },
  {
    id: 'moowolf_boots',
    name: 'Moowolf Boots',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 150, strength: 30, mp: 1 },
    cost: { kaniger_fur: 45, soft_oak_bark: 15, iron: 40 },
    setName: 'moowolf_set'
  },

  // ===================== NEW SET ITEMS =====================
  // Prespic Set expansion
  {
    id: 'prespic_ring',
    name: 'Prespic Ring',
    slot: 'ring',
    rarity: 'rare',
    stats: { wisdom: 5, damage: 1 },
    cost: { prespic_bristle: 10, iron: 5 },
    setName: 'prespic_set'
  },
  {
    id: 'prespic_belt',
    name: 'Prespic Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { wisdom: 6 },
    cost: { prespic_bristle: 12, gobball_leather: 8 },
    setName: 'prespic_set'
  },

  // Green Scara Set (Earth/Strength, Lv. 30)
  {
    id: 'green_scararing',
    name: 'Green Scararing',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 30, strength: 15 },
    cost: { iron: 25, prespic_bristle: 15 },
    setName: 'green_scara_set'
  },
  {
    id: 'green_scaracloak',
    name: 'Green Scaracloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 50, strength: 20, wisdom: 8 },
    cost: { gobball_leather: 35, prespic_bristle: 20 },
    setName: 'green_scara_set'
  },
  {
    id: 'green_scaramahelm',
    name: 'Green Scaramahelm',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 45, strength: 22 },
    cost: { tofu_feather: 45, prespic_bristle: 25 },
    setName: 'green_scara_set'
  },

  // Blue Scara Set (Water/Chance, Lv. 30)
  {
    id: 'blue_scararing',
    name: 'Blue Scararing',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 30, chance: 15 },
    cost: { iron: 25, fish: 15 },
    setName: 'blue_scara_set'
  },
  {
    id: 'blue_scaracloak',
    name: 'Blue Scaracloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 50, chance: 20, wisdom: 8 },
    cost: { gobball_leather: 35, fish: 20 },
    setName: 'blue_scara_set'
  },
  {
    id: 'blue_scaramahelm',
    name: 'Blue Scaramahelm',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 45, chance: 22 },
    cost: { tofu_feather: 45, fish: 25 },
    setName: 'blue_scara_set'
  },

  // White Scara Set (Air/Agility, Lv. 30)
  {
    id: 'white_scararing',
    name: 'White Scararing',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 30, agility: 15 },
    cost: { iron: 25, tofu_feather: 25 },
    setName: 'white_scara_set'
  },
  {
    id: 'white_scaracloak',
    name: 'White Scaracloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 50, agility: 20, wisdom: 8 },
    cost: { gobball_leather: 35, tofu_feather: 30 },
    setName: 'white_scara_set'
  },
  {
    id: 'white_scaramahelm',
    name: 'White Scaramahelm',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 45, agility: 22 },
    cost: { tofu_feather: 45, sunflower_seed: 15 },
    setName: 'white_scara_set'
  },

  // Terradala Set (Strength/Earth, Lv. 50)
  {
    id: 'terradala_hat',
    name: 'Terradala Hat',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 120, strength: 45, wisdom: 15 },
    cost: { kaniger_fur: 30, bwork_tooth: 20 },
    setName: 'terradala_set'
  },
  {
    id: 'terradala_cloak',
    name: 'Terradala Cloak',
    slot: 'cloak',
    rarity: 'epic',
    stats: { hp: 100, strength: 40, wisdom: 15 },
    cost: { kaniger_fur: 35, iron: 15 },
    setName: 'terradala_set'
  },
  {
    id: 'terradala_geta',
    name: 'Terradala Geta',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 90, strength: 35, mp: 1 },
    cost: { kaniger_fur: 25, bwork_tooth: 25 },
    setName: 'terradala_set'
  },

  // Akwadala Set (Chance/Water, Lv. 50)
  {
    id: 'akwadala_hat',
    name: 'Akwadala Hat',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 120, chance: 45, wisdom: 15 },
    cost: { kaniger_fur: 30, fish: 25 },
    setName: 'akwadala_set'
  },
  {
    id: 'akwadala_cloak',
    name: 'Akwadala Cloak',
    slot: 'cloak',
    rarity: 'epic',
    stats: { hp: 100, chance: 40, wisdom: 15 },
    cost: { kaniger_fur: 35, blop_petal: 20 },
    setName: 'akwadala_set'
  },
  {
    id: 'akwadala_geta',
    name: 'Akwadala Geta',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 90, chance: 35, mp: 1 },
    cost: { kaniger_fur: 25, fish: 20 },
    setName: 'akwadala_set'
  },

  // Aerdala Set (Agility/Air, Lv. 50)
  {
    id: 'aerdala_hat',
    name: 'Aerdala Hat',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 120, agility: 45, wisdom: 15 },
    cost: { kaniger_fur: 30, tofu_feather: 40 },
    setName: 'aerdala_set'
  },
  {
    id: 'aerdala_cloak',
    name: 'Aerdala Cloak',
    slot: 'cloak',
    rarity: 'epic',
    stats: { hp: 100, agility: 40, wisdom: 15 },
    cost: { kaniger_fur: 35, sunflower_seed: 20 },
    setName: 'aerdala_set'
  },
  {
    id: 'aerdala_geta',
    name: 'Aerdala Geta',
    slot: 'boots',
    rarity: 'epic',
    stats: { hp: 90, agility: 35, mp: 1 },
    cost: { kaniger_fur: 25, tofu_feather: 30 },
    setName: 'aerdala_set'
  },
  {
    id: 'gobball_belt',
    name: 'Gobball Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { hp: 15, strength: 10 },
    cost: { gobball_leather: 15, wood: 10 },
    setName: 'gobball_set'
  },
  {
    id: 'tofu_belt',
    name: 'Tofu Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { hp: 25, agility: 8 },
    cost: { tofu_feather: 20, wheat: 10 },
    setName: 'tofu_set'
  },
  {
    id: 'royal_bouftou_belt',
    name: 'Royal Gobball Belt',
    slot: 'belt',
    rarity: 'epic',
    stats: { hp: 70, strength: 18 },
    cost: { royal_horn: 2, gobball_leather: 25, iron: 15 },
    setName: 'royal_bouftou_set'
  },
  {
    id: 'crackler_belt',
    name: 'Crackler Belt',
    slot: 'belt',
    rarity: 'epic',
    stats: { hp: 90, strength: 16, intelligence: 16 },
    cost: { iron: 30, wood: 20 },
    setName: 'crackler_set'
  },
  {
    id: 'pandala_belt',
    name: 'Pandala Sash',
    slot: 'belt',
    rarity: 'epic',
    stats: { hp: 175, wisdom: 20, intelligence: 18 },
    cost: { pandala_silk: 20, wood: 25 }
  },
  {
    id: 'drunken_belt',
    name: "Drunken Master's Belt",
    slot: 'belt',
    rarity: 'epic',
    stats: { hp: 220, strength: 35, agility: 25, wisdom: 20 },
    cost: { tanuki_pelt: 30, iron: 40 }
  },
  {
    id: 'green_scara_belt',
    name: 'Green Scara Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { hp: 40, strength: 12 },
    cost: { gobball_leather: 15, iron: 10 },
    setName: 'green_scara_set'
  },
  {
    id: 'blue_scara_belt',
    name: 'Blue Scara Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { hp: 40, chance: 12 },
    cost: { gobball_leather: 15, fish: 10 },
    setName: 'blue_scara_set'
  },
  {
    id: 'red_scara_belt',
    name: 'Red Scara Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { hp: 40, intelligence: 12 },
    cost: { gobball_leather: 15, sunflower_seed: 10 },
    setName: 'red_scara_set'
  },
  {
    id: 'white_scara_belt',
    name: 'White Scara Belt',
    slot: 'belt',
    rarity: 'rare',
    stats: { hp: 40, agility: 12 },
    cost: { gobball_leather: 15, wheat: 10 },
    setName: 'white_scara_set'
  },
  {
    id: 'moowolf_belt',
    name: 'Moowolf Belt',
    slot: 'belt',
    rarity: 'epic',
    stats: { hp: 160, strength: 32 },
    cost: { kaniger_fur: 35, soft_oak_bark: 10, iron: 30 },
    setName: 'moowolf_set'
  },
  {
    id: 'soft_oak_belt',
    name: 'Soft Oak Belt',
    slot: 'belt',
    rarity: 'legendary',
    stats: { hp: 200, intelligence: 30, strength: 25, wisdom: 15 },
    cost: { soft_oak_bark: 25, royal_horn: 8, iron: 25 },
    setName: 'soft_oak_set'
  },
  {
    id: 'ancestral_belt',
    name: 'Ancestral Bark Belt',
    slot: 'belt',
    rarity: 'epic',
    stats: { hp: 130, chance: 20, strength: 20, wisdom: 10 },
    cost: { soft_oak_bark: 15, kaniger_fur: 15, iron: 20 },
    setName: 'ancestral_set'
  },
  {
    id: 'glacial_belt',
    name: 'Glacial Belt',
    slot: 'belt',
    rarity: 'epic',
    stats: { hp: 210, intelligence: 20, frostResist: 12 },
    cost: { rimed_wool: 20, glacial_shard: 5, wood: 20 },
    setName: 'glacial_set'
  },
  {
    id: 'ancestral_ring',
    name: 'Ancestral Bark Ring',
    slot: 'ring',
    rarity: 'epic',
    stats: { hp: 80, chance: 15, strength: 15 },
    cost: { soft_oak_bark: 10, kaniger_fur: 10, iron: 15 },
    setName: 'ancestral_set'
  },
  {
    id: 'soft_oak_ring',
    name: 'Soft Oak Ring',
    slot: 'ring',
    rarity: 'legendary',
    stats: { hp: 120, strength: 20, intelligence: 20, wisdom: 10 },
    cost: { soft_oak_bark: 20, royal_horn: 6, iron: 25 },
    setName: 'soft_oak_set'
  },
  {
    id: 'bwork_ring',
    name: 'Bwork Ring',
    slot: 'ring',
    rarity: 'rare',
    stats: { hp: 35, strength: 8 },
    cost: { bwork_tooth: 15, iron: 15 },
    setName: 'bwork_set'
  },
  {
    id: 'glacial_ring',
    name: 'Glacial Ring',
    slot: 'ring',
    rarity: 'epic',
    stats: { hp: 120, intelligence: 15, frostResist: 8 },
    cost: { rimed_wool: 15, glacial_shard: 6, iron: 15 },
    setName: 'glacial_set'
  },
  {
    id: 'otomai_blade',
    name: "Otomai's Apprentice Blade",
    slot: 'weapon',
    rarity: 'legendary',
    stats: { hp: 250, strength: 50, intelligence: 50, damage: 15 },
    cost: { soft_oak_bark: 20, kaniger_fur: 20, iron: 40 }
  },
  {
    id: 'kralove_hat',
    name: 'Kralamoure Cap',
    slot: 'hat',
    rarity: 'epic',
    stats: { hp: 220, chance: 30, agility: 30 },
    cost: { kralove_scale: 10, pandala_silk: 20, iron: 20 },
    setName: 'kralove_set'
  },
  {
    id: 'kralove_cloak',
    name: 'Kralamoure Shell Cloak',
    slot: 'cloak',
    rarity: 'epic',
    stats: { hp: 240, chance: 35, agility: 35 },
    cost: { kralove_scale: 12, pandala_silk: 25, wood: 20 },
    setName: 'kralove_set'
  },
  {
    id: 'adventurer_shield',
    name: 'Adventurer Shield',
    slot: 'shield',
    rarity: 'common',
    stats: { hp: 10, strength: 2 },
    cost: { wood: 5, iron: 2 },
    setName: 'adventurer_set'
  },
  {
    id: 'gobball_shield',
    name: 'Gobball Shield',
    slot: 'shield',
    rarity: 'rare',
    stats: { hp: 30, strength: 8 },
    cost: { gobball_leather: 15, wood: 10 },
    setName: 'gobball_set'
  },
  {
    id: 'royal_gobball_shield',
    name: 'Royal Gobball Shield',
    slot: 'shield',
    rarity: 'epic',
    stats: { hp: 100, strength: 15, intelligence: 15 },
    cost: { royal_horn: 2, gobball_leather: 30, iron: 20 }
  },
  {
    id: 'royal_crackler_shield',
    name: 'Royal Crackler Shield',
    slot: 'shield',
    rarity: 'epic',
    stats: { hp: 200, strength: 25, wisdom: 10 },
    cost: { iron: 40, sparkling_pebble: 2 }
  },
  {
    id: 'asse_shield',
    name: 'Asse Shield',
    slot: 'shield',
    rarity: 'legendary',
    stats: { hp: 400, strength: 40, intelligence: 40, agility: 40, chance: 40 },
    cost: { jade: 15, firefoux_tail: 3, crimson_pebble: 3 }
  },
  {
    id: 'bamboo_shield',
    name: 'Bamboo Buckler',
    slot: 'shield',
    rarity: 'rare',
    stats: { hp: 110, agility: 18, wisdom: 5 },
    cost: { wood: 15, kaniger_fur: 4, gobball_leather: 6 }
  },
  {
    id: 'pandala_crested_shield',
    name: 'Pandala Crested Shield',
    slot: 'shield',
    rarity: 'epic',
    stats: { hp: 260, intelligence: 30, wisdom: 15 },
    cost: { bamboo: 12, pandala_silk: 8, jade: 4, iron: 10 }
  },
  {
    id: 'kimbo_war_shield',
    name: 'Kimbo War Shield',
    slot: 'shield',
    rarity: 'epic',
    stats: { hp: 380, strength: 35, agility: 25 },
    cost: { kimbo_fur: 6, kralove_scale: 4, iron: 25, sparkling_pebble: 2 }
  },
  {
    id: 'firefoux_aegis',
    name: 'Firefoux Aegis',
    slot: 'shield',
    rarity: 'legendary',
    stats: { hp: 520, intelligence: 60, wisdom: 25, ap: 1 },
    cost: { firefoux_tail: 5, crimson_pebble: 4, jade: 10, sparkling_pebble: 3 }
  },
  {
    id: 'dragon_pig_bulwark',
    name: 'Dragon Pig Bulwark',
    slot: 'shield',
    rarity: 'legendary',
    stats: { hp: 1200, strength: 60, wisdom: 20 },
    cost: { dragon_pig_horn: 4, grozilla_scale: 6, crimson_pebble: 5, iron: 50 }
  }
];

export const RECIPES_BY_ID: Record<string, EquipmentItem> = Object.fromEntries(
  RECIPES.map(r => [r.id, r])
);

export const RECIPES_BY_SET: Record<string, EquipmentItem[]> = (() => {
  const bySet: Record<string, EquipmentItem[]> = {};
  for (const r of RECIPES) {
    if (r.setName) {
      (bySet[r.setName] ??= []).push(r);
    }
  }
  return bySet;
})();
