// src/game/TreasureHunts.ts
// Treasure Hunts System (Chasse aux Trésors)

export type Direction = 'north' | 'south' | 'east' | 'west';

export interface HuntClue {
  id: string;
  direction: Direction;
  distance: number; // steps (1 to 5)
  landmark: string;
  icon: string;
  discovered: boolean;
}

export interface ActiveHunt {
  id: string;
  tier: number; // 20, 60, 100, 150, 200
  zoneName: string;
  startCoordinates: [number, number];
  currentStepIndex: number;
  clues: HuntClue[];
  attemptsRemaining: number;
  status: 'searching' | 'chest_ready' | 'completed' | 'failed';
  sandRosesReward: number;
  kamasReward: number;
}

export interface TreasureHuntState {
  sandRoses: number;
  completedHunts: number;
  activeHunt: ActiveHunt | null;
  unopenedChests: {
    tier: number;
    count: number;
  }[];
}

export const INITIAL_TREASURE_STATE: TreasureHuntState = {
  sandRoses: 0,
  completedHunts: 0,
  activeHunt: null,
  unopenedChests: []
};

const LANDMARKS = [
  { name: 'Drheller Burrow', icon: '🕳️' },
  { name: 'Hollow Tree Stump', icon: '🪵' },
  { name: 'Ancient Stone Totem', icon: '🗿' },
  { name: 'Pitted Water Well', icon: '🪣' },
  { name: 'Rusty Wagon Wheel', icon: '⚙️' },
  { name: 'Weathered Scarecrow', icon: '🌾' },
  { name: 'Bwork Cooking Pot', icon: '🍲' },
  { name: 'Mystic Crystal Cluster', icon: '🔮' },
  { name: 'Fisherman Basket', icon: '🧺' },
  { name: 'Skeleton Remains', icon: '💀' }
];

const ZONES = [
  'Astrub Outskirts',
  'Amakna Forest',
  'Cania Plains',
  'Koalak Mountain',
  'Bonta Perimeter',
  'Sidimote Moors'
];

export function startNewTreasureHunt(tier: number): ActiveHunt {
  const zone = ZONES[Math.floor(Math.random() * ZONES.length)];
  const startX = Math.floor(Math.random() * 20) - 10;
  const startY = Math.floor(Math.random() * 20) - 10;

  const directions: Direction[] = ['north', 'south', 'east', 'west'];
  const clueCount = tier >= 150 ? 5 : tier >= 100 ? 4 : 3;
  const clues: HuntClue[] = [];

  for (let i = 0; i < clueCount; i++) {
    const dir = directions[Math.floor(Math.random() * directions.length)];
    const dist = Math.floor(Math.random() * 4) + 1;
    const lm = LANDMARKS[Math.floor(Math.random() * LANDMARKS.length)];
    clues.push({
      id: `clue_${i}_${Date.now()}`,
      direction: dir,
      distance: dist,
      landmark: lm.name,
      icon: lm.icon,
      discovered: i === 0 // First clue is visible
    });
  }

  const baseRoses = tier * 4 + Math.floor(Math.random() * 30);
  const baseKamas = tier * 350 + Math.floor(Math.random() * 1500);

  return {
    id: `hunt_${Date.now()}`,
    tier,
    zoneName: zone,
    startCoordinates: [startX, startY],
    currentStepIndex: 0,
    clues,
    attemptsRemaining: 4,
    status: 'searching',
    sandRosesReward: baseRoses,
    kamasReward: baseKamas
  };
}

export interface ChestLootResult {
  sandRoses: number;
  kamas: number;
  bonusItemName?: string;
  bonusItemRarity?: 'rare' | 'epic' | 'legendary';
}

export function openTreasureChest(tier: number): ChestLootResult {
  const roses = Math.round(tier * (5 + Math.random() * 10));
  const kamas = Math.round(tier * (400 + Math.random() * 800));
  
  let bonusItemName: string | undefined;
  let bonusItemRarity: 'rare' | 'epic' | 'legendary' | undefined;

  const roll = Math.random();
  if (roll < 0.05) {
    bonusItemName = 'Crimson Dofus Fragment Map';
    bonusItemRarity = 'legendary';
  } else if (roll < 0.25) {
    bonusItemName = 'Rare Forgemagery Pa Vi Rune Pack';
    bonusItemRarity = 'epic';
  } else if (roll < 0.60) {
    bonusItemName = 'Bag of 100 Golden Wheat';
    bonusItemRarity = 'rare';
  }

  return {
    sandRoses: roses,
    kamas,
    bonusItemName,
    bonusItemRarity
  };
}
