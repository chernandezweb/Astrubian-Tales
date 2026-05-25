export interface ItemStats {
  hp?: number;
  strength?: number;
  intelligence?: number;
  agility?: number;
  chance?: number;
  wisdom?: number;
  ap?: number;
  mp?: number;
  range?: number;
}

export type ItemType = 'hat' | 'cape' | 'amulet' | 'ring' | 'belt' | 'boots' | 'weapon' | 'resource';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  rarity: Rarity;
  stats: ItemStats;
  description: string;
  price: number;
  icon: string;
  levelRequired: number;
}

export const ITEMS_DATABASE: Record<string, Item> = {
  // Common Gear
  adventurer_hat: {
    id: 'adventurer_hat',
    name: 'Adventurer Hat',
    type: 'hat',
    rarity: 'common',
    stats: { hp: 10, wisdom: 3, strength: 3, intelligence: 3, agility: 3, chance: 3 },
    description: 'A simple hat for beginners. Smells like dust and promise.',
    price: 50,
    icon: '🤠',
    levelRequired: 1,
  },
  adventurer_cape: {
    id: 'adventurer_cape',
    name: 'Adventurer Cloak',
    type: 'cape',
    rarity: 'common',
    stats: { hp: 10, wisdom: 3, strength: 3, intelligence: 3, agility: 3, chance: 3 },
    description: 'Warm, comfortable, and slightly torn. Fits any traveler.',
    price: 50,
    icon: '🧣',
    levelRequired: 1,
  },
  adventurer_boots: {
    id: 'adventurer_boots',
    name: 'Adventurer Boots',
    type: 'boots',
    rarity: 'common',
    stats: { hp: 8, mp: 0, wisdom: 2, strength: 2, intelligence: 2, agility: 2, chance: 2 },
    description: 'Perfect for walking on unpaved roads.',
    price: 40,
    icon: '👢',
    levelRequired: 1,
  },
  wooden_staff: {
    id: 'wooden_staff',
    name: 'Young Adventurer Staff',
    type: 'weapon',
    rarity: 'common',
    stats: { strength: 5, intelligence: 5 },
    description: 'A sturdy piece of oak. Good for walking, better for hitting.',
    price: 30,
    icon: '🪄',
    levelRequired: 1,
  },

  // Gobball Set (Strength & Health)
  gobball_headgear: {
    id: 'gobball_headgear',
    name: 'Gobball Headgear',
    type: 'hat',
    rarity: 'rare',
    stats: { hp: 30, strength: 15 },
    description: 'Carved from a real Gobball skull. Warm and highly protective.',
    price: 250,
    icon: '💀',
    levelRequired: 5,
  },
  gobball_cape: {
    id: 'gobball_cape',
    name: 'Gobball Cloak',
    type: 'cape',
    rarity: 'rare',
    stats: { hp: 20, strength: 10 },
    description: 'Made of soft Gobball wool. Smells strongly of wet sheep.',
    price: 200,
    icon: '🧥',
    levelRequired: 5,
  },
  gobball_ring: {
    id: 'gobball_ring',
    name: 'Gobball Ring',
    type: 'ring',
    rarity: 'rare',
    stats: { strength: 8, hp: 10 },
    description: 'A rough iron ring embedded with a Gobball horn.',
    price: 120,
    icon: '💍',
    levelRequired: 4,
  },
  gobball_belt: {
    id: 'gobball_belt',
    name: 'Gobball Belt',
    type: 'belt',
    rarity: 'rare',
    stats: { hp: 15, strength: 10 },
    description: 'A thick leather belt that holds your trousers and your guts.',
    price: 150,
    icon: '📿',
    levelRequired: 5,
  },
  gobball_boots: {
    id: 'gobball_boots',
    name: 'Gobball Boots',
    type: 'boots',
    rarity: 'rare',
    stats: { hp: 15, strength: 5, mp: 0 },
    description: 'Sturdy boots lined with wool. Keeps toes dry and warm.',
    price: 180,
    icon: '🥾',
    levelRequired: 6,
  },

  // High tier items
  ring_of_ap: {
    id: 'ring_of_ap',
    name: 'Gelano',
    type: 'ring',
    rarity: 'epic',
    stats: { ap: 1 },
    description: 'A legendary gel ring that hums with action energy (+1 AP).',
    price: 1000,
    icon: '🪐',
    levelRequired: 10,
  },
  boots_of_mp: {
    id: 'boots_of_mp',
    name: 'Boots of the Traveler',
    type: 'boots',
    rarity: 'epic',
    stats: { hp: 40, mp: 1, wisdom: 10 },
    description: 'Wind-infused leather boots that increase movement capabilities (+1 MP).',
    price: 1200,
    icon: '👟',
    levelRequired: 12,
  },
  limbo_wand: {
    id: 'limbo_wand',
    name: 'Limbo Wand',
    type: 'weapon',
    rarity: 'legendary',
    stats: { ap: 1, mp: 1, range: 1, intelligence: -15 },
    description: 'An ethereal wand that exchanges intelligence for swiftness (+1 AP, +1 MP, +1 Range, -15 Intelligence).',
    price: 2500,
    icon: '🪄',
    levelRequired: 15,
  },
  furs_cape: {
    id: 'furs_cape',
    name: 'White Gobball Cape',
    type: 'cape',
    rarity: 'rare',
    stats: { hp: 45, wisdom: 8 },
    description: 'A luxurious cloak made from albino Gobball fur.',
    price: 450,
    icon: '👘',
    levelRequired: 8,
  },
  royal_gobball_amulet: {
    id: 'royal_gobball_amulet',
    name: 'Royal Gobball Amulet',
    type: 'amulet',
    rarity: 'epic',
    stats: { hp: 35, strength: 12, intelligence: 12, wisdom: 5 },
    description: 'The golden collar worn by the leader of the flock.',
    price: 600,
    icon: '📿',
    levelRequired: 10,
  },

  // Resources (drops for trading)
  gobball_wool: {
    id: 'gobball_wool',
    name: 'Gobball Wool',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'Soft wool used to craft cloaks and boots.',
    price: 5,
    icon: '☁️',
    levelRequired: 1,
  },
  gobball_leather: {
    id: 'gobball_leather',
    name: 'Gobball Leather',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'Tough skin suitable for straps and belts.',
    price: 8,
    icon: '📜',
    levelRequired: 1,
  },
  tofu_feather: {
    id: 'tofu_feather',
    name: 'Tofu Feather',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'A light yellow feather. It tickles.',
    price: 4,
    icon: '🪶',
    levelRequired: 1,
  },
  tofu_beak: {
    id: 'tofu_beak',
    name: 'Tofu Beak',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'Sharp beak. Used in arrows and rings.',
    price: 12,
    icon: '📐',
    levelRequired: 2,
  },
  wheat: {
    id: 'wheat',
    name: 'Wheat Stalk',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'Freshly harvested Astrub golden wheat.',
    price: 3,
    icon: '🌾',
    levelRequired: 1,
  },
  fish: {
    id: 'fish',
    name: 'Astrub Gudgeon',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'A fresh gudgeon caught in the rivers of Astrub.',
    price: 4,
    icon: '🐟',
    levelRequired: 5,
  },
  bread: {
    id: 'bread',
    name: 'Astrubian Bread',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'Delicious baked bread. Restores health during active combat.',
    price: 15,
    icon: '🍞',
    levelRequired: 1,
  },
  gudgeon_soup: {
    id: 'gudgeon_soup',
    name: 'Astrubian Gudgeon Soup',
    type: 'resource',
    rarity: 'rare',
    stats: {},
    description: 'A warm, comforting soup made with Astrub Gudgeons. Heals +45% HP.',
    price: 35,
    icon: '🥣',
    levelRequired: 5,
  },
  fried_gudgeon: {
    id: 'fried_gudgeon',
    name: 'Fried Gudgeon',
    type: 'resource',
    rarity: 'common',
    stats: {},
    description: 'Crispy fried gudgeon. Heals +25% HP.',
    price: 15,
    icon: '🍤',
    levelRequired: 5,
  },
  dungeon_key: {
    id: 'dungeon_key',
    name: 'Gobball Dungeon Key',
    type: 'resource',
    rarity: 'rare',
    stats: {},
    description: 'A stone key engraved with a Gobball face. Used to enter the dungeon.',
    price: 100,
    icon: '🔑',
    levelRequired: 1,
  },
  fish_scale_ring: {
    id: 'fish_scale_ring',
    name: 'Gudgeon Scale Ring',
    type: 'ring',
    rarity: 'rare',
    stats: { chance: 8, wisdom: 3 },
    description: 'A ring decorated with shiny gudgeon scales. Smells slightly of river water.',
    price: 90,
    icon: '💍',
    levelRequired: 6,
  },
};

// Loot table definition
export interface DropRate {
  itemId: string;
  chance: number; // 0.0 to 1.0
}

export const MONSTER_LOOT: Record<string, DropRate[]> = {
  gobball: [
    { itemId: 'gobball_wool', chance: 0.8 },
    { itemId: 'gobball_leather', chance: 0.6 },
    { itemId: 'gobball_ring', chance: 0.08 },
    { itemId: 'gobball_headgear', chance: 0.02 },
    { itemId: 'gobball_boots', chance: 0.03 },
    { itemId: 'gobball_cape', chance: 0.03 },
    { itemId: 'gobball_belt', chance: 0.04 },
    { itemId: 'dungeon_key', chance: 0.15 },
  ],
  tofu: [
    { itemId: 'tofu_feather', chance: 0.9 },
    { itemId: 'tofu_beak', chance: 0.3 },
    { itemId: 'adventurer_hat', chance: 0.05 },
    { itemId: 'adventurer_cape', chance: 0.05 },
  ],
  boss_gobball: [
    { itemId: 'gobball_wool', chance: 1.0 },
    { itemId: 'gobball_leather', chance: 1.0 },
    { itemId: 'royal_gobball_amulet', chance: 0.25 },
    { itemId: 'gobball_headgear', chance: 0.15 },
    { itemId: 'gobball_cape', chance: 0.15 },
    { itemId: 'ring_of_ap', chance: 0.05 },
    { itemId: 'dungeon_key', chance: 0.3 },
  ],
};
