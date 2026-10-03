// src/game/InfiniteDreams.ts
// The Infinite Dreams (Songes Infinis - Endless Roguelite Dungeon)

export interface DreamModifier {
  id: string;
  name: string;
  description: string;
  icon: string;
  effect: {
    enemyHpMultiplier?: number;
    enemyDamageMultiplier?: number;
    playerDamageReductionPct?: number;
    reflectDamagePct?: number;
  };
}

export interface DreamBoon {
  id: string;
  name: string;
  description: string;
  icon: string;
  effect: {
    damagePct?: number;
    hpMaxPct?: number;
    criticalPct?: number;
    healPerTurn?: number;
    apBonus?: number;
  };
}

export interface DreamFloor {
  floorNumber: number;
  bossName: string;
  bossIcon: string;
  hp: number;
  damage: number;
  armor: number;
  modifiers: DreamModifier[];
  reflectionsReward: number;
}

export interface DreamSanctumUpgrade {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  level: number;
  maxLevel: number;
  effectPerLevel: {
    damageBonusPct?: number;
    hpBonusPct?: number;
    startingFloor?: number;
    reflectionGainPct?: number;
  };
}

export interface InfiniteDreamsState {
  currentFloor: number;
  highestFloorCleared: number;
  astralReflections: number;
  activeBoons: DreamBoon[];
  currentRunActive: boolean;
  sanctumUpgrades: Record<string, number>; // id -> level
}

export const INITIAL_SANCTUM_UPGRADES: DreamSanctumUpgrade[] = [
  {
    id: 'astral_vitality',
    name: 'Astral Vitality',
    description: '+10% Max HP in all combats per level',
    icon: '💖',
    cost: 150,
    level: 0,
    maxLevel: 5,
    effectPerLevel: { hpBonusPct: 10 }
  },
  {
    id: 'astral_might',
    name: 'Astral Might',
    description: '+8% All Damage per level',
    icon: '⚡',
    cost: 200,
    level: 0,
    maxLevel: 5,
    effectPerLevel: { damageBonusPct: 8 }
  },
  {
    id: 'lucid_dreamer',
    name: 'Lucid Dreamer',
    description: '+20% Astral Reflection drops per level',
    icon: '✨',
    cost: 100,
    level: 0,
    maxLevel: 5,
    effectPerLevel: { reflectionGainPct: 20 }
  },
  {
    id: 'dream_waypoint',
    name: 'Oneiric Waypoint',
    description: 'Start dream runs at Floor 5/10/15/20',
    icon: '🌀',
    cost: 300,
    level: 0,
    maxLevel: 4,
    effectPerLevel: { startingFloor: 5 }
  }
];

export const AVAILABLE_BOONS: DreamBoon[] = [
  { id: 'boon_wrath', name: 'Dreamer Wrath', description: '+25% Combat Damage', icon: '🔥', effect: { damagePct: 25 } },
  { id: 'boon_vigor', name: 'Astral Vigor', description: '+30% Max HP and heal to full', icon: '💚', effect: { hpMaxPct: 30 } },
  { id: 'boon_precision', name: 'Oneiric Precision', description: '+15% Critical Hit Chance', icon: '🎯', effect: { criticalPct: 15 } },
  { id: 'boon_regenerate', name: 'Soothing Slumber', description: 'Regenerate 10% HP each turn', icon: '💧', effect: { healPerTurn: 10 } },
  { id: 'boon_surge', name: 'Astral Influx', description: '+1 Max AP in Dream Battles', icon: '⭐', effect: { apBonus: 1 } }
];

export const DREAM_MODIFIERS: DreamModifier[] = [
  { id: 'mod_nightmare_skin', name: 'Titan Armor', description: 'Boss has +50% HP', icon: '🛡️', effect: { enemyHpMultiplier: 1.5 } },
  { id: 'mod_bloodlust', name: 'Nightmare Bloodlust', description: 'Boss deals +35% damage', icon: '🩸', effect: { enemyDamageMultiplier: 1.35 } },
  { id: 'mod_thorns', name: 'Spiky Reflection', description: 'Reflects 15% damage received back to attacker', icon: '🌵', effect: { reflectDamagePct: 15 } },
  { id: 'mod_enfeeble', name: 'Shadow Cloak', description: 'Reduces player physical strikes by 20%', icon: '🌑', effect: { playerDamageReductionPct: 20 } }
];

export const INITIAL_DREAMS_STATE: InfiniteDreamsState = {
  currentFloor: 1,
  highestFloorCleared: 0,
  astralReflections: 0,
  activeBoons: [],
  currentRunActive: false,
  sanctumUpgrades: {
    astral_vitality: 0,
    astral_might: 0,
    lucid_dreamer: 0,
    dream_waypoint: 0
  }
};

export function generateDreamFloor(floorNumber: number): DreamFloor {
  const bosses = [
    { name: 'Royal Gobball of Nightmares', icon: '🐑' },
    { name: 'Corrupted Dragon Pig', icon: '🐷' },
    { name: 'Oneiric Moon Gorilla', icon: '🐒' },
    { name: 'Spectral Minotoror', icon: '🐂' },
    { name: 'Astral Soft Oak', icon: '🌳' },
    { name: 'Night Terror Kimbo', icon: '🦍' },
    { name: 'Count Harebourg Phantom', icon: '⏳' }
  ];

  const boss = bosses[(floorNumber - 1) % bosses.length];
  const hpScaling = Math.round(500 * Math.pow(1.18, floorNumber - 1));
  const dmgScaling = Math.round(60 * Math.pow(1.14, floorNumber - 1));
  const armorScaling = Math.round(20 * Math.pow(1.10, floorNumber - 1));

  // Determine active modifiers based on floor
  const activeMods: DreamModifier[] = [];
  if (floorNumber >= 3) {
    activeMods.push(DREAM_MODIFIERS[0]);
  }
  if (floorNumber >= 6) {
    activeMods.push(DREAM_MODIFIERS[1]);
  }
  if (floorNumber >= 10) {
    activeMods.push(DREAM_MODIFIERS[2]);
  }

  const reflections = Math.round(floorNumber * 25 + Math.pow(floorNumber, 1.4) * 10);

  return {
    floorNumber,
    bossName: `${boss.name} (Floor ${floorNumber})`,
    bossIcon: boss.icon,
    hp: hpScaling,
    damage: dmgScaling,
    armor: armorScaling,
    modifiers: activeMods,
    reflectionsReward: reflections
  };
}
