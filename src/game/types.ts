// Shared TypeScript interfaces for the game's data modules.
// Each data file (Monsters.ts, Recipes.ts, …) imports the types it needs from
// here, and so does App.tsx. Keeping types in one place avoids duplicate
// declarations and lets us slice large data blocks out of App.tsx safely.

export interface Spell {
  name: string;
  emoji: string;
  damageMin: number;
  damageMax: number;
  healMin?: number;
  healMax?: number;
  critChance: number; // 0 to 1
  color: string;
  levelRequired: number; // Unlocks at this level
  scalingStat?: 'strength' | 'intelligence' | 'agility' | 'chance' | 'wisdom';
}

export interface ClassTemplate {
  id: 'iop' | 'cra' | 'eniripsa' | 'sacrier' | 'enutrof';
  name: string;
  description: string;
  avatar: string;
  img: string;
  color: string;
  baseHp: number;
  baseAp: number;
  baseMp: number;
  scalingAttribute: string;
  spells: Spell[];
  statBonuses: {
    vitality?: number;
    strength?: number;
    intelligence?: number;
    agility?: number;
    chance?: number;
    wisdom?: number;
  };
}

export interface MonsterTemplate {
  type: string;
  name: string;
  maxHp: number;
  level: number;
  img: string;
  avatar: string;
  color: string;
  damageMin: number;
  damageMax: number;
  xpReward: number;
  goldReward: number;
  drops: { item: string; chance: number; qty: [number, number] }[];
}

export interface QuestObjective {
  type: 'gather' | 'defeat' | 'level';
  target: string;
  qtyRequired: number;
}

export interface Quest {
  id: string;
  title: string;
  npcName: string;
  npcEmoji: string;
  description: string;
  introDialogue: string;
  completeDialogue: string;
  minLevel: number;
  objectives: QuestObjective[];
  rewards: {
    gold?: number;
    xp?: number;
    items?: Record<string, number>;
  };
}

export interface Bounty {
  id: string;
  name: string;
  emoji: string;
  level: number;
  hp: number;
  damage: number;
  xpReward: number;
  goldReward: number;
  description: string;
  location: string;
  bgGradient: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  slot: 'hat' | 'cloak' | 'weapon' | 'ring' | 'amulet' | 'boots' | 'belt' | 'key' | 'food' | 'scroll' | 'dofus';
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  stats: {
    hp?: number;
    strength?: number;
    intelligence?: number;
    agility?: number;
    wisdom?: number;
    damage?: number;
    critChance?: number;
    ap?: number;
    mp?: number;
    chance?: number;
    oxygenCapacity?: number; // Sufokia diving stat - extends submerged duration
    frostResist?: number;    // Frigost stat - reduces frostbite stack damage
    greedStacks?: number;    // Enutrof class scaling - max greed stacks before decay
  };
  cost: { [key: string]: number };
  setName?: string;
  consumableEffect?: string;
  /** Count of forgemagic attempts (success or failure) on this instance. Used
   *  to gate mythic promotion. */
  forgeCount?: number;
  /** Mythic-only: id of the unique modifier chosen at promotion. */
  mythicModifier?: string;
}

export interface EquipmentSet {
  id: string;
  name: string;
  itemIds: string[];
  bonuses: {
    count: number;
    stats: Record<string, number>;
    bonusText: string;
  }[];
}

export interface WorldEvent {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  modifiers: {
    monsterTypes?: string[];
    combatXpBonus?: number;
    combatDropBonus?: number;
    gatheringXpBonus?: number;
    gatheringSpeedBonus?: number;
    dailyOrderBonus?: number;
    breadHealBonus?: number;
    kamasBonus?: number;
  };
  // Optional date-gated season window (month is 1-12, day is 1-31).
  // When set, the event is force-active during the window regardless of the
  // daily rotation, and excluded from rotation outside the window.
  season?: {
    startMonth: number;
    startDay: number;
    endMonth: number;
    endDay: number;
  };
}

export interface LoreCard {
  id: string;
  name: string;
  emoji: string;
  lore: string;
  unlockDescription: string;
  passive: {
    label: string;
    agility?: number;
    vitality?: number;
    wisdom?: number;
    strength?: number;
    chance?: number;
    combatDamagePct?: number;
    kamasPct?: number;
    xpPct?: number;
    allStats?: number;
  };
  checkUnlocked: (monstersKilled: Record<string, number>, almanaxCount: number, alignmentLvl: number, prestige: number) => boolean;
  getProgress: (monstersKilled: Record<string, number>, almanaxCount: number, alignmentLvl: number, prestige: number) => { current: number; needed: number };
}
