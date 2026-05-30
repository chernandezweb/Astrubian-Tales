import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Swords,
  Coins,
  Hammer,
  ShoppingBag,
  Backpack,
  Shield,
  User,
  Sparkles,
  ChevronRight,
  Plus,
  Heart,
  Flame,
  Zap,
  Wrench,
  Info,
  Skull,
  Play,
  Pause,
  Award,
  Mail,
  Key,
  LogOut,
  Trash2,
  BookOpen,
  Calendar
} from 'lucide-react';
import './App.css';
import { ItemIcon } from './components/ItemIcon';
import { ITEMS_DATABASE } from './game/Items';
import { calculateAscensionTokens } from './game/AdvancedSystems';

// Import Supabase configuration and database persistence
import { getSupabase, subscribeMultiplayer, unsubscribeMultiplayer, subscribeUserSession } from './game/Multiplayer';
import { isSupabaseConfigured } from './supabaseConfig';
import { IdleCharacterData, saveIdleCharacter, loadIdleCharacters, deleteCharacter, fetchLeaderboard, checkCharacterNameExists } from './game/CharacterPersistence';

// Import local PNG assets
import logoImg from './assets/logo.png';
import iopImg from './assets/iop.png';
import craImg from './assets/cra.png';
import eniripsaImg from './assets/eniripsa.png';
import sacrierImg from './assets/sacrier.png';
import gobballImg from './assets/gobball.png';
import wildPrespicImg from './assets/wild_prespic.png';
import alphaPrespicImg from './assets/alpha_prespic.png';
import royalGobballImg from './assets/royal-gobball.png';
import tofuImg from './assets/tofu.png';
import sunflowerImg from './assets/sunflower.png';
import cracklerImg from './assets/crackler.png';
import royalCracklerImg from './assets/royal_crackler.png';
import darkVladImg from './assets/dark_vlad.png';
import blopImg from './assets/blop.png';
import kanigerImg from './assets/kaniger.png';
import kokokoImg from './assets/kokoko.png';
import moonImg from './assets/moon.png';
import grozillaImg from './assets/grozilla.png';
import kraloveImg from './assets/kralove.png';
import softOakImg from './assets/soft_oak.png';
import kimboImg from './assets/kimbo.png';

// Interfaces
interface Position {
  x: number;
  y: number;
}

interface MasteryData {
  level: number;
  xp: number;
}

type MasteryState = Record<string, MasteryData>;

export interface PetInstance {
  id: string;
  name: string;
  level: number;
  xp: number;
  active: boolean;
}

export interface PetTemplate {
  id: string;
  name: string;
  emoji: string;
  foodId: string;
  foodName: string;
  eggCost: number;
  description: string;
  getBonusText: (level: number) => string;
  applyBonus: (level: number, stats: any) => void;
}

export const RUNE_TEMPLATES: Record<string, { name: string; emoji: string; statKey: string; xpGain: number }> = {
  rune_hp: { name: 'Vi Rune', emoji: '❤️', statKey: 'hp', xpGain: 2 },
  rune_strength: { name: 'Fo Rune', emoji: '✊', statKey: 'strength', xpGain: 5 },
  rune_intelligence: { name: 'Ine Rune', emoji: '🔥', statKey: 'intelligence', xpGain: 5 },
  rune_agility: { name: 'Age Rune', emoji: '🍃', statKey: 'agility', xpGain: 5 },
  rune_wisdom: { name: 'Sa Rune', emoji: '🎓', statKey: 'wisdom', xpGain: 15 },
  rune_crit: { name: 'Cri Rune', emoji: '✨', statKey: 'critChance', xpGain: 20 },
  rune_damage: { name: 'Do Rune', emoji: '⚔️', statKey: 'damage', xpGain: 20 },
  rune_ap: { name: 'Ga Pa Rune', emoji: '⚡', statKey: 'ap', xpGain: 100 },
  rune_mp: { name: 'Ga Pme Rune', emoji: '🏃', statKey: 'mp', xpGain: 100 }
};

export const PET_TEMPLATES: Record<string, PetTemplate> = {
  bow_meow: {
    id: 'bow_meow',
    name: 'Bow Meow',
    emoji: '🐱',
    foodId: 'fish',
    foodName: 'Astrub Gudgeon',
    eggCost: 2500,
    description: 'A cute pink feline. Loves fish and grants Vitality (HP).',
    getBonusText: (level) => `+${Math.round(level * 1.5)} Max HP`,
    applyBonus: (level, stats) => {
      stats.maxHp = (stats.maxHp || 0) + Math.round(level * 1.5);
    }
  },
  baby_tofu: {
    id: 'baby_tofu',
    name: 'Baby Tofu',
    emoji: '🐤',
    foodId: 'wheat',
    foodName: 'Golden Wheat',
    eggCost: 2500,
    description: 'A tiny fluffy bird. Loves wheat and grants Agility & Critical Hit.',
    getBonusText: (level) => `+${level} Agility, +${(level * 0.5).toFixed(1)}% Crit Chance`,
    applyBonus: (level, stats) => {
      stats.agility = (stats.agility || 0) + level;
      stats.critChance = (stats.critChance || 0) + (level * 0.005);
    }
  },
  croum: {
    id: 'croum',
    name: 'Croum',
    emoji: '🪨',
    foodId: 'iron',
    foodName: 'Iron Ore',
    eggCost: 5000,
    description: 'A small metal devourer. Eats iron and grants Strength & Flat Damage.',
    getBonusText: (level) => `+${level} Strength, +${(level * 0.5).toFixed(1)} Flat Damage`,
    applyBonus: (level, stats) => {
      stats.strength = (stats.strength || 0) + level;
      stats.damage = (stats.damage || 0) + Math.round(level * 0.5);
    }
  },
  nomoon: {
    id: 'nomoon',
    name: 'Nomoon',
    emoji: '🐵',
    foodId: 'sunflower_seed',
    foodName: 'Sunflower Seed',
    eggCost: 10000,
    description: 'A wild monkey. Loves sunflower seeds and grants Chance & Prospecting.',
    getBonusText: (level) => `+${level} Chance, +${(level * 1.5).toFixed(1)}% Drop Chance`,
    applyBonus: (level, stats) => {
      stats.chance = (stats.chance || 0) + level;
      stats.luckDropRate = (stats.luckDropRate || 0) + (level * 0.015);
    }
  },
  cawwot: {
    id: 'cawwot',
    name: 'Cawwot Pet',
    emoji: '🥕',
    foodId: 'wheat',
    foodName: 'Golden Wheat',
    eggCost: 0,
    description: 'A magical orange rabbit. Eats Golden Wheat and grants +1 Wisdom per level.',
    getBonusText: (level) => `+${level} Wisdom`,
    applyBonus: (level, stats) => {
      stats.wisdom = (stats.wisdom || 0) + level;
    }
  }
};

export interface TitleTemplate {
  id: string;
  name: string;
  bonusText: string;
  applyBonus: (stats: any) => void;
}

export const TITLES_DATABASE: Record<string, TitleTemplate> = {
  arena_gladiator: {
    id: 'arena_gladiator',
    name: 'Colosseum Gladiator',
    bonusText: '+15 Strength',
    applyBonus: (stats) => { stats.strength = (stats.strength || 0) + 15; }
  },
  arena_champion: {
    id: 'arena_champion',
    name: 'Arena Champion',
    bonusText: '+20 Max HP, +5 All Stats',
    applyBonus: (stats) => {
      stats.maxHp = (stats.maxHp || 0) + 20;
      stats.strength = (stats.strength || 0) + 5;
      stats.intelligence = (stats.intelligence || 0) + 5;
      stats.agility = (stats.agility || 0) + 5;
      stats.chance = (stats.chance || 0) + 5;
    }
  },

  astrub_apprentice: {
    id: 'astrub_apprentice',
    name: 'Astrubian Apprentice',
    bonusText: '+15 Max HP',
    applyBonus: (stats) => { stats.maxHp = (stats.maxHp || 0) + 15; }
  },
  gobball_executioner: {
    id: 'gobball_executioner',
    name: 'Gobball Executioner',
    bonusText: '+3 Strength',
    applyBonus: (stats) => { stats.strength = (stats.strength || 0) + 3; }
  },
  master_harvester: {
    id: 'master_harvester',
    name: 'Master Harvester',
    bonusText: '+3 Wisdom',
    applyBonus: (stats) => { stats.wisdom = (stats.wisdom || 0) + 3; }
  },
  grand_artificer: {
    id: 'grand_artificer',
    name: 'Grand Artificer',
    bonusText: '+3 Agility',
    applyBonus: (stats) => { stats.agility = (stats.agility || 0) + 3; }
  },
  pet_whisperer: {
    id: 'pet_whisperer',
    name: 'Pet Whisperer',
    bonusText: '+10% Drop Chance',
    applyBonus: (stats) => { stats.luckDropRate = (stats.luckDropRate || 0) + 0.10; }
  },
  chosen_one: {
    id: 'chosen_one',
    name: 'The Chosen One',
    bonusText: '+1 AP',
    applyBonus: (stats) => { stats.ap = (stats.ap || 0) + 1; }
  },
  questing_pioneer: {
    id: 'questing_pioneer',
    name: 'Questing Pioneer',
    bonusText: '+5 Wisdom',
    applyBonus: (stats) => { stats.wisdom = (stats.wisdom || 0) + 5; }
  },
  astrubian_knight: {
    id: 'astrubian_knight',
    name: 'Astrubian Knight',
    bonusText: '+1 MP',
    applyBonus: (stats) => { stats.mp = (stats.mp || 0) + 1; }
  },
  unstoppable: {
    id: 'unstoppable',
    name: 'Unstoppable',
    bonusText: '+5 Dommages',
    applyBonus: (stats) => { stats.damage = (stats.damage || 0) + 5; }
  },
  archivist: {
    id: 'archivist',
    name: 'Monster Archivist',
    bonusText: '+5 Wisdom, +2% Drop Chance',
    applyBonus: (stats) => {
      stats.wisdom = (stats.wisdom || 0) + 5;
      stats.luckDropRate = (stats.luckDropRate || 0) + 0.02;
    }
  },
  sovereign: {
    id: 'sovereign',
    name: 'Sovereign',
    bonusText: '+15 Wisdom & +25 Max HP',
    applyBonus: (stats) => {
      stats.wisdom = (stats.wisdom || 0) + 15;
      stats.maxHp = (stats.maxHp || 0) + 25;
    }
  }
};

export const ARCHMONSTERS_MAP: Record<string, {
  name: string;
  avatar: string;
  color: string;
  soulId: string;
  soulName: string;
  zoneName: string;
}> = {
  tofu: {
    name: 'Tofurky the Gobbler',
    avatar: '✨🐤',
    color: '#c084fc',
    soulId: 'soul_tofu',
    soulName: 'Soul of Tofurky the Gobbler',
    zoneName: 'Astrub Fields (Tofu)'
  },
  sunflower: {
    name: 'Sunflora the Radiant',
    avatar: '✨🌻',
    color: '#c084fc',
    soulId: 'soul_sunflower',
    soulName: 'Soul of Sunflora the Radiant',
    zoneName: 'Astrub Fields (Sunflower)'
  },
  gobball: {
    name: 'Gobball the Great',
    avatar: '✨🐑',
    color: '#c084fc',
    soulId: 'soul_gobball',
    soulName: 'Soul of Gobball the Great',
    zoneName: 'Astrub Fields (Gobball)'
  },
  prespic: {
    name: 'Presprickle the Pokey',
    avatar: '✨🦔',
    color: '#c084fc',
    soulId: 'soul_prespic',
    soulName: 'Soul of Presprickle the Pokey',
    zoneName: 'Astrub Forest (Prespic)'
  },
  alpha_prespic: {
    name: 'Presping the Sharp',
    avatar: '✨🦔👑',
    color: '#c084fc',
    soulId: 'soul_alpha_prespic',
    soulName: 'Soul of Presping the Sharp',
    zoneName: 'Astrub Forest (Alpha Prespic)'
  },
  royal_gobball: {
    name: 'Royal Gobball the Magnificent',
    avatar: '✨👑🐑',
    color: '#c084fc',
    soulId: 'soul_royal_gobball',
    soulName: 'Soul of Royal Gobball the Magnificent',
    zoneName: 'Astrub Fields (Royal Gobball)'
  },
  crackler: {
    name: 'Crackler the Craggy',
    avatar: '✨🗿',
    color: '#c084fc',
    soulId: 'soul_crackler',
    soulName: 'Soul of Crackler the Craggy',
    zoneName: 'Astrub Mines (Crackler)'
  },
  royal_crackler: {
    name: 'Royal Crackler the Gilded',
    avatar: '✨👑🗿',
    color: '#c084fc',
    soulId: 'soul_royal_crackler',
    soulName: 'Soul of Royal Crackler the Gilded',
    zoneName: 'Astrub Mines (Royal Crackler)'
  },
  blop: {
    name: 'Blopberry the Sour',
    avatar: '✨🔴',
    color: '#c084fc',
    soulId: 'soul_blop',
    soulName: 'Soul of Blopberry the Sour',
    zoneName: 'Astrub Fields (Blop)'
  },
  kaniger: {
    name: 'Kanigrowl the Fierce',
    avatar: '✨🐅',
    color: '#c084fc',
    soulId: 'soul_kaniger',
    soulName: 'Soul of Kanigrowl the Fierce',
    zoneName: 'Astrub Forest (Kaniger)'
  },
  kokoko: {
    name: 'Kokomad the Nutty',
    avatar: '✨🥥',
    color: '#c084fc',
    soulId: 'soul_kokoko',
    soulName: 'Soul of Kokomad the Nutty',
    zoneName: 'Jelly Peninsula (Kokoko)'
  },
  moon: {
    name: 'Dark Moon the Eclipsed',
    avatar: '✨🌙',
    color: '#c084fc',
    soulId: 'soul_moon',
    soulName: 'Soul of Dark Moon the Eclipsed',
    zoneName: 'Jelly Peninsula (Moon)'
  },
  grozilla: {
    name: 'Grozillax the Colossal',
    avatar: '✨🦖',
    color: '#c084fc',
    soulId: 'soul_grozilla',
    soulName: 'Soul of Grozillax the Colossal',
    zoneName: 'Frozen Peaks (Grozilla)'
  },
  kralove: {
    name: 'Kralovecraft the Eldritch',
    avatar: '✨🦑',
    color: '#c084fc',
    soulId: 'soul_kralove',
    soulName: 'Soul of Kralovecraft the Eldritch',
    zoneName: 'Frozen Peaks (Kralove)'
  },
  soft_oak: {
    name: 'Hard Oak the Ancient',
    avatar: '✨🌳',
    color: '#c084fc',
    soulId: 'soul_soft_oak',
    soulName: 'Soul of Hard Oak the Ancient',
    zoneName: 'Frozen Peaks (Soft Oak)'
  },
  kimbo: {
    name: 'Kimboss the Chieftain',
    avatar: '✨🦍',
    color: '#c084fc',
    soulId: 'soul_kimbo',
    soulName: 'Soul of Kimboss the Chieftain',
    zoneName: 'Frozen Peaks (Kimbo)'
  }
};

export interface Achievement {
  id: string;
  name: string;
  category: 'level' | 'combat' | 'gathering' | 'crafting' | 'pet' | 'quest';
  description: string;
  targetCount: number;
  xpReward: number;
  goldReward: number;
  titleReward?: string; // id of title
  checkProgress: (stats: any, charLevel: number, mastery: any, pets: any, completedQuests?: string[]) => number;
}

export const ACHIEVEMENTS_DATABASE: Achievement[] = [
  // LEVELING
  {
    id: 'lvl_10',
    name: 'First Steps in Astrub',
    category: 'level',
    description: 'Reach Character Level 10.',
    targetCount: 10,
    xpReward: 500,
    goldReward: 200,
    titleReward: 'astrub_apprentice',
    checkProgress: (stats, lvl) => lvl
  },
  {
    id: 'lvl_100',
    name: 'Respected Adventurer',
    category: 'level',
    description: 'Reach Character Level 100.',
    targetCount: 100,
    xpReward: 10000,
    goldReward: 2000,
    checkProgress: (stats, lvl) => lvl
  },
  {
    id: 'lvl_200',
    name: 'Astrubian Hero',
    category: 'level',
    description: 'Reach Character Level 200.',
    targetCount: 200,
    xpReward: 100000,
    goldReward: 10000,
    titleReward: 'chosen_one',
    checkProgress: (stats, lvl) => lvl
  },
  // COMBAT
  {
    id: 'kill_50_tofus',
    name: 'Tofu Terrorizer',
    category: 'combat',
    description: 'Defeat 50 Tofus in combat.',
    targetCount: 50,
    xpReward: 800,
    goldReward: 300,
    checkProgress: (stats) => stats.monstersKilled?.tofu || 0
  },
  {
    id: 'kill_50_prespic',
    name: 'Prespic Pursuer',
    category: 'combat',
    description: 'Defeat 50 Wild Prespics.',
    targetCount: 50,
    xpReward: 1500,
    goldReward: 600,
    checkProgress: (stats) => stats.monstersKilled?.prespic || 0
  },
  {
    id: 'kill_streak_25',
    name: 'Unstoppable',
    category: 'combat',
    description: 'Reach a 25 kill streak without dying.',
    targetCount: 25,
    xpReward: 5000,
    goldReward: 2000,
    titleReward: 'unstoppable',
    checkProgress: (stats) => stats.bestKillStreak || 0
  },
  {
    id: 'bestiary_hunter',
    name: 'Monster Archivist',
    category: 'combat',
    description: 'Reach Hunter tier (50 kills) on 3 different monster types.',
    targetCount: 3,
    xpReward: 4000,
    goldReward: 1500,
    titleReward: 'archivist',
    checkProgress: (stats) => Object.values(stats.monstersKilled || {}).filter((k: any) => (k as number) >= 50).length
  },
  {
    id: 'kill_gobball_boss',
    name: 'Royal Slaughterer',
    category: 'combat',
    description: 'Defeat the Royal Gobball 5 times.',
    targetCount: 5,
    xpReward: 3000,
    goldReward: 1000,
    titleReward: 'gobball_executioner',
    checkProgress: (stats) => stats.monstersKilled?.royal_gobball || 0
  },
  {
    id: 'kill_kimbo',
    name: 'Climbing the Canopy',
    category: 'combat',
    description: 'Defeat Kimbo (Level 200 Boss) once.',
    targetCount: 1,
    xpReward: 20000,
    goldReward: 5000,
    checkProgress: (stats) => stats.monstersKilled?.kimbo || 0
  },
  // GATHERING
  {
    id: 'gather_500_wheat',
    name: 'Reaper of Astrub',
    category: 'gathering',
    description: 'Harvest 500 Wheat stalks.',
    targetCount: 500,
    xpReward: 600,
    goldReward: 250,
    checkProgress: (stats) => stats.resourcesGathered?.wheat || 0
  },
  {
    id: 'gather_500_fish',
    name: 'The River Master',
    category: 'gathering',
    description: 'Harvest 500 Astrub Gudgeons.',
    targetCount: 500,
    xpReward: 1200,
    goldReward: 500,
    titleReward: 'master_harvester',
    checkProgress: (stats) => stats.resourcesGathered?.fish || 0
  },
  // CRAFTING
  {
    id: 'craft_50_items',
    name: 'Forge Fire',
    category: 'crafting',
    description: 'Craft a total of 50 items (gear or foods).',
    targetCount: 50,
    xpReward: 1500,
    goldReward: 500,
    titleReward: 'grand_artificer',
    checkProgress: (stats) => stats.itemsCrafted || 0
  },
  // PETS
  {
    id: 'hatch_first_pet',
    name: 'Warm Nest',
    category: 'pet',
    description: 'Hatch your very first companion pet.',
    targetCount: 1,
    xpReward: 1000,
    goldReward: 500,
    checkProgress: (stats, lvl, mastery, pets) => Object.keys(pets || {}).length
  },
  {
    id: 'lvl_50_pet',
    name: 'Pet Whisperer',
    category: 'pet',
    description: 'Raise any pet to Level 50 (MAX).',
    targetCount: 50,
    xpReward: 10000,
    goldReward: 3000,
    titleReward: 'pet_whisperer',
    checkProgress: (stats, lvl, mastery, pets) => {
      const petList = Object.values(pets || {});
      if (petList.length === 0) return 0;
      return Math.max(...petList.map((p: any) => p.level || 1));
    }
  },
  {
    id: 'complete_5_quests',
    name: 'Questing Pioneer',
    category: 'quest',
    description: 'Complete 5 Dofus campaign quests.',
    targetCount: 5,
    xpReward: 5000,
    goldReward: 1500,
    titleReward: 'questing_pioneer',
    checkProgress: (stats, lvl, mastery, pets, completedQuests) => completedQuests ? completedQuests.length : 0
  },
  {
    id: 'complete_10_quests',
    name: 'Astrubian Knight',
    category: 'quest',
    description: 'Complete all 11 Dofus campaign quests.',
    targetCount: 11,
    xpReward: 20000,
    goldReward: 5000,
    titleReward: 'astrubian_knight',
    checkProgress: (stats, lvl, mastery, pets, completedQuests) => completedQuests ? completedQuests.length : 0
  }
];

const INITIAL_MASTERIES = [
  // Gathering
  'wheat', 'wood', 'iron', 'fish',
  // Crafting / Food
  'bread', 'gudgeon_soup', 'fried_gudgeon', 'tofu_omelette', 'prespic_bristle_stew',
  // Crafting / Gear
  'adventure_hat', 'gobball_headgear', 'toady_hat', 'bouftou_cape', 'royal_gobball_ring',
  'crackler_ring', 'royal_crackler_shield', 'cawwot_dofus', 'turquoise_dofus',
  'crimson_dofus', 'moon_dofus', 'vulbis_dofus', 'ochre_dofus',
  // Monsters
  'tofu', 'sunflower', 'gobball', 'prespic', 'alpha_prespic', 'royal_gobball', 'crackler', 'royal_crackler',
  'kokoko', 'moon', 'grozilla', 'kralove', 'soft_oak', 'kimbo'
];

const getInitialMasteryState = (): MasteryState => {
  const state: MasteryState = {};
  INITIAL_MASTERIES.forEach(key => {
    state[key] = { level: 1, xp: 0 };
  });
  return state;
};

export interface MobGroup {
  id: string;
  x: number;
  y: number;
  monsters: string[];
  level: number;
  avatar: string;
}

interface Spell {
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

interface ClassTemplate {
  id: 'iop' | 'cra' | 'eniripsa' | 'sacrier';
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

interface MonsterTemplate {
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

interface QuestObjective {
  type: 'gather' | 'defeat' | 'level';
  target: string;
  qtyRequired: number;
}

interface Quest {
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

interface Bounty {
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

const BOUNTIES_DATABASE: Bounty[] = [
  {
    id: 'frakacia',
    name: 'Frakacia Kopula',
    emoji: '🧙‍♀️',
    level: 15,
    hp: 450,
    damage: 18,
    xpReward: 3500,
    goldReward: 800,
    description: 'A rogue magician outlaw terrorizing the Astrub Forest. Known to use poison and fire magic.',
    location: 'Astrub Forest',
    bgGradient: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'ogress',
    name: 'The Ogress of Astrub',
    emoji: '👹',
    level: 30,
    hp: 1200,
    damage: 45,
    xpReward: 8000,
    goldReward: 2000,
    description: 'An aggressive giantess hiding deep in the Gobball Pastures. She crushes travelers with heavy logs.',
    location: 'Gobball Pastures',
    bgGradient: 'linear-gradient(135deg, rgba(217, 119, 6, 0.15), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'padgref',
    name: 'Padgref the Great',
    emoji: '💀',
    level: 60,
    hp: 3500,
    damage: 90,
    xpReward: 25000,
    goldReward: 6000,
    description: 'A corrupted skeletal knight guarding the Sidimote Moors. Steals life force and has high armor.',
    location: 'Sidimote Moors',
    bgGradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'fuji',
    name: 'Fuji Snowfoux',
    emoji: '🦊',
    level: 100,
    hp: 8500,
    damage: 220,
    xpReward: 120000,
    goldReward: 15000,
    description: 'A mythical, rabid snow beast lurking in the Frozen Peaks. Fast, elusive, and extremely dangerous.',
    location: 'Frozen Peaks',
    bgGradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(0, 0, 0, 0.45))'
  }
];

const QUESTS_DATABASE: Quest[] = [
  {
    id: 'welcome_astrub',
    title: 'Welcome to Astrub',
    npcName: 'Acidrik Gobbling',
    npcEmoji: '🧙‍♂️',
    description: 'Learn the basics by gathering some starting materials around Astrub forest.',
    introDialogue: 'Aha, a new adventurer! Before you go fighting dragons and looking for Dofus eggs, gather some basic resources to prove your worth.',
    completeDialogue: 'Magnificent! You have the patience of an alchemist. Here is a small reward to get you started.',
    minLevel: 1,
    objectives: [
      { type: 'gather', target: 'wheat', qtyRequired: 15 },
      { type: 'gather', target: 'wood', qtyRequired: 10 }
    ],
    rewards: {
      gold: 50,
      xp: 200,
      items: { bread: 3 }
    }
  },
  {
    id: 'gobball_threat',
    title: 'The Gobball Threat',
    npcName: 'Kerubim Crepin',
    npcEmoji: '🐱',
    description: 'Astrub pastures are overrun with Gobballs. Defeat them to protect the fields!',
    introDialogue: 'Hello my little feather! The pastures outside the town are crawling with nasty Gobballs. Be a dear and thin their numbers, will you?',
    completeDialogue: 'Purr-fect! That should keep the fields safe for a while. Take these keys, they might be useful!',
    minLevel: 5,
    objectives: [
      { type: 'defeat', target: 'gobball', qtyRequired: 10 }
    ],
    rewards: {
      gold: 150,
      xp: 600,
      items: { gobball_dungeon_key: 1 }
    }
  },
  {
    id: 'deep_mines',
    title: 'Deep Mines Exploration',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'Gather Iron to help build weapons for the local town guard.',
    introDialogue: 'Hey! The town guard needs iron ore to forge defensive shields. Head down to the mines and fetch me some raw Iron.',
    completeDialogue: 'A fine haul of iron ore! The guard will be well-equipped. Take this rune for forgemagic as payment.',
    minLevel: 10,
    objectives: [
      { type: 'gather', target: 'iron', qtyRequired: 20 }
    ],
    rewards: {
      gold: 250,
      xp: 1200,
      items: { rune_fo: 2 }
    }
  },
  {
    id: 'eternal_harvest_preview',
    title: 'The Eternal Harvest',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Otomaï needs the souls of powerful monsters to complete his grand alchemical experiments.',
    introDialogue: 'Greetings, traveler. I am conducting research on ecosystem energetics. Bring me the souls of some legendary monsters to unlock raw stats!',
    completeDialogue: 'Extraordinary! The energy signature is immaculate. This will go far in my studies. Here is a precious Dofus as promised.',
    minLevel: 30,
    objectives: [
      { type: 'defeat', target: 'gobball_royal', qtyRequired: 1 },
      { type: 'defeat', target: 'royal_crackler', qtyRequired: 1 },
      { type: 'defeat', target: 'sunflower_giant', qtyRequired: 1 }
    ],
    rewards: {
      gold: 2000,
      xp: 20000,
      items: { cawwot_dofus: 1 }
    }
  },
  {
    id: 'lumberjack_haste',
    title: "Lumberjack's Haste",
    npcName: 'Acidrik Gobbling',
    npcEmoji: '🧙‍♂️',
    description: 'Gather Ash Wood to help reinforce the city walls.',
    introDialogue: 'Hello! The city walls need reinforcements. Bring me Ash Wood so we can start building.',
    completeDialogue: 'Excellent! These logs are sturdy. Take these kamas for your hard work.',
    minLevel: 10,
    objectives: [
      { type: 'gather', target: 'wood', qtyRequired: 30 }
    ],
    rewards: {
      gold: 400,
      xp: 1500
    }
  },
  {
    id: 'crackler_hunt',
    title: 'Crackler Hunt',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'Defeat Stone Cracklers to protect the mines.',
    introDialogue: 'The Stone Cracklers are blocking access to the deeper veins. Clean them out!',
    completeDialogue: 'Good job! The mines are clear. Here is your reward.',
    minLevel: 25,
    objectives: [
      { type: 'defeat', target: 'crackler', qtyRequired: 15 }
    ],
    rewards: {
      gold: 600,
      xp: 2500
    }
  },
  {
    id: 'rocky_boss',
    title: 'The Rocky Boss',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'Defeat the mighty Royal Crackler.',
    introDialogue: 'The giant Royal Crackler is causing earthquakes. Bring me its head!',
    completeDialogue: 'Incredible! You crushed the giant. Take this as a token of my gratitude.',
    minLevel: 35,
    objectives: [
      { type: 'defeat', target: 'royal_crackler', qtyRequired: 1 }
    ],
    rewards: {
      gold: 1500,
      xp: 10000
    }
  },
  {
    id: 'seeds_magic',
    title: 'Seeds of Magic',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Otomaï needs sunflower seeds for a magical potion.',
    introDialogue: 'Greetings. I am researching sunflower seed oils. Bring me Sunflower Seeds.',
    completeDialogue: 'Perfect oil yield! This will serve my research well.',
    minLevel: 20,
    objectives: [
      { type: 'gather', target: 'sunflower_seed', qtyRequired: 40 }
    ],
    rewards: {
      gold: 800,
      xp: 3500
    }
  },
  {
    id: 'tropical_harvest',
    title: 'Tropical Harvest',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Gather Ash Wood and Astrub Gudgeon.',
    introDialogue: 'I need tropical wood and fresh fish for a ritual. Bring them to me.',
    completeDialogue: 'Everything is prepared. Excellent work!',
    minLevel: 40,
    objectives: [
      { type: 'gather', target: 'wood', qtyRequired: 100 },
      { type: 'gather', target: 'fish', qtyRequired: 50 }
    ],
    rewards: {
      gold: 2500,
      xp: 15000
    }
  },
  {
    id: 'prespic_infestation',
    title: 'Prespic Infestation',
    npcName: 'Kerubim Crepin',
    npcEmoji: '🐱',
    description: 'Spiky Prespics are terrorizing Astrub fields. Thin their numbers!',
    introDialogue: 'Meow! Those prickly Prespics keep ruining my nap spots in the wheat fields. Be a darling and chase them off!',
    completeDialogue: 'Splendid! The fields are peaceful again. Here, try this omelette recipe — Prespic bristles make excellent stuffing!',
    minLevel: 10,
    objectives: [
      { type: 'defeat', target: 'prespic', qtyRequired: 12 }
    ],
    rewards: {
      gold: 350,
      xp: 900,
      items: { tofu_omelette: 5 }
    }
  },
  {
    id: 'moon_boss',
    title: 'The Moon Canopy Boss',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Defeat the legendary Moon.',
    introDialogue: 'The powerful monkey deity Moon is active. Defeat him to stabilize the island.',
    completeDialogue: 'Outstanding! The island is safe once again. You are a true hero!',
    minLevel: 75,
    objectives: [
      { type: 'defeat', target: 'moon', qtyRequired: 1 }
    ],
    rewards: {
      gold: 5000,
      xp: 50000
    }
  }
];

interface EquipmentItem {
  id: string;
  name: string;
  slot: 'hat' | 'cloak' | 'weapon' | 'ring' | 'amulet' | 'boots' | 'key' | 'food' | 'scroll' | 'dofus';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  stats: {
    hp?: number;
    strength?: number;
    intelligence?: number;
    agility?: number;
    wisdom?: number;
    damage?: number;
    critChance?: number; // extra crit
    ap?: number;
    mp?: number;
    chance?: number;
    range?: number;
  };
  cost: { [key: string]: number };
  setName?: string;
  consumableEffect?: string;
}

const isInventoryCraftSlot = (slot: string) => slot === 'key' || slot === 'food' || slot === 'scroll';

const CRAFT_SLOT_LABELS: Record<string, string> = {
  hat: 'Hat',
  cloak: 'Cloak',
  weapon: 'Weapon',
  ring: 'Ring',
  amulet: 'Amulet',
  boots: 'Boots',
  food: 'Food',
  scroll: 'Scroll',
  key: 'Key',
  dofus: 'Dofus',
};

interface FloatingText {
  id: string;
  text: string;
  color: string;
  isCrit?: boolean;
  side: 'player' | 'monster';
  offsetY: number;
  offsetX: number;
}

type CharacterStatKey = 'vitality' | 'strength' | 'intelligence' | 'agility' | 'chance' | 'wisdom';

const normalizeBaseStats = (stats: Partial<Record<CharacterStatKey, number>> = {}) => ({
  vitality: stats.vitality || 0,
  strength: stats.strength || 0,
  intelligence: stats.intelligence || 0,
  agility: stats.agility || 0,
  chance: stats.chance || 0,
  wisdom: stats.wisdom || 0
});

const formatItemName = (itemId: string) => {
  const recipe = RECIPES.find(r => r.id === itemId);
  return recipe?.name || itemId.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

const formatDropChance = (chance: number, itemId: string) => {
  return `${Math.min(chance * 100, 100).toFixed(itemId.endsWith('_dofus') ? 2 : 1)}%`;
};

const formatDropQty = (qty: [number, number]) => {
  return qty[0] === qty[1] ? `x${qty[0]}` : `x${qty[0]}-${qty[1]}`;
};

const BREAD_COOLDOWN_MS = 30_000;

const getGatherSpeedMultiplier = (toolLevel: number) => {
  return Math.max(0.05, 1 - (toolLevel - 1) * 0.10);
};

// Strip the unique instance suffix (`<recipeId>-<timestamp>` or `<recipeId>-<timestamp>-<i>`)
const getBaseRecipeId = (instanceId: string): string => {
  return instanceId.replace(/-\d+(?:-\d+)?$/, '');
};

// Estimate an item's level when not catalogued in ITEMS_DATABASE
const RARITY_LEVEL_FALLBACK: Record<string, number> = {
  common: 5,
  rare: 15,
  epic: 35,
  legendary: 70,
};

const RARITY_MAGE_MULTIPLIER: Record<string, number> = {
  common: 1.35,
  rare: 1.55,
  epic: 1.80,
  legendary: 2.10,
};

interface MagingCapResult {
  cap: number;
  baseStatVal: number;
  itemLevel: number;
  isExo: boolean;
}

const getZoneIdForCombat = (index: number): string => {
  if (index <= 3) return 'astrub_fields';
  if (index <= 5) return 'astrub_mines';
  if (index <= 7) return 'astrub_forest';
  if (index <= 9) return 'jelly_peninsula';
  return 'frozen_peaks';
};

const getZoneIdForGather = (nodeId: string): string => {
  if (nodeId === 'wheat' || nodeId === 'fish' || nodeId === 'sunflower_seed') return 'astrub_fields';
  if (nodeId === 'wood') return 'astrub_forest';
  if (nodeId === 'iron') return 'astrub_mines';
  return 'astrub_fields';
};

const getZoneName = (zoneId: string): string => {
  return zoneId.replace('_', ' ').replace(/(^\w|\s\w)/g, m => m.toUpperCase());
};

const getGatherDurationSeconds = (baseDuration: number, toolLevel: number) => {
  return baseDuration * getGatherSpeedMultiplier(toolLevel);
};

const getGatherSpeedBonusPercent = (toolLevel: number) => {
  return Math.round((1 / getGatherSpeedMultiplier(toolLevel) - 1) * 100);
};

const LANDMARK_EMOJI: Record<string, string> = {
  "Hollow Log": "🪵",
  "Broken Wagon": "🛒",
  "Glowing Totem": "🗿",
  "Skeleton Remains": "💀",
  "Sacred Tomb": "⚰️",
  "Discarded Shield": "🛡️",
  "Mystic Runestone": "📜",
  "Lost Toy": "🧸",
  "Campfire Ashes": "🔥",
  "Old Well": "⛲",
  "Mossy Barrel": "🛢️",
  "Rusty Anchor": "⚓",
  "Wooden Bench": "🪑",
  "Weathered Signpost": "🚏",
  "Suspicious Sack": "🎒",
  "Ancient Statue": "🗽",
  "Fallen Column": "🏛️",
  "Giant Mushroom": "🍄",
  "Abandoned Cart": "🚚",
  "Stray Wheelbarrow": "🛻"
};

const getLandmarksForCoordinate = (x: number, y: number, zoneId: string) => {
  // Deterministic generation
  const seed = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + (zoneId === 'astrub_forest' ? 1 : zoneId === 'astrub_fields' ? 2 : zoneId === 'astrub_mines' ? 3 : zoneId === 'jelly_peninsula' ? 4 : 5)) * 43758.5453);
  const landmarks = [
    "Hollow Log", "Broken Wagon", "Glowing Totem", "Skeleton Remains", "Sacred Tomb",
    "Discarded Shield", "Mystic Runestone", "Lost Toy", "Campfire Ashes", "Old Well",
    "Mossy Barrel", "Rusty Anchor", "Wooden Bench", "Weathered Signpost", "Suspicious Sack",
    "Ancient Statue", "Fallen Column", "Giant Mushroom", "Abandoned Cart", "Stray Wheelbarrow"
  ];
  const landscapeTypes = [
    "dense dark foliage", "rocky dirt path", "windy open clearing", "muddy crossroad",
    "quiet sunlit grove", "grassy rolling hill", "misty stone ruins", "barren excavation pit"
  ];
  const landscapeIdx = Math.floor(seed * landscapeTypes.length) % landscapeTypes.length;
  const landmarkIdx = Math.floor(seed * landmarks.length) % landmarks.length;

  return {
    landscape: landscapeTypes[landscapeIdx],
    landmark: landmarks[landmarkIdx]
  };
};

const DIRECTION_LABEL: Record<'N' | 'S' | 'E' | 'W', string> = {
  N: 'North', S: 'South', E: 'East', W: 'West'
};

const generateTreasureHunt = (zoneId?: string) => {
  const zones = ['astrub_forest', 'astrub_fields', 'astrub_mines', 'jelly_peninsula', 'frozen_peaks'];
  const finalZoneId = zoneId || zones[Math.floor(Math.random() * zones.length)];

  const startX = Math.floor(Math.random() * 9) - 4; // -4 to 4
  const startY = Math.floor(Math.random() * 9) - 4;

  let curX = startX;
  let curY = startY;

  const clues: {
    dir: 'N' | 'S' | 'E' | 'W';
    distance: number;
    targetCoords: [number, number];
    landmark: string;
    text: string;
  }[] = [];

  const numSteps = 3 + Math.floor(Math.random() * 3); // 3 to 5 steps

  for (let i = 0; i < numSteps; i++) {
    const dirs: ('N' | 'S' | 'E' | 'W')[] = ['N', 'S', 'E', 'W'];
    const lastClue = clues[clues.length - 1];
    let dir = dirs[Math.floor(Math.random() * dirs.length)];
    if (lastClue) {
      const opposites = { 'N': 'S', 'S': 'N', 'E': 'W', 'W': 'E' };
      while (dir === opposites[lastClue.dir]) {
        dir = dirs[Math.floor(Math.random() * dirs.length)];
      }
    }

    const distance = 1 + Math.floor(Math.random() * 4); // 1 to 4 steps

    if (dir === 'N') curY += distance;
    else if (dir === 'S') curY -= distance;
    else if (dir === 'E') curX += distance;
    else if (dir === 'W') curX -= distance;

    const { landmark } = getLandmarksForCoordinate(curX, curY, finalZoneId);
    clues.push({
      dir,
      distance,
      targetCoords: [curX, curY],
      landmark,
      text: `From current marker, go ${dir === 'N' ? 'North' : dir === 'S' ? 'South' : dir === 'E' ? 'East' : 'West'} to find: ${landmark}`
    });
  }

  return {
    zoneId: finalZoneId,
    startCoords: [startX, startY],
    currentCoords: [startX, startY],
    clues,
    currentStep: 0,
    digReady: false
  };
};

const getCharacteristicPointCost = (currentValue: number) => {
  if (currentValue < 100) return 1;
  if (currentValue < 200) return 2;
  if (currentValue < 300) return 3;
  if (currentValue < 400) return 4;
  return 5;
};

const getCharacteristicInvestmentCost = (value: number) => {
  let total = 0;
  for (let current = 0; current < value; current += 1) {
    total += getCharacteristicPointCost(current);
  }
  return total;
};

const getAffordableCharacteristicGain = (currentValue: number, availablePoints: number, requestedGain: number) => {
  let gain = 0;
  let spent = 0;

  while (gain < requestedGain) {
    const nextCost = getCharacteristicPointCost(currentValue + gain);
    if (spent + nextCost > availablePoints) break;
    spent += nextCost;
    gain += 1;
  }

  return { gain, spent };
};

// Data Templates
const CLASSES: Record<string, ClassTemplate> = {
  iop: {
    id: 'iop',
    name: 'Iop',
    description: 'Close-combat warrior. Specializes in heavy raw strength, dealing critical earth damage and boosting vitality.',
    avatar: '🛡️',
    img: iopImg,
    color: '#ef4444',
    baseHp: 120,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Strength (Earth Dmg)',
    spells: [
      { name: 'Pressure', emoji: '⚔️', damageMin: 8, damageMax: 14, critChance: 0.15, color: '#f87171', levelRequired: 1, scalingStat: 'strength' },
      { name: 'Divine Sword', emoji: '🗡️', damageMin: 11, damageMax: 18, critChance: 0.20, color: '#fbbf24', levelRequired: 6, scalingStat: 'strength' },
      { name: "Iop's Wrath", emoji: '🔥', damageMin: 22, damageMax: 35, critChance: 0.25, color: '#ef4444', levelRequired: 12, scalingStat: 'intelligence' },
      { name: 'Sword of Iop', emoji: '⚔️', damageMin: 30, damageMax: 48, critChance: 0.30, color: '#b91c1c', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Sword of Fate', emoji: '💥', damageMin: 45, damageMax: 70, critChance: 0.30, color: '#dc2626', levelRequired: 30, scalingStat: 'intelligence' },
      { name: 'Celestial Sword', emoji: '🌪️', damageMin: 55, damageMax: 85, critChance: 0.35, color: '#a78bfa', levelRequired: 60, scalingStat: 'agility' },
      { name: 'Concentration', emoji: '✊', damageMin: 80, damageMax: 120, critChance: 0.30, color: '#b45309', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Destructive Sword', emoji: '⚡', damageMin: 110, damageMax: 170, critChance: 0.35, color: '#ef4444', levelRequired: 140, scalingStat: 'intelligence' },
      { name: 'Wrath of the Gods', emoji: '👑', damageMin: 210, damageMax: 320, critChance: 0.40, color: '#fbbf24', levelRequired: 200, scalingStat: 'strength' }
    ],
    statBonuses: { vitality: 15, strength: 5 }
  },
  cra: {
    id: 'cra',
    name: 'Cra',
    description: 'Long-range archer. Masters high speed, rapid attacks, agility, and a very high critical strike chance.',
    avatar: '🏹',
    img: craImg,
    color: '#3b82f6',
    baseHp: 95,
    baseAp: 6,
    baseMp: 4,
    scalingAttribute: 'Agility (Air Dmg)',
    spells: [
      { name: 'Magic Arrow', emoji: '🏹', damageMin: 7, damageMax: 12, critChance: 0.30, color: '#60a5fa', levelRequired: 1, scalingStat: 'agility' },
      { name: 'Retreat Arrow', emoji: '💨', damageMin: 10, damageMax: 16, critChance: 0.35, color: '#a78bfa', levelRequired: 6, scalingStat: 'agility' },
      { name: 'Explosive Arrow', emoji: '💥', damageMin: 15, damageMax: 26, critChance: 0.40, color: '#ef4444', levelRequired: 12, scalingStat: 'intelligence' },
      { name: 'Destructive Arrow', emoji: '🎯', damageMin: 25, damageMax: 42, critChance: 0.45, color: '#b45309', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Punitive Arrow', emoji: '🏹', damageMin: 40, damageMax: 62, critChance: 0.50, color: '#2563eb', levelRequired: 30, scalingStat: 'agility' },
      { name: 'Burning Arrow', emoji: '🔥', damageMin: 55, damageMax: 82, critChance: 0.40, color: '#f97316', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Lashing Arrow', emoji: '🏹', damageMin: 75, damageMax: 115, critChance: 0.45, color: '#78350f', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Absorptive Arrow', emoji: '🍃', damageMin: 110, damageMax: 160, healMin: 25, healMax: 45, critChance: 0.50, color: '#10b981', levelRequired: 140, scalingStat: 'agility' },
      { name: 'Atonement Arrow', emoji: '🌀', damageMin: 190, damageMax: 290, critChance: 0.55, color: '#0284c7', levelRequired: 200, scalingStat: 'agility' }
    ],
    statBonuses: { agility: 8, wisdom: 2 }
  },
  eniripsa: {
    id: 'eniripsa',
    name: 'Eniripsa',
    description: 'Alchemist and healer. Sacrifices raw damage to constantly auto-heal during combat and gains wisdom faster.',
    avatar: '🧚',
    img: eniripsaImg,
    color: '#10b981',
    baseHp: 105,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Intelligence (Fire Dmg & Heals)',
    spells: [
      { name: 'Forbidden Word', emoji: '✨', damageMin: 6, damageMax: 10, critChance: 0.10, color: '#34d399', levelRequired: 1, scalingStat: 'intelligence' },
      { name: 'Revitalizing Word', emoji: '💖', damageMin: 4, damageMax: 8, healMin: 6, healMax: 12, critChance: 0.15, color: '#10b981', levelRequired: 6, scalingStat: 'intelligence' },
      { name: 'Wounding Word', emoji: '🔮', damageMin: 12, damageMax: 20, critChance: 0.20, color: '#a78bfa', levelRequired: 12, scalingStat: 'agility' },
      { name: 'Word of Youth', emoji: '🌟', damageMin: 8, damageMax: 15, healMin: 15, healMax: 25, critChance: 0.25, color: '#047857', levelRequired: 18, scalingStat: 'intelligence' },
      { name: 'Vampiric Word', emoji: '🩸', damageMin: 20, damageMax: 32, healMin: 8, healMax: 15, critChance: 0.20, color: '#3b82f6', levelRequired: 30, scalingStat: 'chance' },
      { name: 'Regenerating Word', emoji: '🌺', damageMin: 15, damageMax: 25, healMin: 30, healMax: 50, critChance: 0.25, color: '#059669', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Draining Word', emoji: '💧', damageMin: 60, damageMax: 95, healMin: 20, healMax: 40, critChance: 0.20, color: '#2563eb', levelRequired: 100, scalingStat: 'chance' },
      { name: 'Turbulent Word', emoji: '💨', damageMin: 90, damageMax: 145, critChance: 0.25, color: '#8b5cf6', levelRequired: 140, scalingStat: 'agility' },
      { name: 'Healing Word', emoji: '🌈', damageMin: 130, damageMax: 200, healMin: 90, healMax: 150, critChance: 0.30, color: '#3b82f6', levelRequired: 200, scalingStat: 'intelligence' }
    ],
    statBonuses: { intelligence: 6, wisdom: 6, chance: 8 }
  },
  sacrier: {
    id: 'sacrier',
    name: 'Sacrier',
    description: 'Berserker tank. Becomes extremely powerful as health drops, using life-steal and punishment spells.',
    avatar: '🩸',
    img: sacrierImg,
    color: '#f43f5e',
    baseHp: 160,
    baseAp: 6,
    baseMp: 3,
    scalingAttribute: 'Strength (Earth Dmg)',
    spells: [
      { name: "Sacrier's Foot", emoji: '🦶', damageMin: 8, damageMax: 13, critChance: 0.15, color: '#fb7185', levelRequired: 1, scalingStat: 'strength' },
      { name: 'Attraction', emoji: '🧲', damageMin: 11, damageMax: 17, critChance: 0.20, color: '#fda4af', levelRequired: 6, scalingStat: 'strength' },
      { name: 'Assault', emoji: '💨', damageMin: 14, damageMax: 22, critChance: 0.25, color: '#a78bfa', levelRequired: 12, scalingStat: 'agility' },
      { name: 'Punishment', emoji: '💥', damageMin: 18, damageMax: 30, critChance: 0.25, color: '#f43f5e', levelRequired: 18, scalingStat: 'strength' },
      { name: 'Fury', emoji: '😡', damageMin: 25, damageMax: 40, critChance: 0.30, color: '#e11d48', levelRequired: 30, scalingStat: 'strength' },
      { name: 'Blood Bath', emoji: '🔥', damageMin: 45, damageMax: 70, critChance: 0.30, color: '#ef4444', levelRequired: 60, scalingStat: 'intelligence' },
      { name: 'Decimation', emoji: '⚔️', damageMin: 75, damageMax: 120, critChance: 0.30, color: '#9f1239', levelRequired: 100, scalingStat: 'strength' },
      { name: 'Sacrifice Punishment', emoji: '💀', damageMin: 120, damageMax: 185, critChance: 0.35, color: '#be123c', levelRequired: 140, scalingStat: 'strength' },
      { name: 'Bloodlust Fury', emoji: '🌪️', damageMin: 170, damageMax: 260, critChance: 0.35, color: '#ec4899', levelRequired: 200, scalingStat: 'agility' }
    ],
    statBonuses: { vitality: 15, strength: 5 }
  }
};

const MONSTERS: MonsterTemplate[] = [
  {
    type: 'tofu',
    name: 'Astrub Tofu',
    level: 2,
    maxHp: 20,
    img: tofuImg,
    avatar: '🐤',
    color: '#fbbf24',
    damageMin: 2,
    damageMax: 4,
    xpReward: 15,
    goldReward: 3,
    drops: [
      { item: 'tofu_feather', chance: 0.70, qty: [1, 3] },
      { item: 'wheat', chance: 0.15, qty: [1, 2] }
    ]
  },
  {
    type: 'sunflower',
    name: 'Wild Sunflower',
    level: 5,
    maxHp: 45,
    img: sunflowerImg,
    avatar: '🌻',
    color: '#4caf50',
    damageMin: 4,
    damageMax: 8,
    xpReward: 30,
    goldReward: 6,
    drops: [
      { item: 'sunflower_seed', chance: 0.65, qty: [1, 2] },
      { item: 'wood', chance: 0.15, qty: [1, 2] },
      { item: 'cawwot_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'gobball',
    name: 'Meadow Gobball',
    level: 10,
    maxHp: 90,
    img: gobballImg,
    avatar: '🐑',
    color: '#f8fafc',
    damageMin: 8,
    damageMax: 14,
    xpReward: 70,
    goldReward: 12,
    drops: [
      { item: 'gobball_leather', chance: 0.60, qty: [1, 2] },
      { item: 'iron', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'prespic',
    name: 'Wild Prespic',
    level: 12,
    maxHp: 140,
    img: wildPrespicImg,
    avatar: '🦔',
    color: '#a78bfa',
    damageMin: 10,
    damageMax: 16,
    xpReward: 95,
    goldReward: 18,
    drops: [
      { item: 'prespic_bristle', chance: 0.65, qty: [1, 2] },
      { item: 'wheat', chance: 0.20, qty: [1, 3] },
      { item: 'tofu_feather', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'alpha_prespic',
    name: 'Alpha Prespic (Boss)',
    level: 18,
    maxHp: 280,
    img: alphaPrespicImg,
    avatar: '🦔👑',
    color: '#7c3aed',
    damageMin: 14,
    damageMax: 22,
    xpReward: 220,
    goldReward: 45,
    drops: [
      { item: 'prespic_bristle', chance: 0.90, qty: [2, 4] },
      { item: 'gobball_leather', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_gobball',
    name: 'Royal Gobball (Boss)',
    level: 20,
    maxHp: 320,
    img: royalGobballImg,
    avatar: '👑🐑',
    color: '#f59e0b',
    damageMin: 18,
    damageMax: 28,
    xpReward: 250,
    goldReward: 50,
    drops: [
      { item: 'royal_horn', chance: 0.50, qty: [1, 1] },
      { item: 'gobball_leather', chance: 0.80, qty: [2, 4] },
      { item: 'iron', chance: 0.35, qty: [1, 3] },
      { item: 'turquoise_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'crackler',
    name: 'Stone Crackler',
    level: 35,
    maxHp: 550,
    img: cracklerImg,
    avatar: '🗿',
    color: '#94a3b8',
    damageMin: 25,
    damageMax: 35,
    xpReward: 550,
    goldReward: 80,
    drops: [
      { item: 'iron', chance: 0.60, qty: [1, 3] },
      { item: 'wood', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_crackler',
    name: 'Royal Crackler (Boss)',
    level: 50,
    maxHp: 1200,
    img: royalCracklerImg,
    avatar: '👑🗿',
    color: '#fbbf24',
    damageMin: 45,
    damageMax: 60,
    xpReward: 1600,
    goldReward: 250,
    drops: [
      { item: 'royal_horn', chance: 0.50, qty: [1, 2] },
      { item: 'iron', chance: 0.80, qty: [2, 5] },
      { item: 'crimson_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'blop',
    name: 'Blop',
    level: 55,
    maxHp: 1500,
    img: blopImg,
    avatar: '🔴',
    color: '#f43f5e',
    damageMin: 65,
    damageMax: 85,
    xpReward: 3200,
    goldReward: 350,
    drops: [
      { item: 'blop_petal', chance: 0.60, qty: [1, 2] },
      { item: 'fish', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'kaniger',
    name: 'Kaniger',
    level: 70,
    maxHp: 2800,
    img: kanigerImg,
    avatar: '🐅',
    color: '#ea580c',
    damageMin: 95,
    damageMax: 125,
    xpReward: 6500,
    goldReward: 600,
    drops: [
      { item: 'kaniger_fur', chance: 0.50, qty: [1, 2] },
      { item: 'iron', chance: 0.40, qty: [2, 4] }
    ]
  },
  {
    type: 'kokoko',
    name: 'Kokoko',
    level: 75,
    maxHp: 3200,
    img: kokokoImg,
    avatar: '🌴',
    color: '#84cc16',
    damageMin: 110,
    damageMax: 140,
    xpReward: 8000,
    goldReward: 750,
    drops: [
      { item: 'coconut', chance: 0.55, qty: [1, 2] },
      { item: 'wood', chance: 0.45, qty: [2, 4] }
    ]
  },
  {
    type: 'moon',
    name: 'Moon (Boss)',
    level: 90,
    maxHp: 4500,
    img: moonImg,
    avatar: '👑🐒',
    color: '#eab308',
    damageMin: 130,
    damageMax: 180,
    xpReward: 12000,
    goldReward: 1200,
    drops: [
      { item: 'moon_comb', chance: 0.60, qty: [1, 2] },
      { item: 'moon_dofus', chance: 0.005, qty: [1, 1] }
    ]
  },
  {
    type: 'dark_vlad',
    name: 'Dark Vlad (Ultimate Boss)',
    level: 100,
    maxHp: 5000,
    img: darkVladImg,
    avatar: '🔥💀',
    color: '#ef4444',
    damageMin: 150,
    damageMax: 220,
    xpReward: 15000,
    goldReward: 1500,
    drops: [
      { item: 'royal_horn', chance: 0.80, qty: [3, 6] },
      { item: 'sunflower_seed', chance: 0.90, qty: [5, 10] },
      { item: 'gobball_leather', chance: 0.90, qty: [5, 10] },
      { item: 'emerald_dofus', chance: 0.002, qty: [1, 1] }
    ]
  },
  {
    type: 'grozilla',
    name: 'Grozilla',
    level: 120,
    maxHp: 8000,
    img: grozillaImg,
    avatar: '🦖',
    color: '#059669',
    damageMin: 180,
    damageMax: 260,
    xpReward: 25000,
    goldReward: 2500,
    drops: [
      { item: 'grozilla_scale', chance: 0.50, qty: [1, 2] },
      { item: 'vulbis_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'kralove',
    name: 'Kralove Giant',
    level: 150,
    maxHp: 12000,
    img: kraloveImg,
    avatar: '🦑',
    color: '#7c3aed',
    damageMin: 240,
    damageMax: 340,
    xpReward: 45000,
    goldReward: 4000,
    drops: [
      { item: 'kralove_tentacle', chance: 0.45, qty: [1, 2] },
      { item: 'vulbis_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'soft_oak',
    name: 'Soft Oak (Boss)',
    level: 180,
    maxHp: 18000,
    img: softOakImg,
    avatar: '🌳',
    color: '#b45309',
    damageMin: 320,
    damageMax: 450,
    xpReward: 60000,
    goldReward: 6000,
    drops: [
      { item: 'soft_oak_bark', chance: 0.40, qty: [1, 2] },
      { item: 'ochre_dofus', chance: 0.002, qty: [1, 1] }
    ]
  },
  {
    type: 'kimbo',
    name: 'Kimbo (Ultimate Boss)',
    level: 200,
    maxHp: 25000,
    img: kimboImg,
    avatar: '🦍',
    color: '#475569',
    damageMin: 400,
    damageMax: 550,
    xpReward: 100000,
    goldReward: 10000,
    drops: [
      { item: 'kimbo_fur', chance: 0.35, qty: [1, 2] },
      { item: 'ochre_dofus', chance: 0.0025, qty: [1, 1] }
    ]
  }
];

const getDailyFeaturedMonster = () => {
  const eligible = MONSTERS.filter(m => !m.name.includes('Ultimate') && m.type !== 'alpha_prespic');
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return eligible[dayOfYear % eligible.length];
};

const BESTIARY_TIERS = [
  { killsRequired: 10, label: 'Novice', xpBonus: 0.05, goldBonus: 0.03 },
  { killsRequired: 50, label: 'Hunter', xpBonus: 0.10, goldBonus: 0.05 },
  { killsRequired: 100, label: 'Slayer', xpBonus: 0.15, goldBonus: 0.08 },
  { killsRequired: 250, label: 'Exterminator', xpBonus: 0.20, goldBonus: 0.10 },
];

const getBestiaryTierIndex = (killCount: number) => {
  let tier = -1;
  for (let i = 0; i < BESTIARY_TIERS.length; i++) {
    if (killCount >= BESTIARY_TIERS[i].killsRequired) tier = i;
  }
  return tier;
};

const getBestiaryBonus = (killCount: number) => {
  const tierIdx = getBestiaryTierIndex(killCount);
  if (tierIdx < 0) return { xpMult: 1, goldMult: 1, tier: null as typeof BESTIARY_TIERS[number] | null };
  const tier = BESTIARY_TIERS[tierIdx];
  return { xpMult: 1 + tier.xpBonus, goldMult: 1 + tier.goldBonus, tier };
};

const DUNGEONS = [
  {
    id: 'tofu_dungeon',
    name: 'Tofu Dungeon',
    keyRequired: 'tofu_dungeon_key',
    levelReq: 5,
    stages: ['tofu', 'tofu', 'sunflower'],
    description: 'A feathery gauntlet through Astrub fields, ending with an angry Wild Sunflower.',
    chestReward: {
      xp: 400,
      gold: 80,
      dofusDropRate: { item: 'cawwot_dofus', chance: 0.005 }
    }
  },
  {
    id: 'gobball_dungeon',
    name: 'Gobball Dungeon',
    keyRequired: 'gobball_dungeon_key',
    levelReq: 15,
    stages: ['gobball', 'gobball', 'royal_gobball'],
    description: 'Face the herds of Astrub, culminating in a duel with the Royal Gobball.',
    chestReward: {
      xp: 800,
      gold: 150,
      dofusDropRate: { item: 'turquoise_dofus', chance: 0.01 }
    }
  },
  {
    id: 'prespic_dungeon',
    name: 'Prespic Thicket Dungeon',
    keyRequired: 'prespic_dungeon_key',
    levelReq: 12,
    stages: ['prespic', 'prespic', 'alpha_prespic'],
    description: 'Venture into the bristly thicket and confront the Alpha Prespic.',
    chestReward: {
      xp: 900,
      gold: 180,
      dofusDropRate: { item: 'turquoise_dofus', chance: 0.008 }
    }
  },
  {
    id: 'crackler_dungeon',
    name: 'Crackler Dungeon',
    keyRequired: 'crackler_dungeon_key',
    levelReq: 35,
    stages: ['crackler', 'crackler', 'royal_crackler'],
    description: 'Descend into the rocky caves to challenge the giant Royal Crackler.',
    chestReward: {
      xp: 4000,
      gold: 500,
      dofusDropRate: { item: 'crimson_dofus', chance: 0.01 }
    }
  },
  {
    id: 'moon_dungeon',
    name: 'Moon Canopy Dungeon',
    keyRequired: 'moon_dungeon_key',
    levelReq: 75,
    stages: ['kokoko', 'kokoko', 'moon'],
    description: 'Brave the tropical palm tree monsters and face the legendary monkey Moon.',
    chestReward: {
      xp: 15000,
      gold: 1500,
      dofusDropRate: { item: 'moon_dofus', chance: 0.02 }
    }
  }
];

const RECIPES: EquipmentItem[] = [
  {
    id: 'adventure_hat',
    name: 'Adventure Hat',
    slot: 'hat',
    rarity: 'common',
    stats: { hp: 15, wisdom: 2 },
    cost: { wheat: 15, wood: 5 }
  },
  {
    id: 'gobball_headgear',
    name: 'Gobball Headgear',
    slot: 'hat',
    rarity: 'rare',
    stats: { hp: 45, strength: 6 },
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
    id: 'gobball_cloak',
    name: 'Gobball Cloak',
    slot: 'cloak',
    rarity: 'rare',
    stats: { hp: 50, strength: 5, ap: 1 },
    cost: { gobball_leather: 18, iron: 5 },
    setName: 'gobball_set'
  },
  {
    id: 'mad_tofu_cloak',
    name: 'Mad Tofu Cloak',
    slot: 'cloak',
    rarity: 'legendary',
    stats: { hp: 30, agility: 18, mp: 1 },
    cost: { tofu_feather: 60, iron: 15 },
    setName: 'tofu_set'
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
    consumableEffect: 'Heals 35% Max HP (30s cooldown)',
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
  }
];

function getMagingCap(itemInstance: EquipmentItem, statKey: string): MagingCapResult {
  const baseRecipeId = getBaseRecipeId(itemInstance.id);
  const recipe = RECIPES.find(r => r.id === baseRecipeId);
  const dbItem = ITEMS_DATABASE[baseRecipeId];

  // Base value comes from the recipe definition (the "clean" item), not the maged instance
  const baseStats = (recipe?.stats || dbItem?.stats || {}) as Record<string, number>;
  const baseStatVal = baseStats[statKey] || 0;

  const rarity = itemInstance.rarity || recipe?.rarity || 'common';
  const itemLevel = dbItem?.levelRequired ?? RARITY_LEVEL_FALLBACK[rarity] ?? 5;
  const rarityMult = RARITY_MAGE_MULTIPLIER[rarity] ?? 1.35;

  const isExo = baseStatVal === 0;
  let cap = 0;

  if (statKey === 'ap' || statKey === 'mp') {
    // AP/MP: only +1 over what the item already provides (Exo AP/MP)
    cap = baseStatVal + 1;
  } else if (!isExo) {
    // Stat already on the item — grow proportionally with rarity
    cap = Math.max(baseStatVal + 1, Math.round(baseStatVal * rarityMult));
  } else {
    // Exo stat (not on base item) — small cap that scales with item level
    if (statKey === 'hp') {
      cap = Math.max(5, Math.round(itemLevel * 0.8));
    } else if (statKey === 'wisdom') {
      cap = Math.max(1, Math.round(itemLevel / 15));
    } else if (statKey === 'critChance') {
      cap = Math.max(1, Math.round(itemLevel / 30));
    } else {
      cap = Math.max(2, Math.round(itemLevel / 8));
    }
  }

  return { cap, baseStatVal, itemLevel, isExo };
}

interface EquipmentSet {
  id: string;
  name: string;
  itemIds: string[];
  bonuses: {
    count: number;
    stats: Record<string, number>;
    bonusText: string;
  }[];
}

const SETS_DATABASE: EquipmentSet[] = [
  {
    id: 'gobball_set',
    name: 'Gobball Set 🐑',
    itemIds: ['gobball_headgear', 'gobball_cloak'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 50, strength: 10, ap: 1 },
        bonusText: '+50 HP, +10 Force, +1 AP'
      }
    ]
  },
  {
    id: 'tofu_set',
    name: 'Tofu Set 🐤',
    itemIds: ['toady_hat', 'tofu_cloak', 'mad_tofu_cloak'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 30, agility: 10, mp: 1 },
        bonusText: '+30 HP, +10 Agilité, +1 MP'
      }
    ]
  },
  {
    id: 'prespic_set',
    name: 'Prespic Set 🦔',
    itemIds: ['prespic_hat', 'prespic_cloak'],
    bonuses: [
      {
        count: 2,
        stats: { wisdom: 15, damage: 3 },
        bonusText: '+15 Sagesse, +3 Dommages'
      }
    ]
  },
  {
    id: 'ancestral_set',
    name: 'Ancestral Set 🌳',
    itemIds: ['ancestral_hat', 'ancestral_boots'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 60, chance: 15, strength: 15 },
        bonusText: '+60 HP, +15 Chance, +15 Force'
      }
    ]
  },
  {
    id: 'soft_oak_set',
    name: 'Soft Oak Set 🍂',
    itemIds: ['soft_oak_hat', 'soft_oak_boots'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 100, intelligence: 25, strength: 25, ap: 1 },
        bonusText: '+100 HP, +25 Intelligence, +25 Force, +1 AP'
      }
    ]
  }
];

// ===================== WORLD EVENTS =====================
interface WorldEvent {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  modifiers: {
    monsterTypes?: string[];       // affected monster types
    combatXpBonus?: number;        // +X% combat XP for these monsters
    combatDropBonus?: number;      // +X% drop chance multiplier for these monsters
    gatheringXpBonus?: number;     // +X% gathering XP
    gatheringSpeedBonus?: number;  // speed multiplier (0.1 = 10% faster = 0.9x duration)
    dailyOrderBonus?: number;      // +X% daily order XP+Gold
    breadHealBonus?: number;       // +X% bread healing multiplier
    kamasBonus?: number;           // +X% kamas from all combat
  };
}

const WORLD_EVENTS: WorldEvent[] = [
  {
    id: 'gobball_festival',
    name: 'Gobball Festival',
    emoji: '🐑',
    description: 'The meadows bloom! Gobballs roam in great numbers, offering extra loot and combat XP.',
    color: '#f8fafc',
    modifiers: { monsterTypes: ['gobball', 'royal_gobball'], combatXpBonus: 0.20, combatDropBonus: 0.20 }
  },
  {
    id: 'miners_strike',
    name: "Miners' Strike",
    emoji: '⛏️',
    description: 'The miners of Astrub are on strike! Iron is scarce, but those who dig earn +30% Mining XP... albeit 10% slower.',
    color: '#94a3b8',
    modifiers: { gatheringXpBonus: 0.30, gatheringSpeedBonus: -0.10 }
  },
  {
    id: 'bontas_triumph',
    name: "Bonta's Triumph",
    emoji: '🕊️',
    description: 'Light shines over Bonta! All Alignment Daily Orders reward double XP and Kamas today.',
    color: '#93c5fd',
    modifiers: { dailyOrderBonus: 1.00 }
  },
  {
    id: 'alchemist_frenzy',
    name: 'Alchemist Frenzy',
    emoji: '🧪',
    description: 'The alchemists have concocted a super-formula. All bread and food items restore double HP today.',
    color: '#86efac',
    modifiers: { breadHealBonus: 1.00 }
  },
  {
    id: 'tofu_stampede',
    name: 'Tofu Stampede',
    emoji: '🐤',
    description: 'Tofus are running wild through the fields! Extra feathers for everyone!',
    color: '#fbbf24',
    modifiers: { monsterTypes: ['tofu'], combatXpBonus: 0.20, combatDropBonus: 0.20 }
  },
  {
    id: 'prespic_prank',
    name: 'Prespic Prank',
    emoji: '🦔',
    description: 'Prespics have stolen a cache of Kamas! Defeat any monster today for +25% Kamas drops.',
    color: '#a78bfa',
    modifiers: { kamasBonus: 0.25 }
  },
  {
    id: 'crackler_rampage',
    name: 'Crackler Rampage',
    emoji: '🗿',
    description: 'The stone golems are on a rampage! Cracklers grant +25% XP and +25% Drops.',
    color: '#cbd5e1',
    modifiers: { monsterTypes: ['crackler', 'royal_crackler'], combatXpBonus: 0.25, combatDropBonus: 0.25 }
  },
];

const getActiveWorldEvent = (): WorldEvent => {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return WORLD_EVENTS[dayIndex % WORLD_EVENTS.length];
};

const getWorldEventTimeRemaining = (): string => {
  const now = Date.now();
  const nextDay = (Math.floor(now / (1000 * 60 * 60 * 24)) + 1) * (1000 * 60 * 60 * 24);
  const msLeft = nextDay - now;
  const h = Math.floor(msLeft / 3600000);
  const m = Math.floor((msLeft % 3600000) / 60000);
  return `${h}h ${m}m`;
};

// ===================== LORE CARDS =====================
interface LoreCard {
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

const LORE_CARDS: LoreCard[] = [
  {
    id: 'tofu',
    name: 'Tome of the Tofu',
    emoji: '🐤',
    lore: 'The Tofu, known as the Eternal Watchbird of Astrub, has been revered since the dawn of civilization. Scholars believe they are messengers of Eniripsa herself, their feathers carrying curative properties. Young adventurers often share their first battle stories of these deceptively quick birds.',
    unlockDescription: 'Defeat 30 Tofus',
    passive: { label: '+5 Agility', agility: 5 },
    checkUnlocked: (mk) => (mk['tofu'] || 0) >= 30,
    getProgress: (mk) => ({ current: Math.min(mk['tofu'] || 0, 30), needed: 30 })
  },
  {
    id: 'gobball',
    name: 'Gobball Herder\'s Codex',
    emoji: '🐑',
    lore: 'Gobballs were once domesticated cattle, raised in the rolling meadows surrounding Astrub. A magical accident during the Chaos of Ogrest transformed them into ferocious beasts. Despite their aggression, their leather remains essential to Astrubian craftsmen, and gobball steak is still considered a delicacy.',
    unlockDescription: 'Defeat 50 Gobballs',
    passive: { label: '+15 Vitality', vitality: 15 },
    checkUnlocked: (mk) => (mk['gobball'] || 0) >= 50,
    getProgress: (mk) => ({ current: Math.min(mk['gobball'] || 0, 50), needed: 50 })
  },
  {
    id: 'prespic',
    name: 'Prespic Field Notes',
    emoji: '🦔',
    lore: 'The Prespic is a small but fierce creature native to the Astrub fields. Their bristles are prized by alchemists for brewing stamina potions. Rangers have documented that Prespics communicate through ultra-sonic squeaks, imperceptible to humanoid ears, yet detectable by the Cra\'s elven companions.',
    unlockDescription: 'Defeat 20 Prespics',
    passive: { label: '+5 Wisdom', wisdom: 5 },
    checkUnlocked: (mk) => (mk['prespic'] || 0) >= 20,
    getProgress: (mk) => ({ current: Math.min(mk['prespic'] || 0, 20), needed: 20 })
  },
  {
    id: 'royal_gobball',
    name: 'Royal Gobball Chronicle',
    emoji: '👑🐑',
    lore: 'Larger than their common kin, Royal Gobballs are the ancient lords of the Gobball herds. A legend says that the first Royal Gobball was touched by the divine light of Osamodas, granting it a golden hide. Their horns are rarer than diamonds and prized by master blacksmiths.',
    unlockDescription: 'Defeat 10 Royal Gobballs',
    passive: { label: '+3% Combat Damage', combatDamagePct: 0.03 },
    checkUnlocked: (mk) => (mk['royal_gobball'] || 0) >= 10,
    getProgress: (mk) => ({ current: Math.min(mk['royal_gobball'] || 0, 10), needed: 10 })
  },
  {
    id: 'crackler',
    name: 'Geomancer\'s Crackler Notes',
    emoji: '🗿',
    lore: 'Cracklers are living constructs of animated stone, born from the raw magic that seeps through the Astrubian mountains. Geomancers theorize they are the awakened memories of an ancient mountain deity. Their rocky carapaces have been used for construction for centuries, making them both revered and hunted.',
    unlockDescription: 'Defeat 15 Cracklers',
    passive: { label: '+5 Strength', strength: 5 },
    checkUnlocked: (mk) => (mk['crackler'] || 0) >= 15,
    getProgress: (mk) => ({ current: Math.min(mk['crackler'] || 0, 15), needed: 15 })
  },
  {
    id: 'dark_vlad',
    name: 'Forbidden Vlad Manuscript',
    emoji: '🔥💀',
    lore: 'Dark Vlad was once the most powerful Sacrier in Astrub — until his pact with the Shushu lord Rushu corrupted him beyond redemption. He prowls the deepest caves, fueled by stolen life essence. Scholars who studied his remains report that even his shadow causes spontaneous combustion. Only the bravest adventurers face him.',
    unlockDescription: 'Defeat 3 Dark Vlads',
    passive: { label: '+10 All Stats', allStats: 10 },
    checkUnlocked: (mk) => (mk['dark_vlad'] || 0) >= 3,
    getProgress: (mk) => ({ current: Math.min(mk['dark_vlad'] || 0, 3), needed: 3 })
  },
  {
    id: 'alignment',
    name: 'Codex of the Aligned',
    emoji: '⚖️',
    lore: 'Choosing an alignment in Astrub is not merely a faction choice — it is a spiritual calling. Warriors of Bonta follow the path of Justice and Light; warriors of Brakmar embrace Power and Chaos. Reaching alignment rank 10 marks an adventurer as a true champion of their chosen order, recognized across all of Astrub.',
    unlockDescription: 'Reach Alignment Level 10',
    passive: { label: '+5% Kamas from combat', kamasPct: 0.05 },
    checkUnlocked: (_, __, alignmentLvl) => alignmentLvl >= 10,
    getProgress: (_, __, alignmentLvl) => ({ current: Math.min(alignmentLvl, 10), needed: 10 })
  },
  {
    id: 'meridias',
    name: 'Meridia\'s Almanax Scroll',
    emoji: '☀️',
    lore: 'The goddess Meridia, daughter of Enutrof and guardian of calendars, accepts offerings from adventurers daily. Those who persist in their devotion for many consecutive days earn her deepest blessings. The Scroll of Meridia is awarded only to those who have made at least 5 offerings, and their names are carved into the Almanax Hall of Fame.',
    unlockDescription: 'Claim 5 Almanax Blessings',
    passive: { label: '+10 Wisdom', wisdom: 10 },
    checkUnlocked: (_, almanaxCount) => almanaxCount >= 5,
    getProgress: (_, almanaxCount) => ({ current: Math.min(almanaxCount, 5), needed: 5 })
  },
  {
    id: 'anomaly',
    name: 'Zaap Anomaly Codex',
    emoji: '🌌',
    lore: 'The Zaap network that connects the World of Twelve is not perfectly stable. Some adventurers report accessing "fracture points" in the Zaap grid, where time and space fold back upon themselves. Those who have survived a Prestige Rebirth have glimpsed these anomalies firsthand, and bear a permanent mark of temporal flux.',
    unlockDescription: 'Perform 1 Prestige Rebirth',
    passive: { label: '+5% XP from combat', xpPct: 0.05 },
    checkUnlocked: (_, __, ___, prestige) => prestige >= 1,
    getProgress: (_, __, ___, prestige) => ({ current: Math.min(prestige, 1), needed: 1 })
  },
];

const GATHER_RESOURCES = [
  { id: 'wheat', name: 'Golden Wheat', emoji: '🌾', duration: 3.5, levelReq: 1, color: '#fbbf24' },
  { id: 'wood', name: 'Ash Wood', emoji: '🪓', duration: 5.0, levelReq: 3, color: '#a16207' },
  { id: 'fish', name: 'Astrub Gudgeon', emoji: '🐟', duration: 6.5, levelReq: 5, color: '#60a5fa' },
  { id: 'iron', name: 'Iron Ore', emoji: '⛏️', duration: 8.0, levelReq: 8, color: '#94a3b8' },
  { id: 'sunflower_seed', name: 'Sunflower Seeds', emoji: '🌻', duration: 10.0, levelReq: 12, color: '#22c55e' }
];
interface AlmanaxOffering {
  id: string;
  itemName: string;
  itemEmoji: string;
  quantity: number;
  rewardXp: number;
  rewardGold: number;
  buffType: 'xp_bonus' | 'gather_speed' | 'damage_bonus';
  buffName: string;
  buffDesc: string;
}

const ALMANAX_OFFERINGS: AlmanaxOffering[] = [
  { id: 'wheat', itemName: 'Golden Wheat', itemEmoji: '🌾', quantity: 15, rewardXp: 800, rewardGold: 300, buffType: 'gather_speed', buffName: 'Gatherer\'s Speed', buffDesc: '+20% faster harvesting speed' },
  { id: 'wood', itemName: 'Ash Wood', itemEmoji: '🪓', quantity: 12, rewardXp: 1200, rewardGold: 450, buffType: 'gather_speed', buffName: 'Lumberjack\'s Haste', buffDesc: '+20% faster harvesting speed' },
  { id: 'fish', itemName: 'Astrub Gudgeon', itemEmoji: '🐟', quantity: 10, rewardXp: 1500, rewardGold: 600, buffType: 'damage_bonus', buffName: 'Sufokian Fury', buffDesc: '+10% increased damage' },
  { id: 'iron', itemName: 'Iron Ore', itemEmoji: '⛏️', quantity: 8, rewardXp: 2000, rewardGold: 800, buffType: 'damage_bonus', buffName: 'Miner\'s Might', buffDesc: '+10% increased damage' },
  { id: 'sunflower_seed', itemName: 'Sunflower Seeds', itemEmoji: '🌻', quantity: 20, rewardXp: 2500, rewardGold: 1000, buffType: 'xp_bonus', buffName: 'Alchemist\'s Insight', buffDesc: '+20% extra combat experience (XP)' },
  { id: 'gobball_leather', itemName: 'Gobball Leather', itemEmoji: '🐏', quantity: 10, rewardXp: 1800, rewardGold: 700, buffType: 'xp_bonus', buffName: 'Pasture Blessing', buffDesc: '+20% extra combat experience (XP)' },
  { id: 'tofu_feather', itemName: 'Tofu Feather', itemEmoji: '🪶', quantity: 12, rewardXp: 1600, rewardGold: 600, buffType: 'gather_speed', buffName: 'Tofu Fleetness', buffDesc: '+20% faster harvesting speed' },
  { id: 'coconut', itemName: 'Coconut', itemEmoji: '🥥', quantity: 5, rewardXp: 3500, rewardGold: 1500, buffType: 'damage_bonus', buffName: 'Moon Island Vitality', buffDesc: '+10% increased damage' },
  { id: 'kaniger_fur', itemName: 'Kaniger Fur', itemEmoji: '🐆', quantity: 3, rewardXp: 4500, rewardGold: 2000, buffType: 'xp_bonus', buffName: 'Wild Hunter Blessing', buffDesc: '+20% extra combat experience (XP)' }
];

const getDailyAlmanaxIndex = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return dayOfYear % ALMANAX_OFFERINGS.length;
};

interface AlignmentRank {
  level: number;
  bontaTitle: string;
  brakmarTitle: string;
  xpNeeded: number;
}

const ALIGNMENT_RANKS: AlignmentRank[] = [
  { level: 1, bontaTitle: 'Bontarian Recruit 🕊️', brakmarTitle: 'Brakmarian Recruit 👹', xpNeeded: 100 },
  { level: 2, bontaTitle: 'Shield Bearer 🛡️', brakmarTitle: 'Bone Breaker 🔨', xpNeeded: 250 },
  { level: 3, bontaTitle: 'Squire of Light 🌟', brakmarTitle: 'Disciple of Pain 🩸', xpNeeded: 500 },
  { level: 4, bontaTitle: 'City Guard 🏰', brakmarTitle: 'Garrison Raider ⚔️', xpNeeded: 900 },
  { level: 5, bontaTitle: 'Vanguard Knight 🦄', brakmarTitle: 'Chaos Vanguard 🔥', xpNeeded: 1500 },
  { level: 6, bontaTitle: 'Captain of the Guard 🧑‍✈️', brakmarTitle: 'Dread Captain ☠️', xpNeeded: 2500 },
  { level: 7, bontaTitle: 'Order Justiciar ⚖️', brakmarTitle: 'Scourge Justiciar 🌪️', xpNeeded: 4000 },
  { level: 8, bontaTitle: 'Holy Defender ☀️', brakmarTitle: 'Infernal Executioner 🪓', xpNeeded: 6000 },
  { level: 9, bontaTitle: 'High Seneschal 👑', brakmarTitle: 'Dread Warlord 🖤', xpNeeded: 9000 },
  { level: 10, bontaTitle: 'Bontarian Paragon 💎', brakmarTitle: 'Brakmarian Overlord 💀', xpNeeded: 0 }
];

const generateDailyAlignmentOrder = (faction: 'bonta' | 'brakmar', level: number) => {
  const isGather = Math.random() < 0.5;
  if (isGather) {
    const gatherTargets = [
      { id: 'wheat', name: 'Golden Wheat', qty: 15 + level * 3 },
      { id: 'wood', name: 'Ash Wood', qty: 10 + level * 2 },
      { id: 'fish', name: 'Astrub Gudgeon', qty: 8 + level * 2 },
      { id: 'iron', name: 'Iron Ore', qty: 5 + level * 1 }
    ];
    const picked = gatherTargets[Math.floor(Math.random() * gatherTargets.length)];
    return {
      targetType: 'gather' as const,
      targetId: picked.id,
      targetName: picked.name,
      quantityNeeded: picked.qty,
      quantityDone: 0,
      rewardXp: 50 + level * 25,
      rewardGold: 100 + level * 50,
      lastGeneratedDate: new Date().toDateString()
    };
  } else {
    const huntTargets = [
      { id: 'tofu', name: 'Tofu', qty: 8 + level * 2 },
      { id: 'gobball', name: 'Gobball', qty: 6 + level * 2 },
      { id: 'prespic', name: 'Prespic', qty: 5 + level * 2 },
      { id: 'sunflower', name: 'Evil Dandelion', qty: 5 + level * 1 },
      { id: 'crackler', name: 'Crackler', qty: 4 + level * 1 },
      { id: 'kaniger', name: 'Kaniger', qty: 3 + level * 1 }
    ];
    const picked = huntTargets[Math.floor(Math.random() * huntTargets.length)];
    return {
      targetType: 'hunt' as const,
      targetId: picked.id,
      targetName: picked.name,
      quantityNeeded: picked.qty,
      quantityDone: 0,
      rewardXp: 60 + level * 30,
      rewardGold: 120 + level * 60,
      lastGeneratedDate: new Date().toDateString()
    };
  }
};

export const App: React.FC = () => {
  // --- AUTHENTICATION STATE ---
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [guestMode, setGuestMode] = useState(() => {
    return localStorage.getItem('dofus_idle_guestMode') === 'true';
  });

  const [screen, setScreen] = useState<'auth' | 'creation' | 'game'>('auth');
  const [savedCharacters, setSavedCharacters] = useState<IdleCharacterData[]>([]);
  const [loadingChars, setLoadingChars] = useState(false);
  const [activeCharId, setActiveCharId] = useState<string | null>(null);

  const characterCreated = screen === 'game';
  const [selectedClassId, setSelectedClassId] = useState<'iop' | 'cra' | 'eniripsa' | 'sacrier'>('iop');
  const [charName, setCharName] = useState('');

  // Character stats
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [gold, setGold] = useState(100);
  const [statPoints, setStatPoints] = useState(0);
  const [purchasedStatsCount, setPurchasedStatsCount] = useState(0);
  const [baseStats, setBaseStats] = useState(normalizeBaseStats());

  // In-app Custom Dialog Modals
  interface CustomConfirmConfig {
    isOpen: boolean;
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
  }

  interface CustomPromptConfig {
    isOpen: boolean;
    message: string;
    defaultValue: string;
    onConfirm: (val: string) => void;
    onCancel?: () => void;
  }

  const [confirmConfig, setConfirmConfig] = useState<CustomConfirmConfig>({
    isOpen: false,
    message: '',
    onConfirm: () => { },
  });

  const [promptConfig, setPromptConfig] = useState<CustomPromptConfig>({
    isOpen: false,
    message: '',
    defaultValue: '',
    onConfirm: () => { },
  });

  const showConfirm = (message: string, onConfirm: () => void, onCancel?: () => void) => {
    setConfirmConfig({
      isOpen: true,
      message,
      onConfirm: () => {
        setConfirmConfig(prev => ({ ...prev, isOpen: false }));
        onConfirm();
      },
      onCancel: () => {
        setConfirmConfig(prev => ({ ...prev, isOpen: false }));
        if (onCancel) onCancel();
      }
    });
  };

  const showPrompt = (message: string, defaultValue: string, onConfirm: (val: string) => void, onCancel?: () => void) => {
    setPromptConfig({
      isOpen: true,
      message,
      defaultValue,
      onConfirm: (val) => {
        setPromptConfig(prev => ({ ...prev, isOpen: false }));
        onConfirm(val);
      },
      onCancel: () => {
        setPromptConfig(prev => ({ ...prev, isOpen: false }));
        if (onCancel) onCancel();
      }
    });
  };

  const [currentHp, setCurrentHp] = useState(100);

  // Equipment slots
  const [equipped, setEquipped] = useState<Record<string, EquipmentItem | null>>({
    hat: null,
    cloak: null,
    weapon: null,
    ring: null,
    amulet: null,
    boots: null,
    dofus1: null,
    dofus2: null,
    dofus3: null,
    dofus4: null,
    dofus5: null,
    dofus6: null
  });
  const [selectedEquipSlot, setSelectedEquipSlot] = useState<string | null>(null);
  const [activeDungeonId, setActiveDungeonId] = useState<string | null>(null);
  const [dungeonStage, setDungeonStage] = useState<number>(0);

  // Inventories (materials + crafted gear items)
  const [inventory, setInventory] = useState<Record<string, number>>({
    wheat: 0,
    bread: 0,
    fish: 0,
    gudgeon_soup: 0,
    fried_gudgeon: 0,
    tofu_omelette: 0,
    wood: 0,
    iron: 0,
    sunflower_seed: 0,
    tofu_feather: 0,
    gobball_leather: 0,
    royal_horn: 0,
    tofu_key: 0,
    gobball_key: 0,
    // New mob drops
    blop_petal: 0,
    kaniger_fur: 0,
    coconut: 0,
    moon_comb: 0,
    grozilla_scale: 0,
    kralove_tentacle: 0,
    soft_oak_bark: 0,
    kimbo_fur: 0,
    prespic_bristle: 0,
    tofu_dungeon_key: 0,
    prespic_dungeon_key: 0,
    prespic_bristle_stew: 0,
    soul_stone: 0
  });

  const [craftedInventory, setCraftedInventory] = useState<EquipmentItem[]>([]);

  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'adventure' | 'gathering' | 'crafting' | 'shop' | 'inventory' | 'social' | 'mastery' | 'pets' | 'achievements' | 'quests' | 'spells' | 'almanax' | 'colosseum' | 'anomaly'>('adventure');

  // HDV Marketplace States
  const [shopSubTab, setShopSubTab] = useState<'stats' | 'hdv' | 'alchemist'>('stats');
  const [hdvSubTab, setHdvSubTab] = useState<'buy' | 'sell'>('buy');
  const [hdvCategoryFilter, setHdvCategoryFilter] = useState<'all' | 'resources' | 'runes' | 'pet_items' | 'equipment'>('all');
  const [hdvListings, setHdvListings] = useState<any[]>([]);

  // Guild & Perceptor States
  const [socialSubTab, setSocialSubTab] = useState<'leaderboard' | 'guild'>('leaderboard');
  const [guild, setGuild] = useState<any | null>(null);
  const [perceptors, setPerceptors] = useState<any[]>([]);
  const [mastery, setMastery] = useState<MasteryState>(getInitialMasteryState());
  const [pets, setPets] = useState<Record<string, PetInstance>>({});
  const [petEggs, setPetEggs] = useState<Record<string, number>>({});
  const [completedAchievements, setCompletedAchievements] = useState<string[]>([]);
  const [activeQuests, setActiveQuests] = useState<Record<string, number[]>>({});
  const [completedQuests, setCompletedQuests] = useState<string[]>([]);
  const [completedBounties, setCompletedBounties] = useState<string[]>([]);
  const [spellLevels, setSpellLevels] = useState<Record<string, number>>({});
  const [almanaxOffering, setAlmanaxOffering] = useState<AlmanaxOffering | null>(null);
  const [almanaxBuff, setAlmanaxBuff] = useState<{ type: 'xp_bonus' | 'gather_speed' | 'damage_bonus'; name: string; desc: string; timeLeft: number } | null>(null);
  const [lastAlmanaxClaimedDate, setLastAlmanaxClaimedDate] = useState<string | null>(null);
  const [almatokens, setAlmatokens] = useState<number>(0);
  const [alignment, setAlignment] = useState<'neutral' | 'bonta' | 'brakmar'>('neutral');
  const [alignmentLevel, setAlignmentLevel] = useState<number>(1);
  const [alignmentXp, setAlignmentXp] = useState<number>(0);
  const [alignmentDailyOrder, setAlignmentDailyOrder] = useState<{
    targetType: 'gather' | 'hunt';
    targetId: string;
    targetName: string;
    quantityNeeded: number;
    quantityDone: number;
    rewardXp: number;
    rewardGold: number;
    lastGeneratedDate?: string;
    completed?: boolean;
  } | null>(null);
  const [activePrismZone, setActivePrismZone] = useState<string | null>(null);
  const [kolossokens, setKolossokens] = useState<number>(0);
  const [colosseumRating, setColosseumRating] = useState<number>(1000);
  const [activeColosseumMatch, setActiveColosseumMatch] = useState<any>(null);
  const [mounts, setMounts] = useState<Record<string, { id: string; name: string; level: number; xp: number; energy: number; active: boolean }>>({});
  const [equippedMount, setEquippedMount] = useState<string | null>(null);
  const [petsSubTab, setPetsSubTab] = useState<'pets' | 'mounts'>('pets');

  const [rosesOfSands, setRosesOfSands] = useState<number>(0);
  const [activeTreasureHunt, setActiveTreasureHunt] = useState<any | null>(null);
  const [treasureHuntResult, setTreasureHuntResult] = useState<{
    zoneId: string;
    huntLvl: number;
    rosesGained: number;
    chestId: string;
    chestLabel: string;
    timestamp: number;
  } | null>(null);

  const [zoneControl, setZoneControl] = useState<Record<string, number>>({
    'astrub_forest': 50,
    'astrub_mines': 50,
    'astrub_fields': 50,
    'jelly_peninsula': 50,
    'frozen_peaks': 50,
  });
  const [activeBountyId, setActiveBountyId] = useState<string | null>(null);
  const [questsSubTab, setQuestsSubTab] = useState<'campaign' | 'bounty' | 'alignment' | 'treasureHunt' | 'harvest' | 'daily'>('campaign');
  const [completedHarvestSouls, setCompletedHarvestSouls] = useState<string[]>([]);
  const [runeSockets, setRuneSockets] = useState<Record<string, string[]>>({
    hat: [], cloak: [], weapon: [], ring: [], amulet: [], boots: []
  });
  const [dailyMedals, setDailyMedals] = useState<number>(0);
  const [dailyChallenges, setDailyChallenges] = useState<any[]>([]);
  const [lastChallengeResetDate, setLastChallengeResetDate] = useState<string | null>(null);
  const [purchasedTitles, setPurchasedTitles] = useState<string[]>([]);
  const [unlockedLoreCards, setUnlockedLoreCards] = useState<string[]>([]);
  const [inventorySubTab, setInventorySubTab] = useState<'bag' | 'smithmagic'>('bag');
  const [activeTitle, setActiveTitle] = useState<string | null>(null);
  const [achievementStats, setAchievementStats] = useState<{
    monstersKilled: Record<string, number>;
    resourcesGathered: Record<string, number>;
    itemsCrafted: number;
    bestKillStreak?: number;
  }>({ monstersKilled: {}, resourcesGathered: {}, itemsCrafted: 0, bestKillStreak: 0 });
  const [craftingSearch, setCraftingSearch] = useState('');
  const [craftingFilter, setCraftingFilter] = useState('all');
  const [craftingStatFilter, setCraftingStatFilter] = useState('all');

  // Dungeon gauntlet state
  const [activeDungeon, setActiveDungeon] = useState<'tofu' | 'gobball' | null>(null);
  const [dungeonWave, setDungeonWave] = useState<number>(1);

  // Leaderboard and presence state
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [onlinePlayers, setOnlinePlayers] = useState<any[]>([]);
  const [allCharactersList, setAllCharactersList] = useState<any[]>([]);

  // PWA Download/Install prompt state & listener
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(true);
  const [isKicked, setIsKicked] = useState(false);
  const [prestigeLevel, setPrestigeLevel] = useState<number>(0);
  const [prestigeTokens, setPrestigeTokens] = useState<number>(0);
  const [prestigeUpgrades, setPrestigeUpgrades] = useState<Record<string, number>>({
    xp: 0,
    prospecting: 0,
    kamas: 0,
    gathering: 0,
    power: 0
  });
  const [lifetimeXp, setLifetimeXp] = useState<number>(0);
  const [offlineReport, setOfflineReport] = useState<any>(null);
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // User Session Lock (Anti-Dual Login)
  useEffect(() => {
    if (!sessionUser) return;

    const unsubscribe = subscribeUserSession(sessionUser.id, () => {
      setIsKicked(true);
      unsubscribeMultiplayer();
    });

    return () => {
      unsubscribe();
    };
  }, [sessionUser]);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA install outcome: ${outcome}`);
    setDeferredPrompt(null);
  };

  // Idle loops toggles
  const [adventurePaused, setAdventurePaused] = useState(false);
  const [selectedZone, setSelectedZone] = useState(0); // Index in MONSTERS
  const [activeMonster, setActiveMonster] = useState<any>(null);
  const activeMonsterRef = useRef<any>(null);
  useEffect(() => { activeMonsterRef.current = activeMonster; }, [activeMonster]);

  // Combat Challenges
  const CHALLENGES = [
    { name: 'Blitzkrieg', description: 'Defeat the monster in 3 turns or fewer.', emoji: '⚡', bonus: 0.30 },
    { name: 'Barbarian', description: 'Do not heal yourself during this fight.', emoji: '🪓', bonus: 0.30 },
    { name: 'Focus', description: 'Do not cast the same spell twice in a row.', emoji: '👁️', bonus: 0.25 },
    { name: 'Tightrope', description: 'Do not dodge any monster attacks.', emoji: '🕸️', bonus: 0.25 },
    { name: 'Survivor', description: 'Finish the fight with at least 80% HP.', emoji: '🛡️', bonus: 0.30 },
    { name: 'Overkill', description: 'Never get hit during this fight.', emoji: '💎', bonus: 0.35 },
    { name: 'Reckless', description: 'Finish the fight with 25% HP or less.', emoji: '🩸', bonus: 0.25 },
    { name: 'Versatile', description: 'Use at least 3 different spells during this fight.', emoji: '🎭', bonus: 0.25 }
  ];
  const [activeChallenge, setActiveChallenge] = useState<any>(null);
  const [challengeTurns, setChallengeTurns] = useState(0);
  const [lastSpellCast, setLastSpellCast] = useState('');
  const [combatKillStreak, setCombatKillStreak] = useState(0);
  const combatTookDamageRef = useRef(false);
  const spellsUsedThisFightRef = useRef<Set<string>>(new Set());
  const queuedFightDamageBonusRef = useRef(0);
  const activeFightDamageBonusRef = useRef(0);
  const performCombatActionRef = useRef<() => void>(() => { });
  const nextBreadUseAtRef = useRef(0);
  const [breadCooldownRemainingMs, setBreadCooldownRemainingMs] = useState(0);
  const [combatLogs, setCombatLogs] = useState<string[]>([]);
  const [combatProgress, setCombatProgress] = useState(0); // 0 to 100
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const startBreadCooldown = useCallback(() => {
    const nextUseAt = Date.now() + BREAD_COOLDOWN_MS;
    nextBreadUseAtRef.current = nextUseAt;
    setBreadCooldownRemainingMs(BREAD_COOLDOWN_MS);
  }, []);

  // Recovery mode (when player dies)
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryProgress, setRecoveryProgress] = useState(0);

  // Gathering
  const [activeGatherId, setActiveGatherId] = useState<string | null>(null);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<string | null>(null);
  const [selectedMageItemInstanceId, setSelectedMageItemInstanceId] = useState<string | null>(null);
  const [selectedRuneKey, setSelectedRuneKey] = useState<string | null>(null);
  const [craftingSubTab, setCraftingSubTab] = useState<'recipes' | 'forgemagic'>('recipes');
  const [mageHistory, setMageHistory] = useState<{ text: string; color: string; timestamp: string }[]>([]);

  const [gatherProgress, setGatherProgress] = useState<Record<string, number>>({
    wheat: 0,
    fish: 0,
    wood: 0,
    iron: 0,
    sunflower_seed: 0
  });

  // Upgrades
  const [toolsUpgrade, setToolsUpgrade] = useState<Record<string, number>>({
    wheat: 1,
    fish: 1,
    wood: 1,
    iron: 1,
    sunflower_seed: 1
  });
  const [shopUpgrades, setShopUpgrades] = useState({
    wisdomMultiplier: 0, // Level of wisdom training (+15% XP)
    prospectingMultiplier: 0, // Level of prospecting training (+10% drop chance)
    autoHealBread: false // Auto-bread heal active
  });

  // Visual combat state flags for animations
  const [playerHitShake, setPlayerHitShake] = useState(false);
  const [monsterHitShake, setMonsterHitShake] = useState(false);
  const [playerFlashDamage, setPlayerFlashDamage] = useState(false);
  const [monsterFlashDamage, setMonsterFlashDamage] = useState(false);
  const [playerFlashHeal, setPlayerFlashHeal] = useState(false);

  // Stats computation memo
  const classTemplate = CLASSES[selectedClassId] || CLASSES.iop;

  const computedStats = useMemo(() => {
    let hpBonus = 0;
    const powerLevel = prestigeUpgrades?.power || 0;
    let strBonus = 0;
    let intBonus = 0;
    let agiBonus = 0;
    let chanceBonus = 0;
    let wisBonus = 0;
    let rawDmg = 0;
    let extraAp = 0;
    let extraMp = 0;
    let critChanceBonus = 0;

    // Class base bonuses
    const classBase = CLASSES[selectedClassId];
    if (classBase) {
      hpBonus += classBase.baseHp;
      extraAp += classBase.baseAp;
      extraMp += classBase.baseMp;
      strBonus += classBase.statBonuses.strength || 0;
      intBonus += classBase.statBonuses.intelligence || 0;
      agiBonus += classBase.statBonuses.agility || 0;
      chanceBonus += classBase.statBonuses.chance || 0;
      wisBonus += classBase.statBonuses.wisdom || 0;
      hpBonus += (classBase.statBonuses.vitality || 0) * 5;
    }

    // Allocate from stat points trained
    hpBonus += baseStats.vitality * 5;
    strBonus += baseStats.strength + powerLevel * 5;
    intBonus += baseStats.intelligence + powerLevel * 5;
    agiBonus += baseStats.agility + powerLevel * 5;
    chanceBonus += baseStats.chance + powerLevel * 5;
    wisBonus += baseStats.wisdom;

    // Guild Passive Upgrades
    if (guild && guild.upgrades) {
      const gWis = guild.upgrades.wisdom || 0;
      const gPower = guild.upgrades.power || 0;
      wisBonus += gWis * 2;
      strBonus += gPower * 2;
      intBonus += gPower * 2;
      agiBonus += gPower * 2;
      chanceBonus += gPower * 2;
    }

    // Add equipped item bonuses
    Object.values(equipped).forEach(item => {
      if (item && typeof item === 'object' && item.stats) {
        hpBonus += item.stats.hp || 0;
        strBonus += item.stats.strength || 0;
        intBonus += item.stats.intelligence || 0;
        agiBonus += item.stats.agility || 0;
        chanceBonus += item.stats.chance || 0;
        wisBonus += item.stats.wisdom || 0;
        rawDmg += item.stats.damage || 0;
        extraAp += item.stats.ap || 0;
        extraMp += item.stats.mp || 0;
        critChanceBonus += item.stats.critChance || 0;
      }
    });

    // Add Set bonuses
    const setCounts: Record<string, number> = {};
    Object.values(equipped).forEach(item => {
      if (item && typeof item === 'object' && item.id) {
        const baseId = item.id.split('-')[0];
        const matchingSet = SETS_DATABASE.find(set => set.itemIds.includes(baseId));
        if (matchingSet) {
          setCounts[matchingSet.id] = (setCounts[matchingSet.id] || 0) + 1;
        }
      }
    });

    Object.entries(setCounts).forEach(([setId, count]) => {
      const setDef = SETS_DATABASE.find(s => s.id === setId);
      if (setDef) {
        const sortedBonuses = [...setDef.bonuses].sort((a, b) => b.count - a.count);
        const activeBonus = sortedBonuses.find(b => count >= b.count);
        if (activeBonus) {
          hpBonus += activeBonus.stats.hp || 0;
          strBonus += activeBonus.stats.strength || 0;
          intBonus += activeBonus.stats.intelligence || 0;
          agiBonus += activeBonus.stats.agility || 0;
          chanceBonus += activeBonus.stats.chance || 0;
          wisBonus += activeBonus.stats.wisdom || 0;
          rawDmg += activeBonus.stats.damage || 0;
          extraAp += activeBonus.stats.ap || 0;
          extraMp += activeBonus.stats.mp || 0;
          critChanceBonus += activeBonus.stats.critChance || 0;
        }
      }
    });

    // Add equipped/active pet bonuses
    let petDropRateBonus = 0;
    const activePet = Object.values(pets).find(p => p.active);
    if (activePet) {
      const template = PET_TEMPLATES[activePet.id];
      if (template) {
        if (activePet.id === 'bow_meow') {
          hpBonus += Math.round(activePet.level * 1.5);
        } else if (activePet.id === 'baby_tofu') {
          agiBonus += activePet.level;
          critChanceBonus += activePet.level * 0.005;
        } else if (activePet.id === 'croum') {
          strBonus += activePet.level;
          rawDmg += Math.round(activePet.level * 0.5);
        } else if (activePet.id === 'nomoon') {
          chanceBonus += activePet.level;
          petDropRateBonus = activePet.level * 0.015;
        }
      }
    }

    // Add equipped/active mount bonuses
    if (equippedMount && mounts[equippedMount]) {
      const activeMount = mounts[equippedMount];
      if (activeMount.energy > 0) {
        hpBonus += activeMount.level * 2;
        if (activeMount.id === 'golden_dragoturkey') {
          wisBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'crimson_dragoturkey') {
          strBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'ebony_dragoturkey') {
          agiBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'plum_dragoturkey') {
          rawDmg += Math.floor(activeMount.level * 0.3);
        }
      }
    }

    // Add equipped Title bonus
    let titleDropRateBonus = 0;
    if (activeTitle) {
      const titleTemplate = TITLES_DATABASE[activeTitle];
      if (titleTemplate) {
        if (activeTitle === 'astrub_apprentice') {
          hpBonus += 15;
        } else if (activeTitle === 'gobball_executioner') {
          strBonus += 3;
        } else if (activeTitle === 'master_harvester') {
          wisBonus += 3;
        } else if (activeTitle === 'grand_artificer') {
          agiBonus += 3;
        } else if (activeTitle === 'pet_whisperer') {
          titleDropRateBonus += 0.10;
        } else if (activeTitle === 'chosen_one') {
          extraAp += 1;
        }
      }
    }

    // Lore Card passive bonuses
    for (const card of LORE_CARDS) {
      if (unlockedLoreCards.includes(card.id)) {
        hpBonus += (card.passive.vitality || 0) * 5;
        strBonus += card.passive.strength || 0;
        intBonus += 0; // no int cards yet
        agiBonus += card.passive.agility || 0;
        chanceBonus += card.passive.chance || 0;
        wisBonus += card.passive.wisdom || 0;
        const all = card.passive.allStats || 0;
        if (all > 0) {
          strBonus += all;
          intBonus += all;
          agiBonus += all;
          chanceBonus += all;
          wisBonus += all;
          hpBonus += all * 5;
        }
      }
    }

    const maxHp = hpBonus;
    // Chance (Water): each point gives 0.3% lucky strike chance (double dmg) and 0.5% drop rate bonus
    const luckyStrikeChance = chanceBonus * 0.003;
    const luckDropRate = chanceBonus * 0.005;
    return {
      maxHp,
      ap: extraAp,
      mp: extraMp,
      strength: strBonus,
      intelligence: intBonus,
      agility: agiBonus,
      chance: chanceBonus,
      wisdom: wisBonus,
      damage: rawDmg,
      critChance: 0.05 + critChanceBonus + (agiBonus * 0.002), // 5% base + agility scaling + gear
      luckyStrikeChance, // chance to deal double damage (water magic)
      luckDropRate: luckDropRate + petDropRateBonus + titleDropRateBonus // bonus additive drop rate multiplier
    };
  }, [selectedClassId, baseStats, equipped, pets, activeTitle, mounts, equippedMount, prestigeUpgrades, guild, unlockedLoreCards]);

  const dropChanceMultiplier = useMemo(() => {
    const prestigeProspectingMult = 1 + (prestigeLevel * 0.05);
    const prestigeProspectingFlat = (prestigeUpgrades?.prospecting || 0) * 15;
    const guildProspectingFlat = guild && guild.upgrades ? (guild.upgrades.prospecting || 0) * 3 : 0;
    const luckBonus = 1 + (computedStats.luckDropRate || 0);
    const baseProspecting = (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * luckBonus;
    return baseProspecting + ((prestigeProspectingFlat + guildProspectingFlat) * 0.01);
  }, [computedStats.mp, computedStats.luckDropRate, prestigeLevel, shopUpgrades.prospectingMultiplier, prestigeUpgrades, guild]);

  const totalEquipStats = useMemo(() => {
    const totals = { hp: 0, strength: 0, intelligence: 0, agility: 0, chance: 0, wisdom: 0, ap: 0, mp: 0, range: 0 };

    // Add base equipment stats
    Object.values(equipped).forEach(item => {
      if (item && typeof item === 'object' && item.stats) {
        totals.hp += item.stats.hp || 0;
        totals.strength += item.stats.strength || 0;
        totals.intelligence += item.stats.intelligence || 0;
        totals.agility += item.stats.agility || 0;
        totals.chance += item.stats.chance || 0;
        totals.wisdom += item.stats.wisdom || 0;
        totals.ap += item.stats.ap || 0;
        totals.mp += item.stats.mp || 0;
        totals.range += item.stats.range || 0;
      }
    });

    // Add set bonuses
    const setCounts: Record<string, number> = {};
    Object.values(equipped).forEach(item => {
      if (item && typeof item === 'object' && item.id) {
        const baseId = item.id.split('-')[0];
        const matchingSet = SETS_DATABASE.find(set => set.itemIds.includes(baseId));
        if (matchingSet) {
          setCounts[matchingSet.id] = (setCounts[matchingSet.id] || 0) + 1;
        }
      }
    });

    Object.entries(setCounts).forEach(([setId, count]) => {
      const setDef = SETS_DATABASE.find(s => s.id === setId);
      if (setDef) {
        const sortedBonuses = [...setDef.bonuses].sort((a, b) => b.count - a.count);
        const activeBonus = sortedBonuses.find(b => count >= b.count);
        if (activeBonus) {
          totals.hp += activeBonus.stats.hp || 0;
          totals.strength += activeBonus.stats.strength || 0;
          totals.intelligence += activeBonus.stats.intelligence || 0;
          totals.agility += activeBonus.stats.agility || 0;
          totals.chance += activeBonus.stats.chance || 0;
          totals.wisdom += activeBonus.stats.wisdom || 0;
          totals.ap += activeBonus.stats.ap || 0;
          totals.mp += activeBonus.stats.mp || 0;
          totals.range += activeBonus.stats.range || 0;
        }
      }
    });

    return totals;
  }, [equipped]);

  const xpNeeded = useMemo(() => {
    return Math.round(150 * Math.pow(level, 2.2));
  }, [level]);

  // XP required to go from level 1 all the way to level 100 (one full prestige cycle)
  const xpPerPrestigeCycle = (() => {
    let total = 0;
    for (let i = 1; i < 100; i++) total += Math.round(150 * Math.pow(i, 2.2));
    return total;
  })();

  // Compute the cumulative total XP a player has earned across all levels and all prestiges.
  // Uses max(lifetimeXp, prestige * xpPerPrestigeCycle) as the base so that players who
  // prestiged before lifetimeXp tracking was added still get a realistic floor.
  const computeTotalXP = (lvl: number, currentXp: number, baseLifetimeXp: number = 0, prestige: number = 0): number => {
    const prestigeFloor = prestige * xpPerPrestigeCycle;
    let total = Math.max(baseLifetimeXp, prestigeFloor);
    for (let i = 1; i < lvl; i++) {
      total += Math.round(150 * Math.pow(i, 2.2));
    }
    return total + currentXp;
  };


  // Sync current HP with changes to max HP
  useEffect(() => {
    setCurrentHp(prev => Math.min(computedStats.maxHp, prev));
  }, [computedStats.maxHp]);

  // --- AUTH/SESSION UTILITIES ---
  const getUserId = useCallback(() => {
    if (sessionUser?.id) return sessionUser.id;
    let guestId = localStorage.getItem('dofus_idle_guestId');
    if (!guestId) {
      guestId = 'guest_' + Math.random().toString(36).substring(2, 12);
      localStorage.setItem('dofus_idle_guestId', guestId);
    }
    return guestId;
  }, [sessionUser]);

  // Handle session status on startup
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setGuestMode(true);
      setScreen('creation');
      // If there is an offline guest save locally, try loading it
      const saved = localStorage.getItem('dofus_idle_save');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          if (data.charName) setCharName(data.charName);
          if (data.selectedClassId) setSelectedClassId(data.selectedClassId);
          if (data.level) setLevel(data.level);
          if (data.xp) setXp(data.xp);
          if (data.gold) setGold(data.gold);
          if (data.statPoints) setStatPoints(data.statPoints);
          if (data.baseStats) setBaseStats(normalizeBaseStats(data.baseStats));
          if (data.equipped) setEquipped(data.equipped);
          if (data.inventory) setInventory(data.inventory);
          if (data.craftedInventory) setCraftedInventory(data.craftedInventory);
          if (data.toolsUpgrade) setToolsUpgrade(data.toolsUpgrade);
          if (data.shopUpgrades) setShopUpgrades(data.shopUpgrades);
          if (data.purchasedStatsCount !== undefined) setPurchasedStatsCount(data.purchasedStatsCount);
          else if (data.friends && data.friends.purchasedStatsCount !== undefined) setPurchasedStatsCount(data.friends.purchasedStatsCount);
          if (data.currentHp) setCurrentHp(data.currentHp);
          setScreen('game');
        } catch { }
      }
      return;
    }

    const client = getSupabase();
    if (client) {
      client.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setSessionUser(session.user);
          setScreen(prev => prev === 'auth' ? 'creation' : prev);
        } else if (guestMode) {
          setScreen(prev => prev === 'auth' ? 'creation' : prev);
        }
      });

      const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setSessionUser(session.user);
          setScreen(prev => prev === 'auth' ? 'creation' : prev);
        } else {
          setSessionUser(null);
          if (!guestMode) {
            setScreen('auth');
          }
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [guestMode]);

  // Load saved characters list
  useEffect(() => {
    if (screen === 'creation') {
      setLoadingChars(true);
      const userId = getUserId();
      loadIdleCharacters(userId).then(chars => {
        setSavedCharacters(chars);
        setLoadingChars(false);
      });
    }
  }, [screen, getUserId]);

  // Auth Action Handlers
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    if (!authEmail || !authPassword) {
      setAuthError('Please fill in all fields.');
      return;
    }
    setAuthLoading(true);

    try {
      const client = getSupabase();
      if (!client) {
        setAuthError('Supabase is not configured yet. Play as guest instead!');
        setAuthLoading(false);
        return;
      }

      const { data, error } = await client.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });

      if (error) {
        setAuthError(error.message);
      } else if (data.session) {
        setSessionUser(data.session.user);
        setScreen('creation');
        localStorage.removeItem('dofus_idle_guestMode');
        setGuestMode(false);
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during sign-in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUp = async () => {
    setAuthError('');
    setAuthMessage('');
    if (!authEmail || !authPassword) {
      setAuthError('Please fill in all fields.');
      return;
    }
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    setAuthLoading(true);

    try {
      const client = getSupabase();
      if (!client) {
        setAuthError('Supabase is not configured yet. Play as guest instead!');
        setAuthLoading(false);
        return;
      }

      const { data, error } = await client.auth.signUp({
        email: authEmail,
        password: authPassword,
      });

      if (error) {
        setAuthError(error.message);
      } else {
        setAuthMessage('Account created! Please log in now.');
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during account creation.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePlayAsGuest = () => {
    localStorage.setItem('dofus_idle_guestMode', 'true');
    setGuestMode(true);
    setScreen('creation');
  };

  const resetAllCharacterStates = () => {
    setActiveCharId(null);
    setCharName('');
    setLevel(1);
    setXp(0);
    setGold(100);
    setStatPoints(0);
    setBaseStats(normalizeBaseStats());
    setEquipped({ hat: null, cloak: null, weapon: null, ring: null, amulet: null, boots: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
    setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, tofu_omelette: 0, prespic_bristle_stew: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, tofu_dungeon_key: 0, prespic_dungeon_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0, prespic_bristle: 0 });
    setCraftedInventory([]);
    setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
    setShopUpgrades({ wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false });
    setActiveGatherId(null);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    setCombatLogs([]);
    setIsRecovering(false);
    setSpellLevels({});
    setCombatKillStreak(0);
    setAlmanaxOffering(null);
    setAlmanaxBuff(null);
    setLastAlmanaxClaimedDate(null);
    setAlmatokens(0);
    setAlignment('neutral');
    setAlignmentLevel(1);
    setAlignmentXp(0);
    setAlignmentDailyOrder(null);
    setZoneControl({ astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 });
    setKolossokens(0);
    setColosseumRating(1000);
    setActiveColosseumMatch(null);
    setMounts({});
    setEquippedMount(null);
    setPrestigeTokens(0);
    setPrestigeUpgrades({ xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 });
    setHdvListings([]);
    setGuild(null);
    setPerceptors([]);
  };

  const handleLogout = async () => {
    const client = getSupabase();
    if (client) {
      await client.auth.signOut();
    }
    localStorage.removeItem('dofus_idle_guestMode');
    setGuestMode(false);
    setSessionUser(null);
    setScreen('auth');
    resetAllCharacterStates();
  };

  const BASE_RESOURCE_PRICES: Record<string, number> = {
    wheat: 3, bread: 15, fish: 5, gudgeon_soup: 30, fried_gudgeon: 25, tofu_omelette: 40, prespic_bristle_stew: 55,
    wood: 6, iron: 8, sunflower_seed: 4, tofu_feather: 12, gobball_leather: 15,
    royal_horn: 60, tofu_key: 100, gobball_key: 150, tofu_dungeon_key: 80, prespic_dungeon_key: 120, blop_petal: 25, prespic_bristle: 18,
    kaniger_fur: 35, coconut: 20, moon_comb: 80, grozilla_scale: 150,
    kralove_tentacle: 200, soft_oak_bark: 250, kimbo_fur: 300
  };

  const generateMockListings = () => {
    const listings: any[] = [];
    const resources = Object.keys(BASE_RESOURCE_PRICES);
    const runes = Object.keys(RUNE_TEMPLATES);
    const pets = Object.keys(PET_TEMPLATES);

    // Generate mock resources
    const resCount = 8 + Math.floor(Math.random() * 5);
    for (let i = 0; i < resCount; i++) {
      const resId = resources[Math.floor(Math.random() * resources.length)];
      const basePrice = BASE_RESOURCE_PRICES[resId] || 5;
      const quantity = [10, 50, 100][Math.floor(Math.random() * 3)];
      const price = Math.round(basePrice * quantity * (0.8 + Math.random() * 0.5));
      const seller = `Merchant-${Math.floor(Math.random() * 1000)}`;
      listings.push({
        id: `mock-res-${i}-${Date.now()}-${Math.random()}`,
        name: resId.charAt(0).toUpperCase() + resId.slice(1).replace('_', ' '),
        itemId: resId,
        price,
        quantity,
        seller,
        category: 'resources'
      });
    }

    // Generate mock runes
    const runeCount = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < runeCount; i++) {
      const rKey = runes[Math.floor(Math.random() * runes.length)];
      const rune = RUNE_TEMPLATES[rKey];
      let basePrice = 150;
      if (rKey === 'rune_hp') basePrice = 80;
      else if (rKey === 'rune_wisdom') basePrice = 400;
      else if (rKey === 'rune_crit') basePrice = 500;
      else if (rKey === 'rune_damage') basePrice = 600;
      else if (rKey === 'rune_ap' || rKey === 'rune_mp') basePrice = 2500;

      const quantity = [1, 5][Math.floor(Math.random() * 2)];
      const price = Math.round(basePrice * quantity * (0.9 + Math.random() * 0.3));
      const seller = `RuneCrafter-${Math.floor(Math.random() * 1000)}`;
      listings.push({
        id: `mock-rune-${i}-${Date.now()}-${Math.random()}`,
        name: rune.name,
        itemId: rKey,
        price,
        quantity,
        seller,
        category: 'runes'
      });
    }

    // Generate mock pet items
    const petCount = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < petCount; i++) {
      const pKey = pets[Math.floor(Math.random() * pets.length)];
      const pet = PET_TEMPLATES[pKey];
      const seller = `Zookeeper-${Math.floor(Math.random() * 1000)}`;
      listings.push({
        id: `mock-pet-${i}-${Date.now()}-${Math.random()}`,
        name: `${pet.name} Egg`,
        itemId: `${pKey}_egg`,
        price: Math.round(pet.eggCost * (0.95 + Math.random() * 0.2)),
        quantity: 1,
        seller,
        category: 'pet_items'
      });
    }

    // Generate mock equipment
    const equipCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < equipCount; i++) {
      const recipe = RECIPES[Math.floor(Math.random() * RECIPES.length)];
      if (!recipe || isInventoryCraftSlot(recipe.slot)) continue;
      const baseDef = ITEMS_DATABASE[recipe.id];
      const lvlReq = baseDef?.levelRequired || 10;
      const basePrice = lvlReq * 120;
      const price = Math.round(basePrice * (0.85 + Math.random() * 0.4));
      const seller = `Smith-${Math.floor(Math.random() * 1000)}`;
      listings.push({
        id: `mock-equip-${i}-${Date.now()}-${Math.random()}`,
        name: recipe.name,
        itemId: recipe.id,
        price,
        quantity: 1,
        seller,
        category: 'equipment',
        originalItem: { ...recipe, id: `${recipe.id}-${Date.now()}-mock-${i}-${Math.random()}` }
      });
    }

    return listings;
  };

  const handleLoadCharacter = (char: IdleCharacterData) => {
    if (char.id) setActiveCharId(char.id);
    if (char.name) setCharName(char.name);
    if (char.class_name) setSelectedClassId(char.class_name as any);
    setLevel(char.level ?? 1);
    setXp(char.xp ?? 0);
    if (char.gold !== undefined) setGold(char.gold); else setGold(100);
    if (char.stat_points !== undefined) setStatPoints(char.stat_points);
    if (char.base_stats) setBaseStats(normalizeBaseStats(char.base_stats));

    // Resolve equipment to full EquipmentItem objects
    const resolvedEquipped: Record<string, EquipmentItem | null> = {
      hat: null,
      cloak: null,
      weapon: null,
      ring: null,
      amulet: null,
      boots: null,
      dofus1: null,
      dofus2: null,
      dofus3: null,
      dofus4: null,
      dofus5: null,
      dofus6: null
    };

    if (char.equipment) {
      Object.entries(char.equipment).forEach(([slot, item]) => {
        if (!item) return;
        if (typeof item === 'string') {
          const recipeId = item.split('-')[0];
          const recipe = RECIPES.find(r => r.id === recipeId);
          if (recipe) {
            resolvedEquipped[slot] = { ...recipe, id: item };
          }
        } else if (typeof item === 'object' && !(item as any).stats) {
          const itemId = (item as any).id || '';
          const recipeId = itemId.split('-')[0];
          const recipe = RECIPES.find(r => r.id === recipeId);
          if (recipe) {
            resolvedEquipped[slot] = { ...recipe, id: itemId };
          }
        } else if (typeof item === 'object' && (item as any).stats) {
          resolvedEquipped[slot] = item as EquipmentItem;
        }
      });
    }
    setEquipped(resolvedEquipped);

    // Resolve bag items
    const resolvedBag: EquipmentItem[] = [];
    let migratedBreadCount = 0;
    if (char.bag) {
      char.bag.forEach((item: any) => {
        if (!item) return;
        if (typeof item === 'string') {
          const recipeId = item.split('-')[0];
          if (recipeId === 'bread') {
            migratedBreadCount += 1;
            return;
          }
          const recipe = RECIPES.find(r => r.id === recipeId);
          if (recipe) {
            resolvedBag.push({ ...recipe, id: item });
          }
        } else if (typeof item === 'object' && !item.stats) {
          const itemId = item.id || '';
          const recipeId = itemId.split('-')[0];
          if (recipeId === 'bread') {
            migratedBreadCount += 1;
            return;
          }
          const recipe = RECIPES.find(r => r.id === recipeId);
          if (recipe) {
            resolvedBag.push({ ...recipe, id: itemId });
          }
        } else if (typeof item === 'object' && item.stats) {
          const itemId = item.id || '';
          const recipeId = itemId.split('-')[0];
          if (recipeId === 'bread') {
            migratedBreadCount += 1;
            return;
          }
          resolvedBag.push(item);
        }
      });
    }

    if (char.map_x !== undefined) setSelectedZone(char.map_x);

    let charPrestige = 0;
    if (char.friends) {
      if (char.friends.inventory) {
        const loadedInv = { ...char.friends.inventory };
        if (migratedBreadCount > 0) {
          loadedInv.bread = (loadedInv.bread || 0) + migratedBreadCount;
        }

        // Auto-migrate any Dofus/Trophy items stuck in material inventory
        Object.entries(loadedInv).forEach(([key, qty]) => {
          if (qty > 0) {
            const recipe = RECIPES.find(r => r.id === key);
            if (recipe && !isInventoryCraftSlot(recipe.slot)) {
              for (let i = 0; i < qty; i++) {
                resolvedBag.push({
                  ...recipe,
                  id: `${recipe.id}-${Date.now()}-migrated-${i}`
                });
              }
              delete loadedInv[key];
            }
          }
        });

        setInventory(loadedInv);
      } else if (migratedBreadCount > 0) {
        setInventory(prev => ({ ...prev, bread: (prev.bread || 0) + migratedBreadCount }));
      }

      setCraftedInventory(resolvedBag);
      if (char.friends.shopUpgrades) setShopUpgrades(char.friends.shopUpgrades);
      if (char.friends.toolsUpgrade) setToolsUpgrade(char.friends.toolsUpgrade);
      if (char.friends.purchasedStatsCount !== undefined) setPurchasedStatsCount(char.friends.purchasedStatsCount);
      else setPurchasedStatsCount(0);
      if (char.friends.prestige !== undefined) {
        setPrestigeLevel(char.friends.prestige);
        charPrestige = char.friends.prestige;
      } else {
        setPrestigeLevel(0);
      }
      setPrestigeTokens(char.friends.prestigeTokens || 0);
      setPrestigeUpgrades(char.friends.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 });
      setLifetimeXp(char.friends.lifetimeXp || 0);
      if (char.friends.mastery) {
        const mergedMastery = getInitialMasteryState();
        Object.entries(char.friends.mastery).forEach(([key, val]) => {
          if (mergedMastery[key] && val && typeof val === 'object') {
            mergedMastery[key] = {
              level: (val as any).level || 1,
              xp: (val as any).xp || 0
            };
          }
        });
        setMastery(mergedMastery);
      } else {
        setMastery(getInitialMasteryState());
      }
      if (char.friends.pets) {
        setPets(char.friends.pets);
      } else {
        setPets({});
      }
      if (char.friends.petEggs) {
        setPetEggs(char.friends.petEggs);
      } else {
        setPetEggs({});
      }
      if (char.friends.completedAchievements) {
        setCompletedAchievements(char.friends.completedAchievements);
      } else {
        setCompletedAchievements([]);
      }
      if (char.friends.activeQuests) {
        setActiveQuests(char.friends.activeQuests);
      } else {
        setActiveQuests({});
      }
      if (char.friends.completedQuests) {
        setCompletedQuests(char.friends.completedQuests);
      } else {
        setCompletedQuests([]);
      }
      if (char.friends.completedBounties) {
        setCompletedBounties(char.friends.completedBounties);
      } else {
        setCompletedBounties([]);
      }
      if (char.friends.completedHarvestSouls) {
        setCompletedHarvestSouls(char.friends.completedHarvestSouls);
      } else {
        setCompletedHarvestSouls([]);
      }
      if (char.friends.runeSockets) {
        setRuneSockets(char.friends.runeSockets);
      } else {
        setRuneSockets({ hat: [], cloak: [], weapon: [], ring: [], amulet: [], boots: [] });
      }
      if (char.friends.spellLevels) {
        setSpellLevels(char.friends.spellLevels);
      } else {
        setSpellLevels({});
      }
      if (char.friends.activeTitle !== undefined) {
        setActiveTitle(char.friends.activeTitle);
      } else {
        setActiveTitle(null);
      }
      if (char.friends.achievementStats) {
        setAchievementStats({
          monstersKilled: char.friends.achievementStats.monstersKilled || {},
          resourcesGathered: char.friends.achievementStats.resourcesGathered || {},
          itemsCrafted: char.friends.achievementStats.itemsCrafted || 0,
          bestKillStreak: char.friends.achievementStats.bestKillStreak || 0
        });
      } else {
        setAchievementStats({ monstersKilled: {}, resourcesGathered: {}, itemsCrafted: 0, bestKillStreak: 0 });
      }
      if (typeof char.friends.combatKillStreak === 'number') {
        setCombatKillStreak(char.friends.combatKillStreak);
      } else {
        setCombatKillStreak(0);
      }
      if (char.friends.lastAlmanaxClaimedDate) {
        setLastAlmanaxClaimedDate(char.friends.lastAlmanaxClaimedDate);
      } else {
        setLastAlmanaxClaimedDate(null);
      }
      if (char.friends.almanaxBuff) {
        setAlmanaxBuff(char.friends.almanaxBuff);
      } else {
        setAlmanaxBuff(null);
      }
      if (typeof (char.friends as any).almatokens === 'number') {
        setAlmatokens((char.friends as any).almatokens);
      } else {
        setAlmatokens(0);
      }
      setAlignment(char.friends.alignment || 'neutral');
      setAlignmentLevel(char.friends.alignmentLevel || 1);
      setAlignmentXp(char.friends.alignmentXp || 0);
      setAlignmentDailyOrder(char.friends.alignmentDailyOrder || null);
      if (char.friends.hdvListings) {
        setHdvListings([...char.friends.hdvListings, ...generateMockListings()]);
      } else {
        setHdvListings(generateMockListings());
      }
      setGuild(char.friends.guild || null);
      setPerceptors(char.friends.perceptors || []);
      setRosesOfSands(char.friends.rosesOfSands || 0);
      setActiveTreasureHunt(char.friends.activeTreasureHunt || null);
      setKolossokens(char.friends.kolossokens || 0);
      setColosseumRating(char.friends.colosseumRating || 1000);
      setMounts(char.friends.mounts || {});
      setEquippedMount(char.friends.equippedMount || null);
      if (char.friends.zoneControl) {
        setZoneControl(char.friends.zoneControl);
      } else {
        setZoneControl({ astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 });
      }
    } else {
      setPrestigeLevel(0);
      setLifetimeXp(0);
      setMastery(getInitialMasteryState());
      setPets({});
      setPetEggs({});
      setCompletedAchievements([]);
      setActiveQuests({});
      setCompletedQuests([]);
      setCompletedBounties([]);
      setCompletedHarvestSouls([]);
      setSpellLevels({});
      setActiveTitle(null);
      setAchievementStats({ monstersKilled: {}, resourcesGathered: {}, itemsCrafted: 0, bestKillStreak: 0 });
      setAlmanaxOffering(null);
      setAlmanaxBuff(null);
      setLastAlmanaxClaimedDate(null);
      setAlmatokens(0);
      setAlignment('neutral');
      setAlignmentLevel(1);
      setAlignmentXp(0);
      setAlignmentDailyOrder(null);
      setZoneControl({ astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 });
      setHdvListings(generateMockListings());
      setGuild(null);
      setPerceptors([]);
      setRosesOfSands(0);
      setActiveTreasureHunt(null);
      setKolossokens(0);
      setColosseumRating(1000);
      setActiveColosseumMatch(null);
      setMounts({});
      setEquippedMount(null);
    }

    // Offline progress check
    if (char.updated_at) {
      const lastSaved = new Date(char.updated_at).getTime();
      const elapsedSeconds = (Date.now() - lastSaved) / 1000;
      if (elapsedSeconds > 60) {
        const cappedSeconds = Math.min(elapsedSeconds, 43200); // 12h max
        const minutes = Math.floor(cappedSeconds / 60);
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        let durationText = `${minutes} minute(s)`;
        if (hours > 0) durationText = `${hours} hour(s) and ${remainingMinutes} minute(s)`;

        let xpGained = 0;
        let goldGained = 0;
        const itemsLooted: Record<string, number> = {};
        const resourcesGathered: Record<string, number> = {};
        const masteryXpGained: Record<string, number> = {};
        const equipmentLootedOffline: EquipmentItem[] = [];

        const offlinePrestigeUpgrades = char.friends?.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0 };
        const prestigeXpMult = 1 + (charPrestige * 0.05) + ((offlinePrestigeUpgrades.xp || 0) * 0.10);
        const prestigeProspectingMult = 1 + (charPrestige * 0.05) + ((offlinePrestigeUpgrades.prospecting || 0) * 0.15);

        // Calculate player stats for offline simulation
        const baseClass = CLASSES[char.class_name as any] || CLASSES.iop;
        let playerMaxHp = baseClass.baseHp + (char.base_stats?.vitality || 0) * 5;
        const powerLvl = offlinePrestigeUpgrades.power || 0;
        let playerStrength = (char.base_stats?.strength || 0) + (baseClass.statBonuses.strength || 0) + powerLvl * 5;
        let playerIntelligence = (char.base_stats?.intelligence || 0) + (baseClass.statBonuses.intelligence || 0) + powerLvl * 5;
        let playerAgility = (char.base_stats?.agility || 0) + (baseClass.statBonuses.agility || 0) + powerLvl * 5;
        let playerChance = (char.base_stats?.chance || 0) + (baseClass.statBonuses.chance || 0) + powerLvl * 5;
        let playerWisdom = (char.base_stats?.wisdom || 0) + (baseClass.statBonuses.wisdom || 0);
        let playerDamage = 0;
        let playerAp = baseClass.baseAp;
        let playerMp = baseClass.baseMp;

        Object.values(resolvedEquipped).forEach(item => {
          if (item && item.stats) {
            playerMaxHp += item.stats.hp || 0;
            playerStrength += item.stats.strength || 0;
            playerIntelligence += item.stats.intelligence || 0;
            playerAgility += item.stats.agility || 0;
            playerChance += item.stats.chance || 0;
            playerWisdom += item.stats.wisdom || 0;
            playerDamage += item.stats.damage || 0;
            playerAp += item.stats.ap || 0;
            playerMp += item.stats.mp || 0;
          }
        });

        const setCounts: Record<string, number> = {};
        Object.values(resolvedEquipped).forEach(item => {
          if (item && item.id) {
            const baseId = item.id.split('-')[0];
            const matchingSet = SETS_DATABASE.find(set => set.itemIds.includes(baseId));
            if (matchingSet) {
              setCounts[matchingSet.id] = (setCounts[matchingSet.id] || 0) + 1;
            }
          }
        });
        Object.entries(setCounts).forEach(([setId, count]) => {
          const setDef = SETS_DATABASE.find(s => s.id === setId);
          if (setDef) {
            const sortedBonuses = [...setDef.bonuses].sort((a, b) => b.count - a.count);
            const activeBonus = sortedBonuses.find(b => count >= b.count);
            if (activeBonus) {
              playerMaxHp += activeBonus.stats.hp || 0;
              playerStrength += activeBonus.stats.strength || 0;
              playerIntelligence += activeBonus.stats.intelligence || 0;
              playerAgility += activeBonus.stats.agility || 0;
              playerChance += activeBonus.stats.chance || 0;
              playerWisdom += activeBonus.stats.wisdom || 0;
              playerDamage += activeBonus.stats.damage || 0;
              playerAp += activeBonus.stats.ap || 0;
              playerMp += activeBonus.stats.mp || 0;
            }
          }
        });

        const primaryStatKey = char.class_name === 'iop' ? 'strength' :
          char.class_name === 'cra' ? 'agility' :
            char.class_name === 'eniripsa' ? 'intelligence' :
              'strength'; // sacrier
        const primaryStatVal = primaryStatKey === 'strength' ? playerStrength :
          primaryStatKey === 'agility' ? playerAgility :
            primaryStatKey === 'intelligence' ? playerIntelligence : playerStrength;

        const availableSpells = baseClass.spells.filter(s => !s.levelRequired || (char.level || 1) >= s.levelRequired);
        const averageBaseDmg = availableSpells.reduce((acc, s) => acc + (s.damageMin + s.damageMax) / 2, 0) / (availableSpells.length || 1);
        const playerAvgDmg = Math.round((averageBaseDmg + playerDamage) * (1 + primaryStatVal / 100));

        const extraAp = Math.max(0, playerAp - 6);
        const doubleCastChance = extraAp * 0.15;
        const playerDmgPerTurn = playerAvgDmg * (1 + doubleCastChance);

        const getOfflineWinRate = (monster: any) => {
          const monsterAvgDmg = (monster.damageMin + monster.damageMax) / 2;
          const strengthReduction = Math.min(0.35, (playerStrength / (playerStrength + 1000)) * 0.35);
          const mitigatedMonsterDmg = Math.max(1, Math.round(monsterAvgDmg * (1 - strengthReduction)));

          const dodgeChance = playerMp * 0.05;
          const monsterDmgPerTurn = mitigatedMonsterDmg * (1 - dodgeChance);

          const playerTurnsToKill = monster.maxHp / playerDmgPerTurn;
          const monsterTurnsToKill = playerMaxHp / monsterDmgPerTurn;

          if (playerTurnsToKill >= monsterTurnsToKill) {
            return Math.max(0.01, (monsterTurnsToKill / playerTurnsToKill) * 0.5);
          } else {
            return Math.min(0.95, 1 - (playerTurnsToKill / monsterTurnsToKill) * 0.2);
          }
        };

        const activeGatherIdVal = char.friends?.activeGatherId || null;
        const adventurePausedVal = char.friends?.adventurePaused !== undefined ? char.friends.adventurePaused : false;

        let focusName = 'Resting';
        let isGathering = false;

        if (activeGatherIdVal) {
          isGathering = true;
          focusName = `Gathering ${activeGatherIdVal.replace('_', ' ')}`;
          const toolLvl = char.friends?.toolsUpgrade?.[activeGatherIdVal] || 1;

          const resource = GATHER_RESOURCES.find(r => r.id === activeGatherIdVal);
          const baseDuration = resource ? resource.duration : 3.5;
          const offlineMasteryLvl = char.friends?.mastery?.[activeGatherIdVal]?.level || 1;
          const offlineMasterySpeedMult = 1 - (offlineMasteryLvl - 1) * 0.005;
          const offlinePrestigeGatherSpeedMult = 1 - ((offlinePrestigeUpgrades.gathering || 0) * 0.05);
          const gatherInterval = Math.max(0.1, getGatherDurationSeconds(baseDuration, toolLvl) * offlineMasterySpeedMult * offlinePrestigeGatherSpeedMult);

          const harvests = Math.floor(cappedSeconds / gatherInterval);
          if (harvests > 0) {
            masteryXpGained[activeGatherIdVal] = harvests * 5;
            const baseQty = 1.5; // Average of 1 and 2
            const multiplier = Math.floor((toolLvl - 1) / 5) + 1;
            const offlineDoubleYieldChance = (offlineMasteryLvl - 1) * 0.005;
            const finalQty = Math.round(harvests * baseQty * multiplier * (1 + offlineDoubleYieldChance));
            resourcesGathered[activeGatherIdVal] = finalQty;

            // Offline key drops (nerfed further to 0.01% baseline + 0.001% per level)
            const keyDropChance = 0.0001 + (toolLvl * 0.00001);
            const keysQty = Math.floor(harvests * keyDropChance);
            if (keysQty > 0) {
              let keyDropped = '';
              if (activeGatherIdVal === 'wheat' || activeGatherIdVal === 'fish') {
                keyDropped = 'tofu_dungeon_key';
              } else if (activeGatherIdVal === 'wood') {
                keyDropped = 'gobball_dungeon_key';
              } else if (activeGatherIdVal === 'sunflower_seed') {
                keyDropped = 'crackler_dungeon_key';
              }
              if (keyDropped) {
                itemsLooted[keyDropped] = keysQty;
              }
            }
          }

          // While gathering, character also earns XP and gold from passive idle combat (50% efficiency)
          if (!adventurePausedVal) {
            const zoneIdx = char.map_x !== undefined ? char.map_x : 0;
            const monster = MONSTERS[zoneIdx] || MONSTERS[0];
            const combatCycles = Math.floor(cappedSeconds / 12);
            const winRate = getOfflineWinRate(monster);
            const wins = Math.floor(combatCycles * winRate * 0.5); // 50% efficiency while gathering

            if (wins > 0) {
              masteryXpGained[monster.type] = wins * 8;
              const wisdomVal = char.base_stats?.wisdom || 0;
              const wisdomMultiplier = char.friends?.shopUpgrades?.wisdomMultiplier || 0;
              const wisdomXpScale = 1 + wisdomMultiplier * 0.20 + (wisdomVal * 0.02);
              xpGained = Math.round(wins * monster.xpReward * wisdomXpScale * prestigeXpMult);

              const prospectingMultiplier = char.friends?.shopUpgrades?.prospectingMultiplier || 0;
              const prospectingScale = 1 + prospectingMultiplier * 0.15;
              goldGained = Math.round(wins * monster.goldReward * prospectingScale * prestigeProspectingMult);
            }
          }
        } else if (!adventurePausedVal) {
          const zoneIdx = char.map_x !== undefined ? char.map_x : 0;
          const monster = MONSTERS[zoneIdx] || MONSTERS[0];
          focusName = `Fighting ${monster.name}`;

          const combatCycles = Math.floor(cappedSeconds / 12);
          const winRate = getOfflineWinRate(monster);
          const wins = Math.floor(combatCycles * winRate);

          if (wins > 0) {
            masteryXpGained[monster.type] = wins * 8;
            const wisdomVal = char.base_stats?.wisdom || 0;
            const wisdomMultiplier = char.friends?.shopUpgrades?.wisdomMultiplier || 0;
            const wisdomXpScale = 1 + wisdomMultiplier * 0.20 + (wisdomVal * 0.02);
            xpGained = Math.round(wins * monster.xpReward * wisdomXpScale * prestigeXpMult);

            const prospectingMultiplier = char.friends?.shopUpgrades?.prospectingMultiplier || 0;
            const prospectingScale = 1 + prospectingMultiplier * 0.15;
            goldGained = Math.round(wins * monster.goldReward * prospectingScale * prestigeProspectingMult);

            if (monster.drops) {
              monster.drops.forEach((drop: any) => {
                const finalChance = drop.chance * prospectingScale * prestigeProspectingMult;
                let dropQty = 0;
                for (let w = 0; w < wins; w++) {
                  if (Math.random() < finalChance) {
                    const qty = Math.floor(Math.random() * (drop.qty[1] - drop.qty[0] + 1)) + drop.qty[0];
                    dropQty += qty;
                  }
                }
                if (dropQty > 0) {
                  const recipe = RECIPES.find(r => r.id === drop.item);
                  const isEquip = recipe && !isInventoryCraftSlot(recipe.slot);
                  if (isEquip) {
                    for (let i = 0; i < dropQty; i++) {
                      equipmentLootedOffline.push({
                        ...recipe,
                        id: `${recipe.id}-${Date.now()}-offline-${i}`
                      });
                    }
                  } else {
                    itemsLooted[drop.item] = (itemsLooted[drop.item] || 0) + dropQty;
                  }
                }
              });
            }
          }
        }

        if (xpGained > 0 || goldGained > 0 || Object.keys(resourcesGathered).length > 0 || Object.keys(itemsLooted).length > 0 || equipmentLootedOffline.length > 0) {
          setOfflineReport({
            durationText,
            xp: xpGained,
            gold: goldGained,
            resources: resourcesGathered,
            items: itemsLooted,
            equipment: equipmentLootedOffline,
            isGathering,
            focusName,
            masteryXp: masteryXpGained
          });
        }
      }
    }

    const baseHp = CLASSES[char.class_name]?.baseHp || 50;
    const hpBoost = (char.base_stats?.vitality || 0) * 5;
    let equipHp = 0;
    Object.values(resolvedEquipped).forEach((item) => {
      if (item && item.stats && item.stats.hp) equipHp += item.stats.hp;
    });
    setCurrentHp(baseHp + hpBoost + equipHp);

    // Restore gathering and adventure state so AFK modal claim doesn't reset them
    const restoredGatherId = char.friends?.activeGatherId || null;
    const restoredAdventurePaused = char.friends?.adventurePaused !== undefined ? char.friends.adventurePaused : false;
    setActiveGatherId(restoredGatherId);
    setAdventurePaused(restoredAdventurePaused);

    setScreen('game');
    addLog(`✨ Loaded character ${char.name}! Welcome back.`, 'success');
  };

  const handleDeleteCharacter = async (charId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    showConfirm('Are you sure you want to delete this character? This cannot be undone!', async () => {
      const success = await deleteCharacter(charId);
      if (success) {
        addLog('🗑️ Character deleted successfully.', 'defeat');
        const userId = getUserId();
        const chars = await loadIdleCharacters(userId);
        setSavedCharacters(chars);
      } else {
        alert('Failed to delete character.');
      }
    });
  };

  // Unified save game handler (Supabase + localStorage fallback)
  const saveGame = useCallback(async (
    overrideGuild?: any,
    overridePerceptors?: any[]
  ) => {
    if (screen !== 'game') return;
    if (offlineReport) return;
    const charData: IdleCharacterData = {
      id: activeCharId || undefined,
      user_id: getUserId(),
      name: charName,
      class_name: selectedClassId,
      level,
      xp,
      gold,
      stat_points: statPoints,
      base_stats: baseStats,
      equipment: equipped,
      bag: craftedInventory,
      map_x: selectedZone,
      friends: {
        inventory,
        shopUpgrades,
        toolsUpgrade,
        purchasedStatsCount,
        prestige: prestigeLevel,
        prestigeTokens,
        prestigeUpgrades,
        lifetimeXp,
        activeGatherId,
        adventurePaused,
        mastery,
        pets,
        petEggs,
        completedAchievements,
        activeQuests,
        completedQuests,
        completedBounties,
        spellLevels,
        zoneControl,
        activeTitle,
        achievementStats,
        combatKillStreak,
        lastAlmanaxClaimedDate,
        almanaxBuff,
        almatokens,
        alignment,
        alignmentLevel,
        alignmentXp,
        alignmentDailyOrder,
        kolossokens,
        colosseumRating,
        mounts,
        equippedMount,
        hdvListings,
        guild: overrideGuild !== undefined ? overrideGuild : guild,
        perceptors: overridePerceptors !== undefined ? overridePerceptors : perceptors,
        rosesOfSands,
        activeTreasureHunt,
        completedHarvestSouls,
        runeSockets
      }
    };

    const savedId = await saveIdleCharacter(charData);
    if (savedId && !activeCharId) {
      setActiveCharId(savedId);
    }
  }, [screen, activeCharId, getUserId, charName, selectedClassId, level, xp, gold, statPoints, baseStats, equipped, craftedInventory, selectedZone, inventory, shopUpgrades, toolsUpgrade, purchasedStatsCount, prestigeLevel, prestigeTokens, prestigeUpgrades, lifetimeXp, activeGatherId, adventurePaused, mastery, pets, petEggs, completedAchievements, activeQuests, completedQuests, completedBounties, spellLevels, activeTitle, achievementStats, combatKillStreak, lastAlmanaxClaimedDate, almanaxBuff, almatokens, alignment, alignmentLevel, alignmentXp, alignmentDailyOrder, zoneControl, kolossokens, colosseumRating, mounts, equippedMount, offlineReport, hdvListings, guild, perceptors, rosesOfSands, activeTreasureHunt, completedHarvestSouls, runeSockets]);

  // Simulated AI buyers for player listings in HDV
  useEffect(() => {
    const saleInterval = setInterval(() => {
      const playerItems = hdvListings.filter(l => l.seller === 'Player');
      if (playerItems.length === 0) return;

      // 20% chance to buy one player item every 20 seconds
      if (Math.random() < 0.20) {
        const randomListing = playerItems[Math.floor(Math.random() * playerItems.length)];
        setGold(prev => prev + randomListing.price);
        setHdvListings(prev => prev.filter(l => l.id !== randomListing.id));
        addLog(`🪙 HDV: Your listing of ${randomListing.quantity}x [${randomListing.name}] was bought by an AI adventurer for ${randomListing.price} Gold!`, 'success');
      }
    }, 20000);
    return () => clearInterval(saleInterval);
  }, [hdvListings]);

  useEffect(() => {
    const timer = setInterval(() => {
      saveGame();
    }, 10000); // Auto-save every 10 seconds
    return () => clearInterval(timer);
  }, [saveGame]);

  // Load global leaderboard data
  const loadLeaderboardData = useCallback(async () => {
    setLoadingLeaderboard(true);
    const data = await fetchLeaderboard();
    setAllCharactersList(data);
    setLeaderboardData(data.slice(0, 10));
    setLoadingLeaderboard(false);
  }, []);

  // Save game reference for async sidebar usage
  const saveGameRef = useRef(saveGame);
  useEffect(() => {
    saveGameRef.current = saveGame;
  }, [saveGame]);

  // Load daily Almanax offering on mount
  useEffect(() => {
    const idx = getDailyAlmanaxIndex();
    setAlmanaxOffering(ALMANAX_OFFERINGS[idx]);
  }, []);

  // Tab change handler that triggers autosave first
  const handleTabChange = async (tab: 'adventure' | 'gathering' | 'crafting' | 'shop' | 'inventory' | 'social' | 'mastery' | 'pets' | 'achievements' | 'quests' | 'spells' | 'almanax' | 'colosseum' | 'anomaly') => {
    if (screen === 'game') {
      await saveGameRef.current();
    }
    setActiveTab(tab);
    if (tab === 'social') {
      loadLeaderboardData();
    }
  };

  // Automatically fetch leaderboard when activeTab is social
  useEffect(() => {
    if (activeTab === 'social') {
      loadLeaderboardData();
    }
  }, [activeTab, loadLeaderboardData]);

  // Multiplayer Presence subscription
  useEffect(() => {
    if (screen !== 'game' || !charName) {
      unsubscribeMultiplayer();
      return;
    }

    const localPlayer = {
      id: activeCharId || 'guest-' + Date.now(),
      name: charName,
      className: selectedClassId,
      avatar: CLASSES[selectedClassId]?.avatar || '👤',
      color: CLASSES[selectedClassId]?.color || '#fff',
      mapX: selectedZone,
      mapY: 0,
      x: 0,
      y: 0,
      level,
      isCombat: !adventurePaused && !isRecovering,
      onlineAt: new Date().toISOString()
    };

    subscribeMultiplayer(
      localPlayer,
      (players) => {
        setOnlinePlayers(players);
      },
      (event, payload) => {
        console.log('Multiplayer event:', event, payload);
        if (event === 'duplicate_login_kick') {
          alert('You have been disconnected because your account was logged in from another device/tab.');
          handleLogout();
        }
      }
    );

    return () => {
      unsubscribeMultiplayer();
    };
  }, [screen, activeCharId, charName, selectedClassId, selectedZone, level, adventurePaused, isRecovering]);

  // Add message helper
  const addLog = (message: string, type: 'info' | 'success' | 'damage' | 'heal' | 'defeat' = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let color = '#94a3b8';
    if (type === 'success') color = '#22c55e';
    else if (type === 'damage') color = '#ef4444';
    else if (type === 'heal') color = '#10b981';
    else if (type === 'defeat') color = '#ec4899';

    const formatted = `[${time}] ${message}`;
    setCombatLogs(prev => [formatted, ...prev].slice(0, 50));
  };

  // Helper: Trigger floating combat text
  const addFloatingText = (text: string, color: string, side: 'player' | 'monster', isCrit = false) => {
    const id = Math.random().toString(36).substring(2, 9);
    const offsetX = Math.floor(Math.random() * 40) - 20; // Random offset
    const offsetY = Math.floor(Math.random() * 30) - 15;
    const newText: FloatingText = { id, text, color, isCrit, side, offsetY, offsetX };
    setFloatingTexts(prev => [...prev, newText]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== id));
    }, 1200);
  };

  // Spawn monster in active zone
  const spawnMonster = useCallback(() => {
    let template = null;
    if (activeTreasureHunt && activeTreasureHunt.status === 'fighting') {
      const chestLvl = activeTreasureHunt.level || 20;
      const hp = 300 + chestLvl * 65;
      const dmg = 15 + chestLvl * 3.5;
      template = {
        type: 'treasure_chest',
        name: `Giant Treasure Chest`,
        level: chestLvl,
        maxHp: hp,
        hp: hp,
        damageMin: Math.round(dmg * 0.8),
        damageMax: Math.round(dmg * 1.2),
        xpReward: Math.round(150 * Math.pow(chestLvl, 1.8)),
        goldReward: chestLvl * 35,
        img: '📦',
        avatar: '📦',
        color: '#a855f7',
        drops: []
      } as any;
    } else if (activeDungeonId) {
      const dungeon = DUNGEONS.find(d => d.id === activeDungeonId);
      if (dungeon) {
        const mobType = dungeon.stages[dungeonStage];
        template = MONSTERS.find(m => m.type === mobType);
      }
    }
    if (!template) {
      if (activePrismZone) {
        const zoneLevelMap: Record<string, { level: number; hp: number; damage: number }> = {
          'astrub_forest': { level: 20, hp: 600, damage: 45 },
          'astrub_fields': { level: 35, hp: 1200, damage: 75 },
          'astrub_mines': { level: 50, hp: 2400, damage: 130 },
          'jelly_peninsula': { level: 65, hp: 4500, damage: 240 },
          'frozen_peaks': { level: 85, hp: 9000, damage: 480 },
        };
        const stats = zoneLevelMap[activePrismZone] || { level: 20, hp: 500, damage: 40 };
        const enemyFaction = alignment === 'bonta' ? 'Brakmar' : 'Bonta';
        const emoji = alignment === 'bonta' ? '👹' : '🕊️';
        template = {
          type: 'prism_guard',
          name: `${enemyFaction} Prism Warden`,
          level: stats.level,
          maxHp: stats.hp,
          hp: stats.hp,
          damageMin: Math.round(stats.damage * 0.8),
          damageMax: Math.round(stats.damage * 1.2),
          xpReward: Math.round(180 * Math.pow(stats.level, 1.8)),
          goldReward: stats.level * 60,
          img: alignment === 'bonta' ? sacrierImg : iopImg, // enemy faction representation
          avatar: emoji,
          color: alignment === 'bonta' ? '#ef4444' : '#60a5fa',
          drops: [
            { item: 'kamas', chance: 1.0, qty: [stats.level * 40, stats.level * 80] }
          ]
        } as any;
      } else {
        template = MONSTERS[selectedZone];
      }
    }
    if (!template) return;
    const newMonster = {
      ...template,
      hp: template.maxHp
    };
    setActiveMonster(newMonster);
    activeMonsterRef.current = newMonster;

    // Roll random challenge (60% chance to have a challenge in regular combat, 100% in dungeons)
    const hasChallenge = activeDungeonId || Math.random() < 0.6;
    if (hasChallenge) {
      const randomChall = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
      setActiveChallenge({
        ...randomChall,
        status: 'active'
      });
    } else {
      setActiveChallenge(null);
    }
    setChallengeTurns(0);
    setLastSpellCast('');
    combatTookDamageRef.current = false;
    spellsUsedThisFightRef.current = new Set();
    activeFightDamageBonusRef.current = queuedFightDamageBonusRef.current;
    queuedFightDamageBonusRef.current = 0;

    if (activeDungeonId) {
      const dungeon = DUNGEONS.find(d => d.id === activeDungeonId);
      addLog(`⚔️ Dungeon Stage ${dungeonStage + 1}/${dungeon?.stages.length}: A wild ${template.name} (Lvl ${template.level}) appears!`, 'info');
    } else {
      addLog(`⚔️ A wild ${template.name} (Lvl ${template.level}) appears!`, 'info');
    }
  }, [selectedZone, activeDungeonId, dungeonStage, CHALLENGES]);

  // Initialize monster on zone change or startup
  useEffect(() => {
    if (characterCreated && !activeMonster && !isRecovering) {
      spawnMonster();
    }
  }, [characterCreated, activeMonster, spawnMonster, isRecovering]);

  // Zone selection handler
  const handleZoneSelect = (index: number) => {
    setSelectedZone(index);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    setCombatProgress(0);
  };

  // Level Up
  const checkLevelUp = (currentXp: number) => {
    let currentLvl = level;
    if (currentLvl >= 200) {
      setLevel(200);
      setXp(0);
      return;
    }

    let nextXp = Math.round(150 * Math.pow(currentLvl, 2.2));
    let tempXp = currentXp;
    let leveled = false;
    let levelsGained = 0;
    let xpConsumed = 0;

    while (tempXp >= nextXp && currentLvl < 200) {
      xpConsumed += nextXp;
      tempXp -= nextXp;
      currentLvl += 1;
      levelsGained += 1;
      leveled = true;
      if (currentLvl >= 200) {
        tempXp = 0;
        break;
      }
      nextXp = Math.round(150 * Math.pow(currentLvl, 2.2));
    }

    if (leveled) {
      setLevel(currentLvl);
      setXp(tempXp);
      // Track all XP consumed by leveling up (not the remainder kept for next level)
      setLifetimeXp(prev => prev + xpConsumed);
      const pointsGained = 5 * levelsGained;
      setStatPoints(prev => prev + pointsGained);
      setCurrentHp(computedStats.maxHp);
      addLog(`✨ LEVEL UP! You reached Level ${currentLvl}! Gained ${pointsGained} Stat Points.`, 'success');
      addFloatingText('LEVEL UP! ✨', '#eab308', 'player', true);
    } else {
      setXp(currentXp);
    }
  };

  // Mastery XP Gained helper
  const gainMasteryXp = (key: string, xpGained: number) => {
    setMastery(prev => {
      if (!prev[key]) return prev;
      const current = prev[key];
      if (current.level >= 99) return prev;

      let nextXp = Math.round(40 * Math.pow(current.level, 1.8));
      let tempXp = current.xp + xpGained;
      let tempLvl = current.level;
      let leveled = false;

      while (tempXp >= nextXp && tempLvl < 99) {
        tempXp -= nextXp;
        tempLvl += 1;
        leveled = true;
        if (tempLvl >= 99) {
          tempXp = 0;
          break;
        }
        nextXp = Math.round(40 * Math.pow(tempLvl, 1.8));
      }

      if (leveled) {
        const readableName = key.replace('_', ' ').toUpperCase();
        addLog(`✨ MASTERY LEVEL UP! Your ${readableName} Mastery reached Level ${tempLvl}!`, 'success');
        addFloatingText(`${readableName} MASTERY UP! ✨`, '#f59e0b', 'player', true);
      }

      return {
        ...prev,
        [key]: { level: tempLvl, xp: tempLvl >= 99 ? 0 : tempXp }
      };
    });
  };

  // --- PET SYSTEM HANDLERS ---
  const buyPetEgg = (eggId: string) => {
    const template = PET_TEMPLATES[eggId];
    if (!template) return;
    if (gold < template.eggCost) {
      addLog(`❌ Not enough gold to buy ${template.name} Egg! Needs ${template.eggCost}g.`, 'damage');
      return;
    }
    setGold(prev => prev - template.eggCost);
    setPetEggs(prev => ({
      ...prev,
      [eggId]: (prev[eggId] || 0) + 1
    }));
    addLog(`🪙 Bought 1x ${template.name} Egg for ${template.eggCost}g!`, 'success');
    addFloatingText(`-${template.eggCost}g 🪙`, '#ef4444', 'player');
  };

  const hatchPetEgg = (eggId: string) => {
    const template = PET_TEMPLATES[eggId];
    if (!template || !petEggs[eggId] || petEggs[eggId] <= 0) return;
    if (pets[eggId]) {
      addLog(`❌ You already own a ${template.name}! Feed or equip it.`, 'damage');
      return;
    }
    setPetEggs(prev => ({
      ...prev,
      [eggId]: Math.max(0, (prev[eggId] || 0) - 1)
    }));
    setPets(prev => ({
      ...prev,
      [eggId]: { id: eggId, name: template.name, level: 1, xp: 0, active: false }
    }));
    addLog(`🐣 Hatched a baby ${template.name}! ${template.emoji}`, 'success');
    addFloatingText(`HATCHED! ${template.emoji}`, '#10b981', 'player', true);
  };

  const feedPet = (eggId: string, amount = 1) => {
    const pet = pets[eggId];
    if (!pet) return;
    const template = PET_TEMPLATES[eggId];
    if (!template) return;

    if (pet.level >= 50) {
      addLog(`❌ Your ${pet.name} is already Level 50 (MAX)!`, 'info');
      return;
    }

    const foodQty = inventory[template.foodId] || 0;
    if (foodQty <= 0) {
      addLog(`❌ You need ${template.foodName} to feed ${pet.name}!`, 'damage');
      return;
    }

    // Determine how many feeds are needed to reach max level
    let feedsPossible = Math.min(amount, foodQty);

    // Simulate feeds one by one to see how many we actually need to reach lvl 50
    let tempXp = pet.xp;
    let tempLvl = pet.level;
    let nextXp = Math.round(30 * Math.pow(tempLvl, 1.5));
    let feedsNeeded = 0;

    while (tempLvl < 50 && feedsNeeded < feedsPossible) {
      tempXp += 20;
      feedsNeeded++;
      while (tempXp >= nextXp && tempLvl < 50) {
        tempXp -= nextXp;
        tempLvl += 1;
        if (tempLvl >= 50) {
          tempXp = 0;
          break;
        }
        nextXp = Math.round(30 * Math.pow(tempLvl, 1.5));
      }
    }

    if (feedsNeeded <= 0) return;

    // Deduct food
    setInventory(prev => ({
      ...prev,
      [template.foodId]: Math.max(0, foodQty - feedsNeeded)
    }));

    // Grant XP
    setPets(prev => {
      const current = prev[eggId];
      if (!current) return prev;
      let finalXp = current.xp + feedsNeeded * 20;
      let finalLvl = current.level;
      let finalNextXp = Math.round(30 * Math.pow(finalLvl, 1.5));
      let leveled = false;

      while (finalXp >= finalNextXp && finalLvl < 50) {
        finalXp -= finalNextXp;
        finalLvl += 1;
        leveled = true;
        if (finalLvl >= 50) {
          finalXp = 0;
          break;
        }
        finalNextXp = Math.round(30 * Math.pow(finalLvl, 1.5));
      }

      if (finalLvl > current.level) {
        addLog(`🎉 Your pet ${current.name} leveled up to Level ${finalLvl}! ${template.emoji}`, 'success');
        addFloatingText(`PET UP! ${template.emoji}`, '#eab308', 'player', true);
      } else {
        addLog(`😋 Fed ${current.name} ${feedsNeeded}x ${template.foodName}. Gained +${feedsNeeded * 20} XP!`, 'info');
      }

      return {
        ...prev,
        [eggId]: {
          ...current,
          level: finalLvl,
          xp: finalLvl >= 50 ? 0 : finalXp
        }
      };
    });
  };

  const togglePetActive = (eggId: string) => {
    setPets(prev => {
      const nextPets: Record<string, PetInstance> = {};
      Object.entries(prev).forEach(([id, pet]) => {
        if (id === eggId) {
          const isNowActive = !pet.active;
          nextPets[id] = { ...pet, active: isNowActive };
          if (isNowActive) {
            addLog(`🐾 Activated pet ${pet.name}!`, 'success');
          } else {
            addLog(`💤 Deactivated pet ${pet.name}.`, 'info');
          }
        } else {
          // Deactivate all others
          nextPets[id] = { ...pet, active: false };
        }
      });
      return nextPets;
    });
  };

  const buyDragoturkey = (templateId: string) => {
    const template = ITEMS_DATABASE[templateId];
    if (!template) return;
    if (gold < template.price) {
      alert("Not enough gold to buy this mount!");
      return;
    }
    setGold((prev: any) => prev - template.price);
    const newId = `mount_${templateId}_${Date.now()}`;
    setMounts(prev => ({
      ...prev,
      [newId]: {
        id: templateId,
        name: template.name,
        level: 1,
        xp: 0,
        energy: 1000,
        active: false
      }
    }));
    addLog(`🐴 Purchased a brand new ${template.name}! Check your Stable!`, 'success');
  };

  const handleStartTreasureHunt = (zoneId: string) => {
    const hunt = generateTreasureHunt(zoneId);
    const zoneLevelMap: Record<string, number> = {
      'astrub_fields': 10,
      'astrub_forest': 20,
      'astrub_mines': 35,
      'jelly_peninsula': 50,
      'frozen_peaks': 80
    };
    const lvl = zoneLevelMap[zoneId] || 10;

    setActiveTreasureHunt({
      ...hunt,
      level: lvl,
      guessCoords: [...hunt.startCoords],
      attempts: 6,
      status: 'active'
    });
    setTreasureHuntResult(null);

    addLog(`🗺️ Started a new Treasure Hunt in ${getZoneName(zoneId)} (Lvl ${lvl})! Scan the map and click the landmark that matches the clue.`, 'success');
  };

  const handleValidateCheckpoint = () => {
    if (!activeTreasureHunt || activeTreasureHunt.status !== 'active') return;

    const { clues, currentStep, currentCoords, guessCoords, attempts, zoneId } = activeTreasureHunt;
    const currentClue = clues[currentStep];
    const guessX = guessCoords[0];
    const guessY = guessCoords[1];
    const curX = currentCoords[0];
    const curY = currentCoords[1];
    const dx = guessX - curX;
    const dy = guessY - curY;

    // Direction must match the clue (strict cardinal: same axis = 0, target axis sign matches)
    let dirOk = false;
    if (currentClue.dir === 'N') dirOk = dx === 0 && dy > 0;
    else if (currentClue.dir === 'S') dirOk = dx === 0 && dy < 0;
    else if (currentClue.dir === 'E') dirOk = dy === 0 && dx > 0;
    else if (currentClue.dir === 'W') dirOk = dy === 0 && dx < 0;

    const guessedLandmark = getLandmarksForCoordinate(guessX, guessY, zoneId).landmark;
    const landmarkOk = guessedLandmark === currentClue.landmark;

    if (dirOk && landmarkOk) {
      // Snap to the canonical target so subsequent clues stay coherent even if
      // multiple tiles in the chosen direction shared the landmark name.
      const newCoords: [number, number] = currentClue.targetCoords;
      const nextStep = currentStep + 1;
      const isFinalStep = nextStep >= clues.length;

      setActiveTreasureHunt((prev: any) => {
        if (!prev) return null;
        return {
          ...prev,
          currentCoords: newCoords,
          guessCoords: newCoords,
          currentStep: nextStep,
          digReady: isFinalStep,
          status: isFinalStep ? 'digReady' : 'active'
        };
      });

      if (isFinalStep) {
        addLog(`✨ Final clue solved! You found the dig site at [${newCoords[0]}, ${newCoords[1]}]. Dig up the treasure!`, 'success');
      } else {
        addLog(`🔍 Clue solved! Landmark "${currentClue.landmark}" confirmed. Next clue unlocked.`, 'success');
      }
    } else {
      const newAttempts = attempts - 1;
      let reason: string;
      if (!dirOk) {
        reason = `That tile isn't ${DIRECTION_LABEL[currentClue.dir as 'N' | 'S' | 'E' | 'W']} of your current marker.`;
      } else {
        reason = `No ${currentClue.landmark} here — you spotted a ${guessedLandmark} instead.`;
      }

      if (newAttempts <= 0) {
        addLog(`💀 ${reason} You lost your last attempt — the treasure hunt failed!`, 'defeat');
        setActiveTreasureHunt(null);
      } else {
        setActiveTreasureHunt((prev: any) => {
          if (!prev) return null;
          return {
            ...prev,
            attempts: newAttempts
          };
        });
        addLog(`❌ ${reason} (${newAttempts} attempts remaining)`, 'damage');
      }
    }
  };

  const handleDigTreasure = () => {
    if (!activeTreasureHunt || !activeTreasureHunt.digReady) return;
    // Prevent re-clicking the dig button once the fight has already started
    if (activeTreasureHunt.status === 'fighting') return;

    const huntLvl = activeTreasureHunt.level || 20;
    // Chest is a 'mini-boss' for the zone level: tougher than a normal mob but
    // weaker than a same-level boss, so it stays beatable even when the player
    // is far above the zone's required level.
    const hp = Math.round(80 + huntLvl * 18);
    const dmg = Math.max(6, Math.round(huntLvl * 0.9));

    const newMonster = {
      type: 'treasure_chest',
      name: `Giant Treasure Chest`,
      level: huntLvl,
      maxHp: hp,
      hp: hp,
      damageMin: Math.max(1, Math.round(dmg * 0.75)),
      damageMax: Math.max(2, Math.round(dmg * 1.25)),
      xpReward: Math.round(120 * Math.pow(huntLvl, 1.55)),
      goldReward: Math.round(huntLvl * 20 + 50),
      img: '📦',
      avatar: '📦',
      color: '#a855f7',
      drops: []
    } as any;

    setActiveTreasureHunt((prev: any) => {
      if (!prev) return null;
      return {
        ...prev,
        status: 'fighting'
      };
    });

    setActiveMonster(newMonster);
    activeMonsterRef.current = newMonster;
    setChallengeTurns(0);
    setLastSpellCast('');
    setAdventurePaused(false);
    setScreen('game');
    setActiveTab('adventure');
    addLog(`🗺️ Found the chest! Prepare to fight the Giant Treasure Chest (Lvl ${huntLvl})!`, 'info');
  };

  const handleBuyRoseShopItem = (itemId: string, cost: number) => {
    if (rosesOfSands < cost) {
      alert("Not enough Roses of the Sands!");
      return;
    }
    setRosesOfSands(prev => prev - cost);
    if (itemId.endsWith('dragoturkey')) {
      const template = ITEMS_DATABASE[itemId];
      const newId = `mount_${itemId}_${Date.now()}`;
      setMounts(prev => ({
        ...prev,
        [newId]: {
          id: itemId,
          name: template?.name || 'Dragoturkey',
          level: 1,
          xp: 0,
          energy: 1000,
          active: false
        }
      }));
      addLog(`🐴 Purchased a brand new ${template?.name || 'Dragoturkey'} from the Rose Shop! Check your Stable!`, 'success');
    } else {
      setInventory(prev => ({
        ...prev,
        [itemId]: (prev[itemId] || 0) + (itemId.includes('pack') ? 10 : 1)
      }));
      const itemName = ITEMS_DATABASE[itemId]?.name || itemId.replace('_', ' ');
      addLog(`🛍️ Purchased ${itemId.includes('pack') ? '10x' : '1x'} ${itemName} from the Rose Shop!`, 'success');
    }
  };

  const handleOpenChest = (chestId: string) => {
    if ((inventory[chestId] || 0) <= 0) return;

    setInventory(prev => ({ ...prev, [chestId]: Math.max(0, (prev[chestId] || 0) - 1) }));

    let goldGained = 0;
    const addedItems: Record<string, number> = {};

    if (chestId === 'sand_chest') {
      goldGained = Math.floor(Math.random() * 150) + 50;
      const possible = ['gobball_wool', 'gobball_leather', 'tofu_feather', 'tofu_beak', 'wheat', 'wood', 'iron'];
      const rolls = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < rolls; i++) {
        const item = possible[Math.floor(Math.random() * possible.length)];
        addedItems[item] = (addedItems[item] || 0) + (1 + Math.floor(Math.random() * 3));
      }
      if (Math.random() < 0.1) {
        const rareOptions = ['scroll_vitality', 'rune_vitality', 'rune_strength', 'rune_intelligence', 'rune_agility', 'rune_chance'];
        const chosen = rareOptions[Math.floor(Math.random() * rareOptions.length)];
        addedItems[chosen] = (addedItems[chosen] || 0) + 1;
      }
    } else if (chestId === 'gilded_chest') {
      goldGained = Math.floor(Math.random() * 600) + 200;
      const possible = ['gobball_wool', 'gobball_leather', 'tofu_beak', 'iron', 'blop_petal', 'kaniger_fur', 'coconut', 'sparkling_pebble'];
      const rolls = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < rolls; i++) {
        const item = possible[Math.floor(Math.random() * possible.length)];
        addedItems[item] = (addedItems[item] || 0) + (1 + Math.floor(Math.random() * 4));
      }
      if (Math.random() < 0.3) {
        const rareOptions = ['scroll_strength', 'scroll_intelligence', 'scroll_agility', 'scroll_chance', 'rune_wisdom', 'rune_damage'];
        const chosen = rareOptions[Math.floor(Math.random() * rareOptions.length)];
        addedItems[chosen] = (addedItems[chosen] || 0) + 1;
      }
    } else if (chestId === 'legendary_dragon_chest') {
      goldGained = Math.floor(Math.random() * 4000) + 1000;
      const possible = ['grozilla_scale', 'kralove_tentacle', 'soft_oak_bark', 'kimbo_fur', 'crimson_pebble', 'sparkling_pebble'];
      const rolls = 4 + Math.floor(Math.random() * 4);
      for (let i = 0; i < rolls; i++) {
        const item = possible[Math.floor(Math.random() * possible.length)];
        addedItems[item] = (addedItems[item] || 0) + (1 + Math.floor(Math.random() * 3));
      }
      const scrolls = ['scroll_wisdom', 'scroll_strength', 'scroll_intelligence', 'scroll_agility', 'scroll_chance', 'scroll_vitality'];
      const runes = ['rune_ap', 'rune_mp', 'rune_damage', 'rune_wisdom'];
      addedItems[scrolls[Math.floor(Math.random() * scrolls.length)]] = 1;
      addedItems[runes[Math.floor(Math.random() * runes.length)]] = 1;
    }

    setGold((prev: any) => prev + goldGained);
    setInventory(prev => {
      const next = { ...prev };
      Object.entries(addedItems).forEach(([id, qty]) => {
        next[id] = (next[id] || 0) + qty;
      });
      return next;
    });

    const rewardsStr = Object.entries(addedItems)
      .map(([id, qty]) => `${qty}x ${ITEMS_DATABASE[id]?.name || id.replace('_', ' ')}`)
      .join(', ');

    addLog(`🎁 Opened 1x ${ITEMS_DATABASE[chestId]?.name || chestId.replace('_', ' ')} and found: +${goldGained} Gold, and: ${rewardsStr}!`, 'success');
  };

  const equipMount = (mountKey: string) => {
    setEquippedMount(mountKey);
    addLog(`🐴 Mounted your ${mounts[mountKey]?.name || 'Dragoturkey'}!`, 'info');
  };

  const unequipMount = () => {
    setEquippedMount(null);
    addLog(`🐴 Unequipped mount.`, 'info');
  };

  const feedMount = (mountKey: string, foodType: 'wheat' | 'fish') => {
    const mount = mounts[mountKey];
    if (!mount) return;
    const foodId = foodType === 'wheat' ? 'wheat' : 'fish';
    const currentQty = inventory[foodId] || 0;
    if (currentQty <= 0) {
      alert(`You do not have any ${foodType} to feed the mount!`);
      return;
    }
    if (mount.energy >= 1000) {
      alert("This mount is already full of energy!");
      return;
    }
    setInventory(prev => ({
      ...prev,
      [foodId]: prev[foodId] - 1
    }));
    setMounts(prev => ({
      ...prev,
      [mountKey]: {
        ...prev[mountKey],
        energy: Math.min(1000, prev[mountKey].energy + 20)
      }
    }));
    addLog(`🐴 Fed your mount 1x ${foodType}. (+20 Energy)`, 'success');
  };

  const breakItemIntoRunes = (instance: EquipmentItem) => {
    // Find the instance in craftedInventory and remove it
    const index = craftedInventory.findIndex(i => i.id === instance.id);
    if (index === -1) return;

    // Remove from bag
    const newBag = [...craftedInventory];
    newBag.splice(index, 1);
    setCraftedInventory(newBag);

    // Generate runes based on stats
    const runesGained: Record<string, number> = {};
    Object.entries(instance.stats).forEach(([stat, val]) => {
      if (val <= 0) return;
      let runeKey = '';
      if (stat === 'hp') runeKey = 'rune_hp';
      else if (stat === 'strength') runeKey = 'rune_strength';
      else if (stat === 'intelligence') runeKey = 'rune_intelligence';
      else if (stat === 'agility') runeKey = 'rune_agility';
      else if (stat === 'wisdom') runeKey = 'rune_wisdom';
      else if (stat === 'critChance') runeKey = 'rune_crit';
      else if (stat === 'damage') runeKey = 'rune_damage';
      else if (stat === 'ap') runeKey = 'rune_ap';
      else if (stat === 'mp') runeKey = 'rune_mp';

      if (runeKey) {
        let count = 1;
        if (stat === 'hp') {
          count = Math.max(1, Math.floor(val / 10) + (Math.random() < 0.5 ? 1 : 0));
        } else {
          count = Math.max(1, Math.floor(val / 3) + (Math.random() < 0.5 ? 1 : 0));
        }
        runesGained[runeKey] = (runesGained[runeKey] || 0) + count;
      }
    });

    if (Math.random() < 0.05) {
      runesGained['rune_wisdom'] = (runesGained['rune_wisdom'] || 0) + 1;
    }

    // Apply to inventory
    setInventory(prev => {
      const updated = { ...prev };
      Object.entries(runesGained).forEach(([rKey, qty]) => {
        updated[rKey] = (updated[rKey] || 0) + qty;
      });
      return updated;
    });

    const runeListText = Object.entries(runesGained)
      .map(([rKey, qty]) => {
        const t = RUNE_TEMPLATES[rKey];
        return `${qty}x ${t.emoji} ${t.name}`;
      })
      .join(', ');

    addLog(`🔨 Broke ${instance.name} and extracted: ${runeListText || 'nothing (poor stats)'}!`, 'success');
  };

  const applyRuneToItem = () => {
    if (!selectedMageItemInstanceId || !selectedRuneKey) return;
    const itemInstance = craftedInventory.find(i => i.id === selectedMageItemInstanceId);
    if (!itemInstance) return;

    if (itemInstance.slot === 'dofus') {
      addLog(`❌ Dofus cannot be forgemaged — their power is fixed by ancient dragon magic.`, 'info');
      return;
    }

    const runeTemplate = RUNE_TEMPLATES[selectedRuneKey];
    if (!runeTemplate) return;

    const currentRuneQty = inventory[selectedRuneKey] || 0;
    if (currentRuneQty <= 0) {
      addLog(`❌ You don't have any ${runeTemplate.name}!`, 'damage');
      return;
    }

    const statKey = runeTemplate.statKey;
    const currentVal = (itemInstance.stats as any)[statKey] || 0;

    const { cap: maxCap } = getMagingCap(itemInstance, statKey);

    if (currentVal >= maxCap) {
      addLog(`❌ This item's ${statKey.toUpperCase()} is already at or above its maging limit (${maxCap}). The item is too low-level to hold more.`, 'info');
      return;
    }

    // Deduct Rune
    setInventory(prev => ({
      ...prev,
      [selectedRuneKey]: Math.max(0, currentRuneQty - 1)
    }));

    const percentOfCap = currentVal / maxCap;
    let successChance = 0.85 - percentOfCap * 0.55;
    if (statKey === 'ap' || statKey === 'mp') {
      successChance = 0.05; // 5% chance for Exo AP/MP!
    }

    const roll = Math.random();
    if (roll < successChance) {
      let increment = 1;
      if (statKey === 'hp') increment = 10;

      setCraftedInventory(prev => {
        return prev.map(inst => {
          if (inst.id === selectedMageItemInstanceId) {
            return {
              ...inst,
              stats: {
                ...inst.stats,
                [statKey]: ((inst.stats as any)[statKey] || 0) + increment
              }
            };
          }
          return inst;
        });
      });

      addLog(`✨ SUCCESS! Applied ${runeTemplate.name} to ${itemInstance.name}. (+${increment} ${statKey.toUpperCase()})`, 'success');
      addFloatingText(`+${increment} ${statKey.toUpperCase()}!`, '#22c55e', 'player', true);
      setMageHistory(prev => [
        { text: `+${increment} ${statKey.toUpperCase()} (${itemInstance.name})`, color: 'var(--c-green)', timestamp: new Date().toLocaleTimeString() },
        ...prev
      ].slice(0, 50));
    } else {
      const otherStats = Object.keys(itemInstance.stats).filter(k => k !== statKey && ((itemInstance.stats as any)[k] || 0) > 0);
      let lostStat = '';
      let lostAmt = 0;

      if (otherStats.length > 0 && Math.random() < 0.4) {
        lostStat = otherStats[Math.floor(Math.random() * otherStats.length)];
        lostAmt = lostStat === 'hp' ? 10 : 1;

        setCraftedInventory(prev => {
          return prev.map(inst => {
            if (inst.id === selectedMageItemInstanceId) {
              return {
                ...inst,
                stats: {
                  ...inst.stats,
                  [lostStat]: Math.max(0, ((inst.stats as any)[lostStat] || 0) - lostAmt)
                }
              };
            }
            return inst;
          });
        });
      }

      if (lostStat && lostAmt > 0) {
        addLog(`💥 FAILURE! ${runeTemplate.name} failed on ${itemInstance.name}. Stats sank: -${lostAmt} ${lostStat.toUpperCase()}`, 'damage');
        addFloatingText(`-${lostAmt} ${lostStat.toUpperCase()} (Sink)`, '#ef4444', 'player', true);
        setMageHistory(prev => [
          { text: `💥 -${lostAmt} ${lostStat.toUpperCase()} (${itemInstance.name}) - ${runeTemplate.name} Failure`, color: 'var(--c-red)', timestamp: new Date().toLocaleTimeString() },
          ...prev
        ].slice(0, 50));
      } else {
        addLog(`💨 FAILURE! ${runeTemplate.name} failed on ${itemInstance.name}, but no stats sank.`, 'info');
        setMageHistory(prev => [
          { text: `💨 Failed: ${runeTemplate.name} on ${itemInstance.name} (No Sink)`, color: '#a855f7', timestamp: new Date().toLocaleTimeString() },
          ...prev
        ].slice(0, 50));
      }
    }
  };

  const claimAchievementReward = (ach: Achievement) => {
    if (completedAchievements.includes(ach.id)) return;

    const progress = ach.checkProgress(achievementStats, level, mastery, pets, completedQuests);
    if (progress < ach.targetCount) {
      addLog(`❌ You have not completed this achievement yet!`, 'damage');
      return;
    }

    setCompletedAchievements(prev => [...prev, ach.id]);
    setGold(prev => prev + ach.goldReward);
    checkLevelUp(xp + ach.xpReward);

    let textReward = `Claimed: +${ach.goldReward}🪙 and +${ach.xpReward} XP!`;
    if (ach.titleReward) {
      const titleName = TITLES_DATABASE[ach.titleReward]?.name || ach.titleReward;
      textReward += ` Also unlocked title: "${titleName}" 🎖️`;
    }

    addLog(`⭐ Completed Achievement: ${ach.name}! ${textReward}`, 'success');
    addFloatingText(`+${ach.xpReward} XP ⭐`, '#eab308', 'player');
    if (ach.goldReward > 0) {
      setTimeout(() => {
        addFloatingText(`+${ach.goldReward} Gold 🪙`, '#fbbf24', 'player');
      }, 300);
    }
  };

  const acceptQuest = (questId: string) => {
    const quest = QUESTS_DATABASE.find(q => q.id === questId);
    if (!quest) return;
    if (level < quest.minLevel) {
      addLog(`❌ You need to be at least Level ${quest.minLevel} to accept this quest!`, 'damage');
      return;
    }
    if (activeQuests[questId]) return;
    setActiveQuests(prev => ({
      ...prev,
      [questId]: quest.objectives.map(() => 0)
    }));
    addLog(`📜 Quest Accepted: ${quest.title} (from ${quest.npcName})!`, 'info');
  };

  const trackQuestKill = (monsterId: string, count: number = 1) => {
    setActiveQuests(prev => {
      const updated = { ...prev };
      let changed = false;
      Object.entries(updated).forEach(([qId, progressArr]) => {
        const quest = QUESTS_DATABASE.find(q => q.id === qId);
        if (!quest) return;
        const newProgress = [...progressArr];
        quest.objectives.forEach((obj, idx) => {
          if (obj.type === 'defeat') {
            const isMatch = obj.target === monsterId ||
              (obj.target === 'gobball' && (monsterId === 'royal_gobball' || monsterId === 'gobball_royal')) ||
              (obj.target === 'gobball_royal' && monsterId === 'royal_gobball') ||
              (obj.target === 'royal_gobball' && monsterId === 'gobball_royal') ||
              (obj.target === 'sunflower_giant' && monsterId === 'sunflower');
            if (isMatch) {
              const oldProgress = newProgress[idx] || 0;
              if (oldProgress < obj.qtyRequired) {
                newProgress[idx] = Math.min(obj.qtyRequired, oldProgress + count);
                changed = true;
              }
            }
          }
        });
        updated[qId] = newProgress;
      });
      return changed ? updated : prev;
    });
  };

  const claimQuestReward = (questId: string) => {
    const quest = QUESTS_DATABASE.find(q => q.id === questId);
    if (!quest) return;
    if (!activeQuests[questId]) return;

    // Check objectives
    const progress = activeQuests[questId];
    let allMet = true;

    quest.objectives.forEach((obj, idx) => {
      if (obj.type === 'defeat') {
        if ((progress[idx] || 0) < obj.qtyRequired) allMet = false;
      } else if (obj.type === 'gather') {
        const currentQty = inventory[obj.target] || 0;
        if (currentQty < obj.qtyRequired) allMet = false;
      } else if (obj.type === 'level') {
        if (level < obj.qtyRequired) allMet = false;
      }
    });

    if (!allMet) {
      addLog(`❌ You have not completed all objectives for ${quest.title} yet!`, 'damage');
      return;
    }

    // Deduct gather items
    setInventory(prev => {
      const nextInv = { ...prev };
      quest.objectives.forEach(obj => {
        if (obj.type === 'gather') {
          nextInv[obj.target] = Math.max(0, (nextInv[obj.target] || 0) - obj.qtyRequired);
        }
      });
      return nextInv;
    });

    // Award rewards
    if (quest.rewards.gold) {
      setGold(prev => prev + quest.rewards.gold!);
      addFloatingText(`+${quest.rewards.gold} Gold 🪙`, '#fbbf24', 'player');
    }
    if (quest.rewards.xp) {
      checkLevelUp(xp + quest.rewards.xp);
      addFloatingText(`+${quest.rewards.xp} XP 📜`, '#c084fc', 'player');
    }
    if (quest.rewards.items) {
      setInventory(prev => {
        const nextInv = { ...prev };
        Object.entries(quest.rewards.items!).forEach(([iKey, qty]) => {
          nextInv[iKey] = (nextInv[iKey] || 0) + qty;
        });
        return nextInv;
      });
      const itemsList = Object.entries(quest.rewards.items!)
        .map(([k, q]) => `${q}x ${k.replace('_', ' ')}`)
        .join(', ');
      addLog(`🎁 Received quest rewards: ${itemsList}`, 'success');
    }

    // Move to completed
    setCompletedQuests(prev => [...prev, questId]);
    setActiveQuests(prev => {
      const nextActive = { ...prev };
      delete nextActive[questId];
      return nextActive;
    });

    addLog(`📜 Quest Completed: ${quest.title}! Thank you for your help!`, 'success');
  };

  const claimBounty = (bountyId: string) => {
    const bounty = BOUNTIES_DATABASE.find(b => b.id === bountyId);
    if (!bounty) return;
    if (completedBounties.includes(bountyId)) return;
    if (level < bounty.level) {
      addLog(`❌ You must be at least level ${bounty.level} to hunt ${bounty.name}!`, 'damage');
      return;
    }
    // Award rewards
    setGold(prev => prev + bounty.goldReward);
    addFloatingText(`+${bounty.goldReward} Gold 🪙`, '#fbbf24', 'player');
    checkLevelUp(xp + bounty.xpReward);
    addFloatingText(`+${bounty.xpReward} XP ☠️`, '#c084fc', 'player');
    setCompletedBounties(prev => [...prev, bountyId]);
    addLog(`☠️ Bounty Claimed: ${bounty.emoji} ${bounty.name} — +${bounty.goldReward}g & +${bounty.xpReward} XP!`, 'success');
  };

  // Colosseum Match Ticker
  useEffect(() => {
    if (!activeColosseumMatch) return;
    const interval = setInterval(() => {
      setActiveColosseumMatch((prev: any) => {
        if (!prev) return null;
        if (prev.status === 'win' || prev.status === 'loss') {
          clearInterval(interval);
          return prev;
        }

        const newLogs = [...prev.logs];
        let pActiveHp = prev.playerHp;
        let oActiveHp = prev.opponentHp;

        // Randomly determine who attacks
        const playerTurn = Math.random() < 0.55; // Player slightly favored
        if (playerTurn) {
          const dmg = Math.round((20 + level * 3) * (1 + (baseStats.strength + baseStats.intelligence + baseStats.agility) * 0.005));
          oActiveHp = Math.max(0, oActiveHp - dmg);
          newLogs.unshift(`🗡️ You cast spell and deal ${dmg} damage to ${prev.opponentName}!`);
        } else {
          const dmg = Math.round(prev.opponentDmg * (0.8 + Math.random() * 0.4));
          pActiveHp = Math.max(0, pActiveHp - dmg);
          newLogs.unshift(`💥 ${prev.opponentName} casts spell and deals ${dmg} damage to you!`);
        }

        // Check end condition
        let matchStatus = 'active';
        if (oActiveHp <= 0) {
          matchStatus = 'win';
          const ratingChange = Math.floor(Math.random() * 10) + 15; // +15 to +25
          const tokensGained = Math.round(10 + level * 0.5);
          setColosseumRating(r => r + ratingChange);
          setKolossokens(k => k + tokensGained);
          newLogs.unshift(`🏆 VICTORY! You defeated ${prev.opponentName}! (+${ratingChange} Rating, +${tokensGained} Kolossokens)`);
        } else if (pActiveHp <= 0) {
          matchStatus = 'loss';
          const ratingChange = colosseumRating <= 1000 ? 0 : Math.floor(Math.random() * 5) + 10; // -10 to -15
          setColosseumRating(r => Math.max(1000, r - ratingChange));
          setKolossokens(k => k + 2); // Consolation prize
          newLogs.unshift(`💀 DEFEAT! You were defeated by ${prev.opponentName}! (-${ratingChange} Rating, +2 Kolossokens)`);
        }

        return {
          ...prev,
          playerHp: pActiveHp,
          opponentHp: oActiveHp,
          logs: newLogs,
          status: matchStatus
        };
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [activeColosseumMatch]);

  const handleStartColosseumMatch = () => {
    if (activeColosseumMatch && activeColosseumMatch.status === 'active') {
      alert("A match is already in progress!");
      return;
    }

    const gladiatorNames = [
      "Moggrar the Cra", "Lulubell the Iop", "Zix the Xelor", "Garr the Sacrier",
      "Gryph the Feca", "Roxie the Sadida", "Koro the Osamodas", "Val the Sram"
    ];
    const oppName = gladiatorNames[Math.floor(Math.random() * gladiatorNames.length)];
    const oppClass = oppName.split(' ').pop() || 'Gladiator';

    // Opponent stats scale with player level
    const oppMaxHp = Math.round(computedStats.maxHp * (0.85 + Math.random() * 0.3));
    const oppDmg = Math.round((20 + level * 3) * (0.8 + Math.random() * 0.3));

    setActiveColosseumMatch({
      opponentName: oppName,
      opponentClass: oppClass,
      playerMaxHp: computedStats.maxHp,
      playerHp: computedStats.maxHp,
      opponentMaxHp: oppMaxHp,
      opponentHp: oppMaxHp,
      opponentDmg: oppDmg,
      logs: [`🏟️ Matchmaking complete! Queued against ${oppName} (Lvl ${level}). Fight!`],
      status: 'active'
    });
  };

  const handleBuyColosseumWisdom = () => {
    if (kolossokens < 500) {
      alert("Not enough Kolossokens!");
      return;
    }
    setKolossokens(k => k - 500);
    setBaseStats(prev => ({ ...prev, wisdom: prev.wisdom + 10 }));
    addLog("🏟️ Purchased and read a Wisdom Scroll! Permanently gained +10 Wisdom! 📖", "success");
  };

  const handleBuyColosseumTitle = (titleId: string, cost: number) => {
    if (kolossokens < cost) {
      alert("Not enough Kolossokens!");
      return;
    }
    if (completedAchievements.includes(titleId)) {
      alert("You already own this title!");
      return;
    }
    setKolossokens(k => k - cost);
    setCompletedAchievements(prev => [...prev, titleId]);
    addLog(`🏟️ Unlocked Colosseum Title: « ${TITLES_DATABASE[titleId]?.name} »! 🏆`, "success");
  };


  const handleAttackPrism = (zoneId: string) => {
    if (alignment === 'neutral') return;
    if (activeDungeonId) {
      alert("Finish your current dungeon run first!");
      return;
    }
    if (activeMonster && !adventurePaused && activeMonster.type !== 'prism_guard') {
      alert("Please pause your adventure first before attacking the Prism!");
      return;
    }
    setAdventurePaused(false);
    if (isRecovering) {
      alert("Recovering from defeat... Please wait.");
      return;
    }
    setActivePrismZone(zoneId);
    // Spawns the monster warden
    const zoneLevelMap: Record<string, { level: number; hp: number; damage: number }> = {
      'astrub_forest': { level: 20, hp: 600, damage: 45 },
      'astrub_fields': { level: 35, hp: 1200, damage: 75 },
      'astrub_mines': { level: 50, hp: 2400, damage: 130 },
      'jelly_peninsula': { level: 65, hp: 4500, damage: 240 },
      'frozen_peaks': { level: 85, hp: 9000, damage: 480 },
    };
    const stats = zoneLevelMap[zoneId] || { level: 20, hp: 500, damage: 40 };
    const enemyFaction = alignment === 'bonta' ? 'Brakmar' : 'Bonta';
    const emoji = alignment === 'bonta' ? '👹' : '🕊️';
    const newMonster = {
      type: 'prism_guard',
      name: `${enemyFaction} Prism Warden`,
      level: stats.level,
      maxHp: stats.hp,
      hp: stats.hp,
      damageMin: Math.round(stats.damage * 0.8),
      damageMax: Math.round(stats.damage * 1.2),
      xpReward: Math.round(180 * Math.pow(stats.level, 1.8)),
      goldReward: stats.level * 60,
      img: alignment === 'bonta' ? sacrierImg : iopImg,
      avatar: emoji,
      color: alignment === 'bonta' ? '#ef4444' : '#60a5fa',
      drops: [
        { item: 'kamas', chance: 1.0, qty: [stats.level * 40, stats.level * 80] }
      ]
    };
    setActiveMonster(newMonster);
    activeMonsterRef.current = newMonster;
    setChallengeTurns(0);
    setLastSpellCast('');
    addLog(`🛡️ Territory War Prism Battle! Attacking the ${enemyFaction} Prism in ${getZoneName(zoneId)} (Lvl ${stats.level})!`, 'info');
    setScreen('game'); // redirect to combat view
  };
  const handleGuildAndPerceptorRewards = (
    baseXp: number,
    baseGold: number,
    monster: any | null,
    isDungeon = false
  ) => {
    let finalXpGained = baseXp;
    let finalGoldGained = baseGold;

    // 1. Guild XP Contribution
    if (guild) {
      const contributionPercent = guild.xpContribution ?? 10;
      const contributedXp = Math.round(baseXp * (contributionPercent / 100));
      finalXpGained = Math.max(0, baseXp - contributedXp);

      // If we contribute XP, add it to the guild
      setGuild((prev: any) => {
        if (!prev) return null;
        let newXp = (prev.xp || 0) + contributedXp;
        let newLevel = prev.level || 1;
        let newPoints = prev.points || 0;

        // Guild level up logic
        while (true) {
          const neededXp = newLevel * 2000;
          if (newXp >= neededXp) {
            newXp -= neededXp;
            newLevel += 1;
            newPoints += 5;
            setTimeout(() => {
              addLog(`🏰 Guild Leveled Up! [${prev.name}] is now Level ${newLevel}! (+5 Guild Points)`, 'success');
            }, 10);
          } else {
            break;
          }
        }
        return {
          ...prev,
          xp: newXp,
          level: newLevel,
          points: newPoints
        };
      });
    }

    // 2. Perceptor passive rewards (10% extra gold + 10% items)
    const currentZone = selectedZone;
    const perceptorIndex = perceptors.findIndex(p => p.zoneId === currentZone);
    if (perceptorIndex !== -1 && monster) {
      const extraGoldCollected = Math.round(baseGold * 0.1);

      const perceptorLoot: Record<string, number> = {};
      if (monster.drops) {
        monster.drops.forEach((drop: any) => {
          if (Math.random() < 0.1) {
            const qty = Math.floor(Math.random() * (drop.qty[1] - drop.qty[0] + 1)) + drop.qty[0];
            perceptorLoot[drop.item] = (perceptorLoot[drop.item] || 0) + qty;
          }
        });
      }

      setPerceptors((prev: any[]) => {
        const copy = [...prev];
        const p = copy[perceptorIndex];
        if (p) {
          const updatedInv = { ...p.inventory };
          Object.entries(perceptorLoot).forEach(([itemId, qty]) => {
            updatedInv[itemId] = (updatedInv[itemId] || 0) + qty;
          });
          copy[perceptorIndex] = {
            ...p,
            gold: (p.gold || 0) + extraGoldCollected,
            inventory: updatedInv
          };
        }
        return copy;
      });
    }

    return { finalXpGained, finalGoldGained };
  };

  const joinFaction = (faction: 'bonta' | 'brakmar') => {
    const capitalized = faction === 'bonta' ? 'Bonta 🕊️' : 'Brakmar 👹';
    showConfirm(`Are you sure you want to pledge your allegiance to the city of ${capitalized}? You will be granted unique alignment titles and quests.`, () => {
      setAlignment(faction);
      setAlignmentLevel(1);
      setAlignmentXp(0);
      setAlignmentDailyOrder(null);
      addLog(`🛡️ You have aligned with ${capitalized}! Welcome to the ranks!`, 'success');
    });
  };

  const abandonFaction = () => {
    showConfirm('⚠️ WARNING: Are you sure you want to abandon your city alliance? You will lose all your alignment ranks, titles, and progress, and return to Neutral state.', () => {
      setAlignment('neutral');
      setAlignmentLevel(1);
      setAlignmentXp(0);
      setAlignmentDailyOrder(null);
      addLog(`🕊️ You have returned to a Neutral alignment state.`, 'info');
    });
  };

  const handleBuyHdvListing = (listing: any) => {
    if (gold < listing.price) {
      alert("You don't have enough Gold!");
      return;
    }

    setGold(prev => prev - listing.price);
    setHdvListings(prev => prev.filter(l => l.id !== listing.id));

    // Grant items
    if (listing.category === 'equipment' && listing.originalItem) {
      setCraftedInventory(prev => [...prev, listing.originalItem]);
    } else if (listing.itemId.endsWith('_egg')) {
      const eggKey = listing.itemId.replace('_egg', '');
      setPetEggs(prev => ({ ...prev, [eggKey]: (prev[eggKey] || 0) + 1 }));
    } else {
      setInventory(prev => ({ ...prev, [listing.itemId]: (prev[listing.itemId] || 0) + listing.quantity }));
    }

    addLog(`🪙 HDV: Bought ${listing.quantity}x [${listing.name}] from ${listing.seller} for ${listing.price}g!`, 'success');
  };

  const handleCancelHdvListing = (listing: any) => {
    setHdvListings(prev => prev.filter(l => l.id !== listing.id));

    // Return items
    if (listing.category === 'equipment' && listing.originalItem) {
      setCraftedInventory(prev => [...prev, listing.originalItem]);
    } else if (listing.itemId.endsWith('_egg')) {
      const eggKey = listing.itemId.replace('_egg', '');
      setPetEggs(prev => ({ ...prev, [eggKey]: (prev[eggKey] || 0) + 1 }));
    } else {
      setInventory(prev => ({ ...prev, [listing.itemId]: (prev[listing.itemId] || 0) + listing.quantity }));
    }

    addLog(`🪙 HDV: Cancelled listing of ${listing.quantity}x [${listing.name}]. Items returned.`, 'info');
  };

  const handleListHdvItem = (itemType: 'resource' | 'equipment' | 'rune', itemId: string, price: number, quantity: number, originalItem?: any) => {
    if (price <= 0) {
      alert("Price must be greater than 0!");
      return;
    }
    const deposit = 5;
    if (gold < deposit) {
      alert("You need at least 5 Gold for the listing broker deposit fee!");
      return;
    }

    // Deduct items from player inventory/crafted inventory
    if (itemType === 'equipment') {
      if (!craftedInventory.find(i => i.id === originalItem.id)) {
        alert("Item no longer in inventory!");
        return;
      }
      setCraftedInventory(prev => prev.filter(i => i.id !== originalItem.id));
    } else if (itemId.endsWith('_egg')) {
      const eggKey = itemId.replace('_egg', '');
      const currentEggs = petEggs[eggKey] || 0;
      if (currentEggs < 1) {
        alert("You don't have this egg!");
        return;
      }
      setPetEggs(prev => ({ ...prev, [eggKey]: currentEggs - 1 }));
    } else {
      const currentQty = inventory[itemId] || 0;
      if (currentQty < quantity) {
        alert("You don't have enough of this resource!");
        return;
      }
      setInventory(prev => ({ ...prev, [itemId]: currentQty - quantity }));
    }

    setGold(prev => prev - deposit);

    const newListing = {
      id: `player-${Date.now()}-${Math.random()}`,
      name: originalItem ? originalItem.name : (itemId.endsWith('_egg') ? PET_TEMPLATES[itemId.replace('_egg', '')].name + ' Egg' : itemId.charAt(0).toUpperCase() + itemId.slice(1).replace('_', ' ')),
      itemId,
      price,
      quantity,
      seller: 'Player',
      category: itemType === 'equipment' ? 'equipment' : (itemId.includes('rune') ? 'runes' : 'resources'),
      originalItem
    };

    setHdvListings(prev => [newListing, ...prev]);
    addLog(`🪙 HDV: Listed ${quantity}x [${newListing.name}] for ${price}g. (Deposit: -5g)`, 'success');
  };

  const handleCreateGuild = (name: string, emblem: string) => {
    if (!name.trim()) {
      alert("Guild name cannot be empty!");
      return;
    }
    if (gold < 5000) {
      alert("You need 5,000 Gold to register a Guild!");
      return;
    }
    setGold(prev => prev - 5000);
    const newGuild = {
      name: name.trim(),
      emblem,
      level: 1,
      xp: 0,
      points: 0,
      xpContribution: 10,
      upgrades: { wisdom: 0, prospecting: 0, power: 0, perceptorSlots: 1 }
    };
    setGuild(newGuild);
    addLog(`🏰 Registered Guild [${name.trim()}] ${emblem}!`, 'success');
    saveGame(newGuild);
  };

  const handleJoinGuild = (aiGuild: any) => {
    const newGuild = {
      name: aiGuild.name,
      emblem: aiGuild.emblem,
      level: aiGuild.level,
      xp: 0,
      points: 0,
      xpContribution: 10,
      upgrades: aiGuild.upgrades,
      isAiGuild: true
    };
    setGuild(newGuild);
    addLog(`🏰 Joined Guild [${aiGuild.name}] ${aiGuild.emblem}!`, 'success');
    saveGame(newGuild);
  };

  const handleLeaveGuild = () => {
    showConfirm('Are you sure you want to leave your Guild? Any placed Perceptors will be lost!', () => {
      setGuild(null);
      setPerceptors([]);
      addLog("🏰 You have left the Guild.", 'info');
      saveGame(null, []);
    });
  };

  const handleUpgradeGuild = (key: string) => {
    if (!guild || guild.isAiGuild) return;
    if (guild.points < 1) {
      alert("No Guild Points available!");
      return;
    }
    const maxVal = key === 'perceptorSlots' ? 3 : 30;
    const currentVal = guild.upgrades[key] || 0;
    if (currentVal >= maxVal) {
      alert("Upgrade already at maximum level!");
      return;
    }

    const updatedGuild = {
      ...guild,
      points: guild.points - 1,
      upgrades: {
        ...guild.upgrades,
        [key]: currentVal + 1
      }
    };
    setGuild(updatedGuild);
    addLog(`🏰 Upgraded Guild ${key.toUpperCase()}!`, 'success');
    saveGame(updatedGuild);
  };

  const handlePlacePerceptor = () => {
    if (!guild) {
      alert("You must be in a Guild to place a Tax Collector!");
      return;
    }
    if (gold < 200) {
      alert("Placing a Tax Collector costs 200 Gold!");
      return;
    }
    const zoneIdStr = getZoneIdForCombat(selectedZone);
    const currentZonePercept = perceptors.find(p => p.zoneId === zoneIdStr);
    if (currentZonePercept) {
      alert("You already have a Tax Collector in this zone!");
      return;
    }
    const maxSlots = guild.upgrades?.perceptorSlots || 1;
    if (perceptors.length >= maxSlots) {
      alert(`Max Tax Collector limit reached (${maxSlots})! Upgrade Guild Perceptor Slots to place more.`);
      return;
    }

    setGold(prev => prev - 200);
    const newPerceptor = {
      id: `percept-${Date.now()}`,
      zoneId: zoneIdStr,
      zoneName: getZoneName(zoneIdStr),
      gold: 0,
      inventory: {} as Record<string, number>
    };

    const updatedPerceptors = [...perceptors, newPerceptor];
    setPerceptors(updatedPerceptors);
    addLog(`🛡️ Placed a Guild Tax Collector in ${getZoneName(zoneIdStr)}!`, 'success');
    saveGame(undefined, updatedPerceptors);
  };

  const handleCollectPerceptor = (pId: string, silent = false) => {
    const percept = perceptors.find(p => p.id === pId);
    if (!percept) return;

    if (percept.gold > 0) {
      setGold(prev => prev + percept.gold);
    }

    // Merge materials
    setInventory(prev => {
      const copy = { ...prev };
      Object.entries(percept.inventory).forEach(([itemId, qty]) => {
        copy[itemId] = (copy[itemId] || 0) + (qty as number);
      });
      return copy;
    });

    // Clear bag
    const updatedPerceptors = perceptors.map(p => p.id === pId ? { ...p, gold: 0, inventory: {} } : p);
    setPerceptors(updatedPerceptors);
    if (!silent) {
      addLog(`🛡️ Collected resources and gold from Tax Collector in ${percept.zoneName}!`, 'success');
    }
    saveGame(undefined, updatedPerceptors);
  };

  const handleRecallPerceptor = (pId: string) => {
    const percept = perceptors.find(p => p.id === pId);
    if (!percept) return;

    if (percept.gold > 0) {
      setGold(prev => prev + percept.gold);
    }

    // Merge materials
    setInventory(prev => {
      const copy = { ...prev };
      Object.entries(percept.inventory).forEach(([itemId, qty]) => {
        copy[itemId] = (copy[itemId] || 0) + (qty as number);
      });
      return copy;
    });

    const updatedPerceptors = perceptors.filter(p => p.id !== pId);
    setPerceptors(updatedPerceptors);
    addLog(`🛡️ Recalled Tax Collector and returned gathered loot.`, 'info');
    saveGame(undefined, updatedPerceptors);
  };

  const handleRequestDailyOrder = () => {
    if (alignment === 'neutral') return;
    const nextOrder = generateDailyAlignmentOrder(alignment, alignmentLevel);
    setAlignmentDailyOrder(nextOrder);
    addLog(`🛡️ Daily Order assigned: ${nextOrder.targetType === 'gather' ? 'Harvest' : 'Defeat'} ${nextOrder.quantityNeeded}x ${nextOrder.targetName}.`, 'success');
  };

  const handleCompleteDailyOrder = () => {
    if (!alignmentDailyOrder) return;
    if (alignmentDailyOrder.quantityDone < alignmentDailyOrder.quantityNeeded) {
      alert('You have not completed the requirements for this order yet!');
      return;
    }

    const { rewardXp, rewardGold } = alignmentDailyOrder;
    const alignmentXpGained = 35 + alignmentLevel * 5;

    // Grant character rewards
    setGold((prev: any) => prev + rewardGold);
    checkLevelUp(xp + rewardXp);
    addLog(`✨ Completed Daily Order! Gained +${rewardGold} Gold, +${rewardXp} XP, and +${alignmentXpGained} Alignment XP.`, 'success');

    let nextXp = alignmentXp + alignmentXpGained;
    let nextLevel = alignmentLevel;
    let currentRank = ALIGNMENT_RANKS.find(r => r.level === nextLevel);

    while (currentRank && currentRank.xpNeeded > 0 && nextXp >= currentRank.xpNeeded) {
      nextXp -= currentRank.xpNeeded;
      nextLevel += 1;
      currentRank = ALIGNMENT_RANKS.find(r => r.level === nextLevel);
      if (currentRank) {
        addLog(`🎖️ Promoted! You are now a Level ${nextLevel} ${alignment === 'bonta' ? currentRank.bontaTitle : currentRank.brakmarTitle}!`, 'success');
      }
    }

    if (nextLevel >= 10) {
      nextLevel = 10;
      nextXp = 0;
    }

    setAlignmentLevel(nextLevel);
    setAlignmentXp(nextXp);

    setAlignmentDailyOrder({
      ...alignmentDailyOrder,
      quantityDone: alignmentDailyOrder.quantityNeeded,
      lastGeneratedDate: new Date().toDateString(),
      completed: true
    } as any);
  };

  const upgradeSpell = (spellName: string) => {
    const currentLvl = spellLevels[spellName] || 1;
    if (currentLvl >= 5) {
      addLog(`❌ ${spellName} is already at max level (5)!`, 'info');
      return;
    }
    const upgradeCost = currentLvl * 1000;
    const reqCharLevel = currentLvl * 15;
    if (gold < upgradeCost) {
      addLog(`❌ Not enough Kamas! Upgrading ${spellName} requires ${upgradeCost} Kamas.`, 'damage');
      return;
    }
    if (level < reqCharLevel) {
      addLog(`❌ Level too low! Upgrading ${spellName} to Lvl ${currentLvl + 1} requires character level ${reqCharLevel}.`, 'damage');
      return;
    }
    setGold(prev => prev - upgradeCost);
    setSpellLevels(prev => ({
      ...prev,
      [spellName]: currentLvl + 1
    }));
    addFloatingText(`-${upgradeCost} Kamas 🪙`, '#ef4444', 'player');
    addLog(`⚡ Upgraded Spell: ${spellName} to Level ${currentLvl + 1}!`, 'success');
  };

  const equipTitle = (titleId: string | null) => {
    setActiveTitle(titleId);
    if (titleId) {
      const name = TITLES_DATABASE[titleId]?.name || '';
      addLog(`🎖️ Equipped Title: "${name}"`, 'success');
    } else {
      addLog(`🎖️ Unequipped Title.`, 'info');
    }
  };

  // Stat point assigner
  const handleAssignStat = (stat: CharacterStatKey, amount = 1) => {
    const { gain, spent } = getAffordableCharacteristicGain(baseStats[stat], statPoints, amount);
    if (gain > 0) {
      setBaseStats(prev => ({
        ...prev,
        [stat]: prev[stat] + gain
      }));
      setStatPoints(prev => prev - spent);

      // If vitality was increased, immediately restore HP
      if (stat === 'vitality') {
        setCurrentHp(prev => prev + (5 * gain));
      }
    }
  };

  // --- BACKGROUND GATHERING LOOP ---
  useEffect(() => {
    if (!characterCreated || !activeGatherId) return;

    const resource = GATHER_RESOURCES.find(r => r.id === activeGatherId);
    if (!resource || level < resource.levelReq) {
      setActiveGatherId(null);
      return;
    }

    const intervalTime = 100; // Tick every 100ms
    const timer = setInterval(() => {
      const toolLvl = toolsUpgrade[activeGatherId] || 1;
      const masteryLvl = mastery[activeGatherId]?.level || 1;
      const prestigeGatherSpeedMult = 1 - ((prestigeUpgrades?.gathering || 0) * 0.05);
      const masterySpeedMult = (1 - (masteryLvl - 1) * 0.005) * prestigeGatherSpeedMult;
      const totalDurationMs = getGatherDurationSeconds(resource.duration, toolLvl) * 1000 * masterySpeedMult;
      const increment = (intervalTime / totalDurationMs) * 100;

      setGatherProgress(prev => {
        const nextProg = (prev[activeGatherId] || 0) + increment;
        if (nextProg >= 100) {
          const yieldLvl = toolsUpgrade[activeGatherId] || 1;
          const baseQty = Math.floor(Math.random() * 2) + 1; // 1 to 2
          const multiplier = Math.floor((yieldLvl - 1) / 5) + 1;

          const gatherZoneId = getZoneIdForGather(activeGatherId);
          const isFactionZoneControlled = (alignment === 'bonta' && (zoneControl[gatherZoneId] || 50) > 50) || (alignment === 'brakmar' && (zoneControl[gatherZoneId] || 50) < 50);
          const doubleYieldChance = ((masteryLvl - 1) * 0.005) + (isFactionZoneControlled ? 0.15 : 0.0);
          const isDoubleYield = Math.random() < doubleYieldChance;
          let finalQty = baseQty * multiplier;
          if (isDoubleYield) {
            finalQty *= 2;
          }

          gainMasteryXp(activeGatherId, 5);
          setAchievementStats(prev => ({
            ...prev,
            resourcesGathered: {
              ...prev.resourcesGathered,
              [activeGatherId]: (prev.resourcesGathered[activeGatherId] || 0) + finalQty
            }
          }));

          if (alignmentDailyOrder && alignmentDailyOrder.targetType === 'gather' && alignmentDailyOrder.targetId === activeGatherId) {
            setAlignmentDailyOrder(prevOrder => {
              if (!prevOrder) return null;
              const nextDone = Math.min(prevOrder.quantityDone + finalQty, prevOrder.quantityNeeded);
              return { ...prevOrder, quantityDone: nextDone };
            });
          }

          let extraLootMsg = isDoubleYield ? ' (Double Yield! ✨)' : '';
          if (alignment !== 'neutral') {
            setZoneControl(prev => {
              const currentVal = prev[gatherZoneId] || 50;
              const shift = alignment === 'bonta' ? 0.2 : -0.2;
              const newVal = Math.max(0, Math.min(100, currentVal + shift));
              return { ...prev, [gatherZoneId]: newVal };
            });
          }
          setInventory(inv => {
            const nextInv = { ...inv };
            nextInv[activeGatherId] = (nextInv[activeGatherId] || 0) + finalQty;

            // Nerfed further to avoid flooding keys (0.01% baseline + 0.001% per level)
            const keyDropChance = 0.0001 + (yieldLvl * 0.00001);
            if (Math.random() < keyDropChance) {
              let keyDropped = '';
              if (activeGatherId === 'wheat' || activeGatherId === 'fish') {
                keyDropped = 'tofu_dungeon_key';
              } else if (activeGatherId === 'wood') {
                keyDropped = 'gobball_dungeon_key';
              } else if (activeGatherId === 'sunflower_seed') {
                keyDropped = 'crackler_dungeon_key';
              }
              if (keyDropped) {
                nextInv[keyDropped] = (nextInv[keyDropped] || 0) + 1;
                extraLootMsg += ` Also found 1x ${keyDropped.replace(/_/g, ' ')}! 🔑`;
              }
            }
            return nextInv;
          });

          // Wait a brief moment to log with extra loot message included
          setTimeout(() => {
            addLog(`🌾 Harvested ${finalQty}x ${resource.name}!${extraLootMsg}`, 'heal');
          }, 0);

          return {
            ...prev,
            [activeGatherId]: 0
          };
        }
        return {
          ...prev,
          [activeGatherId]: nextProg
        };
      });

    }, intervalTime);

    return () => clearInterval(timer);
  }, [characterCreated, activeGatherId, toolsUpgrade, level, mastery]);

  // --- BACKGROUND ADVENTURE / AUTO-COMBAT LOOP ---
  useEffect(() => {
    if (!characterCreated || adventurePaused || isRecovering) return;

    const intervalTime = 100; // Tick every 100ms
    const timer = setInterval(() => {
      if (!activeMonsterRef.current) return;

      setCombatProgress(prev => {
        const nextProgress = prev + 5; // 2.0 seconds full turn cycle (20 ticks of 100ms)
        if (nextProgress >= 100) {
          // Action tick! Both deal damage
          performCombatActionRef.current();
          return 0;
        }
        return nextProgress;
      });

    }, intervalTime);

    return () => clearInterval(timer);
  }, [characterCreated, adventurePaused, isRecovering]);

  useEffect(() => {
    if (breadCooldownRemainingMs <= 0) return;

    const timer = setInterval(() => {
      setBreadCooldownRemainingMs(Math.max(0, nextBreadUseAtRef.current - Date.now()));
    }, 250);

    return () => clearInterval(timer);
  }, [breadCooldownRemainingMs]);

  // --- RECOVERY TICK LOOP ---
  useEffect(() => {
    if (!isRecovering) return;

    const intervalTime = 100;
    const timer = setInterval(() => {
      setRecoveryProgress(prev => {
        const nextProg = prev + 2.5; // 4 seconds total recovery time
        if (nextProg >= 100) {
          setIsRecovering(false);
          setCurrentHp(computedStats.maxHp);
          spawnMonster();
          addLog('💖 Fully recovered! Returning to combat.', 'success');
          return 0;
        }
        return nextProg;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isRecovering, computedStats.maxHp, spawnMonster]);

  // Perform combat attack calculations
  const performCombatAction = () => {
    const currentMonster = activeMonsterRef.current;
    if (!currentMonster) return;

    // A. Player attacks Monster
    const castSpell = (isDouble: boolean) => {
      // Select class spell randomly from unlocked ones
      const availableSpells = classTemplate.spells.filter(s => !s.levelRequired || level >= s.levelRequired);
      const spell = availableSpells.length > 0 ? availableSpells[Math.floor(Math.random() * availableSpells.length)] : classTemplate.spells[0];

      spellsUsedThisFightRef.current.add(spell.name);

      // Focus challenge check
      if (activeChallenge?.name === 'Focus') {
        if (lastSpellCast === spell.name) {
          setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
        }
        setLastSpellCast(spell.name);
      }

      // Barbarian challenge check
      if (activeChallenge?.name === 'Barbarian') {
        const isHealingSpell = (spell.healMin && spell.healMax) ||
          (selectedClassId === 'sacrier' && (spell.name === "Sacrier's Foot" || spell.name === "Attraction"));
        if (isHealingSpell) {
          setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
        }
      }

      // Check Crit
      const isCrit = Math.random() < computedStats.critChance;
      const rawDamage = Math.floor(Math.random() * (spell.damageMax - spell.damageMin + 1)) + spell.damageMin;

      // Scale damage with spell's specific scaling stat (falling back to class template primary)
      let statScale = 1;
      const primaryStat = spell.scalingStat || (
        selectedClassId === 'iop' ? 'strength' :
          selectedClassId === 'cra' ? 'agility' :
            selectedClassId === 'eniripsa' ? 'intelligence' :
              'strength' // sacrier
      );
      statScale = 1 + (computedStats[primaryStat as keyof typeof computedStats] || 0) / 100;

      // Berserker Rage passive scaling for Sacrier (up to +100% damage as HP approaches 0)
      let berserkerMult = 1;
      if (selectedClassId === 'sacrier') {
        berserkerMult = 1 + (1 - currentHp / computedStats.maxHp);
      }

      // Punishment sweet-spot logic (2.0x damage if HP is between 40% and 60% of Max HP)
      let isEmpoweredPunishment = false;
      let punishmentMult = 1;
      if (selectedClassId === 'sacrier' && spell.name === 'Punishment') {
        const hpPercent = currentHp / computedStats.maxHp;
        if (hpPercent >= 0.4 && hpPercent <= 0.6) {
          isEmpoweredPunishment = true;
          punishmentMult = 2;
        }
      }

      // Sacrier's Fury bonus damage (+30% if current HP is below 30% of Max HP)
      let furyMult = 1;
      let isEmpoweredFury = false;
      if (selectedClassId === 'sacrier' && spell.name === 'Fury') {
        const hpPercent = currentHp / computedStats.maxHp;
        if (hpPercent < 0.3) {
          isEmpoweredFury = true;
          furyMult = 1.3;
        }
      }

      // Lucky Strike (Chance/Water): chance to deal double damage, rolls independently of crit
      const isLuckyStrike = !isCrit && Math.random() < (computedStats.luckyStrikeChance || 0);

      const spellLevel = spellLevels[spell.name] || 1;
      const spellLevelMult = 1 + (spellLevel - 1) * 0.15;

      const prestigeDmgMult = 1 + (prestigeLevel * 0.05);
      const monsterMasteryLvl = mastery[currentMonster.type]?.level || 1;
      const masteryDmgMult = 1 + (monsterMasteryLvl - 1) * 0.005;
      let finalDamage = Math.round((rawDamage + computedStats.damage) * statScale * berserkerMult * punishmentMult * furyMult * prestigeDmgMult * masteryDmgMult * spellLevelMult);
      if (isCrit) finalDamage = Math.round(finalDamage * 1.5);
      if (isLuckyStrike) finalDamage = Math.round(finalDamage * 2.0);
      if (activeFightDamageBonusRef.current > 0) {
        finalDamage = Math.round(finalDamage * (1 + activeFightDamageBonusRef.current));
      }

      // Apply healing if spell supports it
      let healText = '';
      if (spell.healMin && spell.healMax) {
        const baseHeal = Math.floor(Math.random() * (spell.healMax - spell.healMin + 1)) + spell.healMin;
        // Chance-scaled spells use chance for healing, otherwise intelligence
        const healStat = spell.scalingStat === 'chance' ? computedStats.chance : computedStats.intelligence;
        const finalHeal = Math.round(baseHeal * (1 + healStat / 100) * spellLevelMult);
        setCurrentHp(prev => Math.min(computedStats.maxHp, prev + finalHeal));
        addFloatingText(`+${finalHeal} HP`, '#10b981', 'player');
        setPlayerFlashHeal(true);
        setTimeout(() => setPlayerFlashHeal(false), 300);
        healText = ` and healed ${finalHeal} HP`;
      }

      // Sacrier's Foot life-steal (heals 30% of damage dealt)
      if (selectedClassId === 'sacrier' && spell.name === "Sacrier's Foot") {
        const stealAmt = Math.round(finalDamage * 0.3);
        setCurrentHp(prev => Math.min(computedStats.maxHp, prev + stealAmt));
        addFloatingText(`+${stealAmt} HP 🩸`, '#10b981', 'player');
        setPlayerFlashHeal(true);
        setTimeout(() => setPlayerFlashHeal(false), 300);
        healText = ` and stole ${stealAmt} HP`;
      }

      // Sacrier's Attraction life-steal (heals 15% of damage dealt)
      if (selectedClassId === 'sacrier' && spell.name === "Attraction") {
        const stealAmt = Math.round(finalDamage * 0.15);
        setCurrentHp(prev => Math.min(computedStats.maxHp, prev + stealAmt));
        addFloatingText(`+${stealAmt} HP 🩸`, '#10b981', 'player');
        setPlayerFlashHeal(true);
        setTimeout(() => setPlayerFlashHeal(false), 300);
        healText = ` and stole ${stealAmt} HP`;
      }

      // Trigger hit animation
      setMonsterHitShake(true);
      setMonsterFlashDamage(true);
      setTimeout(() => {
        setMonsterHitShake(false);
        setMonsterFlashDamage(false);
      }, 350);

      const doubleText = isDouble ? '⚡ Double Cast: ' : '';
      const empoweredText = isEmpoweredPunishment ? ' (🩸 EMPOWERED PUNISHMENT!)' : isEmpoweredFury ? ' (🔥 EMPOWERED FURY!)' : '';
      const luckyText = isLuckyStrike ? ' (💧 LUCKY STRIKE! x2)' : '';

      addLog(`${doubleText}✨ You cast ${spell.emoji} ${spell.name}${isCrit ? ' (CRITICAL!)' : ''}${empoweredText}${luckyText} on ${currentMonster.name} for ${finalDamage} damage${healText}!`, 'heal');
      addFloatingText(`-${finalDamage} HP`, isCrit ? '#f59e0b' : '#ef4444', 'monster', isCrit);

      return finalDamage;
    };

    // AP double-cast calculation (+15% chance per AP above base of 6)
    const extraAp = Math.max(0, computedStats.ap - 6);
    const doubleCastChance = extraAp * 0.15;
    const triggerDouble = Math.random() < doubleCastChance;

    const firstDmg = castSpell(false);
    let nextMonsterHp = Math.max(0, currentMonster.hp - firstDmg);
    let monsterDead = nextMonsterHp <= 0;

    if (!monsterDead && triggerDouble) {
      const secondDmg = castSpell(true);
      nextMonsterHp = Math.max(0, nextMonsterHp - secondDmg);
      monsterDead = nextMonsterHp <= 0;
    }

    // B. Check if Monster is dead
    if (monsterDead) {
      handleMonsterDefeated(currentMonster);
      return;
    }

    // MP dodge check (+5% dodge chance per point of MP)
    const dodgeChance = computedStats.mp * 0.05;
    if (Math.random() < dodgeChance) {
      addLog(`🛡️ Dodged! You completely avoided ${currentMonster.name}'s hit.`, 'info');
      addFloatingText('DODGED 🛡️', '#3b82f6', 'player');

      if (activeChallenge?.name === 'Tightrope') {
        setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
      }

      // Update monster HP state even on dodge
      setActiveMonster((prev: any) => {
        if (!prev || !prev.drops) {
          activeMonsterRef.current = null;
          return prev;
        }
        const updated = { ...prev, hp: nextMonsterHp };
        activeMonsterRef.current = updated;
        return updated;
      });
      return;
    }

    // Monster hits player back
    const mobDamage = Math.floor(Math.random() * (currentMonster.damageMax - currentMonster.damageMin + 1)) + currentMonster.damageMin;
    const strengthReduction = Math.min(0.35, (computedStats.strength / (computedStats.strength + 1000)) * 0.35);
    const mitigatedDamage = Math.max(1, Math.round(mobDamage * (1 - strengthReduction)));

    combatTookDamageRef.current = true;
    if (activeChallenge?.name === 'Overkill') {
      setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
    }

    // Auto-heal bread check
    let nextPlayerHp = Math.max(0, currentHp - mitigatedDamage);

    if (shopUpgrades.autoHealBread && nextPlayerHp <= computedStats.maxHp * 0.3 && inventory.bread >= 1 && Date.now() >= nextBreadUseAtRef.current) {
      const healQty = Math.round(computedStats.maxHp * 0.35);
      startBreadCooldown();
      nextPlayerHp = Math.min(computedStats.maxHp, nextPlayerHp + healQty);
      setInventory(prev => ({ ...prev, bread: Math.max(0, (prev.bread || 0) - 1) }));
      addLog(`🍞 Auto-consumed 1 Bread to heal ${healQty} HP! Bread cooldown: ${BREAD_COOLDOWN_MS / 1000}s.`, 'success');
      addFloatingText(`+${healQty} HP 🍞`, '#10b981', 'player', true);

      if (activeChallenge?.name === 'Barbarian') {
        setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
      }
    }

    // Trigger player hit animation
    setPlayerHitShake(true);
    setPlayerFlashDamage(true);
    setTimeout(() => {
      setPlayerHitShake(false);
      setPlayerFlashDamage(false);
    }, 350);

    setCurrentHp(nextPlayerHp);
    setActiveMonster((prev: any) => {
      if (!prev || !prev.drops) {
        activeMonsterRef.current = null;
        return prev;
      }
      const updated = { ...prev, hp: nextMonsterHp };
      activeMonsterRef.current = updated;
      return updated;
    });

    addLog(`💥 ${currentMonster.name} hits you for ${mitigatedDamage} damage.`, 'damage');
    addFloatingText(`-${mitigatedDamage} HP`, '#ef4444', 'player');

    // Increment turns and check Blitzkrieg
    setChallengeTurns((prev: any) => {
      const nextTurns = prev + 1;
      if (activeChallenge?.name === 'Blitzkrieg' && nextTurns > 3) {
        setActiveChallenge((c: any) => c ? { ...c, status: 'failed' } : null);
      }
      return nextTurns;
    });

    // C. Check if Player died
    if (nextPlayerHp <= 0) {
      handlePlayerDefeated(currentMonster);
    }
  };

  const handleMonsterDefeated = (monster: any) => {
    setActiveMonster(null);
    activeMonsterRef.current = null;
    setCombatProgress(0);

    if (!monster || !monster.drops) {
      console.warn('[Idle Game] Monster or drops is undefined in handleMonsterDefeated:', monster);
      return;
    }

    // Loot drop calculation
    const itemsLooted: { item: string; qty: number }[] = [];
    const equipmentLooted: EquipmentItem[] = [];
    const prestigeProspectingMult = 1 + (prestigeLevel * 0.05);
    const monsterMasteryLvl = mastery[monster.type]?.level || 1;
    const masteryProspectingMult = 1 + (monsterMasteryLvl - 1) * 0.005;
    const combatZoneId = activePrismZone || getZoneIdForCombat(selectedZone);
    const isFactionCombatZoneControlled = (alignment === 'bonta' && (zoneControl[combatZoneId] || 50) > 50) || (alignment === 'brakmar' && (zoneControl[combatZoneId] || 50) < 50);
    const baseProspecting = (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * (1 + (computedStats.luckDropRate || 0)) * masteryProspectingMult * (isFactionCombatZoneControlled && combatZoneId === 'jelly_peninsula' ? 1.15 : 1.0);

    // Chance (Water): each 100 points gives +1 bonus item qty on successful drops
    const chanceQtyBonus = computedStats.chance / 100;
    monster.drops.forEach((drop: any) => {
      const finalChance = drop.chance * baseProspecting;
      if (Math.random() < finalChance) {
        let qty = Math.floor(Math.random() * (drop.qty[1] - drop.qty[0] + 1)) + drop.qty[0];
        const bonusQty = Math.floor(chanceQtyBonus) + (Math.random() < (chanceQtyBonus % 1) ? 1 : 0);
        qty += bonusQty;

        const recipe = RECIPES.find(r => r.id === drop.item);
        if (recipe && !isInventoryCraftSlot(recipe.slot)) {
          for (let i = 0; i < qty; i++) {
            equipmentLooted.push({
              ...recipe,
              id: `${recipe.id}-${Date.now()}-${i}`
            });
          }
        }
        itemsLooted.push({ item: drop.item, qty });
      }
    });

    // Update inventories
    setInventory(prev => {
      const nextInv = { ...prev };
      itemsLooted.forEach(l => {
        const recipe = RECIPES.find(r => r.id === l.item);
        const isEquip = recipe && !isInventoryCraftSlot(recipe.slot);
        if (!isEquip) {
          nextInv[l.item] = (nextInv[l.item] || 0) + l.qty;
        }
      });
      return nextInv;
    });

    if (equipmentLooted.length > 0) {
      setCraftedInventory(prev => [...prev, ...equipmentLooted]);
    }

    // Determine challenge success
    let isChallengeSuccess = false;
    let challengeBonusText = '';
    let finalXp = 0;
    let finalGold = 0;

    const prestigeXpMult = 1 + (prestigeLevel * 0.05) + ((prestigeUpgrades?.xp || 0) * 0.10);
    const xpScale = (1 + shopUpgrades.wisdomMultiplier * 0.20 + (computedStats.wisdom * 0.02)) * prestigeXpMult;
    const baseFinalXp = Math.round(monster.xpReward * xpScale * (isFactionCombatZoneControlled && combatZoneId === 'frozen_peaks' ? 1.15 : 1.0));
    const goldScale = 1 + ((prestigeUpgrades?.kamas || 0) * 0.10);
    const baseFinalGold = Math.round(monster.goldReward * goldScale);

    if (activeChallenge) {
      if (activeChallenge.name === 'Survivor') {
        const hpPercent = currentHp / computedStats.maxHp;
        if (hpPercent >= 0.8 && activeChallenge.status !== 'failed') {
          isChallengeSuccess = true;
        }
      } else if (activeChallenge.name === 'Overkill') {
        if (!combatTookDamageRef.current && activeChallenge.status !== 'failed') {
          isChallengeSuccess = true;
        }
      } else if (activeChallenge.name === 'Reckless') {
        const hpPercent = currentHp / computedStats.maxHp;
        if (hpPercent <= 0.25 && activeChallenge.status !== 'failed') {
          isChallengeSuccess = true;
        }
      } else if (activeChallenge.name === 'Versatile') {
        if (spellsUsedThisFightRef.current.size >= 3 && activeChallenge.status !== 'failed') {
          isChallengeSuccess = true;
        }
      } else if (activeChallenge.status === 'active') {
        isChallengeSuccess = true;
      }

      if (isChallengeSuccess) {
        setActiveChallenge((prev: any) => prev ? { ...prev, status: 'success' } : null);
        const challengeXpBonus = Math.round(baseFinalXp * activeChallenge.bonus);
        const challengeGoldBonus = Math.round(baseFinalGold * activeChallenge.bonus);
        finalXp = baseFinalXp + challengeXpBonus;
        finalGold = baseFinalGold + challengeGoldBonus;
        challengeBonusText = ` 🎯 Challenge Complete (+${activeChallenge.bonus * 100}%: +${challengeXpBonus} XP, +${challengeGoldBonus} Gold)`;
      } else {
        setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
        finalXp = baseFinalXp;
        finalGold = baseFinalGold;
      }
    } else {
      finalXp = baseFinalXp;
      finalGold = baseFinalGold;
    }

    const streakBonusMult = Math.min(0.50, combatKillStreak * 0.02);
    let streakBonusText = '';
    if (streakBonusMult > 0) {
      const streakXpBonus = Math.round(finalXp * streakBonusMult);
      const streakGoldBonus = Math.round(finalGold * streakBonusMult);
      finalXp += streakXpBonus;
      finalGold += streakGoldBonus;
      streakBonusText = ` 🔥 Streak x${combatKillStreak + 1} (+${Math.round(streakBonusMult * 100)}%)`;
    }

    const featuredMonster = getDailyFeaturedMonster();
    let dailyBonusText = '';
    if (monster.type === featuredMonster.type) {
      finalXp += Math.round(finalXp * 0.30);
      finalGold += Math.round(finalGold * 0.15);
      dailyBonusText = ' ⭐ Monster of the Day (+30% XP, +15% Gold)';
    }

    const prevKills = achievementStats.monstersKilled[monster.type] || 0;
    const bestiary = getBestiaryBonus(prevKills + 1);
    let bestiaryBonusText = '';
    if (bestiary.tier) {
      finalXp += Math.round(finalXp * (bestiary.xpMult - 1));
      finalGold += Math.round(finalGold * (bestiary.goldMult - 1));
      bestiaryBonusText = ` 📖 Bestiary ${bestiary.tier.label} (+${Math.round((bestiary.xpMult - 1) * 100)}% XP)`;
    }

    const uniqueSpellCount = spellsUsedThisFightRef.current.size;
    let varietyBonusText = '';
    if (uniqueSpellCount >= 3) {
      const varietyMult = uniqueSpellCount >= 5 ? 0.15 : uniqueSpellCount >= 4 ? 0.10 : 0.05;
      finalXp += Math.round(finalXp * varietyMult);
      varietyBonusText = ` 🎭 Spell Variety x${uniqueSpellCount} (+${Math.round(varietyMult * 100)}% XP)`;
    }

    activeFightDamageBonusRef.current = 0;

    const { finalXpGained, finalGoldGained } = handleGuildAndPerceptorRewards(finalXp, finalGold, monster, false);
    setGold((prev: any) => prev + finalGoldGained);
    checkLevelUp(xp + finalXpGained);
    gainMasteryXp(monster.type, 10);

    // Share XP with active Dragoturkey mount
    if (equippedMount && mounts[equippedMount]) {
      setMounts(prev => {
        const mount = prev[equippedMount];
        if (!mount) return prev;
        const nextEnergy = Math.max(0, mount.energy - 1);
        let nextXp = mount.xp;
        let nextLevel = mount.level;
        if (mount.energy > 0) {
          const mountXpGained = Math.round(finalXpGained * 0.20);
          nextXp += mountXpGained;
          while (nextLevel < 100) {
            const xpNeededForNext = Math.round(200 * Math.pow(nextLevel, 1.8));
            if (nextXp >= xpNeededForNext) {
              nextXp -= xpNeededForNext;
              nextLevel += 1;
              setTimeout(() => {
                addLog(`🐴 Your mount ${mount.name} leveled up! Now Level ${nextLevel}!`, 'info');
              }, 100);
            } else {
              break;
            }
          }
        }
        return {
          ...prev,
          [equippedMount]: {
            ...mount,
            energy: nextEnergy,
            xp: nextXp,
            level: nextLevel
          }
        };
      });
    }
    setAchievementStats(prev => ({
      ...prev,
      monstersKilled: {
        ...prev.monstersKilled,
        [monster.type]: (prev.monstersKilled[monster.type] || 0) + 1
      },
      bestKillStreak: Math.max(prev.bestKillStreak || 0, combatKillStreak + 1)
    }));
    trackQuestKill(monster.type, 1);

    const newStreak = combatKillStreak + 1;
    setCombatKillStreak(newStreak);
    if ([5, 10, 25, 50].includes(newStreak)) {
      setTimeout(() => {
        addLog(`🔥 Kill streak: ${newStreak}! (+${Math.min(50, newStreak * 2)}% combat rewards)`, 'info');
      }, 80);
    }

    if (alignment !== 'neutral') {
      const zoneId = activePrismZone || getZoneIdForCombat(selectedZone);
      setZoneControl(prev => {
        const currentVal = prev[zoneId] || 50;
        const shift = alignment === 'bonta' ? (activePrismZone ? 10.0 : 0.2) : (activePrismZone ? -10.0 : -0.2);
        const newVal = Math.max(0, Math.min(100, currentVal + shift));
        return { ...prev, [zoneId]: newVal };
      });
      if (activePrismZone) {
        // Complete Prism battle rewards
        const rankXpGained = 150 + alignmentLevel * 15;
        const almatokensGained = 10;
        setAlignmentXp(prev => prev + rankXpGained);
        setAlmatokens(prev => prev + almatokensGained);
        addLog(`🛡️ Territory War Victory! Secured +10% control of ${getZoneName(activePrismZone)} for your faction! (+${rankXpGained} Rank XP, +${almatokensGained} Almatokens)`, 'success');
        setActivePrismZone(null);
      }
    }
    if (monster.type === 'treasure_chest') {
      const huntLvl = activeTreasureHunt?.level || 20;
      const huntZoneId = activeTreasureHunt?.zoneId || 'astrub_fields';
      const rosesGained = Math.floor(Math.random() * (huntLvl * 1.5)) + Math.round(huntLvl * 0.5) + 12;

      let chestId = 'sand_chest';
      if (huntLvl >= 100) {
        chestId = 'legendary_dragon_chest';
      } else if (huntLvl >= 50) {
        chestId = 'gilded_chest';
      }
      const chestLabel = chestId.replace(/_/g, ' ').replace(/\b\w/g, m => m.toUpperCase());

      setRosesOfSands(prev => prev + rosesGained);
      setInventory(prev => ({
        ...prev,
        [chestId]: (prev[chestId] || 0) + 1
      }));
      setActiveTreasureHunt(null);
      setTreasureHuntResult({
        zoneId: huntZoneId,
        huntLvl,
        rosesGained,
        chestId,
        chestLabel,
        timestamp: Date.now()
      });
      setActiveTab('quests');
      setQuestsSubTab('treasureHunt');

      addFloatingText(`+${rosesGained} 🌹`, '#e9d5ff', 'player', true);
      setTimeout(() => {
        addFloatingText(`+1 ${chestLabel}`, '#fbbf24', 'player', true);
      }, 250);

      setTimeout(() => {
        addLog(`🎁 Treasure Hunt Complete! Defeated the Giant Chest and found: +${rosesGained} Roses of the Sands and 1x ${chestLabel}!`, 'success');
      }, 50);
    }

    if (alignmentDailyOrder && alignmentDailyOrder.targetType === 'hunt' && alignmentDailyOrder.targetId === monster.type) {
      setAlignmentDailyOrder(prevOrder => {
        if (!prevOrder) return null;
        const nextDone = Math.min(prevOrder.quantityDone + 1, prevOrder.quantityNeeded);
        return { ...prevOrder, quantityDone: nextDone };
      });
    }

    const dropsStr = itemsLooted.map(l => `${l.qty}x ${l.item.replace('_', ' ')}`).join(', ');
    addLog(`🏆 Defeated ${monster.name}! Earned ${finalXpGained} XP and ${finalGoldGained} Gold.${challengeBonusText}${streakBonusText}${dailyBonusText}${bestiaryBonusText}${varietyBonusText}${dropsStr ? ` Looted: ${dropsStr}` : ''}`, 'success');
    addFloatingText(`+${finalXp} XP 🏆`, '#c084fc', 'player');

    if (finalGold > 0) {
      setTimeout(() => {
        addFloatingText(`+${finalGold} Gold 🪙`, '#fbbf24', 'player');
      }, 300);
    }

    // Dungeon stage progression check
    if (activeDungeonId) {
      const dungeon = DUNGEONS.find(d => d.id === activeDungeonId);
      if (dungeon) {
        const nextStage = dungeonStage + 1;
        if (nextStage < dungeon.stages.length) {
          setDungeonStage(nextStage);
        } else {
          handleDungeonCompleted(dungeon);
        }
      }
    }
  };

  const handleDungeonCompleted = (dungeon: any) => {
    setActiveDungeonId(null);
    setDungeonStage(0);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    setCombatProgress(0);

    const finalXp = dungeon.chestReward.xp;
    const finalGold = dungeon.chestReward.gold;
    const { finalXpGained, finalGoldGained } = handleGuildAndPerceptorRewards(finalXp, finalGold, null, true);
    setGold(prev => prev + finalGoldGained);
    checkLevelUp(xp + finalXpGained);

    let dofusLooted = null;
    if (dungeon.chestReward.dofusDropRate) {
      const chance = dungeon.chestReward.dofusDropRate.chance;
      const item = dungeon.chestReward.dofusDropRate.item;
      if (Math.random() < chance) {
        dofusLooted = item;
        const recipe = RECIPES.find(r => r.id === item);
        if (recipe) {
          const itemInstance = { ...recipe, id: `${item}-${Date.now()}` };
          setCraftedInventory(prev => [...prev, itemInstance]);
        }
      }
    }

    addLog(
      `🏆 Dungeon Complete! You completed the ${dungeon.name}! Reward: ${finalXp} XP, ${finalGold} Gold.${dofusLooted ? ` You also found a legendary ${dofusLooted.replace('dofus', 'Dofus').replace('_', ' ')}! 🥚` : ''}`,
      'success'
    );
  };

  const handlePlayerDefeated = (monster: any) => {
    setActiveMonster(null);
    activeMonsterRef.current = null;
    setCombatProgress(0);
    setActiveChallenge(null);
    setCombatKillStreak(0);
    setIsRecovering(true);
    setRecoveryProgress(0);
    if (activePrismZone) {
      addLog(`🛡️ Territory War Defeat! Failed to secure the Prism in ${getZoneName(activePrismZone)}!`, 'defeat');
      setActivePrismZone(null);
    }
    if (activeDungeonId) {
      setActiveDungeonId(null);
      setDungeonStage(0);
      addLog(`💀 Defeated in the dungeon by ${monster.name}! Dungeon run failed.`, 'defeat');
    } else if (monster.type === 'treasure_chest') {
      setActiveTreasureHunt(null);
      addLog(`💀 Defeated by the Giant Chest! The treasure slipped away... Treasure Hunt failed!`, 'defeat');
    } else {
      addLog(`💀 Defeated by ${monster.name}! Recovering health to fight again...`, 'defeat');
    }
    addFloatingText('KNOCKED OUT 💀', '#ef4444', 'player', true);
  };

  useEffect(() => {
    performCombatActionRef.current = performCombatAction;
  });

  // --- SHOP UPGRADES HANDLERS ---
  const upgradeCost = (levelReq: number, multiplier = 1.6) => {
    return Math.round(100 * Math.pow(multiplier, levelReq));
  };

  const handleBuyUpgrade = (type: 'wisdom' | 'prospecting' | 'autoHeal') => {
    if (type === 'wisdom') {
      const cost = upgradeCost(shopUpgrades.wisdomMultiplier, 1.7);
      if (gold >= cost) {
        setGold(prev => prev - cost);
        setShopUpgrades(prev => ({ ...prev, wisdomMultiplier: prev.wisdomMultiplier + 1 }));
        addLog(`🪙 Purchased Wisdom Training Level ${shopUpgrades.wisdomMultiplier + 1}!`, 'success');
      }
    } else if (type === 'prospecting') {
      const cost = upgradeCost(shopUpgrades.prospectingMultiplier, 1.8);
      if (gold >= cost) {
        setGold(prev => prev - cost);
        setShopUpgrades(prev => ({ ...prev, prospectingMultiplier: prev.prospectingMultiplier + 1 }));
        addLog(`🪙 Purchased Prospecting Charm Level ${shopUpgrades.prospectingMultiplier + 1}!`, 'success');
      }
    } else if (type === 'autoHeal') {
      const cost = 400;
      if (gold >= cost && !shopUpgrades.autoHealBread) {
        setGold(prev => prev - cost);
        setShopUpgrades(prev => ({ ...prev, autoHealBread: true }));
        addLog('🪙 Unlocked Auto-Bread Healing upgrade!', 'success');
      }
    }
  };

  const handleToolUpgrade = (resourceId: string) => {
    const currentLvl = toolsUpgrade[resourceId] || 1;
    if (currentLvl >= 10) {
      alert("This tool is already at maximum level (10)!");
      return;
    }
    const cost = Math.round(50 * Math.pow(1.8, currentLvl));
    if (gold >= cost) {
      setGold(prev => prev - cost);
      setToolsUpgrade(prev => ({
        ...prev,
        [resourceId]: currentLvl + 1
      }));
      addLog(`🪙 Upgraded harvesting tool for ${resourceId.replace('_', ' ')} to Level ${currentLvl + 1}!`, 'success');
    }
  };

  // Stat point buyer
  const statPointCost = Math.round(80 * Math.pow(1.15, purchasedStatsCount));
  const handleBuyStatPoint = () => {
    if (gold >= statPointCost) {
      setGold(prev => prev - statPointCost);
      setStatPoints(prev => prev + 1);
      setPurchasedStatsCount(prev => prev + 1);
      addLog('🪙 Purchased 1 Stat Point!', 'success');
    }
  };

  // --- ALMANAX SYSTEM ACTIONS ---
  const claimAlmanaxDaily = () => {
    if (!almanaxOffering) return;
    const itemQty = inventory[almanaxOffering.id] || 0;
    if (itemQty < almanaxOffering.quantity) {
      addLog(`❌ Insufficient materials to make offering! Requires ${almanaxOffering.quantity}x ${almanaxOffering.itemName}.`, 'damage');
      return;
    }
    if (lastAlmanaxClaimedDate) {
      addLog("❌ You have already claimed today's Almanax blessing!", "damage");
      return;
    }

    // Deduct items
    setInventory(prev => ({
      ...prev,
      [almanaxOffering.id]: Math.max(0, (prev[almanaxOffering.id] || 0) - almanaxOffering.quantity)
    }));

    // Award rewards
    setAlmatokens(prev => prev + 1);
    setGold(prev => prev + almanaxOffering.rewardGold);

    // Add XP
    const newXp = xp + almanaxOffering.rewardXp;
    checkLevelUp(newXp);
    addLog(`☀️ Offering accepted! Earned 1x Almatoken, +${almanaxOffering.rewardXp} XP, and +${almanaxOffering.rewardGold} Kamas.`, 'success');
    addFloatingText('+1 Almatoken 🪙', '#fbbf24', 'player', false);

    // Apply blessing buff (1 hour = 3600 seconds)
    const newBuff = {
      type: almanaxOffering.buffType,
      name: almanaxOffering.buffName,
      desc: almanaxOffering.buffDesc,
      timeLeft: 3600
    };
    setAlmanaxBuff(newBuff);

    // Mark as claimed for today
    const todayStr = new Date().toDateString();
    setLastAlmanaxClaimedDate(todayStr);
  };

  const buyShopItem = (itemId: string) => {
    if (itemId === 'egg') {
      if (almatokens >= 5) {
        setAlmatokens(prev => prev - 5);
        setPetEggs(prev => ({
          ...prev,
          cawwot: (prev.cawwot || 0) + 1
        }));
        addLog('🪙 Purchased Cawwot Pet Egg for 5 Almatokens! You can hatch it in the Pets tab.', 'success');
        addFloatingText('Egg Purchased! 🥚', '#fbbf24', 'player', false);
      } else {
        addLog('❌ Not enough Almatokens to buy Cawwot Pet Egg!', 'damage');
      }
    } else if (itemId === 'title') {
      if (almatokens >= 15) {
        setAlmatokens(prev => prev - 15);
        setActiveTitle('Sovereign');
        addLog('🪙 Purchased and unlocked the "Sovereign" title for 15 Almatokens!', 'success');
        addFloatingText('Title Unlocked! 👑', '#fbbf24', 'player', false);
      } else {
        addLog('❌ Not enough Almatokens to buy Sovereign Title!', 'damage');
      }
    } else if (itemId === 'buff') {
      if (almatokens >= 2) {
        setAlmatokens(prev => prev - 2);
        // Apply blessing buff (1 hour = 3600 seconds)
        const newBuff = {
          type: 'xp_bonus' as const,
          name: 'Almanax Double Blessing',
          desc: '+25% combat XP and gathering speed boost',
          timeLeft: 3600
        };
        setAlmanaxBuff(newBuff);
        addLog('🪙 Purchased Almanax Blessing (+25% XP and speed buff for 1 hour) for 2 Almatokens!', 'success');
        addFloatingText('Blessing Active! ☀️', '#fbbf24', 'player', false);
      } else {
        addLog('❌ Not enough Almatokens to buy Almanax Blessing!', 'damage');
      }
    }
  };

  // --- CRAFTING LOGIC ---
  const canCraft = (recipe: EquipmentItem, quantity = 1) => {
    return Object.entries(recipe.cost).every(([mat, qty]) => (inventory[mat] || 0) >= qty * quantity);
  };

  const getMaxCraftQuantity = (recipe: EquipmentItem) => {
    let maxQty = Infinity;
    Object.entries(recipe.cost).forEach(([mat, qty]) => {
      const available = inventory[mat] || 0;
      const possible = Math.floor(available / qty);
      if (possible < maxQty) {
        maxQty = possible;
      }
    });
    return maxQty === Infinity ? 0 : maxQty;
  };

  const handleResetAttributes = () => {
    showConfirm('Are you sure you want to reset your attribute points?', () => {
      const allocatedPoints =
        getCharacteristicInvestmentCost(baseStats.vitality) +
        getCharacteristicInvestmentCost(baseStats.strength) +
        getCharacteristicInvestmentCost(baseStats.intelligence) +
        getCharacteristicInvestmentCost(baseStats.agility) +
        getCharacteristicInvestmentCost(baseStats.chance) +
        getCharacteristicInvestmentCost(baseStats.wisdom);
      setStatPoints(prev => prev + allocatedPoints);
      setBaseStats(normalizeBaseStats());
      addLog("🔄 Reset all attribute points successfully!", 'info');
    });
  };

  const handleUseFood = (foodId: 'bread' | 'gudgeon_soup' | 'fried_gudgeon' | 'tofu_omelette' | 'prespic_bristle_stew') => {
    if ((inventory[foodId] || 0) <= 0) return;
    const isStew = foodId === 'prespic_bristle_stew';
    if (currentHp >= computedStats.maxHp && !isStew) {
      addLog("💖 You are already at full health!", 'info');
      return;
    }
    if (foodId === 'bread') {
      const remainingMs = nextBreadUseAtRef.current - Date.now();
      if (remainingMs > 0) {
        addLog(`🍞 Bread is on cooldown for ${Math.ceil(remainingMs / 1000)}s.`, 'info');
        return;
      }
      startBreadCooldown();
    }
    if (activeChallenge?.name === 'Barbarian') {
      setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
    }
    const percent = foodId === 'gudgeon_soup' ? 0.45 : foodId === 'fried_gudgeon' ? 0.25 : foodId === 'tofu_omelette' ? 0.55 : foodId === 'prespic_bristle_stew' ? 0.65 : 0.35;
    const emoji = foodId === 'gudgeon_soup' ? '🥣' : foodId === 'fried_gudgeon' ? '🍤' : foodId === 'tofu_omelette' ? '🍳' : foodId === 'prespic_bristle_stew' ? '🍲' : '🍞';
    const name = foodId === 'gudgeon_soup' ? 'Astrubian Gudgeon Soup' : foodId === 'fried_gudgeon' ? 'Fried Gudgeon' : foodId === 'tofu_omelette' ? 'Tofu Omelette' : foodId === 'prespic_bristle_stew' ? 'Prespic Bristle Stew' : 'Astrubian Bread';

    if (isStew) {
      queuedFightDamageBonusRef.current = 0.05;
    }
    const healQty = Math.round(computedStats.maxHp * percent);
    setCurrentHp(prev => Math.min(computedStats.maxHp, prev + healQty));
    setInventory(prev => ({ ...prev, [foodId]: Math.max(0, (prev[foodId] || 0) - 1) }));
    addLog(`${emoji} Consumed 1 ${name} and healed ${healQty} HP!${isStew ? ' Next fight: +5% damage.' : ''}`, 'success');
    addFloatingText(`+${healQty} HP ${emoji}`, '#10b981', 'player', true);
  };

  const handleUseBread = () => {
    handleUseFood('bread');
  };

  const handleUseScroll = (scrollId: string) => {
    if ((inventory[scrollId] || 0) <= 0) return;

    let statKey: CharacterStatKey | null = null;
    let statName = '';
    let amount = 1;

    if (scrollId === 'scroll_vitality') { statKey = 'vitality'; statName = 'Vitality'; amount = 2; }
    else if (scrollId === 'scroll_strength') { statKey = 'strength'; statName = 'Strength'; }
    else if (scrollId === 'scroll_intelligence') { statKey = 'intelligence'; statName = 'Intelligence'; }
    else if (scrollId === 'scroll_agility') { statKey = 'agility'; statName = 'Agility'; }
    else if (scrollId === 'scroll_chance') { statKey = 'chance'; statName = 'Chance'; }
    else if (scrollId === 'scroll_wisdom') { statKey = 'wisdom'; statName = 'Wisdom'; }

    if (!statKey) return;

    const currentBase = baseStats[statKey] || 0;
    if (currentBase >= 101) {
      addLog(`❌ Your base ${statName} is already at or above the 101 scrolling limit!`, 'damage');
      return;
    }

    const nextBase = Math.min(101, currentBase + amount);
    const added = nextBase - currentBase;

    setBaseStats(prev => ({
      ...prev,
      [statKey!]: nextBase
    }));

    setInventory(prev => ({ ...prev, [scrollId]: Math.max(0, (prev[scrollId] || 0) - 1) }));
    addLog(`📜 Consumed 1x ${statName} Scroll! Base ${statName} increased by +${added} (New Base: ${nextBase}/101)!`, 'success');
    addFloatingText(`+${added} ${statName} 📜`, '#10b981', 'player', true);
  };

  const handleCraft = (recipe: EquipmentItem, quantity = 1) => {
    if (quantity <= 0 || !canCraft(recipe, quantity)) return;

    gainMasteryXp(recipe.id, 8 * quantity);
    setAchievementStats(prev => ({
      ...prev,
      itemsCrafted: prev.itemsCrafted + quantity
    }));

    // Deduct materials
    setInventory(prev => {
      const nextInv = { ...prev };
      Object.entries(recipe.cost).forEach(([mat, qty]) => {
        nextInv[mat] = Math.max(0, nextInv[mat] - qty * quantity);
      });
      return nextInv;
    });

    const recipeMasteryLvl = mastery[recipe.id]?.level || 1;
    const doubleCraftChance = (recipeMasteryLvl - 1) * 0.005;
    let craftedQty = quantity;
    let doubled = false;
    if (Math.random() < doubleCraftChance) {
      craftedQty = quantity * 2;
      doubled = true;
    }

    if (isInventoryCraftSlot(recipe.slot)) {
      setInventory(prev => ({ ...prev, [recipe.id]: (prev[recipe.id] || 0) + craftedQty }));
      if (recipe.slot === 'food') {
        const emoji = recipe.id === 'gudgeon_soup' ? '🥣' : recipe.id === 'fried_gudgeon' ? '🍤' : recipe.id === 'tofu_omelette' ? '🍳' : recipe.id === 'prespic_bristle_stew' ? '🍲' : '🍞';
        const actionText = recipe.id === 'bread' ? 'baked' : 'cooked';
        addLog(`🔨 Successfully ${actionText} ${craftedQty}x ${recipe.name}!${doubled ? ' (Double Yield! ✨)' : ''}`, 'success');
        addFloatingText(`${actionText.toUpperCase()}! ${emoji}`, '#10b981', 'player');
      } else if (recipe.slot === 'scroll') {
        addLog(`📜 Successfully crafted ${craftedQty}x ${recipe.name}!${doubled ? ' (Double Yield! ✨)' : ''}`, 'success');
        addFloatingText('CRAFTED! 📜', '#10b981', 'player');
      } else {
        addLog(`🔑 Successfully forged ${craftedQty}x ${recipe.name}!${doubled ? ' (Double Yield! ✨)' : ''}`, 'success');
        addFloatingText('FORGED! 🔑', '#10b981', 'player');
      }
      return;
    }

    // Add unique ID instances
    const craftedItems: EquipmentItem[] = [];
    for (let i = 0; i < craftedQty; i++) {
      craftedItems.push({
        ...recipe,
        id: `${recipe.id}-${Date.now()}-${i}`
      });
    }

    setCraftedInventory(prev => [...prev, ...craftedItems]);
    addLog(`🔨 Successfully crafted ${craftedQty}x ${recipe.name}!${doubled ? ' (Double Yield! ✨)' : ''}`, 'success');
    addFloatingText('CRAFTED! 🔨', '#10b981', 'player');
  };

  // --- EQUIP/UNEQUIP GEAR ---
  const handleEquip = (item: EquipmentItem) => {
    let slot: string = item.slot;
    if (slot === 'dofus') {
      const alreadyEquipped = ['dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6'].some(
        s => equipped[s]?.id?.split('-')[0] === item.id.split('-')[0]
      );
      if (alreadyEquipped) {
        addLog(`🎒 You already have a ${item.name} equipped!`, 'info');
        return;
      }

      const emptySlot = ['dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6'].find(s => !equipped[s]);
      if (!emptySlot) {
        addLog(`🎒 No empty Dofus slots available! Unequip a Dofus/Trophy first.`, 'info');
        return;
      }
      slot = emptySlot;
    }
    const currentlyEquipped = equipped[slot];

    setEquipped(prev => ({
      ...prev,
      [slot]: item
    }));

    // Remove item from crafted inventory, add currently equipped back to it
    setCraftedInventory(prev => {
      const filtered = prev.filter(i => i.id !== item.id);
      if (currentlyEquipped) {
        return [...filtered, currentlyEquipped];
      }
      return filtered;
    });

    addLog(`🎒 Equipped ${item.name} in ${slot.toUpperCase()} slot.`, 'success');
  };

  const handleUnequip = (slot: string) => {
    const item = equipped[slot];
    if (!item) return;

    setEquipped(prev => ({
      ...prev,
      [slot]: null
    }));

    setCraftedInventory(prev => [...prev, item]);
    addLog(`🎒 Unequipped ${item.name} from ${slot.toUpperCase()} slot.`, 'info');
  };

  const sellValue = (item: any) => {
    let baseVal = 15;
    if (item.rarity === 'legendary') baseVal = 150;
    else if (item.rarity === 'epic') baseVal = 80;
    else if (item.rarity === 'rare') baseVal = 40;

    const baseRecipeId = item.id ? item.id.split('-')[0] : '';
    const itemMasteryLvl = mastery[baseRecipeId]?.level || 1;
    const valueBonusMult = 1 + (itemMasteryLvl - 1) * 0.005;

    return Math.round(baseVal * valueBonusMult);
  };

  const handleClaimOfflineReport = () => {
    if (!offlineReport) return;

    if (offlineReport.xp > 0) {
      checkLevelUp(xp + offlineReport.xp);
    }
    if (offlineReport.gold > 0) {
      setGold(prev => prev + offlineReport.gold);
    }
    if (offlineReport.masteryXp) {
      Object.entries(offlineReport.masteryXp).forEach(([key, val]) => {
        gainMasteryXp(key, val as number);
      });
    }
    if (Object.keys(offlineReport.resources).length > 0) {
      setInventory(prev => {
        const nextInv = { ...prev };
        Object.entries(offlineReport.resources).forEach(([item, qty]) => {
          nextInv[item] = (nextInv[item] || 0) + (qty as number);
        });
        return nextInv;
      });
    }
    if (Object.keys(offlineReport.items).length > 0) {
      setInventory(prev => {
        const nextInv = { ...prev };
        Object.entries(offlineReport.items).forEach(([item, qty]) => {
          nextInv[item] = (nextInv[item] || 0) + (qty as number);
        });
        return nextInv;
      });
    }
    if (offlineReport.equipment && offlineReport.equipment.length > 0) {
      setCraftedInventory(prev => [...prev, ...offlineReport.equipment]);
    }

    addLog(`🎒 Welcome back! You claimed offline rewards: +${offlineReport.xp} XP, +${offlineReport.gold} Gold.`, 'success');
    setOfflineReport(null);
    setTimeout(() => {
      saveGame();
    }, 100);
  };

  const handlePrestigeRebirth = async () => {
    if (level < 100) return;
    const tokensEarned = Math.max(10, calculateAscensionTokens(gold, level));
    showConfirm(`Are you sure you want to perform a Prestige Rebirth? Your level, gold, baseline stats, inventory, and gathering tools will be reset to 1/0/default. But you will permanently gain +5% Damage/XP/Prospecting per prestige level AND receive +${tokensEarned} Zaap Anomaly Tokens for the anomaly prestige store!`, async () => {
      const nextPrestige = prestigeLevel + 1;
      const xpThisPrestige = computeTotalXP(level, xp, 0);
      setLifetimeXp(prev => prev + xpThisPrestige);
      setPrestigeLevel(nextPrestige);
      setPrestigeTokens(prev => prev + tokensEarned);
      setPurchasedStatsCount(0);
      setLevel(1);
      setXp(0);
      setGold(100);
      setStatPoints(0);
      setBaseStats(normalizeBaseStats());
      setEquipped({ hat: null, cloak: null, weapon: null, ring: null, amulet: null, boots: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
      setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, tofu_omelette: 0, prespic_bristle_stew: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, tofu_dungeon_key: 0, prespic_dungeon_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0, prespic_bristle: 0 });
      setCraftedInventory([]);
      setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
      setCurrentHp(CLASSES[selectedClassId].baseHp);
      setActiveDungeonId(null);
      setDungeonStage(0);
      setSpellLevels({});

      setTimeout(async () => {
        await saveGame();
        addLog(`⭐ REBIRTH SUCCESSFUL! You are now Prestige ${nextPrestige} and earned +${tokensEarned} Anomaly Tokens!`, 'success');
      }, 500);
    });
  };

  const handleBuyPrestigeUpgrade = (upgradeId: string) => {
    const currentLevel = prestigeUpgrades[upgradeId] || 0;
    const cost = Math.round(10 * Math.pow(1.5, currentLevel));
    if (prestigeTokens >= cost) {
      setPrestigeTokens(prev => prev - cost);
      setPrestigeUpgrades(prev => ({
        ...prev,
        [upgradeId]: currentLevel + 1
      }));
      setTimeout(async () => {
        await saveGame();
        addLog(`🌌 Upgraded permanent attribute ${upgradeId.toUpperCase()} to level ${currentLevel + 1}!`, 'success');
      }, 100);
    } else {
      alert("You need more Zaap Anomaly Tokens to purchase this upgrade!");
    }
  };

  const handleSellItem = (item: EquipmentItem) => {
    const value = sellValue(item);
    setGold(prev => prev + value);
    setCraftedInventory(prev => prev.filter(i => i.id !== item.id));
    addLog(`🪙 Sold ${item.name} for ${value} Gold pieces!`, 'success');
  };

  // Initialize character creator handler
  const handleCreateCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    setPurchasedStatsCount(0);
    const trimmedName = charName.trim();
    if (!trimmedName) return;

    // Check if name is taken in our saved characters list
    if (savedCharacters.some(c => c.name.toLowerCase() === trimmedName.toLowerCase())) {
      alert('A character with this name already exists!');
      return;
    }

    // Check global database name conflict
    const nameExistsGlobally = await checkCharacterNameExists(trimmedName);
    if (nameExistsGlobally) {
      alert('This character name is already taken by another user!');
      return;
    }

    const baseHp = CLASSES[selectedClassId].baseHp;
    setCurrentHp(baseHp);

    const initialChar: IdleCharacterData = {
      user_id: getUserId(),
      name: trimmedName,
      class_name: selectedClassId,
      level: 1,
      xp: 0,
      gold: 100,
      stat_points: 0,
      base_stats: normalizeBaseStats(),
      equipment: { hat: null, cloak: null, weapon: null, ring: null, amulet: null, boots: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null },
      bag: [],
      map_x: 0,
      friends: {
        inventory: { wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, tofu_omelette: 0, prespic_bristle_stew: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, tofu_dungeon_key: 0, prespic_dungeon_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0, prespic_bristle: 0 },
        shopUpgrades: { wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false },
        toolsUpgrade: { wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 },
        purchasedStatsCount: 0,
        mastery: getInitialMasteryState(),
        pets: {},
        petEggs: {},
        completedAchievements: [],
        activeTitle: null,
        achievementStats: { monstersKilled: {}, resourcesGathered: {}, itemsCrafted: 0, bestKillStreak: 0 },
        lastAlmanaxClaimedDate: null,
        almanaxBuff: null,
        almatokens: 0
      }
    };

    // Save to database/local first to get the ID
    const success = await saveIdleCharacter(initialChar);
    if (success) {
      const chars = await loadIdleCharacters(getUserId());
      const found = chars.find(c => c.name === initialChar.name && c.class_name === initialChar.class_name);
      if (found?.id) {
        initialChar.id = found.id;
        setActiveCharId(found.id);
      }
      handleLoadCharacter(initialChar);
    }

    setScreen('game');
    addLog(`✨ Character ${trimmedName} (${CLASSES[selectedClassId].name}) created! Adventure begins.`, 'success');
  };

  // Reset/Restart Game (Deletes the active character and goes back to selection)
  const handleRestartGame = async () => {
    showConfirm('Are you sure you want to delete this character and restart? All progress will be lost!', async () => {
      if (activeCharId) {
        await deleteCharacter(activeCharId);
      }
      setScreen('creation');
      setActiveCharId(null);
      setCharName('');
      setLevel(1);
      setXp(0);
      setGold(100);
      setStatPoints(0);
      setBaseStats(normalizeBaseStats());
      setEquipped({ hat: null, cloak: null, weapon: null, ring: null, amulet: null, boots: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
      setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, tofu_omelette: 0, prespic_bristle_stew: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, tofu_dungeon_key: 0, prespic_dungeon_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0, prespic_bristle: 0 });
      setCraftedInventory([]);
      setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
      setShopUpgrades({ wisdomMultiplier: 0, prospectingMultiplier: 0, autoHealBread: false });
      setPurchasedStatsCount(0);
      setMastery(getInitialMasteryState());
      setActiveGatherId(null);
      setActiveMonster(null);
      activeMonsterRef.current = null;
      setCombatLogs([]);
      setIsRecovering(false);
      setSpellLevels({});

      // Reload characters list
      const userId = getUserId();
      const chars = await loadIdleCharacters(userId);
      setSavedCharacters(chars);
    });
  };

  return (
    <div className="idle-container">
      {isKicked ? (
        <div className="glass-panel" style={{ maxWidth: '440px', margin: '120px auto', padding: '32px', textAlign: 'center', border: '1px solid var(--c-red)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚠️</div>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--c-red)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>
            Duplicate Session Detected
          </h2>
          <p style={{ color: 'var(--c-text-muted)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '24px' }}>
            You have been disconnected because your account was logged in from another device or web browser tab.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '6px',
              border: 'none',
              background: 'var(--c-gold)',
              color: '#020617',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              cursor: 'pointer'
            }}
          >
            Reconnect Here 🔄
          </button>
        </div>
      ) : screen === 'auth' ? (
        <div className="glass-panel" style={{ maxWidth: '440px', margin: '80px auto', padding: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <img src={logoImg} alt="Astrubian Tales Logo" style={{ maxWidth: '230px', width: '100%', height: 'auto', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} />
            <h2 style={{ fontSize: '1.25rem', color: 'var(--c-gold)', marginTop: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Account Login / Creation
            </h2>
            <p style={{ color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>Sign in to save your character progress in the cloud, or play as guest!</p>
          </div>

          <form onSubmit={handleSignIn}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>Email Address</label>
              <input
                type="email"
                placeholder="name@domain.com"
                value={authEmail}
                onChange={e => setAuthEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid var(--c-border)',
                  background: 'rgba(0,0,0,0.3)',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>Password</label>
              <input
                type="password"
                placeholder="Min. 6 characters..."
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid var(--c-border)',
                  background: 'rgba(0,0,0,0.3)',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {authError && (
              <div style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}>
                ❌ {authError}
              </div>
            )}

            {authMessage && (
              <div style={{ color: '#10b981', fontSize: '0.85rem', marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}>
                ✉️ {authMessage}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
              <button
                type="submit"
                disabled={authLoading}
                className="btn-gold"
                style={{ flex: 1, padding: '12px', fontSize: '0.9rem', cursor: 'pointer', background: 'var(--c-gold)', color: '#020617', border: 'none', borderRadius: '6px', fontWeight: 'bold' }}
              >
                {authLoading ? 'Signing in...' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={handleSignUp}
                disabled={authLoading}
                style={{ flex: 1, padding: '12px', fontSize: '0.9rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Create Account
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--c-border)' }}></div>
            <span style={{ padding: '0 10px', fontSize: '0.75rem', color: 'var(--c-text-muted)', fontWeight: 'bold' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--c-border)' }}></div>
          </div>

          <button
            type="button"
            onClick={handlePlayAsGuest}
            style={{
              padding: '12px',
              fontSize: '0.9rem',
              background: '#10b981',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              width: '100%',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Play as Guest (Local Save)
          </button>
        </div>
      ) : screen === 'creation' ? (
        <div className="glass-panel" style={{ maxWidth: '640px', margin: '60px auto', padding: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <img src={logoImg} alt="Astrubian Tales Logo" style={{ maxWidth: '230px', width: '100%', height: 'auto', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} />
            <h2 style={{ fontSize: '1.4rem', color: 'var(--c-gold)', marginTop: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Select or Create Character
            </h2>
            {sessionUser ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--c-text-muted)', marginTop: '8px' }}>
                <span>Logged in as: <strong style={{ color: 'var(--c-gold)' }}>{sessionUser.email}</strong></span>
                <span>•</span>
                <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#f43f5e', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontStyle: 'italic' }}>
                  Sign Out
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--c-text-muted)', marginTop: '8px' }}>
                <span>Playing in <strong style={{ color: '#10b981' }}>Guest Mode</strong></span>
                <span>•</span>
                <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#3b82f6', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontStyle: 'italic' }}>
                  Back to Sign In
                </button>
              </div>
            )}
          </div>

          {/* Saved Characters List */}
          {savedCharacters.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '0.95rem', color: 'var(--c-gold)', marginBottom: '12px', textTransform: 'uppercase', fontWeight: 'bold' }}>Your Saved Characters</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {savedCharacters.map(char => {
                  const cls = CLASSES[char.class_name];
                  return (
                    <div
                      key={char.id || char.name}
                      onClick={() => handleLoadCharacter(char)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '12px 16px',
                        background: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid var(--c-border)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'border-color 0.2s, transform 0.2s',
                        textAlign: 'left'
                      }}
                      className="character-card-hover"
                    >
                      <div style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '6px', background: 'rgba(0,0,0,0.3)', border: `1px solid ${cls?.color || '#555'}`, flexShrink: 0 }}>
                        <img src={cls?.img} alt={char.class_name} style={{ maxHeight: '36px', maxWidth: '36px', objectFit: 'contain' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', fontSize: '1.05rem', color: '#fff' }}>{char.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
                          <span style={{ color: cls?.color }}>{cls?.name || char.class_name}</span> • Lvl {char.level} • {char.gold} Gold
                        </div>
                      </div>
                      <button
                        onClick={(e) => handleDeleteCharacter(char.id || '', e)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '4px'
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {loadingChars && (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--c-text-muted)' }}>
              Loading characters...
            </div>
          )}

          <form onSubmit={handleCreateCharacter}>
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '20px 0' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--c-border)' }}></div>
              <span style={{ padding: '0 10px', fontSize: '0.75rem', color: 'var(--c-text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Create New Character</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--c-border)' }}></div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>Character Name</label>
              <input
                type="text"
                placeholder="Enter character name..."
                value={charName}
                onChange={e => setCharName(e.target.value)}
                maxLength={14}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid var(--c-border)',
                  background: 'rgba(0,0,0,0.3)',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <label style={{ display: 'block', marginBottom: '10px', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>Select Class</label>
            <div className="class-select-grid">
              {Object.values(CLASSES).map(cls => (
                <div
                  key={cls.id}
                  onClick={() => setSelectedClassId(cls.id)}
                  style={{
                    padding: '12px 6px',
                    borderRadius: '8px',
                    border: `2px solid ${selectedClassId === cls.id ? cls.color : 'transparent'}`,
                    background: selectedClassId === cls.id ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.2)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.2s'
                  }}
                >
                  <img src={cls.img} alt={cls.name} style={{ width: '48px', height: '48px', objectFit: 'contain', marginBottom: '6px' }} />
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{cls.name}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>{cls.avatar} {cls.id.toUpperCase()}</div>
                </div>
              ))}
            </div>

            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '16px', borderRadius: '8px', marginBottom: '24px', fontSize: '0.8rem', lineHeight: '1.4', color: 'var(--c-text-muted)', borderLeft: `3px solid ${CLASSES[selectedClassId].color}` }}>
              <strong style={{ color: '#fff', fontSize: '0.85rem' }}>{CLASSES[selectedClassId].name} Description:</strong>
              <p style={{ margin: '4px 0 8px 0' }}>{CLASSES[selectedClassId].description}</p>
              <div style={{ color: 'var(--c-gold)', fontSize: '0.75rem', fontWeight: 'bold' }}>
                ⭐ Main Scaling Attribute: {CLASSES[selectedClassId].scalingAttribute}
              </div>
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '6px',
                border: 'none',
                background: 'var(--c-gold)',
                color: '#020617',
                fontWeight: 'bold',
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseOver={e => e.currentTarget.style.background = 'var(--c-gold-hover)'}
              onMouseOut={e => e.currentTarget.style.background = 'var(--c-gold)'}
            >
              🚀 Begin Adventure
            </button>
          </form>
        </div>
      ) : (
        /* SCREEN 2: GAMEPLAY DASHBOARD */
        <>
          {/* Offline Report Modal */}
          {offlineReport && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(2, 6, 23, 0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              <div className="glass-panel" style={{
                maxWidth: '500px',
                width: '100%',
                padding: '28px',
                border: '1px solid var(--c-gold)',
                background: 'rgba(15, 23, 42, 0.95)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.7), 0 10px 10px -5px rgba(0, 0, 0, 0.7)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🛌</div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase', margin: '0 0 8px 0', letterSpacing: '1px' }}>
                  Welcome Back!
                </h2>
                <p style={{ color: 'var(--c-text-muted)', fontSize: '0.9rem', margin: '0 0 20px 0' }}>
                  While you were away for <strong>{offlineReport.durationText}</strong>, your character was <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>{offlineReport.focusName}</span>{offlineReport.isGathering ? ' (+ passive combat)' : ''} and gained:
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>XP Gained</div>
                    <strong style={{ fontSize: '1.2rem', color: 'var(--c-gold)' }}>+{offlineReport.xp}</strong>
                  </div>
                  <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Gold Earned</div>
                    <strong style={{ fontSize: '1.2rem', color: 'var(--c-gold)' }}>+{offlineReport.gold}🪙</strong>
                  </div>
                </div>

                {((offlineReport.resources && Object.keys(offlineReport.resources).length > 0) ||
                  (offlineReport.items && Object.keys(offlineReport.items).length > 0) ||
                  (offlineReport.equipment && offlineReport.equipment.length > 0)) && (
                    <div style={{ textAlign: 'left', marginBottom: '24px' }}>
                      <h3 style={{ fontSize: '0.85rem', color: 'var(--c-gold)', textTransform: 'uppercase', marginBottom: '10px', borderBottom: '1px solid var(--c-border)', paddingBottom: '4px' }}>
                        Loot & Resources Harvested
                      </h3>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '160px', overflowY: 'auto', paddingRight: '4px' }}>
                        {Object.entries(offlineReport.resources || {}).map(([resource, qty]) => (
                          <div key={resource} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '6px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>📦 {resource}:</span>
                            <strong style={{ color: 'var(--c-green)' }}>+{qty as number}</strong>
                          </div>
                        ))}
                        {Object.entries(offlineReport.items || {}).map(([item, qty]) => (
                          <div key={item} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '6px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>⚔️ {item}:</span>
                            <strong style={{ color: 'var(--c-blue)' }}>+{qty as number}</strong>
                          </div>
                        ))}
                        {offlineReport.equipment && offlineReport.equipment.map((eq: any, idx: number) => (
                          <div key={idx} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '6px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>🛡️ {eq.name}:</span>
                            <strong style={{ color: 'var(--c-gold)' }}>+1</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                <button
                  onClick={handleClaimOfflineReport}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: 'var(--c-gold)',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#020617',
                    fontWeight: 'bold',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'var(--c-gold-hover)'}
                  onMouseOut={e => e.currentTarget.style.background = 'var(--c-gold)'}
                >
                  Claim Rewards & Continue 🎒
                </button>
              </div>
            </div>
          )}

          {/* PWA Download Banner */}
          {deferredPrompt && showInstallBanner && (
            <div className="glass-panel" style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 16px',
              marginBottom: '16px',
              border: '1px solid var(--c-gold)',
              background: 'rgba(251, 191, 36, 0.05)',
              borderRadius: '8px',
              gap: '12px',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>📱</span>
                <span style={{ fontSize: '0.85rem', color: '#fff', textAlign: 'left' }}>
                  Install <strong>Astrubian Tales</strong> on your device for a faster, offline-friendly fullscreen experience!
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
                <button
                  onClick={handleInstallApp}
                  style={{
                    padding: '6px 12px',
                    background: 'var(--c-gold)',
                    border: 'none',
                    borderRadius: '4px',
                    color: '#020617',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  Download App
                </button>
                <button
                  onClick={() => setShowInstallBanner(false)}
                  style={{
                    padding: '6px 10px',
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '4px',
                    color: 'var(--c-text-muted)',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Main Header Bar */}
          <div className="glass-panel idle-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <img
                  src={classTemplate.img}
                  alt={charName}
                  style={{
                    width: '56px',
                    height: '56px',
                    objectFit: 'contain',
                    background: 'rgba(0,0,0,0.3)',
                    borderRadius: '50%',
                    border: `2px solid ${classTemplate.color}`,
                    padding: '4px'
                  }}
                />
                <div style={{ position: 'absolute', bottom: '-4px', right: '-4px', background: classTemplate.color, color: '#fff', fontSize: '0.65rem', fontWeight: 'bold', padding: '2px 5px', borderRadius: '4px' }}>
                  Lvl {level}
                </div>
              </div>
              <div>
                <h1 style={{ fontSize: '1.25rem', margin: '0 0 4px 0', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span>{charName}</span>
                  {activeTitle && (
                    <span style={{ fontSize: '0.7rem', background: 'rgba(251, 191, 36, 0.15)', color: 'var(--c-gold)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(251, 191, 36, 0.25)', fontWeight: 'bold' }}>
                      « {TITLES_DATABASE[activeTitle]?.name} »
                    </span>
                  )}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: classTemplate.color, textTransform: 'uppercase', fontWeight: 'bold' }}>{classTemplate.name}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>XP: {xp} / {xpNeeded}</span>
                </div>
                <div className="progress-container" style={{ width: '180px', marginTop: '6px' }}>
                  <div className="progress-fill xp" style={{ width: `${(xp / xpNeeded) * 100}%` }} />
                </div>
              </div>
            </div>

            {/* Middle Stats Summary */}
            <div className="header-stats-summary">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Heart size={20} color="var(--c-red)" />
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>HEALTH POINTS</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>{currentHp} / {computedStats.maxHp}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Coins size={20} color="var(--c-gold)" />
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>GOLD PIECES</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#fbbf24' }}>{gold} 🪙</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Zap size={20} color="#f59e0b" />
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>AP / MP</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 'bold' }} title="AP gives extra attacks in combat. MP grants +5% Dodge & +10% Drop Rate per point.">
                    {computedStats.ap} / {computedStats.mp}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={20} color="var(--c-blue)" />
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>STATS POINTS</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#60a5fa' }}>{statPoints} Points</div>
                </div>
              </div>
            </div>

            {/* Quick Status and Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={async () => {
                  await saveGame();
                  setScreen('creation');
                  resetAllCharacterStates();
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(251, 191, 36, 0.3)',
                  background: 'rgba(251, 191, 36, 0.1)',
                  color: 'var(--c-gold)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                🔄 Switch Character
              </button>
            </div>
          </div>

          {/* Main Grid: Sidebar & Body */}
          <div className="game-layout-grid">

            {/* Sidebar Navigation */}
            <div className="glass-panel" style={{ padding: '12px', height: 'fit-content' }}>
              <div className="sidebar-nav">
                <button className={`tab-btn ${activeTab === 'adventure' ? 'active' : ''}`} onClick={() => handleTabChange('adventure')}>
                  <Swords size={18} />
                  <span>Adventure ⚔️</span>
                </button>

                <button className={`tab-btn ${activeTab === 'gathering' ? 'active' : ''}`} onClick={() => handleTabChange('gathering')}>
                  <Sparkles size={18} />
                  <span>Farming 🌾</span>
                </button>

                <button className={`tab-btn ${activeTab === 'crafting' ? 'active' : ''}`} onClick={() => handleTabChange('crafting')}>
                  <Hammer size={18} />
                  <span>Crafting 🔨</span>
                </button>

                <button className={`tab-btn ${activeTab === 'shop' ? 'active' : ''}`} onClick={() => handleTabChange('shop')}>
                  <ShoppingBag size={18} />
                  <span>Shop & Stats 🪙</span>
                </button>

                <button className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => handleTabChange('inventory')}>
                  <Backpack size={18} />
                  <span>Inventory 🎒</span>
                </button>

                <button className={`tab-btn ${activeTab === 'social' ? 'active' : ''}`} onClick={() => handleTabChange('social')}>
                  <Award size={18} />
                  <span>Social & Rank 🏆</span>
                </button>

                <button className={`tab-btn ${activeTab === 'mastery' ? 'active' : ''}`} onClick={() => handleTabChange('mastery')}>
                  <Zap size={18} />
                  <span>Mastery 👑</span>
                </button>

                <button className={`tab-btn ${activeTab === 'pets' ? 'active' : ''}`} onClick={() => handleTabChange('pets')}>
                  <User size={18} />
                  <span>Pets 🐾</span>
                </button>

                <button className={`tab-btn ${activeTab === 'achievements' ? 'active' : ''}`} onClick={() => handleTabChange('achievements')}>
                  <Award size={18} />
                  <span>Succès ⭐</span>
                </button>

                <button className={`tab-btn ${activeTab === 'quests' ? 'active' : ''}`} onClick={() => handleTabChange('quests')}>
                  <BookOpen size={18} />
                  <span>Quests 📜</span>
                </button>

                <button className={`tab-btn ${activeTab === 'spells' ? 'active' : ''}`} onClick={() => handleTabChange('spells')}>
                  <Zap size={18} />
                  <span>Spells ⚡</span>
                </button>

                <button className={`tab-btn ${activeTab === 'colosseum' ? 'active' : ''}`} onClick={() => handleTabChange('colosseum')}>
                  <Swords size={18} />
                  <span>Colosseum 🏟️</span>
                </button>

                <button className={`tab-btn ${activeTab === 'almanax' ? 'active' : ''}`} onClick={() => handleTabChange('almanax')}>
                  <Calendar size={18} />
                  <span>Almanax ☀️</span>
                </button>

                <button className={`tab-btn ${activeTab === 'anomaly' ? 'active' : ''}`} onClick={() => handleTabChange('anomaly')}>
                  <Sparkles size={18} />
                  <span>Zaap Anomaly 🌌</span>
                </button>
              </div>

              <div className="active-focus-container">
                <h4 style={{ fontSize: '0.75rem', color: 'var(--c-gold)', textTransform: 'uppercase', marginBottom: '8px' }}>Active Focus</h4>
                <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--c-text-muted)' }}>Gathering:</span>
                    <strong style={{ color: activeGatherId ? 'var(--c-gold)' : 'var(--c-text-muted)' }}>
                      {(() => {
                        const resource = activeGatherId ? GATHER_RESOURCES.find(r => r.id === activeGatherId) : null;
                        return resource ? `${resource.emoji} ${resource.name.replace('Golden ', '').replace('Ash ', '')}` : 'Paused';
                      })()}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--c-text-muted)' }}>Adventure:</span>
                    <strong style={{ color: isRecovering ? 'var(--c-red)' : adventurePaused ? 'var(--c-text-muted)' : 'var(--c-green)' }}>
                      {isRecovering ? '💀 Recovery' : adventurePaused ? 'Paused' : `⚔️ ${activeMonster ? activeMonster.name.replace('Astrub ', '').replace('Wild ', '') : (MONSTERS[selectedZone]?.name.replace('Astrub ', '').replace('Wild ', '') || 'Monster')}`}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Tab Panel Display */}
            <div className="glass-panel tab-display-panel" style={{ minHeight: '420px' }}>

              {/* TAB 1: ADVENTURE (FIGHT ARENA) */}
              {activeTab === 'adventure' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {(() => {
                    const featured = getDailyFeaturedMonster();
                    const streakBonusPct = Math.min(50, combatKillStreak * 2);
                    return (
                      <div className="glass-panel" style={{
                        padding: '12px 16px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '12px',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.08) 0%, rgba(0,0,0,0.25) 100%)',
                        border: '1px solid rgba(251, 191, 36, 0.2)',
                        borderRadius: '10px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '1.4rem' }}>{featured.avatar}</span>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--c-gold)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                              ⭐ Monster of the Day
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 'bold' }}>
                              {featured.name.replace(' (Boss)', '')} — +30% XP, +15% Gold
                            </div>
                          </div>
                        </div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          background: combatKillStreak > 0 ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255,255,255,0.04)',
                          border: `1px solid ${combatKillStreak > 0 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(255,255,255,0.08)'}`
                        }}>
                          <span style={{ fontSize: '1rem' }}>🔥</span>
                          <div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'uppercase' }}>Kill Streak</div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: combatKillStreak > 0 ? '#f87171' : '#fff' }}>
                              x{combatKillStreak}{streakBonusPct > 0 ? ` (+${streakBonusPct}% rewards)` : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Active Fight Arena Container */}
                  <div
                    className={`arena-card glass-panel ${playerHitShake || monsterHitShake ? 'shake' : ''} ${monsterFlashDamage ? 'flash-damage' : ''} ${playerFlashDamage ? 'flash-damage' : ''} ${playerFlashHeal ? 'flash-heal' : ''}`}
                    style={{
                      padding: '24px',
                      display: 'flex',
                      justifyContent: 'space-around',
                      alignItems: 'center',
                      position: 'relative',
                      background: 'rgba(0,0,0,0.2)',
                      minHeight: '200px'
                    }}
                  >

                    {activeChallenge && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '10px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          background: 'rgba(15, 23, 42, 0.95)',
                          border: activeChallenge.status === 'success'
                            ? '1px solid #10b981'
                            : activeChallenge.status === 'failed'
                              ? '1px solid #ef4444'
                              : '1px solid var(--c-gold)',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                          zIndex: 20,
                          pointerEvents: 'none',
                          maxWidth: '85%',
                          width: 'max-content'
                        }}
                      >
                        <span style={{ fontSize: '1.2rem' }}>{activeChallenge.emoji}</span>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#fff' }}>
                              Challenge: {activeChallenge.name}
                            </span>
                            <span
                              style={{
                                fontSize: '0.65rem',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                textTransform: 'uppercase',
                                fontWeight: 'bold',
                                color: '#fff',
                                background: activeChallenge.status === 'success'
                                  ? '#10b981'
                                  : activeChallenge.status === 'failed'
                                    ? '#ef4444'
                                    : 'var(--c-gold)'
                              }}
                            >
                              {activeChallenge.status}
                            </span>
                          </div>
                          <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textAlign: 'left' }}>
                            {activeChallenge.description} (+{activeChallenge.bonus * 100}% rewards)
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Render Combat Floating Text */}
                    {floatingTexts.map(t => (
                      <div
                        key={t.id}
                        className={`floating-combat-text ${t.isCrit ? 'crit' : ''}`}
                        style={{
                          color: t.color,
                          top: t.side === 'player' ? '30%' : '30%',
                          left: t.side === 'player' ? `calc(25% + ${t.offsetX}px)` : `calc(75% + ${t.offsetX}px)`,
                          marginTop: `${t.offsetY}px`
                        }}
                      >
                        {t.isCrit ? '🔥 ' : ''}{t.text}
                      </div>
                    ))}

                    {/* Left side: Character Card */}
                    <div style={{ width: '200px', textAlign: 'center', zIndex: 10 }}>
                      <img src={classTemplate.img} alt={charName} style={{ width: '72px', height: '72px', objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))' }} />
                      <h3 style={{ margin: '8px 0 4px 0', fontSize: '0.95rem', fontWeight: 'bold' }}>{charName}</h3>
                      <div style={{ fontSize: '0.75rem', color: classTemplate.color, marginBottom: '6px' }}>Lvl {level} {classTemplate.name}</div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>
                        <span>HP:</span>
                        <span>{currentHp} / {computedStats.maxHp}</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill hp" style={{ width: `${(currentHp / computedStats.maxHp) * 100}%` }} />
                      </div>
                    </div>

                    {/* Middle: Turn Progress & VS icon */}
                    <div style={{ textAlign: 'center', zIndex: 10 }}>
                      {isRecovering ? (
                        <div style={{ width: '120px' }}>
                          <Skull size={32} color="var(--c-red)" style={{ margin: '0 auto 8px auto', display: 'block' }} />
                          <div style={{ fontSize: '0.75rem', color: 'var(--c-red)', fontWeight: 'bold' }}>RECOVERING</div>
                          <div className="progress-container" style={{ marginTop: '8px' }}>
                            <div className="progress-fill xp" style={{ width: `${recoveryProgress}%`, background: 'var(--c-red)' }} />
                          </div>
                        </div>
                      ) : (
                        <div style={{ width: '120px' }}>
                          <Swords size={32} color="var(--c-gold)" style={{ margin: '0 auto 8px auto', display: 'block' }} />

                          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
                            <button
                              onClick={() => setAdventurePaused(!adventurePaused)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#fff'
                              }}
                            >
                              {adventurePaused ? <Play size={18} color="var(--c-green)" /> : <Pause size={18} color="var(--c-gold)" />}
                            </button>
                          </div>

                          <div className="progress-container">
                            <div className="progress-fill combat" style={{ width: `${combatProgress}%` }} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right side: Monster Card */}
                    {activeMonster ? (
                      <div style={{ width: '200px', textAlign: 'center', zIndex: 10 }}>
                        {activeMonster.img && (activeMonster.img.startsWith('/') || activeMonster.img.includes('data:') || activeMonster.img.includes('blob:') || activeMonster.img.includes('static') || activeMonster.img.includes('assets/')) ? (
                          <img
                            src={activeMonster.img}
                            alt={activeMonster.name}
                            style={{
                              width: '72px',
                              height: '72px',
                              objectFit: 'contain',
                              filter: selectedZone === 3 ? 'drop-shadow(0 0 8px rgba(245, 158, 11, 0.4))' : 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))',
                              transform: 'scaleX(-1)', // Monster facing player
                              mixBlendMode: ['blop', 'kaniger', 'kokoko', 'moon', 'grozilla', 'kralove', 'soft_oak', 'kimbo'].includes(activeMonster.type) ? 'screen' : 'normal'
                            }}
                          />
                        ) : (
                          <div style={{ fontSize: '3.5rem', height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))' }}>
                            {activeMonster.img || '👾'}
                          </div>
                        )}
                        <h3 style={{ margin: '8px 0 4px 0', fontSize: '0.95rem', fontWeight: 'bold', color: activeMonster.color }}>
                          {activeMonster.name}
                        </h3>
                        <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginBottom: '6px' }}>Lvl {activeMonster.level} Monster</div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>
                          <span>HP:</span>
                          <span>{activeMonster.hp} / {activeMonster.maxHp}</span>
                        </div>
                        <div className="progress-container" style={{ marginBottom: '8px' }}>
                          <div className="progress-fill hp" style={{ width: `${(activeMonster.hp / activeMonster.maxHp) * 100}%`, background: 'var(--c-red)', boxShadow: '0 0 8px rgba(239, 68, 68, 0.3)' }} />
                        </div>
                      </div>
                    ) : (
                      <div style={{ width: '200px', textAlign: 'center', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                        Searching for monsters...
                      </div>
                    )}
                  </div>

                  {/* Quick Heal Shortcuts */}
                  {(() => {
                    const foods = [
                      { id: 'bread', name: 'Bread', emoji: '🍞', heal: '35%', desc: 'Bread' },
                      { id: 'gudgeon_soup', name: 'Soup', emoji: '🥣', heal: '45%', desc: 'Soup' },
                      { id: 'fried_gudgeon', name: 'Fish', emoji: '🍤', heal: '25%', desc: 'Fish' },
                      { id: 'tofu_omelette', name: 'Omelette', emoji: '🍳', heal: '55%', desc: 'Omelette' },
                      { id: 'prespic_bristle_stew', name: 'Stew', emoji: '🍲', heal: '65%', desc: 'Stew' }
                    ].filter(f => (inventory[f.id] || 0) > 0);

                    if (foods.length === 0) return null;

                    return (
                      <div className="glass-panel" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          ⚡ Quick Heal:
                        </span>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {foods.map(food => {
                            const count = inventory[food.id] || 0;
                            const isBreadCooldown = food.id === 'bread' && breadCooldownRemainingMs > 0;
                            const isCooling = isBreadCooldown;
                            // Stew is also useful at full HP (grants +5% damage on the next fight)
                            const isStew = food.id === 'prespic_bristle_stew';
                            const fullHpBlock = !isStew && currentHp >= computedStats.maxHp;
                            const isDisabled = isCooling || fullHpBlock;

                            return (
                              <button
                                key={food.id}
                                disabled={isDisabled}
                                onClick={() => handleUseFood(food.id as any)}
                                title={isStew ? 'Heals 65% HP and grants +5% damage for your next fight (usable at full HP).' : undefined}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '6px 12px',
                                  background: isCooling ? 'rgba(255,255,255,0.05)' : fullHpBlock ? 'rgba(0,0,0,0.2)' : isStew ? 'rgba(168, 85, 247, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                                  border: isCooling ? '1px solid rgba(255,255,255,0.05)' : fullHpBlock ? '1px solid var(--c-border)' : isStew ? '1px solid rgba(168, 85, 247, 0.4)' : '1px solid rgba(16, 185, 129, 0.4)',
                                  color: isCooling ? 'var(--c-text-muted)' : fullHpBlock ? 'var(--c-text-muted)' : isStew ? '#c084fc' : '#4ade80',
                                  borderRadius: '6px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <span>{food.emoji}</span>
                                <span>
                                  {food.name} ({food.heal})
                                </span>
                                <span style={{
                                  background: 'rgba(0,0,0,0.3)',
                                  padding: '1px 5px',
                                  borderRadius: '4px',
                                  fontSize: '0.65rem',
                                  color: 'var(--c-text-muted)',
                                  fontWeight: 'normal'
                                }}>
                                  x{count}
                                </span>
                                {isCooling && (
                                  <span style={{ fontSize: '0.65rem', color: 'var(--c-gold)', marginLeft: '2px' }}>
                                    ({Math.ceil(breadCooldownRemainingMs / 1000)}s)
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Fight Action Console Logs */}
                  <div className="glass-panel" style={{ padding: '16px', background: '#070a12', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Adventure Combat Console</h4>
                    <div style={{ height: '140px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem', fontFamily: 'monospace', direction: 'ltr', textAlign: 'left' }}>
                      {combatLogs.length > 0 ? (
                        combatLogs.map((log, idx) => (
                          <div key={idx} style={{ color: log.includes('Defeated') ? 'var(--c-green)' : log.includes('hits') ? 'var(--c-red)' : log.includes('LEVEL UP') ? '#a855f7' : '#94a3b8' }}>
                            {log}
                          </div>
                        ))
                      ) : (
                        <div style={{ color: 'var(--c-text-muted)' }}>Adventure logs will show up here. Auto-combat triggers automatically.</div>
                      )}
                    </div>
                  </div>

                  {/* Zone Selector Bar */}
                  <div className="zones-grid">
                    {MONSTERS.filter(mob => mob.type !== 'alpha_prespic').map((mob, idx) => {
                      const zoneIdx = MONSTERS.indexOf(mob);
                      const featured = getDailyFeaturedMonster();
                      const isFeatured = mob.type === featured.type;
                      const tooltip = `${mob.name}\nLevel: ${mob.level}${isFeatured ? '\n⭐ Monster of the Day (+30% XP, +15% Gold)' : ''}\n\nPotential Drops:\n` + mob.drops.map((d: any) => {
                        const activeChance = d.chance * dropChanceMultiplier;
                        return `- ${formatItemName(d.item)} ${formatDropQty(d.qty)}: ${formatDropChance(activeChance, d.item)}`;
                      }).join('\n');

                      return (
                        <button
                          key={mob.type}
                          onClick={() => handleZoneSelect(zoneIdx)}
                          title={tooltip}
                          style={{
                            padding: '12px 8px',
                            borderRadius: '8px',
                            border: `1px solid ${selectedZone === zoneIdx ? mob.color : isFeatured ? 'rgba(251, 191, 36, 0.5)' : 'var(--c-border)'}`,
                            background: selectedZone === zoneIdx ? 'rgba(255,255,255,0.05)' : isFeatured ? 'rgba(251, 191, 36, 0.06)' : 'rgba(0,0,0,0.15)',
                            cursor: 'pointer',
                            textAlign: 'center',
                            color: '#fff',
                            transition: 'all 0.2s',
                            minHeight: '132px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-start'
                          }}
                        >
                          <div style={{ fontSize: '1.25rem', marginBottom: '4px' }}>{mob.avatar}{isFeatured ? ' ⭐' : ''}</div>
                          <div style={{ fontWeight: 'bold', fontSize: '0.8rem' }}>{mob.name.replace(' (Boss)', '')}</div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>Lvl {mob.level}+</div>
                          {(() => {
                            const kills = achievementStats.monstersKilled[mob.type] || 0;
                            const tierIdx = getBestiaryTierIndex(kills);
                            if (tierIdx < 0) return null;
                            return (
                              <div style={{ fontSize: '0.58rem', color: '#a78bfa', fontWeight: 'bold', marginTop: '2px' }}>
                                📖 {BESTIARY_TIERS[tierIdx].label} ({kills})
                              </div>
                            );
                          })()}
                          <div style={{ marginTop: '8px', paddingTop: '7px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '3px', textAlign: 'left' }}>
                            {mob.drops.map((d: any) => {
                              const activeChance = d.chance * dropChanceMultiplier;
                              const isDofus = d.item.endsWith('_dofus');
                              return (
                                <div
                                  key={d.item}
                                  style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'minmax(0, 1fr) auto',
                                    gap: '6px',
                                    alignItems: 'center',
                                    fontSize: '0.58rem',
                                    lineHeight: 1.2,
                                    color: isDofus ? 'var(--c-gold)' : 'var(--c-text-muted)'
                                  }}
                                >
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: isDofus ? 'bold' : 'normal' }}>
                                    {formatItemName(d.item)}
                                  </span>
                                  <span style={{ fontWeight: isDofus ? 'bold' : 'normal' }}>{formatDropChance(activeChance, d.item)}</span>
                                </div>
                              );
                            })}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Dungeon Selection Panel */}
                  <div className="glass-panel" style={{ padding: '16px', background: 'rgba(0,0,0,0.15)' }}>
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>
                      🏰 Dungeon Challenges
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                      {DUNGEONS.map(dungeon => {
                        const isRunActive = activeDungeonId === dungeon.id;
                        const keyCount = inventory[dungeon.keyRequired] || 0;
                        const isLevelLocked = level < dungeon.levelReq;
                        const hasKey = keyCount > 0;
                        const canEnter = !isLevelLocked && hasKey && !activeDungeonId;
                        const dofusReward = dungeon.chestReward.dofusDropRate;

                        return (
                          <div
                            key={dungeon.id}
                            style={{
                              background: 'rgba(0,0,0,0.2)',
                              border: isRunActive ? '1px solid var(--c-gold)' : '1px solid var(--c-border)',
                              borderRadius: '8px',
                              padding: '12px',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: '8px'
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong style={{ fontSize: '0.85rem', color: isRunActive ? 'var(--c-gold)' : '#fff' }}>
                                  {dungeon.name} {isRunActive && `(Stage ${dungeonStage + 1}/${dungeon.stages.length} ⚔️)`}
                                </strong>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Lvl {dungeon.levelReq}+</span>
                              </div>
                              <p style={{ margin: '4px 0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                {dungeon.description}
                              </p>
                              <div style={{ fontSize: '0.65rem', color: 'var(--c-gold)', marginTop: '4px' }}>
                                Reward: {dungeon.chestReward.xp} XP • {dungeon.chestReward.gold} Gold • {dofusReward ? `${(dofusReward.chance * 100).toFixed(0)}% ${formatItemName(dofusReward.item)} chance` : '0% Dofus chance'}
                              </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                              <span style={{ fontSize: '0.7rem', color: hasKey ? 'var(--c-green)' : 'var(--c-red)' }}>
                                Key: {keyCount}x {dungeon.keyRequired.replace(/_/g, ' ')}
                              </span>

                              {isRunActive ? (
                                <button
                                  onClick={() => {
                                    setActiveDungeonId(null);
                                    setDungeonStage(0);
                                    setActiveMonster(null);
                                    activeMonsterRef.current = null;
                                    setCombatProgress(0);
                                    addLog('🏃 You ran away from the dungeon and abandoned the run!', 'info');
                                  }}
                                  style={{
                                    padding: '4px 8px',
                                    background: 'var(--c-red)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '4px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Abandon
                                </button>
                              ) : (
                                <button
                                  disabled={!canEnter}
                                  onClick={() => {
                                    setInventory(prev => ({ ...prev, [dungeon.keyRequired]: keyCount - 1 }));
                                    setActiveDungeonId(dungeon.id);
                                    setDungeonStage(0);
                                    setActiveMonster(null);
                                    activeMonsterRef.current = null;
                                    setCombatProgress(0);
                                    addLog(`🏰 Entered ${dungeon.name}! Stage 1/${dungeon.stages.length} beginning.`, 'success');
                                  }}
                                  style={{
                                    padding: '5px 10px',
                                    background: canEnter ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                    color: canEnter ? '#020617' : 'var(--c-text-muted)',
                                    border: 'none',
                                    borderRadius: '4px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    cursor: canEnter ? 'pointer' : 'not-allowed'
                                  }}
                                >
                                  {isLevelLocked ? 'Lvl Too Low' : !hasKey ? 'Need Key' : activeDungeonId ? 'In Run' : 'Enter'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Monster Bestiary */}
                  <div className="glass-panel" style={{ padding: '16px', background: 'rgba(0,0,0,0.15)' }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '0.9rem', fontWeight: 'bold', color: '#a78bfa', textTransform: 'uppercase' }}>
                      📖 Monster Bestiary
                    </h3>
                    <p style={{ margin: '0 0 12px 0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                      Defeat monsters to rank up and earn passive XP/Gold bonuses when fighting that type.
                      Tiers: {BESTIARY_TIERS.map(t => `${t.killsRequired}=${t.label}`).join(' • ')}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '120px', overflowY: 'auto' }}>
                      {MONSTERS.filter(m => m.type !== 'alpha_prespic').map(mob => {
                        const kills = achievementStats.monstersKilled[mob.type] || 0;
                        const tierIdx = getBestiaryTierIndex(kills);
                        const nextTier = BESTIARY_TIERS[tierIdx + 1];
                        return (
                          <div
                            key={mob.type}
                            title={nextTier ? `${kills}/${nextTier.killsRequired} kills to ${nextTier.label}` : 'Max tier reached!'}
                            style={{
                              padding: '6px 10px',
                              borderRadius: '6px',
                              background: tierIdx >= 0 ? 'rgba(167, 139, 250, 0.12)' : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${tierIdx >= 0 ? 'rgba(167, 139, 250, 0.3)' : 'rgba(255,255,255,0.06)'}`,
                              fontSize: '0.68rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            <span>{mob.avatar}</span>
                            <span style={{ color: '#fff', fontWeight: tierIdx >= 0 ? 'bold' : 'normal' }}>
                              {kills}
                              {tierIdx >= 0 && <span style={{ color: '#a78bfa', marginLeft: '4px' }}>({BESTIARY_TIERS[tierIdx].label})</span>}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: GATHERING (RESOURCES) */}
              {activeTab === 'gathering' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="responsive-grid-2">
                    {GATHER_RESOURCES.map(res => {
                      const toolLvl = toolsUpgrade[res.id] || 1;
                      const actualDuration = getGatherDurationSeconds(res.duration, toolLvl).toFixed(1);
                      const isLocked = level < res.levelReq;
                      const isActive = activeGatherId === res.id;

                      return (
                        <div
                          key={res.id}
                          className="glass-panel"
                          style={{
                            padding: '16px',
                            background: 'rgba(0,0,0,0.15)',
                            border: `1px solid ${isActive ? 'var(--c-gold)' : 'var(--c-border)'}`,
                            opacity: isLocked ? 0.5 : 1,
                            position: 'relative'
                          }}
                        >
                          <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span style={{ fontSize: '1.8rem' }}>{res.emoji}</span>
                              <div>
                                <h3 style={{ margin: '0', fontSize: '0.95rem', fontWeight: 'bold' }}>{res.name}</h3>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Lvl {res.levelReq} Required • Speed: {actualDuration}s</span>
                              </div>
                            </div>

                            {!isLocked && (
                              <button
                                onClick={() => setActiveGatherId(isActive ? null : res.id)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: isActive ? 'var(--c-red)' : 'var(--c-gold)',
                                  color: '#020617',
                                  fontWeight: 'bold',
                                  fontSize: '0.75rem',
                                  cursor: 'pointer',
                                  transition: 'background 0.2s'
                                }}
                              >
                                {isActive ? 'Stop' : 'Harvest'}
                              </button>
                            )}
                          </div>

                          {isLocked ? (
                            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '4px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--c-red)' }}>
                              🔒 Unlock at Character Level {res.levelReq}
                            </div>
                          ) : (
                            <div style={{ marginTop: '14px' }}>
                              <div className="progress-container">
                                <div className="progress-fill harvest" style={{ width: `${gatherProgress[res.id] || 0}%`, background: res.color }} />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Tool Upgrades Panel */}
                  <div className="glass-panel" style={{ padding: '20px' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>🔧 Upgrade Gathering Tools</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                      {GATHER_RESOURCES.map(res => {
                        const lvl = toolsUpgrade[res.id] || 1;
                        const cost = Math.round(50 * Math.pow(1.8, lvl));
                        const speedBonus = getGatherSpeedBonusPercent(lvl);
                        const cycleTime = getGatherDurationSeconds(res.duration, lvl).toFixed(1);
                        const toolName =
                          res.id === 'wheat' ? 'Scythe' :
                            res.id === 'wood' ? 'Lumberjack Axe' :
                              res.id === 'iron' ? 'Mining Pickaxe' :
                                res.id === 'sunflower_seed' ? 'Alchemist Gloves' :
                                  res.id === 'fish' ? 'Fishing Rod' : 'Gathering Tool';

                        const toolEmoji =
                          res.id === 'wheat' ? '🌾' :
                            res.id === 'wood' ? '🪓' :
                              res.id === 'iron' ? '⛏️' :
                                res.id === 'sunflower_seed' ? '🌻' :
                                  res.id === 'fish' ? '🎣' : '🛠️';

                        const isLocked = level < res.levelReq;

                        return (
                          <div
                            key={res.id}
                            style={{
                              background: 'rgba(0,0,0,0.2)',
                              border: '1px solid var(--c-border)',
                              borderRadius: '8px',
                              padding: '12px',
                              textAlign: 'center',
                              opacity: isLocked ? 0.4 : 1
                            }}
                          >
                            <span style={{ fontSize: '1.25rem' }}>{toolEmoji}</span>
                            <div style={{ fontWeight: 'bold', fontSize: '0.8rem', margin: '4px 0' }}>{toolName}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginBottom: '8px' }}>Lvl {lvl} (+{speedBonus}% Speed) • {cycleTime}s</div>
                            <button
                              disabled={isLocked || lvl >= 10 || gold < cost}
                              onClick={() => handleToolUpgrade(res.id)}
                              style={{
                                width: '100%',
                                padding: '6px',
                                borderRadius: '4px',
                                border: 'none',
                                background: 'rgba(255,255,255,0.08)',
                                color: (gold >= cost && lvl < 10) ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                fontWeight: 'bold',
                                fontSize: '0.7rem',
                                cursor: isLocked || lvl >= 10 || gold < cost ? 'not-allowed' : 'pointer'
                              }}
                            >
                              {lvl >= 10 ? 'MAX LEVEL' : `Upgrade (${cost}g)`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: CRAFTING WORKSHOP */}
              {activeTab === 'crafting' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', gap: '10px', borderBottom: '2px solid var(--c-border)', paddingBottom: '10px' }}>
                    <button
                      onClick={() => setCraftingSubTab('recipes')}
                      style={{
                        padding: '10px 20px',
                        background: craftingSubTab === 'recipes' ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                        color: craftingSubTab === 'recipes' ? '#000' : '#fff',
                        border: 'none',
                        borderRadius: '6px 6px 0 0',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🔨 Crafting Recipes
                    </button>
                    <button
                      onClick={() => setCraftingSubTab('forgemagic')}
                      style={{
                        padding: '10px 20px',
                        background: craftingSubTab === 'forgemagic' ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                        color: craftingSubTab === 'forgemagic' ? '#000' : '#fff',
                        border: 'none',
                        borderRadius: '6px 6px 0 0',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      ✨ Forgemagic (Smithmagic)
                    </button>
                  </div>

                  {craftingSubTab === 'recipes' && (
                    <>
                      <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>🔨 Workshop Crafting Recipes</h3>

                      {/* Search and Filters */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '16px', borderRadius: '10px', border: '1px solid var(--c-border)' }}>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                          <input
                            type="text"
                            placeholder="Search recipes..."
                            value={craftingSearch}
                            onChange={e => setCraftingSearch(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '10px 14px',
                              background: 'rgba(0,0,0,0.3)',
                              border: '1px solid var(--c-border)',
                              borderRadius: '6px',
                              color: '#fff',
                              outline: 'none',
                              fontSize: '0.85rem'
                            }}
                          />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {['all', 'hat', 'cloak', 'weapon', 'ring', 'amulet', 'boots', 'food', 'scroll', 'key'].map(slot => (
                              <button
                                key={slot}
                                onClick={() => setCraftingFilter(slot)}
                                style={{
                                  padding: '8px 12px',
                                  background: craftingFilter === slot ? 'var(--c-gold)' : 'rgba(255,255,255,0.03)',
                                  border: `1px solid ${craftingFilter === slot ? 'var(--c-gold)' : 'var(--c-border)'}`,
                                  color: craftingFilter === slot ? '#020617' : 'var(--c-text-muted)',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  textTransform: 'uppercase'
                                }}
                              >
                                {CRAFT_SLOT_LABELS[slot] || slot}
                              </button>
                            ))}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {['all', 'strength', 'intelligence', 'agility', 'chance', 'wisdom', 'hp', 'ap', 'mp'].map(stat => (
                              <button
                                key={stat}
                                onClick={() => setCraftingStatFilter(stat)}
                                style={{
                                  padding: '6px 10px',
                                  background: craftingStatFilter === stat ? 'var(--c-green)' : 'rgba(255,255,255,0.03)',
                                  border: `1px solid ${craftingStatFilter === stat ? 'var(--c-green)' : 'var(--c-border)'}`,
                                  color: craftingStatFilter === stat ? '#020617' : 'var(--c-text-muted)',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '0.7rem',
                                  fontWeight: 'bold',
                                  textTransform: 'capitalize'
                                }}
                              >
                                {stat === 'all' ? 'All Stats' : stat}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="responsive-grid-2">
                        {RECIPES.filter(recipe => {
                          if (recipe.slot === 'dofus') return false; // Hide Dofus eggs from workshop crafting
                          const matchesSearch = recipe.name.toLowerCase().includes(craftingSearch.toLowerCase());
                          const matchesSlot = craftingFilter === 'all' || recipe.slot === craftingFilter;
                          const matchesStat = craftingStatFilter === 'all' || (recipe.stats && (recipe.stats as any)[craftingStatFilter] !== undefined);
                          return matchesSearch && matchesSlot && matchesStat;
                        }).map(recipe => {
                          const craftable = canCraft(recipe);
                          const rarityColor = recipe.rarity === 'legendary' ? '#f59e0b' : recipe.rarity === 'epic' ? '#a855f7' : recipe.rarity === 'rare' ? '#3b82f6' : '#94a3b8';
                          const isEquipped = equipped[recipe.slot]?.id?.startsWith(recipe.id + '-') || equipped[recipe.slot]?.id === recipe.id;
                          const bagCount = isInventoryCraftSlot(recipe.slot)
                            ? (inventory[recipe.id] || 0)
                            : craftedInventory.filter(item => item.id === recipe.id || item.id?.startsWith(recipe.id + '-')).length;
                          const totalOwned = (isEquipped ? 1 : 0) + bagCount;

                          return (
                            <div
                              key={recipe.id}
                              className={`recipe-card glass-panel ${craftable ? 'craftable' : ''}`}
                              style={{
                                padding: '16px',
                                background: 'rgba(0,0,0,0.15)',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                gap: '12px'
                              }}
                            >
                              <div>
                                <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <ItemIcon slot={recipe.slot} rarity={recipe.rarity} size={40} />
                                    <div>
                                      <h4 style={{ margin: '0', fontSize: '0.9rem', fontWeight: 'bold', color: rarityColor }}>
                                        {recipe.name}
                                      </h4>
                                      {totalOwned > 0 && (
                                        <div style={{ fontSize: '0.65rem', color: 'var(--c-red)', fontWeight: 'bold', marginTop: '2px' }}>
                                          Owned in Inventory: {totalOwned}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', color: 'var(--c-text-muted)', height: 'fit-content' }}>
                                    {CRAFT_SLOT_LABELS[recipe.slot] || recipe.slot}
                                  </span>
                                </div>

                                {recipe.setName && (() => {
                                  const setDef = SETS_DATABASE.find(s => s.id === recipe.setName);
                                  return setDef ? (
                                    <div style={{ fontSize: '0.65rem', color: 'var(--c-gold)', fontWeight: 'bold', marginBottom: '8px' }}>
                                      📦 Part of {setDef.name}
                                    </div>
                                  ) : null;
                                })()}

                                {(() => {
                                  const statEntries = Object.entries(recipe.stats || {}).filter(([, val]) => val !== undefined && val !== 0);
                                  if (statEntries.length === 0 && !recipe.consumableEffect) return null;
                                  return (
                                    <div style={{ fontSize: '0.75rem', color: '#fff', marginBottom: '10px' }}>
                                      {statEntries.length > 0 && (
                                        <>
                                          <span style={{ color: 'var(--c-text-muted)' }}>Buffs: </span>
                                          {statEntries.map(([stat, val]) => (
                                            <span key={stat} style={{ marginRight: '8px', color: '#22c55e', fontWeight: 'bold' }}>
                                              +{val} {stat.toUpperCase()}
                                            </span>
                                          ))}
                                        </>
                                      )}
                                      {recipe.consumableEffect && (
                                        <div style={{ color: '#4ade80', fontWeight: 'bold', marginTop: statEntries.length > 0 ? '4px' : 0 }}>
                                          {statEntries.length > 0 ? '• ' : ''}{recipe.consumableEffect}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* Material costs */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                  {Object.entries(recipe.cost).map(([mat, qty]) => {
                                    const currentQty = inventory[mat] || 0;
                                    const isEnough = currentQty >= qty;
                                    return (
                                      <span
                                        key={mat}
                                        style={{
                                          fontSize: '0.65rem',
                                          background: isEnough ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                          color: isEnough ? 'var(--c-green)' : 'var(--c-red)',
                                          padding: '2px 6px',
                                          borderRadius: '4px',
                                          border: `1px solid ${isEnough ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                                        }}
                                      >
                                        {mat.replace('_', ' ')}: {currentQty}/{qty}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>

                              {(() => {
                                const maxQty = getMaxCraftQuantity(recipe);
                                return (
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                      disabled={!craftable}
                                      onClick={() => handleCraft(recipe, 1)}
                                      style={{
                                        flex: 1,
                                        padding: '8px',
                                        borderRadius: '4px',
                                        border: 'none',
                                        background: craftable ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                        color: craftable ? '#020617' : 'var(--c-text-muted)',
                                        fontWeight: 'bold',
                                        fontSize: '0.72rem',
                                        cursor: craftable ? 'pointer' : 'not-allowed',
                                        transition: 'background 0.2s',
                                        textAlign: 'center'
                                      }}
                                    >
                                      🔨 Craft 1
                                    </button>
                                    <button
                                      disabled={maxQty <= 1}
                                      onClick={() => handleCraft(recipe, maxQty)}
                                      style={{
                                        flex: 1,
                                        padding: '8px',
                                        borderRadius: '4px',
                                        border: 'none',
                                        background: maxQty > 1 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                        color: maxQty > 1 ? '#020617' : 'var(--c-text-muted)',
                                        fontWeight: 'bold',
                                        fontSize: '0.72rem',
                                        cursor: maxQty > 1 ? 'pointer' : 'not-allowed',
                                        transition: 'background 0.2s',
                                        textAlign: 'center'
                                      }}
                                    >
                                      ⚡ Craft Max ({maxQty})
                                    </button>
                                  </div>
                                );
                              })()}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {craftingSubTab === 'forgemagic' && (
                    <div className="glass-panel" style={{ padding: '24px', border: '1px solid var(--c-border)' }}>
                      <h3 style={{ margin: '0 0 10px 0', fontSize: '1rem', color: 'var(--c-gold)', textTransform: 'uppercase' }}>✨ Forgemagic Workshop</h3>
                      <p style={{ margin: '0 0 20px 0', fontSize: '0.85rem', color: 'var(--c-text-muted)' }}>
                        Apply magic runes to improve equipment stats. Runes are obtained by breaking down crafted items in your bag. Maging can fail, which may degrade other stats (sink)!
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {/* Top Row: Visual Fusion Chamber (Full Width) */}
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', border: '1px solid var(--c-border)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                          <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: 'var(--c-gold)', textTransform: 'uppercase', textAlign: 'center', letterSpacing: '0.5px' }}>🔨 Fusion Chamber</h4>

                          {(() => {
                            const rawActiveItem = craftedInventory.find(i => i.id === selectedMageItemInstanceId);
                            const activeItem = rawActiveItem && !isInventoryCraftSlot(rawActiveItem.slot) && rawActiveItem.slot !== 'dofus' ? rawActiveItem : undefined;
                            const activeRune = selectedRuneKey ? RUNE_TEMPLATES[selectedRuneKey] : null;

                            return (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', alignItems: 'center' }}>
                                {/* Column 1: Visual slots & Success odds */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', justifyContent: 'center' }}>
                                  {/* Visual Slots */}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(0,0,0,0.4)', padding: '12px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.03)' }}>
                                    {/* Item Slot */}
                                    <div style={{
                                      width: '58px',
                                      height: '58px',
                                      background: activeItem ? 'rgba(251, 191, 36, 0.05)' : 'rgba(255,255,255,0.02)',
                                      border: `2px solid ${activeItem ? 'var(--c-gold)' : 'var(--c-border)'}`,
                                      borderRadius: '8px',
                                      display: 'flex',
                                      justifyContent: 'center',
                                      alignItems: 'center',
                                      position: 'relative',
                                      boxShadow: activeItem ? '0 0 10px rgba(251,191,36,0.15)' : 'none'
                                    }} title={activeItem ? activeItem.name : 'Select Item'}>
                                      {activeItem ? (
                                        <ItemIcon slot={activeItem.slot} rarity={activeItem.rarity} size={38} />
                                      ) : (
                                        <span style={{ fontSize: '1.5rem', opacity: 0.2 }}>👕</span>
                                      )}
                                    </div>

                                    <span style={{ fontSize: '1.2rem', color: 'var(--c-text-muted)', fontWeight: 'bold' }}>+</span>

                                    {/* Rune Slot */}
                                    <div style={{
                                      width: '58px',
                                      height: '58px',
                                      background: activeRune ? 'rgba(34, 197, 94, 0.05)' : 'rgba(255,255,255,0.02)',
                                      border: `2px solid ${activeRune ? '#22c55e' : 'var(--c-border)'}`,
                                      borderRadius: '8px',
                                      display: 'flex',
                                      justifyContent: 'center',
                                      alignItems: 'center',
                                      position: 'relative',
                                      boxShadow: activeRune ? '0 0 10px rgba(34,197,94,0.15)' : 'none'
                                    }} title={activeRune ? activeRune.name : 'Select Rune'}>
                                      {activeRune ? (
                                        <span style={{ fontSize: '1.8rem' }}>{activeRune.emoji}</span>
                                      ) : (
                                        <span style={{ fontSize: '1.5rem', opacity: 0.2 }}>💎</span>
                                      )}
                                    </div>
                                  </div>

                                  {activeItem && activeRune ? (
                                    (() => {
                                      const currentVal = (activeItem.stats as any)[activeRune.statKey] || 0;
                                      const { cap: maxCap } = getMagingCap(activeItem, activeRune.statKey);

                                      const percentOfCap = maxCap > 0 ? currentVal / maxCap : 1;
                                      let successChance = 0.85 - percentOfCap * 0.55;
                                      if (activeRune.statKey === 'ap' || activeRune.statKey === 'mp') {
                                        successChance = 0.05;
                                      }
                                      const isCapped = currentVal >= maxCap;

                                      return (
                                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '6px 16px', borderRadius: '6px', textAlign: 'center', width: '100%', maxWidth: '200px' }}>
                                          <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', marginBottom: '1px' }}>SUCCESS PROBABILITY</div>
                                          <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: isCapped ? 'var(--c-red)' : successChance > 0.65 ? 'var(--c-green)' : 'var(--c-gold)' }}>
                                            {isCapped ? '0% (Capped)' : `${Math.round(successChance * 100)}%`}
                                          </div>
                                        </div>
                                      );
                                    })()
                                  ) : (
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', fontStyle: 'italic', textAlign: 'center' }}>
                                      Place elements in chamber.
                                    </div>
                                  )}
                                </div>

                                {/* Column 2: Fusing Details & Runecraft action */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  {activeItem && activeRune ? (
                                    (() => {
                                      const currentVal = (activeItem.stats as any)[activeRune.statKey] || 0;
                                      const { cap: maxCap, baseStatVal, itemLevel, isExo } = getMagingCap(activeItem, activeRune.statKey);

                                      return (
                                        <div style={{ fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                          <div style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>{activeItem.name}</div>
                                          <div style={{ color: 'var(--c-text-muted)', fontSize: '0.7rem' }}>
                                            Item Lvl ~{itemLevel} • {activeItem.rarity}
                                          </div>
                                          <div style={{ color: '#fff', fontSize: '0.75rem', marginTop: '2px' }}>Fusing: <span style={{ color: '#60a5fa' }}>{activeRune.name}</span></div>
                                          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                                            <span>Current: <strong style={{ color: 'var(--c-green)' }}>+{currentVal}</strong> / Base: {baseStatVal}</span>
                                            <span>Limit: <strong>{maxCap}</strong>{isExo && <span style={{ color: 'var(--c-gold)', marginLeft: '4px' }}>(Exo)</span>}</span>
                                          </div>
                                        </div>
                                      );
                                    })()
                                  ) : (
                                    <div style={{ height: '54px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.1)', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--c-text-muted)', border: '1px dashed var(--c-border)', textAlign: 'center' }}>
                                      Select an item and rune below.
                                    </div>
                                  )}

                                  <button
                                    onClick={applyRuneToItem}
                                    disabled={!activeItem || !activeRune || (inventory[selectedRuneKey || ''] || 0) <= 0}
                                    style={{
                                      width: '100%',
                                      padding: '10px 14px',
                                      borderRadius: '6px',
                                      background: (!activeItem || !activeRune || (inventory[selectedRuneKey || ''] || 0) <= 0) ? 'rgba(255,255,255,0.04)' : 'linear-gradient(to bottom, #15803d, #166534)',
                                      color: (!activeItem || !activeRune || (inventory[selectedRuneKey || ''] || 0) <= 0) ? 'var(--c-text-muted)' : '#fff',
                                      border: `1px solid ${(!activeItem || !activeRune || (inventory[selectedRuneKey || ''] || 0) <= 0) ? 'transparent' : '#14532d'}`,
                                      fontWeight: 'bold',
                                      cursor: (!activeItem || !activeRune || (inventory[selectedRuneKey || ''] || 0) <= 0) ? 'not-allowed' : 'pointer',
                                      transition: 'all 0.2s',
                                      fontSize: '0.85rem',
                                      textTransform: 'uppercase',
                                      letterSpacing: '0.5px',
                                      boxShadow: (!activeItem || !activeRune || (inventory[selectedRuneKey || ''] || 0) <= 0) ? 'none' : 'inset 0 1px 0 rgba(255,255,255,0.2), 0 2px 4px rgba(0,0,0,0.3)'
                                    }}
                                  >
                                    ⚡ Fusionner (Fuse)
                                  </button>
                                </div>

                                {/* Column 3: Historique Log console */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    📜 Historique (Maging Logs)
                                  </div>
                                  <div style={{
                                    height: '94px',
                                    overflowY: 'auto',
                                    background: '#070a12',
                                    borderRadius: '6px',
                                    border: '1px solid var(--c-border)',
                                    padding: '8px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px',
                                    fontFamily: 'monospace',
                                    fontSize: '0.7rem',
                                    lineHeight: '1.2'
                                  }}>
                                    {mageHistory.length === 0 ? (
                                      <span style={{ color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' }}>Console idle. Awaiting fusion...</span>
                                    ) : (
                                      mageHistory.map((h, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', color: h.color }}>
                                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '6px' }}>{h.text}</span>
                                          <span style={{ opacity: 0.4, fontSize: '0.6rem', flexShrink: 0 }}>{h.timestamp}</span>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Bottom Row: Selector lists side-by-side */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                          {/* Left: Select Item to Mage */}
                          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: 'var(--c-gold)' }}>1. Select Item to Mage</h4>
                            {(() => {
                              const mageableItems = craftedInventory.filter(i => !isInventoryCraftSlot(i.slot) && i.slot !== 'dofus');
                              if (mageableItems.length === 0) {
                                return (
                                  <p style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>
                                    No mageable equipment in your bag. Craft gear first, or break it for runes! (Dofus, food, scrolls and keys cannot be forgemaged.)
                                  </p>
                                );
                              }
                              return (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto', paddingRight: '4px' }}>
                                {mageableItems.map(inst => {
                                  const isSelected = selectedMageItemInstanceId === inst.id;
                                  return (
                                    <div
                                      key={inst.id}
                                      onClick={() => {
                                        setSelectedMageItemInstanceId(inst.id);
                                      }}
                                      style={{
                                        padding: '10px',
                                        borderRadius: '6px',
                                        background: isSelected ? 'rgba(251, 191, 36, 0.1)' : 'rgba(255,255,255,0.02)',
                                        border: `1px solid ${isSelected ? 'var(--c-gold)' : 'var(--c-border)'}`,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        transition: 'all 0.2s'
                                      }}
                                    >
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <ItemIcon slot={inst.slot} rarity={inst.rarity} size={30} />
                                        <div>
                                          <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: isSelected ? 'var(--c-gold)' : '#fff' }}>
                                            {inst.name}
                                          </div>
                                          <div style={{ fontSize: '0.7rem', color: 'var(--c-green)', marginTop: '2px' }}>
                                            {Object.entries(inst.stats).map(([s, v]) => `+${v} ${s.toUpperCase()}`).join(', ') || 'No Stats'}
                                          </div>
                                        </div>
                                      </div>
                                      <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'capitalize' }}>{inst.slot}</span>
                                    </div>
                                  );
                                })}
                              </div>
                              );
                            })()}
                          </div>

                          {/* Right: Select Rune */}
                          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: 'var(--c-gold)' }}>2. Select Rune</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '8px' }}>
                              {Object.entries(RUNE_TEMPLATES).map(([rKey, rune]) => {
                                const qty = inventory[rKey] || 0;
                                const isSelected = selectedRuneKey === rKey;
                                return (
                                  <div
                                    key={rKey}
                                    onClick={() => qty > 0 && setSelectedRuneKey(rKey)}
                                    style={{
                                      padding: '10px',
                                      borderRadius: '6px',
                                      background: isSelected ? 'rgba(34, 197, 94, 0.1)' : qty > 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.2)',
                                      border: `1px solid ${isSelected ? '#22c55e' : 'var(--c-border)'}`,
                                      opacity: qty > 0 ? 1 : 0.4,
                                      cursor: qty > 0 ? 'pointer' : 'not-allowed',
                                      textAlign: 'center',
                                      transition: 'all 0.2s'
                                    }}
                                  >
                                    <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{rune.emoji}</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>{rune.name}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                      Owned: <span style={{ color: qty > 0 ? '#fff' : 'inherit', fontWeight: qty > 0 ? 'bold' : 'normal' }}>{qty}</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SHOP & STAT TRAINING */}
              {activeTab === 'shop' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {/* Shop Sub-tabs Navigation */}
                  <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--c-border)', paddingBottom: '10px' }}>
                    <button
                      onClick={() => setShopSubTab('stats')}
                      className={`tab-btn ${shopSubTab === 'stats' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Attribute Training 🪙
                    </button>
                    <button
                      onClick={() => setShopSubTab('hdv')}
                      className={`tab-btn ${shopSubTab === 'hdv' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Hôtel de Vente (HDV) ⚖️
                    </button>
                  </div>

                  {shopSubTab === 'stats' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                      {/* Stats Point Allocator */}
                      <div className="shop-grid">
                        <div className="glass-panel" style={{ padding: '20px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Allocate Attribute Points</h3>
                            <button
                              onClick={handleResetAttributes}
                              style={{
                                padding: '4px 10px',
                                background: 'rgba(239, 68, 68, 0.15)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '4px',
                                color: 'var(--c-red)',
                                fontSize: '0.7rem',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                transition: 'background 0.2s'
                              }}
                              onMouseOver={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)'}
                              onMouseOut={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'}
                            >
                              Reset Stats 🔄
                            </button>
                          </div>

                          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center', marginBottom: '16px' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>Unallocated Points:</span>
                            <h4 style={{ fontSize: '1.5rem', margin: '4px 0 0 0', fontWeight: 'bold', color: '#60a5fa' }}>{statPoints}</h4>
                            <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', marginTop: '6px' }}>
                              Soft caps: 1:1 to 100, 2:1 to 200, 3:1 to 300, 4:1 to 400, then 5:1.
                            </div>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {[
                              { key: 'vitality', name: 'Vitality (+5 HP)', color: 'var(--c-green)' },
                              { key: 'strength', name: 'Strength (Earth Dmg)', color: '#a16207' },
                              { key: 'intelligence', name: 'Intelligence (Fire Dmg)', color: 'var(--c-red)' },
                              { key: 'agility', name: 'Agility (Air Dmg & Crit)', color: 'var(--c-blue)' },
                              { key: 'chance', name: 'Chance (Water Dmg)', color: '#38bdf8' },
                              { key: 'wisdom', name: 'Wisdom (+2% XP)', color: '#c084fc' }
                            ].map(stat => {
                              const statKey = stat.key as CharacterStatKey;
                              const currentStat = baseStats[statKey];
                              const nextCost = getCharacteristicPointCost(currentStat);
                              const canAddOne = statPoints >= nextCost;
                              const canAddTen = getAffordableCharacteristicGain(currentStat, statPoints, 10).gain >= 10;
                              const canAddAny = getAffordableCharacteristicGain(currentStat, statPoints, Number.MAX_SAFE_INTEGER).gain > 0;

                              return (
                                <div key={stat.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(0,0,0,0.1)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                  <div>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{stat.name}</span>
                                    <div style={{ fontSize: '0.62rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                      Next +1 costs {nextCost} point{nextCost > 1 ? 's' : ''}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <strong style={{ fontSize: '0.9rem', color: stat.color }}>{currentStat}</strong>
                                      {stat.key === 'vitality' && totalEquipStats.hp > 0 && (
                                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>+{totalEquipStats.hp} HP</span>
                                      )}
                                      {stat.key !== 'vitality' && (totalEquipStats[stat.key as keyof typeof totalEquipStats] || 0) > 0 && (
                                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>+{totalEquipStats[stat.key as keyof typeof totalEquipStats]}</span>
                                      )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                      <button
                                        disabled={!canAddOne}
                                        onClick={() => handleAssignStat(statKey, 1)}
                                        title={`Add 1 stat for ${nextCost} point${nextCost > 1 ? 's' : ''}`}
                                        style={{
                                          background: canAddOne ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                          border: 'none',
                                          borderRadius: '4px',
                                          padding: '4px 8px',
                                          cursor: canAddOne ? 'pointer' : 'not-allowed',
                                          color: canAddOne ? '#000' : 'var(--c-text-muted)',
                                          fontWeight: 'bold',
                                          fontSize: '0.7rem'
                                        }}
                                      >
                                        +1
                                      </button>
                                      <button
                                        disabled={!canAddTen}
                                        onClick={() => handleAssignStat(statKey, 10)}
                                        title="Add 10 stat points at the current soft-cap costs"
                                        style={{
                                          background: canAddTen ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                          border: 'none',
                                          borderRadius: '4px',
                                          padding: '4px 8px',
                                          cursor: canAddTen ? 'pointer' : 'not-allowed',
                                          color: canAddTen ? '#000' : 'var(--c-text-muted)',
                                          fontWeight: 'bold',
                                          fontSize: '0.7rem'
                                        }}
                                      >
                                        +10
                                      </button>
                                      <button
                                        disabled={!canAddAny}
                                        onClick={() => handleAssignStat(statKey, Number.MAX_SAFE_INTEGER)}
                                        title="Allocate all remaining points"
                                        style={{
                                          background: canAddAny ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                          border: 'none',
                                          borderRadius: '4px',
                                          padding: '4px 8px',
                                          cursor: canAddAny ? 'pointer' : 'not-allowed',
                                          color: canAddAny ? '#000' : 'var(--c-text-muted)',
                                          fontWeight: 'bold',
                                          fontSize: '0.7rem'
                                        }}
                                      >
                                        +MAX
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Spend gold to buy stat points */}
                        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyItems: 'center', justifyContent: 'center' }}>
                          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase', textAlign: 'center' }}>Buy Attribute Points</h3>
                          <div style={{ textAlign: 'center', margin: '20px 0' }}>
                            <Coins size={48} color="var(--c-gold)" style={{ margin: '0 auto 12px auto' }} />
                            <h4 style={{ fontSize: '1.25rem', margin: '0 0 4px 0', fontWeight: 'bold' }}>Tavern Attribute Training</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>Hire an academy trainer to earn an extra stat point permanently.</p>
                          </div>
                          <button
                            disabled={gold < statPointCost}
                            onClick={handleBuyStatPoint}
                            style={{
                              width: '100%',
                              padding: '12px',
                              borderRadius: '6px',
                              border: 'none',
                              background: gold >= statPointCost ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: gold >= statPointCost ? '#020617' : 'var(--c-text-muted)',
                              fontWeight: 'bold',
                              cursor: gold >= statPointCost ? 'pointer' : 'not-allowed',
                              fontSize: '0.85rem'
                            }}
                          >
                            Buy Stat Point ({statPointCost} Gold)
                          </button>
                        </div>

                        {/* Prestige Rebirth Panel */}
                        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyItems: 'center', justifyContent: 'center' }}>
                          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase', textAlign: 'center' }}>⭐ Prestige Rebirth</h3>
                          <div style={{ textAlign: 'center', margin: '20px 0' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>⭐</div>
                            <h4 style={{ fontSize: '1.1rem', margin: '0 0 4px 0', fontWeight: 'bold' }}>Current Prestige: {prestigeLevel}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', margin: '4px 0 12px 0' }}>
                              Unlock Rebirth at level 100. Resets your level and stats back to 1.
                            </p>
                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'left', fontSize: '0.75rem', color: 'var(--c-text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Permanent Damage:</span>
                                <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}%</strong>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Permanent XP Gain:</span>
                                <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}%</strong>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Permanent Prospecting:</span>
                                <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}%</strong>
                              </div>
                            </div>
                          </div>
                          <button
                            disabled={level < 100}
                            onClick={handlePrestigeRebirth}
                            style={{
                              width: '100%',
                              padding: '12px',
                              borderRadius: '6px',
                              border: 'none',
                              background: level >= 100 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: level >= 100 ? '#020617' : 'var(--c-text-muted)',
                              fontWeight: 'bold',
                              cursor: level >= 100 ? 'pointer' : 'not-allowed',
                              fontSize: '0.85rem'
                            }}
                          >
                            {level >= 100 ? 'Rebirth Now!' : 'Requires Level 100'}
                          </button>
                        </div>
                      </div>


                      {/* Class Spellbook & Unlocks */}
                      <div className="glass-panel" style={{ padding: '20px' }}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>
                          🔮 {classTemplate.name} Spellbook & Unlocks
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                          {classTemplate.spells.map((spell) => {
                            const isUnlocked = level >= (spell.levelRequired || 1);
                            return (
                              <div
                                key={spell.name}
                                style={{
                                  background: 'rgba(0,0,0,0.25)',
                                  border: `1px solid ${isUnlocked ? 'rgba(251, 191, 36, 0.15)' : 'rgba(255,255,255,0.02)'}`,
                                  borderRadius: '8px',
                                  padding: '14px 12px',
                                  opacity: isUnlocked ? 1 : 0.45,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between',
                                  gap: '8px'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontSize: '1.25rem' }}>{spell.emoji}</span>
                                  <span style={{
                                    fontSize: '0.65rem',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    background: isUnlocked ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                    color: isUnlocked ? 'var(--c-green)' : 'var(--c-red)',
                                    fontWeight: 'bold'
                                  }}>
                                    {isUnlocked ? 'Unlocked' : `Lvl ${spell.levelRequired}`}
                                  </span>
                                </div>
                                <div>
                                  <h4 style={{ margin: '4px 0', fontSize: '0.85rem', fontWeight: 'bold', color: isUnlocked ? spell.color : 'var(--c-text-muted)' }}>{spell.name}</h4>
                                  <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                    Damage: {spell.damageMin}-{spell.damageMax}
                                    {spell.healMin && ` | Heal: ${spell.healMin}-${spell.healMax}`}
                                  </p>
                                  <div style={{ fontSize: '0.65rem', color: isUnlocked ? 'var(--c-gold)' : 'var(--c-text-muted)', marginTop: '2px', fontWeight: 'bold' }}>
                                    ⚡ Scales with {spell.scalingStat ? spell.scalingStat.charAt(0).toUpperCase() + spell.scalingStat.slice(1) : classTemplate.scalingAttribute.split(' ')[0]}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Tavern Shop Items */}
                      <div className="glass-panel" style={{ padding: '20px' }}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>🪙 Academy Permanent Upgrades</h3>

                        <div className="upgrades-grid">
                          {/* Wisdom scroll */}
                          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                            <div>
                              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: 'bold', color: '#c084fc' }}>Wisdom Scroll</h4>
                              <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Permanently increases all combat XP rewards by +20%.</p>
                              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '8px' }}>Current Level: {shopUpgrades.wisdomMultiplier}</div>
                            </div>
                            <button
                              disabled={gold < upgradeCost(shopUpgrades.wisdomMultiplier, 1.7)}
                              onClick={() => handleBuyUpgrade('wisdom')}
                              style={{
                                padding: '8px',
                                borderRadius: '4px',
                                border: 'none',
                                background: 'rgba(255,255,255,0.05)',
                                color: gold >= upgradeCost(shopUpgrades.wisdomMultiplier, 1.7) ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                fontWeight: 'bold',
                                fontSize: '0.75rem',
                                cursor: gold >= upgradeCost(shopUpgrades.wisdomMultiplier, 1.7) ? 'pointer' : 'not-allowed'
                              }}
                            >
                              Buy ({upgradeCost(shopUpgrades.wisdomMultiplier, 1.7)}g)
                            </button>
                          </div>

                          {/* Prospecting charm */}
                          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                            <div>
                              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: 'bold', color: '#60a5fa' }}>Prospecting Charm</h4>
                              <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Permanently increases the drop rate of monster loot by +15%.</p>
                              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '8px' }}>Current Level: {shopUpgrades.prospectingMultiplier}</div>
                            </div>
                            <button
                              disabled={gold < upgradeCost(shopUpgrades.prospectingMultiplier, 1.8)}
                              onClick={() => handleBuyUpgrade('prospecting')}
                              style={{
                                padding: '8px',
                                borderRadius: '4px',
                                border: 'none',
                                background: 'rgba(255,255,255,0.05)',
                                color: gold >= upgradeCost(shopUpgrades.prospectingMultiplier, 1.8) ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                fontWeight: 'bold',
                                fontSize: '0.75rem',
                                cursor: gold >= upgradeCost(shopUpgrades.prospectingMultiplier, 1.8) ? 'pointer' : 'not-allowed'
                              }}
                            >
                              Buy ({upgradeCost(shopUpgrades.prospectingMultiplier, 1.8)}g)
                            </button>
                          </div>

                          {/* Auto-bread healing */}
                          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                            <div>
                              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--c-green)' }}>Auto-Bread Heal</h4>
                              <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Consumes 1 Bread to heal +35% HP whenever your health falls below 30%. Bread has a 30s cooldown.</p>
                              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '8px', color: shopUpgrades.autoHealBread ? 'var(--c-green)' : 'var(--c-red)' }}>
                                {shopUpgrades.autoHealBread ? '✓ Unlocked' : '✕ Locked'}
                              </div>
                            </div>
                            <button
                              disabled={shopUpgrades.autoHealBread || gold < 400}
                              onClick={() => handleBuyUpgrade('autoHeal')}
                              style={{
                                padding: '8px',
                                borderRadius: '4px',
                                border: 'none',
                                background: 'rgba(255,255,255,0.05)',
                                color: !shopUpgrades.autoHealBread && gold >= 400 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                fontWeight: 'bold',
                                fontSize: '0.75rem',
                                cursor: shopUpgrades.autoHealBread || gold < 400 ? 'not-allowed' : 'pointer'
                              }}
                            >
                              {shopUpgrades.autoHealBread ? 'Unlocked' : 'Unlock (400g)'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* SIMULATED HDV MARKETPLACE UI */
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div className="glass-panel" style={{ padding: '20px', background: 'linear-gradient(135deg, rgba(251,191,36,0.03), rgba(0,0,0,0.4))', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--c-gold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          ⚖️ Hôtel de Vente (Simulated Market)
                        </h3>
                        <p style={{ margin: '8px 0 0 0', fontSize: '0.8rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
                          Pledge items to sell or browse rare equipment, runes, and resources listed by other adventurers. Simulated AI traders buy listed items over time.
                        </p>
                      </div>

                      {/* HDV subtab selection */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => setHdvSubTab('buy')}
                            className={`tab-btn ${hdvSubTab === 'buy' ? 'active' : ''}`}
                            style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                          >
                            🛒 Browse Listings
                          </button>
                          <button
                            onClick={() => setHdvSubTab('sell')}
                            className={`tab-btn ${hdvSubTab === 'sell' ? 'active' : ''}`}
                            style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                          >
                            🏷️ List & Sell Items
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            setHdvListings(prev => {
                              const playerListings = prev.filter(l => l.seller === 'Player');
                              return [...playerListings, ...generateMockListings()];
                            });
                            addLog("⚖️ HDV: Marketplace listings refreshed!", 'info');
                          }}
                          className="btn"
                          style={{ padding: '5px 10px', fontSize: '0.7rem', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--c-border)', borderRadius: '4px' }}
                        >
                          Refresh Listings 🔄
                        </button>
                      </div>

                      {/* BUY TAB */}
                      {hdvSubTab === 'buy' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                          {/* Filter subtabs */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', background: 'rgba(0,0,0,0.2)', padding: '6px', borderRadius: '8px' }}>
                            {[
                              { id: 'all', name: 'All Categories' },
                              { id: 'resources', name: 'Resources 🌾' },
                              { id: 'runes', name: 'Runes 💎' },
                              { id: 'pet_items', name: 'Pets & Eggs 🐾' },
                              { id: 'equipment', name: 'Equipment 🛡️' }
                            ].map(cat => (
                              <button
                                key={cat.id}
                                onClick={() => setHdvCategoryFilter(cat.id as any)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  fontSize: '0.75rem',
                                  fontWeight: '600',
                                  cursor: 'pointer',
                                  background: hdvCategoryFilter === cat.id ? 'var(--c-gold)' : 'transparent',
                                  color: hdvCategoryFilter === cat.id ? '#000' : 'var(--c-text-muted)',
                                  transition: 'all 0.2s'
                                }}
                              >
                                {cat.name}
                              </button>
                            ))}
                          </div>

                          {/* Listings grid */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                            {hdvListings
                              .filter(l => hdvCategoryFilter === 'all' || l.category === hdvCategoryFilter)
                              .map(listing => {
                                const isPlayer = listing.seller === 'Player';
                                const canAfford = gold >= listing.price;

                                // Determine display emoji
                                let emoji = '📦';
                                if (listing.category === 'runes') emoji = '💎';
                                else if (listing.category === 'pet_items') emoji = '🐾';
                                else if (listing.category === 'equipment') emoji = '🛡️';
                                else if (listing.itemId === 'wheat') emoji = '🌾';
                                else if (listing.itemId === 'bread') emoji = '🍞';
                                else if (listing.itemId === 'fish') emoji = '🐟';

                                return (
                                  <div
                                    key={listing.id}
                                    className="glass-panel"
                                    style={{
                                      padding: '12px 16px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '12px',
                                      border: isPlayer ? '1px solid rgba(251,191,36,0.4)' : '1px solid var(--c-border)',
                                      background: isPlayer ? 'rgba(251,191,36,0.02)' : 'rgba(0,0,0,0.2)'
                                    }}
                                  >
                                    <div style={{ fontSize: '1.8rem', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '6px', background: 'rgba(0,0,0,0.3)' }}>
                                      {emoji}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        {listing.name}
                                        {listing.quantity > 1 && <span style={{ color: 'var(--c-gold)', fontSize: '0.8rem' }}>x{listing.quantity}</span>}
                                      </div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                        Seller: <span style={{ color: isPlayer ? 'var(--c-gold)' : '#94a3b8', fontWeight: isPlayer ? 'bold' : 'normal' }}>{listing.seller}</span>
                                        {(() => {
                                          const baseDef = ITEMS_DATABASE[listing.itemId] || ITEMS_DATABASE[listing.itemId.split('-')[0]];
                                          return baseDef?.levelRequired ? ` • Lvl ${baseDef.levelRequired}` : '';
                                        })()}
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontWeight: 'bold', color: 'var(--c-gold)', fontSize: '0.85rem' }}>
                                        <span>{listing.price}g</span>
                                      </div>
                                    </div>

                                    {isPlayer ? (
                                      <button
                                        onClick={() => handleCancelHdvListing(listing)}
                                        className="btn btn-danger"
                                        style={{ padding: '6px 10px', fontSize: '0.7rem' }}
                                      >
                                        Cancel
                                      </button>
                                    ) : (
                                      <button
                                        disabled={!canAfford}
                                        onClick={() => handleBuyHdvListing(listing)}
                                        style={{
                                          padding: '6px 12px',
                                          fontSize: '0.7rem',
                                          fontWeight: 'bold',
                                          borderRadius: '4px',
                                          border: 'none',
                                          background: canAfford ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                          color: canAfford ? '#000' : 'var(--c-text-muted)',
                                          cursor: canAfford ? 'pointer' : 'not-allowed'
                                        }}
                                      >
                                        Buy
                                      </button>
                                    )}
                                  </div>
                                );
                              })}

                            {hdvListings.filter(l => hdvCategoryFilter === 'all' || l.category === hdvCategoryFilter).length === 0 && (
                              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '30px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                                No listings found in this category. Check back later or post your own!
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* SELL TAB */}
                      {hdvSubTab === 'sell' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Active Player Listings */}
                          <div>
                            <h4 style={{ fontSize: '0.9rem', color: 'var(--c-gold)', fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase' }}>
                              Your Active Listings
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {hdvListings.filter(l => l.seller === 'Player').map(listing => (
                                <div key={listing.id} className="glass-panel" style={{ padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(251,191,36,0.01)', border: '1px solid rgba(251,191,36,0.2)' }}>
                                  <div>
                                    <span style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}>
                                      {listing.name} <span style={{ color: 'var(--c-gold)' }}>x{listing.quantity}</span>
                                    </span>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                      Listed for <strong style={{ color: 'var(--c-gold)' }}>{listing.price}g</strong>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleCancelHdvListing(listing)}
                                    style={{ padding: '4px 10px', fontSize: '0.7rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '4px', color: 'var(--c-red)', cursor: 'pointer' }}
                                  >
                                    Cancel & Retrieve
                                  </button>
                                </div>
                              ))}
                              {hdvListings.filter(l => l.seller === 'Player').length === 0 && (
                                <div style={{ padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--c-border)', borderRadius: '8px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
                                  You don't have any items listed on the market.
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Select item from bag/inventory to list */}
                          <div>
                            <h4 style={{ fontSize: '0.9rem', color: 'var(--c-gold)', fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase' }}>
                              Select an Item from Inventory to Sell
                            </h4>
                            <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginBottom: '12px' }}>
                              Each listing costs a small flat broker deposit fee of <strong>5 Gold</strong>.
                            </p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '10px' }}>
                              {/* 1. Resources & Runes */}
                              {Object.entries(inventory)
                                .filter(([_, qty]) => qty > 0)
                                .map(([itemId, qty]) => {
                                  const basePrice = BASE_RESOURCE_PRICES[itemId] || (itemId.includes('rune') ? 150 : 10);
                                  const isRune = itemId.includes('rune');
                                  const displayName = isRune ? (RUNE_TEMPLATES[itemId]?.name || itemId) : (itemId.charAt(0).toUpperCase() + itemId.slice(1).replace('_', ' '));

                                  return (
                                    <div key={itemId} className="glass-panel" style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
                                      <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}>{displayName}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>You own: {qty}</div>
                                      </div>
                                      <button
                                        onClick={() => {
                                          const priceStr = prompt(`Set total price for selling this stack of ${displayName} (owned: ${qty}):`, String(Math.round(basePrice * qty * 1.1)));
                                          if (!priceStr) return;
                                          const price = parseInt(priceStr, 10);
                                          if (isNaN(price) || price <= 0) return;
                                          const qtyStr = prompt(`Enter quantity to list (max ${qty}):`, String(qty));
                                          if (!qtyStr) return;
                                          const sellQty = parseInt(qtyStr, 10);
                                          if (isNaN(sellQty) || sellQty <= 0 || sellQty > qty) return;
                                          handleListHdvItem('resource', itemId, price, sellQty);
                                        }}
                                        className="btn"
                                        style={{ padding: '4px 8px', fontSize: '0.7rem', background: 'var(--c-gold)', color: '#000', fontWeight: 'bold' }}
                                      >
                                        List stack
                                      </button>
                                    </div>
                                  );
                                })}

                              {/* 2. Equipment Items */}
                              {craftedInventory.map((item, idx) => {
                                const baseDef = ITEMS_DATABASE[item.id.split('-')[0]];
                                const lvlReq = baseDef?.levelRequired || 10;
                                return (
                                  <div key={`${item.id}-${idx}`} className="glass-panel" style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
                                    <div>
                                      <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}>{item.name}</div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Lvl {lvlReq} • {item.slot}</div>
                                    </div>
                                    <button
                                      onClick={() => {
                                        const priceStr = prompt(`Set price for ${item.name}:`, String(lvlReq * 150));
                                        if (!priceStr) return;
                                        const price = parseInt(priceStr, 10);
                                        if (isNaN(price) || price <= 0) return;
                                        handleListHdvItem('equipment', item.id, price, 1, item);
                                      }}
                                      className="btn"
                                      style={{ padding: '4px 8px', fontSize: '0.7rem', background: 'var(--c-gold)', color: '#000', fontWeight: 'bold' }}
                                    >
                                      Sell
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: INVENTORY & BAG */}
              {activeTab === 'inventory' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {/* Left Column: Equipment Slots representation | Right Column: Materials list */}
                  <div className="inventory-grid">

                    {/* Equipment Sheet */}
                    <div className="glass-panel" style={{ padding: '20px' }}>
                      <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Equipped Gear</h3>

                      <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '24px 12px', borderRadius: '12px' }}>
                        {/* Hat and Cloak slots */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {/* HAT SLOT */}
                          {(() => {
                            const item = equipped.hat;
                            const isSelected = selectedEquipSlot === 'hat';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty HAT Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'hat')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>🎩</span> : <span style={{ fontSize: '0.6rem', color: 'var(--c-text-muted)' }}>HAT</span>}
                              </div>
                            );
                          })()}

                          {/* CLOAK SLOT */}
                          {(() => {
                            const item = equipped.cloak;
                            const isSelected = selectedEquipSlot === 'cloak';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty CLOAK Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'cloak')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>🧥</span> : <span style={{ fontSize: '0.6rem', color: 'var(--c-text-muted)' }}>CLOAK</span>}
                              </div>
                            );
                          })()}

                        </div>

                        {/* Middle Class Image display */}
                        <div style={{ textAlign: 'center' }}>
                          <img src={classTemplate.img} alt={charName} style={{ width: '96px', height: '96px', objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} />
                          <div style={{ marginTop: '10px', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>{classTemplate.name} Silhouette</div>
                        </div>

                        {/* Weapon, Ring, Amulet, Boots */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                          {/* WEAPON SLOT */}
                          {(() => {
                            const item = equipped.weapon;
                            const isSelected = selectedEquipSlot === 'weapon';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty WEAPON Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'weapon')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>⚔️</span> : <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>WEAP</span>}
                              </div>
                            );
                          })()}

                          {/* RING SLOT */}
                          {(() => {
                            const item = equipped.ring;
                            const isSelected = selectedEquipSlot === 'ring';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty RING Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'ring')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>💍</span> : <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>RING</span>}
                              </div>
                            );
                          })()}

                          {/* AMULET SLOT */}
                          {(() => {
                            const item = equipped.amulet;
                            const isSelected = selectedEquipSlot === 'amulet';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty AMULET Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'amulet')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>📿</span> : <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>AMUL</span>}
                              </div>
                            );
                          })()}

                          {/* BOOTS SLOT */}
                          {(() => {
                            const item = equipped.boots;
                            const isSelected = selectedEquipSlot === 'boots';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty BOOTS Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'boots')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>🥾</span> : <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>BOOT</span>}
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      {/* 6 Dofus slots underneath */}
                      <div style={{ marginTop: '20px', borderTop: '1px solid var(--c-border)', paddingTop: '16px' }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--c-gold)', textTransform: 'uppercase', textAlign: 'center' }}>
                          🥚 Equipped Dofus & Trophies (Up to 6)
                        </h4>
                        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'nowrap', gap: '10px' }}>
                          {['dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6'].map((slotKey, idx) => {
                            const item = equipped[slotKey];
                            const isSelected = selectedEquipSlot === slotKey;
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : `Empty Dofus Slot ${idx + 1}`;
                            return (
                              <div
                                key={slotKey}
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={{
                                  flexShrink: 0,
                                  ...(isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' })
                                }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : slotKey)}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>🥚</span> : <span style={{ fontSize: '0.6rem', color: 'var(--c-text-muted)' }}>DOFUS</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {(() => {
                        const setCounts: Record<string, number> = {};
                        Object.values(equipped).forEach(item => {
                          if (item && typeof item === 'object' && item.id) {
                            const matchingSet = SETS_DATABASE.find(set => set.itemIds.includes(item.id));
                            if (matchingSet) {
                              setCounts[matchingSet.id] = (setCounts[matchingSet.id] || 0) + 1;
                            }
                          }
                        });
                        const activeSets = Object.entries(setCounts).filter(([_, count]) => count >= 2);
                        if (activeSets.length === 0) return null;
                        return (
                          <div style={{ marginTop: '20px', borderTop: '1px solid var(--c-border)', paddingTop: '16px', textAlign: 'left' }}>
                            <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--c-gold)', textTransform: 'uppercase', textAlign: 'center' }}>
                              🌟 Active Set Bonuses
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {activeSets.map(([setId, count]) => {
                                const setDef = SETS_DATABASE.find(s => s.id === setId);
                                if (!setDef) return null;
                                const sortedBonuses = [...setDef.bonuses].sort((a, b) => b.count - a.count);
                                const activeBonus = sortedBonuses.find(b => count >= b.count);
                                return (
                                  <div key={setId} style={{ padding: '8px 12px', background: 'rgba(251, 191, 36, 0.05)', border: '1px solid rgba(251, 191, 36, 0.2)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                      <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>{setDef.name} ({count}/{setDef.itemIds.length})</div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>Bonus: {activeBonus?.bonusText}</div>
                                    </div>
                                    <span style={{ fontSize: '1rem' }}>✨</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Selected Equipped Item Details (Mobile-friendly popover/details) */}
                      {selectedEquipSlot && equipped[selectedEquipSlot] && (() => {
                        const item = equipped[selectedEquipSlot]!;
                        const rarityColors = {
                          common: '#cbd5e1',
                          rare: '#60a5fa',
                          epic: '#c084fc',
                          legendary: '#fbbf24'
                        };
                        return (
                          <div style={{
                            marginTop: '16px',
                            background: 'rgba(251, 191, 36, 0.04)',
                            border: '1px solid var(--c-gold)',
                            borderRadius: '8px',
                            padding: '12px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            animation: 'fadeIn 0.2s ease-out'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <h4 style={{ margin: '0', fontSize: '0.85rem', fontWeight: 'bold', color: rarityColors[item.rarity] || '#fff' }}>
                                  {item.name}
                                </h4>
                                <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', marginTop: '2px' }}>
                                  {selectedEquipSlot.toUpperCase()} slot • {item.rarity}
                                </div>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUnequip(selectedEquipSlot);
                                  setSelectedEquipSlot(null);
                                }}
                                style={{
                                  padding: '5px 12px',
                                  background: 'var(--c-red)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)'
                                }}
                              >
                                Unequip
                              </button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '4px 16px', background: 'rgba(0,0,0,0.15)', padding: '8px', borderRadius: '4px' }}>
                              {Object.entries(item.stats).map(([stat, val]) => (
                                <div key={stat} style={{ color: 'var(--c-green)', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                  +{val} {stat.toUpperCase()}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Equipment Stat Bonuses */}
                      <div style={{ marginTop: '16px', borderTop: '1px solid var(--c-border)', paddingTop: '16px' }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Equipment Stat Bonuses</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', background: 'rgba(0,0,0,0.15)', padding: '12px', borderRadius: '8px' }}>
                          {[
                            { name: 'Health Points', value: totalEquipStats.hp, label: 'HP', emoji: '❤️' },
                            { name: 'Strength', value: totalEquipStats.strength, label: 'Strength', emoji: '🪨' },
                            { name: 'Intelligence', value: totalEquipStats.intelligence, label: 'Intelligence', emoji: '🔥' },
                            { name: 'Agility', value: totalEquipStats.agility, label: 'Agility', emoji: '💨' },
                            { name: 'Chance', value: totalEquipStats.chance, label: 'Chance', emoji: '💧' },
                            { name: 'Wisdom', value: totalEquipStats.wisdom, label: 'Wisdom', emoji: '🎓' },
                            { name: 'AP', value: totalEquipStats.ap, label: 'AP', emoji: '⚡' },
                            { name: 'MP', value: totalEquipStats.mp, label: 'MP', emoji: '👟' },
                            { name: 'Range', value: totalEquipStats.range, label: 'Range', emoji: '🎯' },
                          ].filter(stat => stat.value !== 0).map(stat => (
                            <div key={stat.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                              <span style={{ color: 'var(--c-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span>{stat.emoji}</span>
                                <span>{stat.label}:</span>
                              </span>
                              <strong style={{ color: stat.value > 0 ? '#10b981' : '#ef4444' }}>
                                {stat.value > 0 ? `+${stat.value}` : stat.value}
                              </strong>
                            </div>
                          ))}
                          {Object.values(totalEquipStats).every(v => v === 0) && (
                            <div style={{ gridColumn: 'span 2', textAlign: 'center', fontSize: '0.8rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>
                              No active equipment stat bonuses
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Materials Inventory */}
                    <div className="glass-panel" style={{ padding: '20px' }}>
                      <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Gathered Materials</h3>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                        {[
                          { id: 'wheat', name: 'Golden Wheat', emoji: '🌾' },
                          { id: 'bread', name: 'Astrubian Bread', emoji: '🍞' },
                          { id: 'wood', name: 'Ash Wood', emoji: '🪓' },
                          { id: 'fish', name: 'Astrub Gudgeon', emoji: '🐟' },
                          { id: 'gudgeon_soup', name: 'Gudgeon Soup', emoji: '🥣' },
                          { id: 'fried_gudgeon', name: 'Fried Gudgeon', emoji: '🍤' },
                          { id: 'tofu_omelette', name: 'Tofu Omelette', emoji: '🍳' },
                          { id: 'prespic_bristle_stew', name: 'Prespic Bristle Stew', emoji: '🍲' },
                          { id: 'iron', name: 'Iron Ore', emoji: '⛏️' },
                          { id: 'sunflower_seed', name: 'Sunflower Seeds', emoji: '🌻' },
                          { id: 'tofu_feather', name: 'Tofu Feather', emoji: '🪶' },
                          { id: 'prespic_bristle', name: 'Prespic Bristle', emoji: '🦔' },
                          { id: 'gobball_leather', name: 'Gobball Leather', emoji: '🐑' },
                          { id: 'royal_horn', name: 'Royal Horn', emoji: '👑' },
                          { id: 'blop_petal', name: 'Blop Petal', emoji: '🌸' },
                          { id: 'kaniger_fur', name: 'Kaniger Fur', emoji: '🐅' },
                          { id: 'coconut', name: 'Coconut', emoji: '🥥' },
                          { id: 'moon_comb', name: 'Moon Comb', emoji: '🍯' },
                          { id: 'grozilla_scale', name: 'Grozilla Scale', emoji: '🦖' },
                          { id: 'kralove_tentacle', name: 'Kralove Tentacle', emoji: '🦑' },
                          { id: 'soft_oak_bark', name: 'Soft Oak Bark', emoji: '🌳' },
                          { id: 'kimbo_fur', name: 'Kimbo Fur', emoji: '🦍' },
                          { id: 'rune_hp', name: 'Vi Rune', emoji: '❤️' },
                          { id: 'rune_strength', name: 'Fo Rune', emoji: '✊' },
                          { id: 'rune_intelligence', name: 'Ine Rune', emoji: '🔥' },
                          { id: 'rune_agility', name: 'Age Rune', emoji: '🍃' },
                          { id: 'rune_wisdom', name: 'Sa Rune', emoji: '🎓' },
                          { id: 'rune_crit', name: 'Cri Rune', emoji: '✨' },
                          { id: 'rune_damage', name: 'Do Rune', emoji: '⚔️' },
                          { id: 'rune_ap', name: 'Ga Pa Rune', emoji: '⚡' },
                          { id: 'rune_mp', name: 'Ga Pme Rune', emoji: '🏃' }
                        ].concat([
                          { id: 'scroll_vitality', name: 'Vitality Scroll', emoji: '📜' },
                          { id: 'scroll_strength', name: 'Strength Scroll', emoji: '📜' },
                          { id: 'scroll_intelligence', name: 'Intelligence Scroll', emoji: '📜' },
                          { id: 'scroll_agility', name: 'Agility Scroll', emoji: '📜' },
                          { id: 'scroll_chance', name: 'Chance Scroll', emoji: '📜' },
                          { id: 'scroll_wisdom', name: 'Wisdom Scroll', emoji: '📜' }
                        ]).filter(mat => (inventory[mat.id] || 0) > 0).map(mat => {
                          const isConsumable = (['bread', 'gudgeon_soup', 'fried_gudgeon'].includes(mat.id) || mat.id.startsWith('scroll_')) && (inventory[mat.id] || 0) > 0;
                          const isSelected = selectedInventoryItem === mat.id;
                          const isBreadCoolingDown = mat.id === 'bread' && breadCooldownRemainingMs > 0;
                          const breadCooldownPct = Math.min(100, (breadCooldownRemainingMs / BREAD_COOLDOWN_MS) * 100);
                          return (
                            <div
                              key={mat.id}
                              className="inv-cell"
                              onClick={() => {
                                setSelectedInventoryItem(isSelected ? null : mat.id);
                              }}
                              style={{
                                cursor: 'pointer',
                                border: isSelected ? '1px solid var(--c-gold)' : isConsumable ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--c-border)',
                                background: isSelected ? 'rgba(251, 191, 36, 0.05)' : isConsumable ? 'rgba(16, 185, 129, 0.05)' : 'rgba(0,0,0,0.15)',
                                transition: 'all 0.2s',
                                position: 'relative'
                              }}
                              title={isConsumable ? 'Click to Eat / Sell' : 'Click to Sell'}
                            >
                              <span style={{ fontSize: '1.5rem' }}>{mat.emoji}</span>
                              <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textAlign: 'center' }}>{mat.name.replace('Golden ', '').replace('Ash ', '')}</div>
                              <div className="inv-badge">{inventory[mat.id] || 0}</div>
                              {isBreadCoolingDown && (
                                <div style={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  background: 'rgba(7, 10, 18, 0.85)',
                                  borderRadius: '6px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  gap: '4px',
                                  zIndex: 10
                                }}>
                                  <span style={{ fontSize: '0.9rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>
                                    {Math.ceil(breadCooldownRemainingMs / 1000)}s
                                  </span>
                                  <div style={{ width: '70%', height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                                    <div style={{ width: `${breadCooldownPct}%`, height: '100%', background: 'var(--c-gold)', transition: 'width 0.25s linear' }} />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Interactive Material Action Panel */}
                      {selectedInventoryItem && (() => {
                        const matList = [
                          { id: 'wheat', name: 'Golden Wheat', emoji: '🌾', price: 1 },
                          { id: 'bread', name: 'Astrubian Bread', emoji: '🍞', price: 15 },
                          { id: 'wood', name: 'Ash Wood', emoji: '🪓', price: 3 },
                          { id: 'fish', name: 'Astrub Gudgeon', emoji: '🐟', price: 5 },
                          { id: 'gudgeon_soup', name: 'Astrubian Gudgeon Soup', emoji: '🥣', price: 35 },
                          { id: 'fried_gudgeon', name: 'Fried Gudgeon', emoji: '🍤', price: 15 },
                          { id: 'tofu_omelette', name: 'Tofu Omelette', emoji: '🍳', price: 45 },
                          { id: 'prespic_bristle_stew', name: 'Prespic Bristle Stew', emoji: '🍲', price: 60 },
                          { id: 'iron', name: 'Iron Ore', emoji: '⛏️', price: 8 },
                          { id: 'sunflower_seed', name: 'Sunflower Seeds', emoji: '🌻', price: 12 },
                          { id: 'tofu_feather', name: 'Tofu Feather', emoji: '🪶', price: 4 },
                          { id: 'prespic_bristle', name: 'Prespic Bristle', emoji: '🦔', price: 10 },
                          { id: 'gobball_leather', name: 'Gobball Leather', emoji: '🐑', price: 8 },
                          { id: 'royal_horn', name: 'Royal Horn', emoji: '👑', price: 50 },
                          { id: 'blop_petal', name: 'Blop Petal', emoji: '🌸', price: 12 },
                          { id: 'kaniger_fur', name: 'Kaniger Fur', emoji: '🐅', price: 18 },
                          { id: 'coconut', name: 'Coconut', emoji: '🥥', price: 15 },
                          { id: 'moon_comb', name: 'Moon Comb', emoji: '🍯', price: 30 },
                          { id: 'grozilla_scale', name: 'Grozilla Scale', emoji: '🦖', price: 100 },
                          { id: 'kralove_tentacle', name: 'Kralove Tentacle', emoji: '🦑', price: 120 },
                          { id: 'soft_oak_bark', name: 'Soft Oak Bark', emoji: '🌳', price: 110 },
                          { id: 'kimbo_fur', name: 'Kimbo Fur', emoji: '🦍', price: 130 },
                          { id: 'scroll_vitality', name: 'Vitality Scroll', emoji: '📜', price: 500 },
                          { id: 'scroll_strength', name: 'Strength Scroll', emoji: '📜', price: 500 },
                          { id: 'scroll_intelligence', name: 'Intelligence Scroll', emoji: '📜', price: 500 },
                          { id: 'scroll_agility', name: 'Agility Scroll', emoji: '📜', price: 500 },
                          { id: 'scroll_chance', name: 'Chance Scroll', emoji: '📜', price: 500 },
                          { id: 'scroll_wisdom', name: 'Wisdom Scroll', emoji: '📜', price: 500 }
                        ];
                        const mat = matList.find(m => m.id === selectedInventoryItem);
                        if (!mat) return null;
                        const count = inventory[mat.id] || 0;
                        const isBreadCoolingDown = mat.id === 'bread' && breadCooldownRemainingMs > 0;
                        const isFoodCoolingDown = isBreadCoolingDown;

                        return (
                          <div style={{
                            marginTop: '12px',
                            background: 'rgba(251, 191, 36, 0.05)',
                            border: '1px solid var(--c-gold)',
                            borderRadius: '8px',
                            padding: '12px',
                            animation: 'fadeIn 0.2s ease-out'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                                {mat.emoji} {mat.name} (x{count})
                              </span>
                              <button
                                onClick={() => setSelectedInventoryItem(null)}
                                style={{ background: 'none', border: 'none', color: 'var(--c-text-muted)', fontSize: '0.75rem', cursor: 'pointer' }}
                              >
                                Close ✕
                              </button>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                              {['bread', 'gudgeon_soup', 'fried_gudgeon', 'tofu_omelette', 'prespic_bristle_stew'].includes(mat.id) && count > 0 && (() => {
                                const isStew = mat.id === 'prespic_bristle_stew';
                                const isAtFullHp = currentHp >= computedStats.maxHp;
                                const disabledNoEffect = !isStew && isAtFullHp;
                                const disabled = isFoodCoolingDown || disabledNoEffect;
                                const healLabel =
                                  mat.id === 'gudgeon_soup' ? '+45% HP'
                                  : mat.id === 'fried_gudgeon' ? '+25% HP'
                                  : mat.id === 'tofu_omelette' ? '+55% HP'
                                  : isStew ? '+65% HP, +5% dmg next fight'
                                  : '+35% HP';
                                const label = isFoodCoolingDown
                                  ? `Cooldown ${Math.ceil(breadCooldownRemainingMs / 1000)}s`
                                  : disabledNoEffect
                                    ? 'Already at full HP'
                                    : `Eat (${healLabel})`;
                                return (
                                  <button
                                    disabled={disabled}
                                    onClick={() => handleUseFood(mat.id as 'bread' | 'gudgeon_soup' | 'fried_gudgeon' | 'tofu_omelette' | 'prespic_bristle_stew')}
                                    style={{
                                      flex: 1,
                                      padding: '8px',
                                      background: disabled ? 'rgba(255,255,255,0.05)' : 'var(--c-green)',
                                      color: disabled ? 'var(--c-text-muted)' : '#000',
                                      border: 'none',
                                      borderRadius: '4px',
                                      fontSize: '0.75rem',
                                      fontWeight: 'bold',
                                      cursor: disabled ? 'not-allowed' : 'pointer'
                                    }}
                                  >
                                    {label}
                                  </button>
                                );
                              })()}
                              {mat.id.startsWith('scroll_') && count > 0 && (
                                <button
                                  onClick={() => handleUseScroll(mat.id)}
                                  style={{
                                    flex: 1,
                                    padding: '8px',
                                    background: 'var(--c-green)',
                                    color: '#000',
                                    border: 'none',
                                    borderRadius: '4px',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Use Scroll (+1 Stat Base)
                                </button>
                              )}
                              <button
                                disabled={count <= 0}
                                onClick={() => {
                                  setGold(prev => prev + mat.price);
                                  setInventory(prev => ({ ...prev, [mat.id]: Math.max(0, (prev[mat.id] || 0) - 1) }));
                                  addLog(`🪙 Sold 1 ${mat.name} for ${mat.price} Gold!`, 'success');
                                }}
                                style={{
                                  flex: 1,
                                  padding: '8px',
                                  background: count > 0 ? 'rgba(251, 191, 36, 0.15)' : 'rgba(255,255,255,0.02)',
                                  border: '1px solid var(--c-gold)',
                                  color: count > 0 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                  borderRadius: '4px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  cursor: count > 0 ? 'pointer' : 'not-allowed'
                                }}
                              >
                                Sell 1 (+{mat.price}g)
                              </button>
                              <button
                                disabled={count <= 0}
                                onClick={() => {
                                  const totalVal = count * mat.price;
                                  setGold(prev => prev + totalVal);
                                  setInventory(prev => ({ ...prev, [mat.id]: 0 }));
                                  addLog(`🪙 Sold all ${count} ${mat.name} for ${totalVal} Gold!`, 'success');
                                  setSelectedInventoryItem(null);
                                }}
                                style={{
                                  flex: 1,
                                  padding: '8px',
                                  background: count > 0 ? 'var(--c-gold)' : 'rgba(255,255,255,0.02)',
                                  color: count > 0 ? '#000' : 'var(--c-text-muted)',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  cursor: count > 0 ? 'pointer' : 'not-allowed'
                                }}
                              >
                                Sell All (+{count * mat.price}g)
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Equipment Bag Grid */}
                  <div className="glass-panel" style={{ padding: '20px' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Crafted Bag Items (Click to Equip)</h3>

                    {(() => {
                      const statsSignature = (inst: EquipmentItem) =>
                        JSON.stringify(
                          Object.entries(inst.stats || {})
                            .filter(([, v]) => (v as number) !== 0)
                            .sort(([a], [b]) => a.localeCompare(b))
                        );

                      const stackedBag: { item: EquipmentItem; count: number; instances: EquipmentItem[]; isMaged: boolean }[] = [];
                      craftedInventory.forEach(instance => {
                        const baseId = getBaseRecipeId(instance.id);
                        const sig = statsSignature(instance);
                        const recipe = RECIPES.find(r => r.id === baseId);
                        const baseSig = recipe ? statsSignature(recipe as unknown as EquipmentItem) : sig;
                        const isMaged = sig !== baseSig;
                        const existing = stackedBag.find(group =>
                          getBaseRecipeId(group.item.id) === baseId && statsSignature(group.item) === sig
                        );
                        if (existing) {
                          existing.count += 1;
                          existing.instances.push(instance);
                        } else {
                          stackedBag.push({
                            item: instance,
                            count: 1,
                            instances: [instance],
                            isMaged
                          });
                        }
                      });

                      return stackedBag.length > 0 ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                          {stackedBag.map(({ item, count, instances, isMaged }) => {
                            const rarityColor = item.rarity === 'legendary' ? '#f59e0b' : item.rarity === 'epic' ? '#a855f7' : item.rarity === 'rare' ? '#3b82f6' : '#94a3b8';
                            return (
                              <div
                                key={instances[0].id}
                                className="gear-item-card"
                                style={isMaged ? { border: '1px solid #a855f7', boxShadow: 'inset 0 0 12px rgba(168,85,247,0.08)' } : undefined}
                              >
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                                  <ItemIcon slot={item.slot} rarity={item.rarity} size={40} />
                                  <div style={{ flex: 1, position: 'relative' }}>
                                    <h4 style={{ margin: '0 0 2px 0', fontSize: '0.85rem', fontWeight: 'bold', color: rarityColor, display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                      {item.name}
                                      {count > 1 && (
                                        <span style={{
                                          background: 'var(--c-gold)',
                                          color: '#000',
                                          fontSize: '0.65rem',
                                          padding: '1px 6px',
                                          borderRadius: '10px',
                                          fontWeight: 'bold'
                                        }}>
                                          x{count}
                                        </span>
                                      )}
                                      {isMaged && (
                                        <span style={{
                                          background: 'linear-gradient(135deg, #a855f7, #7e22ce)',
                                          color: '#fff',
                                          fontSize: '0.6rem',
                                          padding: '1px 6px',
                                          borderRadius: '10px',
                                          fontWeight: 'bold',
                                          letterSpacing: '0.5px'
                                        }} title="This item has been forgemaged — stats differ from the base recipe.">
                                          ✨ FM
                                        </span>
                                      )}
                                    </h4>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                      Slot: {item.slot.toUpperCase()} • Rarity: {item.rarity.toUpperCase()}
                                    </div>
                                    {item.setName && (() => {
                                      const setDef = SETS_DATABASE.find(s => s.id === item.setName);
                                      return setDef ? (
                                        <div style={{ fontSize: '0.65rem', color: 'var(--c-gold)', fontWeight: 'bold', marginTop: '2px' }}>
                                          📦 {setDef.name}
                                        </div>
                                      ) : null;
                                    })()}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--c-green)', fontWeight: 'bold', marginTop: '4px' }}>
                                    Stats:{' '}
                                    {Object.entries(item.stats).map(([stat, val]) => (
                                      <span key={stat} style={{ marginRight: '6px' }}>+{val} {stat.toUpperCase()}</span>
                                    ))}
                                    {Object.keys(item.stats).length === 0 && <span style={{ color: 'var(--c-text-muted)', fontStyle: 'italic' }}>None</span>}
                                  </div>
                                </div>
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                                  <button
                                    onClick={() => handleEquip(instances[0])}
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '4px',
                                      border: 'none',
                                      background: 'var(--c-gold)',
                                      color: '#000',
                                      fontSize: '0.7rem',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                      flex: '1 1 70px'
                                    }}
                                  >
                                    Equip
                                  </button>
                                  <button
                                    onClick={() => handleSellItem(instances[0])}
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '4px',
                                      border: 'none',
                                      background: 'rgba(239, 68, 68, 0.15)',
                                      color: 'var(--c-red)',
                                      fontSize: '0.7rem',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                      flex: '1 1 70px'
                                    }}
                                  >
                                    Sell ({sellValue(item)}g)
                                  </button>
                                  <button
                                    onClick={() => breakItemIntoRunes(instances[0])}
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '4px',
                                      border: 'none',
                                      background: 'rgba(251, 191, 36, 0.15)',
                                      color: 'var(--c-gold)',
                                      fontSize: '0.7rem',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                      flex: '1 1 70px'
                                    }}
                                    title="Break item into Runes for Forgemagic"
                                  >
                                    Break 🔨
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                          No crafted equipment in your bag yet. Go to the Crafting Workshop to build some gear!
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {activeTab === 'social' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {/* Social Sub-tabs Navigation */}
                  <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--c-border)', paddingBottom: '10px' }}>
                    <button
                      onClick={() => setSocialSubTab('leaderboard')}
                      className={`tab-btn ${socialSubTab === 'leaderboard' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Leaderboard 🏆
                    </button>
                    <button
                      onClick={() => setSocialSubTab('guild')}
                      className={`tab-btn ${socialSubTab === 'guild' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Guild & Perceptors 👥
                    </button>
                  </div>

                  {socialSubTab === 'leaderboard' ? (
                    <div className="social-grid">
                      {/* Left Column: Online Players */}
                      <div className="glass-panel" style={{ padding: '20px' }}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          👥 Players ({allCharactersList.length})
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
                          {allCharactersList.length > 0 ? (
                            allCharactersList.map((player, idx) => {
                              const classInfo = CLASSES[player.class_name.toLowerCase()] || { avatar: '👤', color: '#fff' };

                              let combatText = '';
                              let gatherText = '';

                              const zoneIdx = player.map_x !== undefined ? player.map_x : 0;
                              const monster = MONSTERS[zoneIdx] || MONSTERS[0];

                              if (!player.friends?.adventurePaused) {
                                combatText = `⚔️ ${monster.name}`;
                              }
                              if (player.friends?.activeGatherId) {
                                const resource = GATHER_RESOURCES.find(r => r.id === player.friends.activeGatherId);
                                gatherText = `⛏️ ${resource ? resource.name.replace('Golden ', '').replace('Ash ', '') : 'Resources'}`;
                              }

                              return (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(0,0,0,0.1)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left' }}>
                                    <span style={{ fontSize: '1.25rem' }}>{classInfo.avatar || '👤'}</span>
                                    <div>
                                      <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: classInfo.color, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        {player.name}
                                        {player.friends?.prestige > 0 && (
                                          <span style={{ color: 'var(--c-gold)', fontSize: '0.75rem' }}>
                                            ★{player.friends.prestige}
                                          </span>
                                        )}
                                      </div>
                                      {player.friends?.activeTitle && (
                                        <div style={{ fontSize: '0.65rem', color: 'var(--c-gold)', marginTop: '2px' }}>
                                          « {TITLES_DATABASE[player.friends.activeTitle]?.name} »
                                        </div>
                                      )}
                                      <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>{player.class_name.toUpperCase()} • Level {player.level}</div>
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
                                    {combatText && (
                                      <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.15)', color: 'var(--c-red)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                                        {combatText}
                                      </span>
                                    )}
                                    {gatherText && (
                                      <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--c-gold)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                                        {gatherText}
                                      </span>
                                    )}
                                    {!combatText && !gatherText && (
                                      <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(34, 197, 94, 0.15)', color: 'var(--c-green)', fontWeight: 'bold' }}>
                                        💤 Idle
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div style={{ color: 'var(--c-text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '24px' }}>
                              No characters found in the database.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Column: Global Leaderboard */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* Rank Leaderboard */}
                        <div className="glass-panel" style={{ padding: '20px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>
                              🏆 Global Leaderboard (Top 10)
                            </h3>
                            <button
                              onClick={loadLeaderboardData}
                              disabled={loadingLeaderboard}
                              style={{
                                padding: '6px 12px',
                                borderRadius: '4px',
                                border: 'none',
                                background: 'rgba(255,255,255,0.05)',
                                color: 'var(--c-gold)',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                cursor: 'pointer'
                              }}
                            >
                              {loadingLeaderboard ? 'Loading...' : '🔄 Refresh'}
                            </button>
                          </div>

                          {/* Leaderboard Table */}
                          <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
                              <thead>
                                <tr style={{ borderBottom: '1px solid var(--c-border)', color: 'var(--c-gold)' }}>
                                  <th style={{ padding: '8px' }}>Rank</th>
                                  <th style={{ padding: '8px' }}>Name</th>
                                  <th style={{ padding: '8px' }}>Class</th>
                                  <th style={{ padding: '8px' }}>Level</th>
                                  <th style={{ padding: '8px' }}>Total XP</th>
                                </tr>
                              </thead>
                              <tbody>
                                {leaderboardData.length > 0 ? (
                                  leaderboardData.map((row, idx) => {
                                    const rank = idx + 1;
                                    const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
                                    const totalXp = computeTotalXP(row.level, row.xp, row.friends?.lifetimeXp || 0, row.friends?.prestige || 0);
                                    return (
                                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', background: row.name === charName ? 'rgba(251, 191, 36, 0.05)' : 'transparent' }}>
                                        <td style={{ padding: '8px', fontWeight: 'bold' }}>
                                          {medal || rank}
                                        </td>
                                        <td style={{ padding: '8px', color: '#fff' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: row.name === charName ? 'bold' : 'normal', color: row.name === charName ? 'var(--c-gold)' : '#fff' }}>
                                            {row.name}
                                            {row.friends?.prestige > 0 ? ` ⭐${row.friends.prestige}` : ''}
                                            {row.name === charName && ' (You)'}
                                          </div>
                                          {row.friends?.activeTitle && (
                                            <div style={{
                                              fontSize: '0.65rem',
                                              color: 'var(--c-gold)',
                                              marginTop: '2px'
                                            }}>
                                              « {TITLES_DATABASE[row.friends.activeTitle]?.name} »
                                            </div>
                                          )}
                                        </td>
                                        <td style={{ padding: '8px', textTransform: 'capitalize' }}>
                                          {row.class_name}
                                        </td>
                                        <td style={{ padding: '8px', fontWeight: 'bold' }}>
                                          {row.level}
                                        </td>
                                        <td style={{ padding: '8px', color: 'var(--c-text-muted)' }}>
                                          {totalXp.toLocaleString()}
                                        </td>
                                      </tr>
                                    );
                                  })
                                ) : (
                                  <tr>
                                    <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: 'var(--c-text-muted)' }}>
                                      No leaderboard data found.
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Gold Leaderboard */}
                        <div className="glass-panel" style={{ padding: '20px' }}>
                          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>
                            🪙 Gold Leaderboard (Top 10)
                          </h3>
                          <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
                              <thead>
                                <tr style={{ borderBottom: '1px solid var(--c-border)', color: 'var(--c-gold)' }}>
                                  <th style={{ padding: '8px' }}>Rank</th>
                                  <th style={{ padding: '8px' }}>Name</th>
                                  <th style={{ padding: '8px' }}>Class</th>
                                  <th style={{ padding: '8px' }}>Level</th>
                                  <th style={{ padding: '8px' }}>🪙 Gold</th>
                                </tr>
                              </thead>
                              <tbody>
                                {leaderboardData.length > 0 ? (
                                  [...leaderboardData]
                                    .sort((a, b) => (b.gold ?? 0) - (a.gold ?? 0))
                                    .slice(0, 10)
                                    .map((row, idx) => {
                                      const rank = idx + 1;
                                      const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
                                      return (
                                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', background: row.name === charName ? 'rgba(251, 191, 36, 0.05)' : 'transparent' }}>
                                          <td style={{ padding: '8px', fontWeight: 'bold' }}>
                                            {medal || rank}
                                          </td>
                                          <td style={{ padding: '8px', color: '#fff' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: row.name === charName ? 'bold' : 'normal', color: row.name === charName ? 'var(--c-gold)' : '#fff' }}>
                                              {row.name}
                                              {row.friends?.prestige > 0 ? ` ⭐${row.friends.prestige}` : ''}
                                              {row.name === charName && ' (You)'}
                                            </div>
                                            {row.friends?.activeTitle && (
                                              <div style={{
                                                fontSize: '0.65rem',
                                                color: 'var(--c-gold)',
                                                marginTop: '2px'
                                              }}>
                                                « {TITLES_DATABASE[row.friends.activeTitle]?.name} »
                                              </div>
                                            )}
                                          </td>
                                          <td style={{ padding: '8px', textTransform: 'capitalize' }}>
                                            {row.class_name}
                                          </td>
                                          <td style={{ padding: '8px' }}>
                                            {row.level}
                                          </td>
                                          <td style={{ padding: '8px', color: 'var(--c-gold)', fontWeight: 'bold', fontSize: '0.85rem' }}>
                                            {(row.gold ?? 0).toLocaleString()}g
                                          </td>
                                        </tr>
                                      );
                                    })
                                ) : (
                                  <tr>
                                    <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: 'var(--c-text-muted)' }}>
                                      No leaderboard data found.
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="guild-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
                      {!guild ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>

                          {/* Create a Guild */}
                          <div className="glass-panel" style={{ padding: '20px' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>
                              🏰 Register a New Guild
                            </h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
                              Establish your own guild! As the Guild Leader, you can allocate Guild Points to upgrades like Wisdom, Prospecting, and Tax Collector capacity.
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <div>
                                <label style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', display: 'block', marginBottom: '4px' }}>Guild Name</label>
                                <input
                                  type="text"
                                  id="guild-name-input"
                                  placeholder="e.g. The Astrubian Knights"
                                  style={{
                                    width: '100%',
                                    padding: '8px',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--c-border)',
                                    borderRadius: '4px',
                                    color: '#fff',
                                    fontSize: '0.85rem'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', display: 'block', marginBottom: '4px' }}>Guild Emblem Emoji</label>
                                <select
                                  id="guild-emblem-input"
                                  style={{
                                    width: '100%',
                                    padding: '8px',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--c-border)',
                                    borderRadius: '4px',
                                    color: '#fff',
                                    fontSize: '0.85rem'
                                  }}
                                >
                                  <option value="🛡️">🛡️ Shield</option>
                                  <option value="⚔️">⚔️ Swords</option>
                                  <option value="🐉">🐉 Dragon</option>
                                  <option value="🦁">🦁 Lion</option>
                                  <option value="🦅">🦅 Eagle</option>
                                  <option value="👑">👑 Crown</option>
                                  <option value="🍀">🍀 Clover</option>
                                  <option value="🔥">🔥 Fire</option>
                                </select>
                              </div>
                              <button
                                onClick={() => {
                                  const nameVal = (document.getElementById('guild-name-input') as HTMLInputElement)?.value || '';
                                  const emblemVal = (document.getElementById('guild-emblem-input') as HTMLSelectElement)?.value || '🛡️';
                                  handleCreateGuild(nameVal, emblemVal);
                                }}
                                className="btn btn-primary"
                                style={{ padding: '10px', fontWeight: 'bold', marginTop: '8px' }}
                              >
                                Create Guild (5,000g)
                              </button>
                            </div>
                          </div>

                          {/* Join a Guild */}
                          <div className="glass-panel" style={{ padding: '20px' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>
                              🏰 Join an Adventurer Guild
                            </h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
                              Join an existing guild of legendary AI adventurers to benefit from their shared passive guild upgrades immediately!
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {[
                                { name: 'Astrub Guardians', emblem: '🦁', level: 12, upgrades: { wisdom: 5, prospecting: 4, power: 3, perceptorSlots: 1 } },
                                { name: 'Brakmar Vanguard', emblem: '👹', level: 25, upgrades: { wisdom: 10, prospecting: 8, power: 12, perceptorSlots: 2 } },
                                { name: 'Bonta Elite', emblem: '🕊️', level: 28, upgrades: { wisdom: 12, prospecting: 10, power: 10, perceptorSlots: 2 } }
                              ].map((aiG, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                  <div>
                                    <strong style={{ color: '#fff', fontSize: '0.85rem' }}>{aiG.emblem} {aiG.name}</strong>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                      Lvl {aiG.level} • Wisdom +{aiG.upgrades.wisdom * 2} • Prospecting +{aiG.upgrades.prospecting * 3}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleJoinGuild(aiG)}
                                    className="btn btn-secondary"
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                  >
                                    Join
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>

                          {/* Guild Info & Settings */}
                          <div className="glass-panel" style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                              <div>
                                <h3 style={{ margin: '0', fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span>{guild.emblem}</span> {guild.name}
                                </h3>
                                <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>
                                  {guild.isAiGuild ? 'AI Adventurer Guild' : 'Player-Led Guild'}
                                </span>
                              </div>
                              <button
                                onClick={handleLeaveGuild}
                                className="btn"
                                style={{ padding: '4px 10px', fontSize: '0.7rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--c-red)' }}
                              >
                                Leave Guild 🚪
                              </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                <span>Guild Level:</span>
                                <strong style={{ color: '#fff' }}>Lvl {guild.level}</strong>
                              </div>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                  <span>XP Progress:</span>
                                  <span>{guild.xp} / {guild.level * 2000} XP</span>
                                </div>
                                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', width: `${Math.min(100, (guild.xp / (guild.level * 2000)) * 100)}%`, background: 'var(--c-gold)' }} />
                                </div>
                              </div>

                              {!guild.isAiGuild && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                  <span>Guild Upgrade Points:</span>
                                  <strong style={{ color: 'var(--c-gold)' }}>✨ {guild.points || 0} pts</strong>
                                </div>
                              )}
                            </div>

                            <div style={{ borderTop: '1px solid var(--c-border)', paddingTop: '16px' }}>
                              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
                                <span>XP Contribution Rate:</span>
                                <strong style={{ color: 'var(--c-gold)' }}>{guild.xpContribution || 0}%</strong>
                              </label>
                              <input
                                type="range"
                                min="0"
                                max="90"
                                step="5"
                                value={guild.xpContribution || 0}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value);
                                  setGuild((prev: any) => prev ? { ...prev, xpContribution: val } : null);
                                }}
                                style={{ width: '100%', accentColor: 'var(--c-gold)' }}
                              />
                              <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '4px', textAlign: 'center' }}>
                                {guild.xpContribution > 0 ? `Contributing ${guild.xpContribution}% of all combat and dungeon XP to the guild.` : 'Not contributing XP to the guild.'}
                              </span>
                            </div>
                          </div>

                          {/* Guild Upgrades list */}
                          <div className="glass-panel" style={{ padding: '20px' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>
                              ✨ Guild passive upgrades
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {[
                                { id: 'wisdom', name: 'Guild Wisdom', desc: 'Grants +2 Wisdom per level.', benefit: `+${(guild.upgrades?.wisdom || 0) * 2} Wisdom`, max: 30 },
                                { id: 'prospecting', name: 'Guild Prospecting', desc: 'Grants +3 Prospecting per level.', benefit: `+${(guild.upgrades?.prospecting || 0) * 3} Prospecting`, max: 30 },
                                { id: 'power', name: 'Guild Power', desc: 'Grants +2 Power (all elemental attributes) per level.', benefit: `+${(guild.upgrades?.power || 0) * 2} Power`, max: 30 },
                                { id: 'perceptorSlots', name: 'Tax Collectors Limit', desc: 'Allows placing additional Tax Collectors.', benefit: `${guild.upgrades?.perceptorSlots || 1} / 3 slots`, max: 3 }
                              ].map(upg => {
                                const currentLevel = guild.upgrades?.[upg.id] || 0;
                                const isMax = currentLevel >= upg.max;
                                return (
                                  <div key={upg.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.01)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                    <div style={{ maxWidth: '65%' }}>
                                      <strong style={{ color: '#fff', fontSize: '0.8rem' }}>{upg.name} <span style={{ color: 'var(--c-gold)' }}>Lvl {currentLevel}</span></strong>
                                      <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>{upg.desc}</div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--c-green)', fontWeight: 'bold', marginTop: '4px' }}>Active: {upg.benefit}</div>
                                    </div>
                                    <button
                                      onClick={() => handleUpgradeGuild(upg.id)}
                                      disabled={guild.isAiGuild || (guild.points || 0) < 1 || isMax}
                                      className="btn btn-secondary"
                                      style={{ padding: '6px 12px', fontSize: '0.75rem', opacity: (guild.isAiGuild || (guild.points || 0) < 1 || isMax) ? 0.5 : 1 }}
                                    >
                                      {isMax ? 'MAX' : '+1 lvl'}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Tax Collectors (Perceptors) */}
                          <div className="glass-panel" style={{ padding: '20px', gridColumn: '1 / -1' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                              <div>
                                <h3 style={{ margin: '0', fontSize: '1.1rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>
                                  🛡️ Tax Collectors (Perceptors)
                                </h3>
                                <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>
                                  Deploy perceptors in combat zones to passively collect extra Gold and materials from every fight in that zone.
                                </p>
                              </div>
                              <button
                                onClick={handlePlacePerceptor}
                                className="btn btn-primary"
                                style={{ padding: '8px 14px', fontSize: '0.8rem' }}
                              >
                                Deploy Tax Collector here (200g)
                              </button>
                            </div>

                            {perceptors && perceptors.length > 0 ? (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                                {perceptors.map((p, idx) => {
                                  const totalItems = Object.values(p.inventory || {}).reduce((acc: number, cur: any) => acc + cur, 0) as number;
                                  return (
                                    <div key={p.id} style={{ padding: '14px', background: 'rgba(0,0,0,0.15)', borderRadius: '8px', border: '1px solid var(--c-border)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <strong style={{ color: '#fff', fontSize: '0.85rem' }}>🛡️ Perceptor #{idx + 1}</strong>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--c-gold)', background: 'rgba(251, 191, 36, 0.08)', padding: '2px 6px', borderRadius: '4px' }}>{p.zoneName}</span>
                                      </div>

                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', color: 'var(--c-text-muted)', background: 'rgba(0,0,0,0.1)', padding: '8px', borderRadius: '4px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                          <span>Gold Collected:</span>
                                          <strong style={{ color: 'var(--c-gold)' }}>{(p.gold || 0).toLocaleString()}g</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                          <span>Loot Gathered:</span>
                                          <strong style={{ color: '#fff' }}>{totalItems} items</strong>
                                        </div>
                                        {totalItems > 0 && (
                                          <div style={{ fontSize: '0.7rem', display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '6px' }}>
                                            {Object.entries(p.inventory || {}).map(([itemId, qty]) => (
                                              <span key={itemId} style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 4px', borderRadius: '2px', color: '#fff' }}>
                                                {itemId.replace('_', ' ')} x{qty as number}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                      </div>

                                      <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                          onClick={() => handleCollectPerceptor(p.id)}
                                          disabled={(p.gold || 0) === 0 && totalItems === 0}
                                          className="btn btn-secondary"
                                          style={{ flex: 1, padding: '6px', fontSize: '0.75rem', opacity: ((p.gold || 0) === 0 && totalItems === 0) ? 0.5 : 1 }}
                                        >
                                          Collect Loot
                                        </button>
                                        <button
                                          onClick={() => handleRecallPerceptor(p.id)}
                                          className="btn"
                                          style={{ padding: '6px', fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--c-red)' }}
                                        >
                                          Recall
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--c-text-muted)', border: '1px dashed var(--c-border)', borderRadius: '8px', fontSize: '0.85rem' }}>
                                No Tax Collectors deployed. Deploy one in your current zone to start gathering passive loot!
                              </div>
                            )}
                          </div>

                        </div>
                      )}
                    </div>
                  )}

                </div>
              )}

              {activeTab === 'mastery' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '10px' }}>
                  <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                    <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      👑 Skill & Combat Mastery
                    </h2>
                    <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
                      Mastery rewards your dedication! By gathering resources, crafting equipment, or defeating monsters, you gain Mastery XP. Each level (up to 99) grants passive bonuses: <strong style={{ color: '#fff' }}>+0.5% gathering/crafting double yield chance & speed/value</strong>, or <strong style={{ color: '#fff' }}>+0.5% damage & prospecting</strong> against specific monsters.
                    </p>
                  </div>

                  <div className="mastery-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                    {/* FARMING MASTERY */}
                    <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                      <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                        🌾 Farming Mastery
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {GATHER_RESOURCES.map(res => {
                          const mState = mastery[res.id] || { level: 1, xp: 0 };
                          const nextXp = Math.round(40 * Math.pow(mState.level, 1.8));
                          const xpPercent = mState.level >= 99 ? 100 : (mState.xp / nextXp) * 100;
                          const speedBonus = ((mState.level - 1) * 0.5).toFixed(1);
                          return (
                            <div key={res.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                                <span style={{ fontWeight: 'bold', color: '#fff' }}>{res.emoji} {res.name}</span>
                                <span style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>Lvl {mState.level} / 99</span>
                              </div>
                              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                                <div style={{ height: '100%', width: `${xpPercent}%`, background: 'linear-gradient(90deg, #f59e0b, #d97706)', borderRadius: '4px' }} />
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                <span>{mState.level >= 99 ? 'MAX' : `${mState.xp} / ${nextXp} XP`}</span>
                                <span style={{ color: 'var(--c-green)' }}>+{speedBonus}% Speed & Yield</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* COMBAT MASTERY */}
                    <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                      <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                        ⚔️ Combat Mastery
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
                        {Array.from(new Set(MONSTERS.map(m => m.type))).map(mType => {
                          const mState = mastery[mType] || { level: 1, xp: 0 };
                          const nextXp = Math.round(40 * Math.pow(mState.level, 1.8));
                          const xpPercent = mState.level >= 99 ? 100 : (mState.xp / nextXp) * 100;
                          const dmgBonus = ((mState.level - 1) * 0.5).toFixed(1);
                          const readableName = mType.replace('_', ' ').toUpperCase();
                          // Get matching monster template for emoji
                          const mTemplate = MONSTERS.find(m => m.type === mType);
                          const emoji = mTemplate?.avatar || '👹';
                          return (
                            <div key={mType} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                                <span style={{ fontWeight: 'bold', color: '#fff' }}>{emoji} {readableName}</span>
                                <span style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>Lvl {mState.level} / 99</span>
                              </div>
                              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                                <div style={{ height: '100%', width: `${xpPercent}%`, background: 'linear-gradient(90deg, #ef4444, #b91c1c)', borderRadius: '4px' }} />
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                <span>{mState.level >= 99 ? 'MAX' : `${mState.xp} / ${nextXp} XP`}</span>
                                <span style={{ color: 'var(--c-green)' }}>+{dmgBonus}% Dmg & Prospecting</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* CRAFTING MASTERY */}
                    <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                      <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                        🔨 Crafting Mastery
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
                        {RECIPES.filter(r => r.slot !== 'dofus').map(recipe => {
                          const mState = mastery[recipe.id] || { level: 1, xp: 0 };
                          const nextXp = Math.round(40 * Math.pow(mState.level, 1.8));
                          const xpPercent = mState.level >= 99 ? 100 : (mState.xp / nextXp) * 100;
                          const craftBonus = ((mState.level - 1) * 0.5).toFixed(1);
                          return (
                            <div key={recipe.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <ItemIcon slot={recipe.slot} rarity={recipe.rarity} size={24} />
                                  <span style={{ fontWeight: 'bold', color: '#fff' }}>{recipe.name}</span>
                                </div>
                                <span style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>Lvl {mState.level} / 99</span>
                              </div>
                              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                                <div style={{ height: '100%', width: `${xpPercent}%`, background: 'linear-gradient(90deg, #10b981, #059669)', borderRadius: '4px' }} />
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                <span>{mState.level >= 99 ? 'MAX' : `${mState.xp} / ${nextXp} XP`}</span>
                                <span style={{ color: 'var(--c-green)' }}>+{craftBonus}% Yield & Sell Val</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'pets' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '10px' }}>
                  {/* Top Intro Card */}
                  <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          🐾 Companion Pets & Mounts
                        </h2>
                        <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
                          Hatch companion pets or train Dragoturkey mounts to gain powerful level-scaling stat bonuses!
                        </p>
                      </div>

                      {/* Sub-tab Navigation */}
                      <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                        <button
                          onClick={() => setPetsSubTab('pets')}
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            border: 'none',
                            borderRadius: '6px',
                            background: petsSubTab === 'pets' ? 'var(--c-gold)' : 'transparent',
                            color: petsSubTab === 'pets' ? '#000' : 'var(--c-text-muted)',
                            cursor: 'pointer'
                          }}
                        >
                          🐾 Pets & Hatchery
                        </button>
                        <button
                          onClick={() => setPetsSubTab('mounts')}
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            border: 'none',
                            borderRadius: '6px',
                            background: petsSubTab === 'mounts' ? 'var(--c-gold)' : 'transparent',
                            color: petsSubTab === 'mounts' ? '#000' : 'var(--c-text-muted)',
                            cursor: 'pointer'
                          }}
                        >
                          🐴 Stable & Mounts
                        </button>
                      </div>
                    </div>
                  </div>

                  {petsSubTab === 'pets' ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                      {/* LEFT COLUMN: PET SHOP & EGG HATCHERY */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {/* Hatchery Card */}
                        <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                            🐣 Egg Hatchery
                          </h3>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {Object.entries(PET_TEMPLATES).map(([id, template]) => {
                              const count = petEggs[id] || 0;
                              if (count <= 0) return null;
                              return (
                                <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ fontSize: '1.8rem' }}>🥚</span>
                                    <div>
                                      <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}>{template.name} Egg</div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Quantity: {count}</div>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => hatchPetEgg(id)}
                                    disabled={!!pets[id]}
                                    className="btn btn-primary"
                                    style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 'bold' }}
                                  >
                                    {pets[id] ? 'Already Hatched' : '🐣 Hatch'}
                                  </button>
                                </div>
                              );
                            })}
                            {Object.values(petEggs).reduce((a, b) => a + b, 0) === 0 && (
                              <div style={{ color: 'var(--c-text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '16px' }}>
                                You don't have any unhatched eggs. Buy some from the Pet Shop below!
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Pet Shop Card */}
                        <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                            🏪 Pet Shop
                          </h3>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {Object.entries(PET_TEMPLATES).filter(([id]) => id !== 'cawwot').map(([id, template]) => (
                              <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(0,0,0,0.15)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                <div style={{ textAlign: 'left', maxWidth: '70%' }}>
                                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--c-gold)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span>{template.emoji}</span>
                                    <span>{template.name} Egg</span>
                                  </div>
                                  <p style={{ margin: '4px 0 0 0', fontSize: '0.7rem', color: 'var(--c-text-muted)', lineHeight: '1.3' }}>
                                    {template.description}
                                  </p>
                                  <div style={{ fontSize: '0.65rem', color: 'var(--c-green)', marginTop: '4px', fontWeight: 'bold' }}>
                                    Loves: {template.foodName}
                                  </div>
                                </div>
                                <button
                                  onClick={() => buyPetEgg(id)}
                                  disabled={gold < template.eggCost}
                                  className="btn btn-secondary"
                                  style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 'bold', display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}
                                >
                                  <span>Buy Egg</span>
                                  <span style={{ color: 'var(--c-gold)', fontSize: '0.65rem' }}>{template.eggCost}g</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: MY PETS COLLECTION */}
                      <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                          🐾 My Pets Collection
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {Object.values(pets).length > 0 ? (
                            Object.values(pets).map(pet => {
                              const template = PET_TEMPLATES[pet.id];
                              if (!template) return null;
                              const nextXp = Math.round(30 * Math.pow(pet.level, 1.5));
                              const xpPercent = pet.level >= 50 ? 100 : (pet.xp / nextXp) * 100;
                              const foodQty = inventory[template.foodId] || 0;

                              return (
                                <div key={pet.id} style={{ padding: '12px', background: pet.active ? 'rgba(251, 191, 36, 0.04)' : 'rgba(255,255,255,0.01)', border: pet.active ? '1px solid var(--c-gold)' : '1px solid var(--c-border)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <span style={{ fontSize: '2rem' }}>{template.emoji}</span>
                                      <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: pet.active ? 'var(--c-gold)' : '#fff' }}>
                                          {pet.name} {pet.active && '🌟 (Active)'}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Level {pet.level} / 50</div>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => togglePetActive(pet.id)}
                                      className="btn"
                                      style={{
                                        padding: '6px 12px',
                                        fontSize: '0.75rem',
                                        fontWeight: 'bold',
                                        background: pet.active ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                                        color: pet.active ? 'var(--c-red)' : 'var(--c-green)',
                                        border: 'none',
                                        cursor: 'pointer',
                                        borderRadius: '4px'
                                      }}
                                    >
                                      {pet.active ? '💤 Deactivate' : '⚡ Activate'}
                                    </button>
                                  </div>

                                  {/* Progress Bar */}
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                      <div style={{ height: '100%', width: `${xpPercent}%`, background: 'linear-gradient(90deg, #f59e0b, #d97706)', borderRadius: '3px' }} />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>
                                      <span>{pet.level >= 50 ? 'MAX LEVEL' : `${pet.xp} / ${nextXp} XP`}</span>
                                      <span style={{ color: 'var(--c-gold)', fontWeight: 'bold' }}>
                                        Bonus: {template.getBonusText(pet.level)}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Feeding Section */}
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.1)', padding: '6px 10px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.03)', marginTop: '4px' }}>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                      Food: <span style={{ color: '#fff', fontWeight: 'bold' }}>{template.foodName}</span> ({foodQty} owned)
                                    </div>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <button
                                        onClick={() => feedPet(pet.id, 1)}
                                        disabled={foodQty <= 0 || pet.level >= 50}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.7rem',
                                          background: foodQty >= 1 && pet.level < 50 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                          color: foodQty >= 1 && pet.level < 50 ? '#000' : 'var(--c-text-muted)',
                                          border: 'none',
                                          fontWeight: 'bold',
                                          borderRadius: '4px',
                                          cursor: foodQty >= 1 && pet.level < 50 ? 'pointer' : 'default'
                                        }}
                                        title="Feed 1 food"
                                      >
                                        Feed 1
                                      </button>
                                      <button
                                        onClick={() => feedPet(pet.id, 10)}
                                        disabled={foodQty < 10 || pet.level >= 50}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.7rem',
                                          background: foodQty >= 10 && pet.level < 50 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                          color: foodQty >= 10 && pet.level < 50 ? '#000' : 'var(--c-text-muted)',
                                          border: 'none',
                                          fontWeight: 'bold',
                                          borderRadius: '4px',
                                          cursor: foodQty >= 10 && pet.level < 50 ? 'pointer' : 'default'
                                        }}
                                        title="Feed 10 food"
                                      >
                                        Feed 10
                                      </button>
                                      <button
                                        onClick={() => feedPet(pet.id, foodQty)}
                                        disabled={foodQty <= 0 || pet.level >= 50}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.7rem',
                                          background: foodQty > 0 && pet.level < 50 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255,255,255,0.05)',
                                          color: foodQty > 0 && pet.level < 50 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                          border: foodQty > 0 && pet.level < 50 ? '1px solid var(--c-gold)' : 'none',
                                          fontWeight: 'bold',
                                          borderRadius: '4px',
                                          cursor: foodQty > 0 && pet.level < 50 ? 'pointer' : 'default'
                                        }}
                                        title="Feed all owned food"
                                      >
                                        Feed Max
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                              🐣 You do not own any pets yet. Purchase eggs from the shop on the left and hatch them!
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                      {/* LEFT COLUMN: MOUNT SHOP */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                            🏪 Dragoturkey Dealer
                          </h3>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[
                              { id: 'golden_dragoturkey', name: 'Golden Dragoturkey', price: 3000, reqLvl: 60, statsDesc: '+2 HP/lvl, +0.8 Wisdom/lvl', emoji: '🐴', color: '#fbbf24' },
                              { id: 'crimson_dragoturkey', name: 'Crimson Dragoturkey', price: 3000, reqLvl: 60, statsDesc: '+2 HP/lvl, +0.8 Strength/lvl', emoji: '🐴', color: '#ef4444' },
                              { id: 'ebony_dragoturkey', name: 'Ebony Dragoturkey', price: 3000, reqLvl: 60, statsDesc: '+2 HP/lvl, +0.8 Agility/lvl', emoji: '🐴', color: '#a855f7' },
                              { id: 'plum_dragoturkey', name: 'Plum Dragoturkey', price: 6000, reqLvl: 80, statsDesc: '+2 HP/lvl, +0.3 Dmg/lvl, +1 Range', emoji: '🐴', color: '#ec4899' },
                            ].map(item => {
                              const isLevelMet = level >= item.reqLvl;
                              const canBuy = gold >= item.price && isLevelMet;
                              return (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(0,0,0,0.15)', borderRadius: '6px', border: '1px solid var(--c-border)' }}>
                                  <div style={{ textAlign: 'left', maxWidth: '70%' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: item.color, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <span>{item.emoji}</span>
                                      <span>{item.name}</span>
                                    </div>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '0.7rem', color: 'var(--c-text-muted)', lineHeight: '1.3' }}>
                                      Requires Level {item.reqLvl} to mount.
                                    </p>
                                    <div style={{ fontSize: '0.7rem', color: '#10b981', marginTop: '4px', fontWeight: 'bold' }}>
                                      {item.statsDesc}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => buyDragoturkey(item.id)}
                                    disabled={!canBuy}
                                    style={{
                                      padding: '6px 12px',
                                      fontSize: '0.75rem',
                                      fontWeight: 'bold',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '2px',
                                      alignItems: 'center',
                                      background: canBuy ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                      color: canBuy ? '#000' : 'var(--c-text-muted)',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: canBuy ? 'pointer' : 'not-allowed'
                                    }}
                                  >
                                    <span>Purchase</span>
                                    <span style={{ fontSize: '0.65rem' }}>{item.price}g</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: STABLE (OWNED MOUNTS) */}
                      <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                          🐴 My Stable
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {Object.keys(mounts).length > 0 ? (
                            Object.entries(mounts).map(([key, mount]) => {
                              const isEquipped = equippedMount === key;
                              const nextXp = Math.round(200 * Math.pow(mount.level, 1.8));
                              const xpPercent = mount.level >= 100 ? 100 : (mount.xp / nextXp) * 100;

                              // Check food quantities
                              const wheatQty = inventory['wheat'] || 0;
                              const fishQty = inventory['fish'] || 0;

                              // Mount details color
                              const mountColor = mount.id.includes('golden') ? '#fbbf24' :
                                mount.id.includes('crimson') ? '#ef4444' :
                                  mount.id.includes('ebony') ? '#a855f7' : '#ec4899';

                              return (
                                <div key={key} style={{ padding: '12px', background: isEquipped ? 'rgba(251, 191, 36, 0.04)' : 'rgba(255,255,255,0.01)', border: isEquipped ? '1px solid var(--c-gold)' : '1px solid var(--c-border)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <span style={{ fontSize: '2rem' }}>🐴</span>
                                      <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: isEquipped ? 'var(--c-gold)' : '#fff' }}>
                                          {mount.name} {isEquipped && '🌟 (Mounted)'}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Level {mount.level} / 100</div>
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      {isEquipped ? (
                                        <button
                                          onClick={unequipMount}
                                          style={{ padding: '4px 8px', fontSize: '0.7rem', fontWeight: 'bold', background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                          Dismount
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => equipMount(key)}
                                          style={{ padding: '4px 8px', fontSize: '0.7rem', fontWeight: 'bold', background: 'var(--c-gold)', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                          Mount
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Stats details */}
                                  <div style={{ fontSize: '0.75rem', background: 'rgba(0,0,0,0.2)', padding: '6px 10px', borderRadius: '4px' }}>
                                    <strong style={{ color: mountColor }}>Stat Bonuses:</strong>{' '}
                                    {mount.energy === 0 ? (
                                      <span style={{ color: 'var(--c-red)' }}>Deactivated (0 Energy!)</span>
                                    ) : (
                                      <span>
                                        +{mount.level * 2} HP
                                        {mount.id === 'golden_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Wisdom`}
                                        {mount.id === 'crimson_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Strength`}
                                        {mount.id === 'ebony_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Agility`}
                                        {mount.id === 'plum_dragoturkey' && `, +${Math.floor(mount.level * 0.3)} Damage, +1 Range`}
                                      </span>
                                    )}
                                  </div>

                                  {/* Energy Bar */}
                                  <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '2px' }}>
                                      <span>Energy:</span>
                                      <span style={{ fontWeight: 'bold', color: mount.energy > 200 ? 'var(--c-green)' : 'var(--c-red)' }}>
                                        {mount.energy} / 1000
                                      </span>
                                    </div>
                                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                      <div style={{ width: `${(mount.energy / 1000) * 100}%`, height: '100%', background: mount.energy > 500 ? 'var(--c-green)' : mount.energy > 200 ? '#f59e0b' : 'var(--c-red)', transition: 'width 0.3s ease' }} />
                                    </div>
                                  </div>

                                  {/* XP Bar */}
                                  {mount.level < 100 && (
                                    <div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '2px' }}>
                                        <span>Training Progress (Earns 20% Combat XP):</span>
                                        <span>{mount.xp} / {nextXp} XP</span>
                                      </div>
                                      <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                        <div style={{ width: `${xpPercent}%`, height: '100%', background: '#a855f7', transition: 'width 0.3s ease' }} />
                                      </div>
                                    </div>
                                  )}

                                  {/* Feed Controls */}
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', marginTop: '4px' }}>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                      Feed with: Wheat ({wheatQty}) | Fish ({fishQty})
                                    </span>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <button
                                        onClick={() => feedMount(key, 'wheat')}
                                        disabled={wheatQty <= 0 || mount.energy >= 1000}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.7rem',
                                          background: wheatQty > 0 && mount.energy < 1000 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255,255,255,0.05)',
                                          color: wheatQty > 0 && mount.energy < 1000 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: wheatQty > 0 && mount.energy < 1000 ? 'pointer' : 'default'
                                        }}
                                      >
                                        🌾 Feed Wheat
                                      </button>
                                      <button
                                        onClick={() => feedMount(key, 'fish')}
                                        disabled={fishQty <= 0 || mount.energy >= 1000}
                                        style={{
                                          padding: '4px 8px',
                                          fontSize: '0.7rem',
                                          background: fishQty > 0 && mount.energy < 1000 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255,255,255,0.05)',
                                          color: fishQty > 0 && mount.energy < 1000 ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: fishQty > 0 && mount.energy < 1000 ? 'pointer' : 'default'
                                        }}
                                      >
                                        🐟 Feed Fish
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                              🐴 Your Stable is currently empty. Purchase a mount from the Dragoturkey Dealer on the left!
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'achievements' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '10px' }}>
                  {/* Top Header Card */}
                  <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                    <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', color: 'var(--c-gold)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      🏆 Succès & Titres
                    </h2>
                    <p style={{ margin: '0', fontSize: '0.85rem', color: 'var(--c-text-muted)', lineHeight: '1.5' }}>
                      Unlock legendary achievements throughout your journey in Astrub. Each success grants gold, XP, and exclusive equippable titles with unique stat bonuses!
                    </p>
                  </div>

                  {/* Title Manager Widget */}
                  <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                      🎖️ Title Manager
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)' }}>
                        Current Title: <strong style={{ color: activeTitle ? 'var(--c-gold)' : '#fff' }}>{activeTitle ? `« ${TITLES_DATABASE[activeTitle]?.name} »` : 'None'}</strong>
                        {activeTitle && <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', marginLeft: '8px' }}>({TITLES_DATABASE[activeTitle]?.bonusText})</span>}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%', marginTop: '8px' }}>
                        <button
                          onClick={() => equipTitle(null)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 'bold', border: !activeTitle ? '1px solid var(--c-gold)' : 'none' }}
                        >
                          Clear Title
                        </button>
                        {Object.values(TITLES_DATABASE).map(t => {
                          const isUnlocked = completedAchievements.some(id => {
                            const ach = ACHIEVEMENTS_DATABASE.find(a => a.id === id);
                            return ach?.titleReward === t.id;
                          });
                          if (!isUnlocked) return null;
                          const isEquipped = activeTitle === t.id;
                          return (
                            <button
                              key={t.id}
                              onClick={() => equipTitle(t.id)}
                              className="btn"
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                background: isEquipped ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255,255,255,0.05)',
                                color: isEquipped ? 'var(--c-gold)' : '#fff',
                                border: isEquipped ? '1px solid var(--c-gold)' : '1px solid rgba(255,255,255,0.1)'
                              }}
                            >
                              <span>« {t.name} »</span>
                              <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', marginLeft: '6px' }}>({t.bonusText})</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Achievements Grid */}
                  <div className="glass-panel" style={{ padding: '16px', textAlign: 'left' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', borderBottom: '1px solid var(--c-border)', paddingBottom: '8px' }}>
                      ⭐ Achievements List
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                      {ACHIEVEMENTS_DATABASE.map(ach => {
                        const progress = ach.checkProgress(achievementStats, level, mastery, pets, completedQuests);
                        const isCompleted = progress >= ach.targetCount;
                        const isClaimed = completedAchievements.includes(ach.id);
                        const percent = Math.min(100, (progress / ach.targetCount) * 100);

                        return (
                          <div
                            key={ach.id}
                            style={{
                              padding: '12px',
                              background: isClaimed ? 'rgba(34, 197, 94, 0.02)' : 'rgba(255,255,255,0.01)',
                              border: isClaimed ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid var(--c-border)',
                              borderRadius: '8px',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: '10px'
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '8px' }}>
                                <h4 style={{ fontWeight: 'bold', fontSize: '0.85rem', margin: '0', color: isClaimed ? 'var(--c-green)' : '#fff' }}>
                                  {ach.name}
                                </h4>
                                <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', color: 'var(--c-text-muted)' }}>
                                  {ach.category}
                                </span>
                              </div>
                              <p style={{ margin: '6px 0 10px 0', fontSize: '0.75rem', color: 'var(--c-text-muted)', lineHeight: '1.4' }}>
                                {ach.description}
                              </p>

                              {/* Progress bar */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
                                <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', width: `${percent}%`, background: isClaimed ? '#22c55e' : 'var(--c-gold)', borderRadius: '3px' }} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>
                                  <span>Progress: {progress} / {ach.targetCount}</span>
                                </div>
                              </div>
                            </div>

                            {/* Rewards and Buttons */}
                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>Rewards:</span>
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>+{ach.goldReward}g</span>
                                  <span style={{ fontSize: '0.7rem', color: '#c084fc', fontWeight: 'bold' }}>+{ach.xpReward} XP</span>
                                  {ach.titleReward && (
                                    <span style={{ fontSize: '0.65rem', color: 'cyan', fontWeight: 'bold' }}>[Title]</span>
                                  )}
                                </div>
                              </div>

                              {isClaimed ? (
                                <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  ✓ Claimed
                                </span>
                              ) : isCompleted ? (
                                <button
                                  onClick={() => claimAchievementReward(ach)}
                                  className="btn"
                                  style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 'bold', background: 'var(--c-green)', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                >
                                  🎁 Claim
                                </button>
                              ) : (
                                <button
                                  disabled
                                  style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 'bold', background: 'rgba(255,255,255,0.05)', color: 'var(--c-text-muted)', border: 'none', borderRadius: '4px' }}
                                >
                                  Locked
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'quests' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>

                  {/* Quests Sub-Tab Switcher */}
                  <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--c-border)', paddingBottom: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setQuestsSubTab('campaign')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'campaign' ? 'linear-gradient(135deg, var(--c-gold), #b45309)' : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'campaign' ? '1px solid var(--c-gold)' : '1px solid rgba(255,255,255,0.1)',
                        color: questsSubTab === 'campaign' ? '#000' : '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      📜 Campaign Quests
                    </button>
                    <button
                      onClick={() => setQuestsSubTab('bounty')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'bounty' ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'bounty' ? '1px solid rgba(239,68,68,0.5)' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      ☠️ Bounty Board
                    </button>
                    <button
                      onClick={() => setQuestsSubTab('alignment')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'alignment'
                          ? (alignment === 'bonta'
                            ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
                            : alignment === 'brakmar'
                              ? 'linear-gradient(135deg, #ef4444, #991b1b)'
                              : 'linear-gradient(135deg, #10b981, #047857)')
                          : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'alignment'
                          ? (alignment === 'bonta'
                            ? '1px solid #60a5fa'
                            : alignment === 'brakmar'
                              ? '1px solid #f87171'
                              : '1px solid #34d399')
                          : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🛡️ Alignment Order
                    </button>
                    <button
                      onClick={() => setQuestsSubTab('treasureHunt')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'treasureHunt' ? 'linear-gradient(135deg, #a855f7, #6b21a8)' : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'treasureHunt' ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🗺️ Treasure Hunt
                    </button>
                  </div>

                  {questsSubTab === 'campaign' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {/* Campaign Header banner */}
                      <div className="glass-panel" style={{
                        padding: '24px',
                        textAlign: 'left',
                        background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.05), rgba(168, 85, 247, 0.03))',
                        border: '1px solid var(--c-gold)',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px'
                      }}>
                        <div>
                          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            📜 Dofus Campaign & Quests
                          </h2>
                          <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                            Visit famous NPCs in Astrub, accept their challenges, and prove your dedication to earn rare items, kamas, and experience.
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem' }}>
                          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                            <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Active Quests</span>
                            <strong style={{ color: '#fff', fontSize: '1.2rem' }}>{Object.keys(activeQuests).length}</strong>
                          </div>
                          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                            <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Completed</span>
                            <strong style={{ color: 'var(--c-green)', fontSize: '1.2rem' }}>{completedQuests.length}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Quests Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                        {QUESTS_DATABASE.map(quest => {
                          const isActive = !!activeQuests[quest.id];
                          const isCompleted = completedQuests.includes(quest.id);

                          // Calculate progress
                          let objectivesMetCount = 0;
                          const activeProg = activeQuests[quest.id] || [];

                          const renderedObjectives = quest.objectives.map((obj, idx) => {
                            let current = 0;
                            if (obj.type === 'defeat') {
                              current = activeProg[idx] || 0;
                            } else if (obj.type === 'gather') {
                              current = inventory[obj.target] || 0;
                            } else if (obj.type === 'level') {
                              current = level;
                            }

                            const met = current >= obj.qtyRequired;
                            if (met) objectivesMetCount++;

                            const displayTarget = obj.target.replace('_', ' ');

                            return (
                              <div key={idx} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: '0.8rem',
                                padding: '6px 8px',
                                background: met ? 'rgba(34, 197, 94, 0.05)' : 'rgba(0, 0, 0, 0.2)',
                                borderRadius: '4px',
                                borderLeft: met ? '3px solid var(--c-green)' : '3px solid rgba(255,255,255,0.1)',
                                color: met ? '#fff' : 'var(--c-text-muted)'
                              }}>
                                <span style={{ textTransform: 'capitalize' }}>
                                  {obj.type === 'defeat' ? `Defeat ${displayTarget}` : obj.type === 'gather' ? `Gather ${displayTarget}` : `Reach level ${obj.qtyRequired}`}
                                </span>
                                <span>{Math.min(current, obj.qtyRequired)} / {obj.qtyRequired}</span>
                              </div>
                            );
                          });

                          const allObjectivesMet = objectivesMetCount === quest.objectives.length;

                          return (
                            <div key={quest.id} className="glass-panel" style={{
                              padding: '20px',
                              background: isCompleted ? 'rgba(34,197,94,0.02)' : 'rgba(0,0,0,0.3)',
                              border: isCompleted ? '1px solid rgba(34,197,94,0.2)' : '1px solid var(--c-border)',
                              borderRadius: '8px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: 'bold', color: isCompleted ? 'var(--c-green)' : 'var(--c-gold)' }}>
                                  {quest.title}
                                </h3>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Min Lvl {quest.minLevel}</span>
                              </div>

                              <p style={{ margin: '0', fontSize: '0.8rem', color: 'var(--c-text-muted)', lineHeight: '1.4' }}>
                                {quest.description}
                              </p>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {renderedObjectives}
                              </div>

                              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block' }}>Quest Rewards:</span>
                                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                                    {(quest.rewards.gold || 0) > 0 && <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>+{(quest.rewards.gold || 0)}g</span>}
                                    {(quest.rewards.xp || 0) > 0 && <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#c084fc' }}>+{(quest.rewards.xp || 0)} XP</span>}
                                    {Object.entries(quest.rewards.items || {}).map(([iKey, qty]) => (
                                      <span key={iKey} style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'cyan' }}>
                                        +{Number(qty)} {iKey.replace('_', ' ')}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  {isCompleted ? (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', fontWeight: 'bold' }}>✓ Completed</span>
                                  ) : isActive ? (
                                    allObjectivesMet ? (
                                      <button
                                        onClick={() => claimQuestReward(quest.id)}
                                        className="btn"
                                        style={{
                                          padding: '8px 16px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          background: 'var(--c-green)',
                                          color: '#000',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: 'pointer',
                                          boxShadow: '0 0 10px rgba(34, 197, 94, 0.4)'
                                        }}
                                      >
                                        Claim Reward 🎁
                                      </button>
                                    ) : (
                                      <button
                                        disabled
                                        style={{
                                          padding: '8px 16px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          background: 'rgba(255,255,255,0.05)',
                                          color: 'var(--c-text-muted)',
                                          border: 'none',
                                          borderRadius: '4px'
                                        }}
                                      >
                                        In Progress
                                      </button>
                                    )
                                  ) : level >= quest.minLevel ? (
                                    <button
                                      onClick={() => acceptQuest(quest.id)}
                                      className="btn btn-primary"
                                      style={{
                                        padding: '8px 16px',
                                        fontSize: '0.75rem',
                                        fontWeight: 'bold'
                                      }}
                                    >
                                      Accept Quest 📜
                                    </button>
                                  ) : (
                                    <button
                                      disabled
                                      style={{
                                        padding: '8px 16px',
                                        fontSize: '0.75rem',
                                        fontWeight: 'bold',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'var(--c-text-muted)',
                                        border: 'none',
                                        borderRadius: '4px'
                                      }}
                                    >
                                      Lvl {quest.minLevel} Required
                                    </button>
                                  )}
                                </div>
                              </div>

                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {questsSubTab === 'bounty' && (
                    <div className="glass-panel" style={{
                      padding: '24px',
                      background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(0, 0, 0, 0.3))',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '12px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#ef4444', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            ☠️ Bounty Board
                          </h2>
                          <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                            Outlaws with bounties on their heads. Hunt them for massive kamas and XP rewards.
                          </p>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' }}>
                          <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Bounties Claimed</span>
                          <strong style={{ color: '#ef4444', fontSize: '1.2rem' }}>{completedBounties.length} / {BOUNTIES_DATABASE.length}</strong>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                        {BOUNTIES_DATABASE.map(bounty => {
                          const isClaimed = completedBounties.includes(bounty.id);
                          const canHunt = level >= bounty.level;

                          return (
                            <div key={bounty.id} className="glass-panel" style={{
                              padding: '20px',
                              background: isClaimed ? 'rgba(34, 197, 94, 0.02)' : 'rgba(0,0,0,0.4)',
                              border: isClaimed ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid rgba(255, 255, 255, 0.08)',
                              borderRadius: '8px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px'
                            }}>
                              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <span style={{ fontSize: '2.5rem', filter: isClaimed ? 'grayscale(1) opacity(0.5)' : 'none' }}>{bounty.emoji}</span>
                                <div>
                                  <div style={{ fontWeight: 'bold', fontSize: '1rem', color: isClaimed ? 'var(--c-text-muted)' : '#fff' }}>
                                    {isClaimed && <span style={{ textDecoration: 'line-through' }}>{bounty.name}</span>}
                                    {!isClaimed && bounty.name}
                                  </div>
                                  <div style={{ fontSize: '0.7rem', color: canHunt ? '#ef4444' : 'var(--c-text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                    {isClaimed ? '✓ Bounty Claimed' : `Min Level ${bounty.level} • ${bounty.location}`}
                                  </div>
                                </div>
                                {!isClaimed && (
                                  <div style={{
                                    marginLeft: 'auto',
                                    background: 'rgba(239,68,68,0.15)',
                                    border: '1px solid rgba(239,68,68,0.3)',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '0.65rem',
                                    fontWeight: 'bold',
                                    color: '#fca5a5',
                                    textTransform: 'uppercase'
                                  }}>WANTED</div>
                                )}
                              </div>

                              <p style={{ margin: '0', fontSize: '0.77rem', color: 'rgba(255,255,255,0.6)', lineHeight: '1.4', fontStyle: 'italic' }}>
                                "{bounty.description}"
                              </p>

                              {/* Combat Stats */}
                              {!isClaimed && (
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                  <span style={{ fontSize: '0.72rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', padding: '2px 8px', borderRadius: '4px', color: '#fca5a5' }}>
                                    ❤️ {bounty.hp} HP
                                  </span>
                                  <span style={{ fontSize: '0.72rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', padding: '2px 8px', borderRadius: '4px', color: '#fca5a5' }}>
                                    ⚔️ {bounty.damage} Dmg
                                  </span>
                                </div>
                              )}

                              {/* Rewards & Button */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px', marginTop: 'auto', gap: '8px' }}>
                                <div>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block', marginBottom: '3px' }}>Bounty Reward:</span>
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>+{bounty.goldReward}g</span>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#c084fc' }}>+{bounty.xpReward} XP</span>
                                  </div>
                                </div>
                                {isClaimed ? (
                                  <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', fontWeight: 'bold' }}>✓ Collected</span>
                                ) : canHunt ? (
                                  <button
                                    onClick={() => claimBounty(bounty.id)}
                                    style={{
                                      padding: '8px 14px',
                                      fontSize: '0.75rem',
                                      fontWeight: 'bold',
                                      background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                                      color: '#fff',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer',
                                      boxShadow: '0 0 12px rgba(239,68,68,0.35)',
                                      transition: 'all 0.2s'
                                    }}
                                  >
                                    Hunt ☠️
                                  </button>
                                ) : (
                                  <button disabled style={{
                                    padding: '8px 14px',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'var(--c-text-muted)',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'not-allowed'
                                  }}>
                                    Lvl {bounty.level} Req
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {questsSubTab === 'alignment' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {alignment === 'neutral' ? (
                        <div className="glass-panel" style={{
                          padding: '30px',
                          textAlign: 'center',
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(255,255,255,0.05))',
                          border: '1px solid var(--c-border)',
                          borderRadius: '12px'
                        }}>
                          <span style={{ fontSize: '3rem' }}>🛡️</span>
                          <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff', margin: '15px 0 10px 0' }}>Choose Your Allegiance</h3>
                          <p style={{ maxWidth: '600px', margin: '0 auto 24px auto', color: 'var(--c-text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                            The World of Twelve is torn between two major rival cities: <strong>Bonta</strong>, the city of light and order, and <strong>Brakmar</strong>, the city of darkness and chaos. Pledging your allegiance allows you to rise through the ranks, complete daily orders, and gain unique alignment titles.
                          </p>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginTop: '20px' }}>
                            {/* Bonta Option */}
                            <div className="glass-panel" style={{
                              padding: '24px',
                              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(0, 0, 0, 0.4))',
                              border: '1px solid rgba(59, 130, 246, 0.3)',
                              borderRadius: '12px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '12px'
                            }}>
                              <span style={{ fontSize: '2.5rem' }}>🕊️</span>
                              <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#60a5fa', margin: '0' }}>The City of Bonta</h4>
                              <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', textAlign: 'center', margin: '0', lineHeight: '1.4' }}>
                                A bastion of justice, honor, and light. Bontarians strive to protect the weak and uphold the laws of the gods.
                              </p>
                              <button
                                onClick={() => joinFaction('bonta')}
                                className="btn"
                                style={{
                                  marginTop: 'auto',
                                  padding: '10px 20px',
                                  background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
                                }}
                              >
                                Join Bonta 🕊️
                              </button>
                            </div>

                            {/* Brakmar Option */}
                            <div className="glass-panel" style={{
                              padding: '24px',
                              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(0, 0, 0, 0.4))',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '12px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '12px'
                            }}>
                              <span style={{ fontSize: '2.5rem' }}>👹</span>
                              <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f87171', margin: '0' }}>The City of Brakmar</h4>
                              <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', textAlign: 'center', margin: '0', lineHeight: '1.4' }}>
                                A stronghold of power, ambition, and darkness. Brakmarians believe that only the strong deserve to rule.
                              </p>
                              <button
                                onClick={() => joinFaction('brakmar')}
                                className="btn"
                                style={{
                                  marginTop: 'auto',
                                  padding: '10px 20px',
                                  background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)'
                                }}
                              >
                                Join Brakmar 👹
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Faction Header Card */}
                          <div className="glass-panel" style={{
                            padding: '24px',
                            background: alignment === 'bonta'
                              ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(0, 0, 0, 0.4))'
                              : 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(0, 0, 0, 0.4))',
                            border: alignment === 'bonta' ? '1px solid #3b82f6' : '1px solid #ef4444',
                            borderRadius: '12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '20px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <span style={{ fontSize: '3rem' }}>{alignment === 'bonta' ? '🕊️' : '👹'}</span>
                              <div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: alignment === 'bonta' ? '#60a5fa' : '#f87171', margin: '0 0 4px 0', textTransform: 'uppercase' }}>
                                  Alignment: {alignment === 'bonta' ? 'Bontarian Guard' : 'Brakmarian Legion'}
                                </h3>
                                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff' }}>
                                  {ALIGNMENT_RANKS.find(r => r.level === alignmentLevel)?.[alignment === 'bonta' ? 'bontaTitle' : 'brakmarTitle']}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                  Rank Level {alignmentLevel} / 10
                                </div>
                              </div>
                            </div>

                            {/* Rank progress bar */}
                            {alignmentLevel < 10 && (
                              <div style={{ flex: '1', minWidth: '200px', maxWidth: '300px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                                  <span style={{ color: 'var(--c-text-muted)' }}>Alignment Rank XP</span>
                                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{alignmentXp} / {ALIGNMENT_RANKS.find(r => r.level === alignmentLevel)?.xpNeeded} XP</span>
                                </div>
                                <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.4)', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                  <div style={{
                                    height: '100%',
                                    width: `${Math.min(100, (alignmentXp / (ALIGNMENT_RANKS.find(r => r.level === alignmentLevel)?.xpNeeded || 1)) * 100)}%`,
                                    background: alignment === 'bonta' ? '#3b82f6' : '#ef4444',
                                    borderRadius: '4px'
                                  }} />
                                </div>
                              </div>
                            )}

                            <button
                              onClick={abandonFaction}
                              style={{
                                padding: '8px 14px',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                color: '#f87171',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                              }}
                            >
                              Abandon City ⚠️
                            </button>
                          </div>

                          {/* Daily Alignment Order Panel */}
                          <div className="glass-panel" style={{
                            padding: '24px',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.01), rgba(255,255,255,0.03))',
                            border: '1px solid var(--c-border)',
                            borderRadius: '12px'
                          }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              🛡️ Faction Daily Order
                            </h3>
                            <p style={{ margin: '0 0 20px 0', color: 'var(--c-text-muted)', fontSize: '0.82rem', lineHeight: '1.5' }}>
                              Your faction commanders issue one order per day. Fulfill this order to gain alignment experience and increase your military rank.
                            </p>

                            {!alignmentDailyOrder ? (
                              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                                <p style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginBottom: '16px' }}>No order currently active for today.</p>
                                <button
                                  onClick={handleRequestDailyOrder}
                                  className="btn btn-primary"
                                  style={{ padding: '10px 20px', fontSize: '0.85rem', fontWeight: 'bold' }}
                                >
                                  Request Daily Order 📜
                                </button>
                              </div>
                            ) : (alignmentDailyOrder.completed || (alignmentDailyOrder as any).quantityDone >= alignmentDailyOrder.quantityNeeded && (alignmentDailyOrder as any).completed) ? (
                              <div style={{ textAlign: 'center', padding: '24px 0', border: '1px dashed var(--c-green)', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.02)' }}>
                                <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>✓</span>
                                <h4 style={{ color: 'var(--c-green)', fontWeight: 'bold', fontSize: '1rem', margin: '0 0 4px 0' }}>Daily Order Completed!</h4>
                                <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', margin: '0' }}>You have completed your orders for today. Come back tomorrow for more tasks!</p>
                              </div>
                            ) : (
                              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Current Objective:</span>
                                    <strong style={{ fontSize: '1.05rem', color: '#fff' }}>
                                      {alignmentDailyOrder.targetType === 'gather' ? '🌾 Harvest' : '⚔️ Defeat'} {alignmentDailyOrder.quantityNeeded}x {alignmentDailyOrder.targetName}
                                    </strong>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Progress:</span>
                                    <strong style={{ fontSize: '1.15rem', color: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? 'var(--c-green)' : 'var(--c-gold)' }}>
                                      {alignmentDailyOrder.quantityDone} / {alignmentDailyOrder.quantityNeeded}
                                    </strong>
                                  </div>
                                </div>

                                <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{
                                    height: '100%',
                                    width: `${Math.min(100, (alignmentDailyOrder.quantityDone / alignmentDailyOrder.quantityNeeded) * 100)}%`,
                                    background: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? '#22c55e' : 'var(--c-gold)',
                                    borderRadius: '3px'
                                  }} />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', marginTop: '4px' }}>
                                  <div>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block' }}>Estimated Rewards:</span>
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '2px' }}>
                                      <span style={{ fontSize: '0.78rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>+{alignmentDailyOrder.rewardGold}g</span>
                                      <span style={{ fontSize: '0.78rem', color: '#c084fc', fontWeight: 'bold' }}>+{alignmentDailyOrder.rewardXp} XP</span>
                                      <span style={{ fontSize: '0.78rem', color: alignment === 'bonta' ? '#60a5fa' : '#f87171', fontWeight: 'bold' }}>+{35 + alignmentLevel * 5} Rank XP</span>
                                    </div>
                                  </div>

                                  <button
                                    onClick={handleCompleteDailyOrder}
                                    disabled={alignmentDailyOrder.quantityDone < alignmentDailyOrder.quantityNeeded}
                                    style={{
                                      padding: '8px 16px',
                                      fontSize: '0.8rem',
                                      fontWeight: 'bold',
                                      background: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded
                                        ? 'linear-gradient(135deg, #22c55e, #15803d)'
                                        : 'rgba(255,255,255,0.05)',
                                      color: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? '#000' : 'var(--c-text-muted)',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? 'pointer' : 'not-allowed',
                                      boxShadow: alignmentDailyOrder.quantityDone >= alignmentDailyOrder.quantityNeeded ? '0 0 12px rgba(34,197,94,0.35)' : 'none'
                                    }}
                                  >
                                    Complete Order 🎁
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Faction Conquest / Prism Wars Panel */}
                          <div className="glass-panel" style={{
                            padding: '24px',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.01), rgba(255,255,255,0.03))',
                            border: '1px solid var(--c-border)',
                            borderRadius: '12px',
                            marginTop: '20px'
                          }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              ⚔️ Territory Faction Conquest
                            </h3>
                            <p style={{ margin: '0 0 20px 0', color: 'var(--c-text-muted)', fontSize: '0.82rem', lineHeight: '1.5' }}>
                              Secure strategic zones across the World of Twelve. Defeating monsters or gathering materials in these zones shifts control to your faction. Controlling a zone grants permanent passive bonuses when active in that zone!
                            </p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                              {Object.keys(zoneControl).map(zoneId => {
                                const bontaVal = zoneControl[zoneId] || 50;
                                const brakmarVal = 100 - bontaVal;
                                const activeZoneControlled = (alignment === 'bonta' && bontaVal > 50) || (alignment === 'brakmar' && bontaVal < 50);

                                // Map zoneId to local description & level
                                const zoneMetadata: Record<string, { level: number; bonus: string }> = {
                                  'astrub_fields': { level: 1, bonus: '+15% Crop/Fish Yield' },
                                  'astrub_forest': { level: 15, bonus: '+15% Gathering double yield' },
                                  'astrub_mines': { level: 30, bonus: '+15% Ore Mining count' },
                                  'jelly_peninsula': { level: 50, bonus: '+15% Prospecting Charm drop rates' },
                                  'frozen_peaks': { level: 75, bonus: '+15% Combat Experience XP' },
                                };
                                const meta = zoneMetadata[zoneId] || { level: 1, bonus: 'No bonus' };

                                return (
                                  <div key={zoneId} style={{
                                    background: 'rgba(0,0,0,0.2)',
                                    border: activeZoneControlled ? `1px solid ${alignment === 'bonta' ? '#3b82f6' : '#ef4444'}` : '1px solid rgba(255,255,255,0.05)',
                                    padding: '16px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '12px'
                                  }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                      <div>
                                        <h4 style={{ margin: '0', fontSize: '0.9rem', color: '#fff', fontWeight: 'bold', textTransform: 'capitalize' }}>
                                          {zoneId.replace('_', ' ')}
                                        </h4>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                          Min Level {meta.level} • <strong style={{ color: activeZoneControlled ? 'var(--c-green)' : 'var(--c-text-muted)' }}>Bonus: {meta.bonus}</strong>
                                        </span>
                                      </div>

                                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: 'bold' }}>🕊️ Bonta {Math.round(bontaVal)}%</span>
                                        <span style={{ fontSize: '0.72rem', color: '#f87171', fontWeight: 'bold' }}>👹 Brakmar {Math.round(brakmarVal)}%</span>
                                      </div>
                                    </div>

                                    {/* Slider representing control */}
                                    <div style={{ width: '100%', height: '8px', background: '#ef4444', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                                      <div style={{ width: `${bontaVal}%`, background: '#3b82f6', height: '100%' }} />
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                                      <span style={{ fontSize: '0.72rem', color: activeZoneControlled ? 'var(--c-green)' : 'var(--c-text-muted)' }}>
                                        {activeZoneControlled ? '✅ Controlled (Buff Active)' : '❌ Contested / Guarded'}
                                      </span>

                                      <button
                                        onClick={() => handleAttackPrism(zoneId)}
                                        style={{
                                          padding: '6px 12px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          background: 'rgba(255,255,255,0.05)',
                                          border: '1px solid rgba(255,255,255,0.1)',
                                          color: '#fff',
                                          borderRadius: '4px',
                                          cursor: 'pointer',
                                          transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                                      >
                                        Attack Prism ⚔️
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Treasure Hunt Tab Content */}
                  {questsSubTab === 'treasureHunt' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {/* Header */}
                      <div className="glass-panel" style={{
                        padding: '24px',
                        background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(0, 0, 0, 0.4))',
                        border: '1px solid #c084fc',
                        borderRadius: '12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px'
                      }}>
                        <div>
                          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#c084fc', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            🗺️ Treasure Hunts & Rose Shop
                          </h2>
                          <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                            Follow mysterious clues to find hidden chests. Defeat the chest to obtain Roses of the Sands and open chests for rare scrolls and materials.
                          </p>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid #c084fc' }}>
                          <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Roses of the Sands</span>
                          <strong style={{ color: '#e9d5ff', fontSize: '1.2rem' }}>🌹 {rosesOfSands}</strong>
                        </div>
                      </div>

                      {/* Treasure Hunt Result Banner */}
                      {treasureHuntResult && (
                        <div className="glass-panel" style={{
                          padding: '20px',
                          background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(251, 191, 36, 0.1))',
                          border: '1px solid #fbbf24',
                          borderRadius: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px',
                          boxShadow: '0 0 20px rgba(251, 191, 36, 0.25)',
                          animation: 'chestShake 0.7s ease-in-out'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <span style={{ fontSize: '2.4rem' }}>🎁</span>
                            <div style={{ flex: 1 }}>
                              <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#fbbf24', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Treasure Found!
                              </h3>
                              <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                Cracked open the Lvl {treasureHuntResult.huntLvl} chest in {getZoneName(treasureHuntResult.zoneId)}.
                              </div>
                            </div>
                            <button
                              onClick={() => setTreasureHuntResult(null)}
                              style={{
                                padding: '6px 10px',
                                fontSize: '0.7rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                color: 'var(--c-text-muted)',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                              }}
                            >
                              Dismiss ✕
                            </button>
                          </div>
                          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <div style={{
                              flex: '1 1 140px',
                              padding: '10px 14px',
                              background: 'rgba(0,0,0,0.3)',
                              border: '1px solid rgba(251, 191, 36, 0.3)',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px'
                            }}>
                              <span style={{ fontSize: '1.6rem' }}>🌹</span>
                              <div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'uppercase' }}>Roses of the Sands</div>
                                <strong style={{ color: '#e9d5ff', fontSize: '1.1rem' }}>+{treasureHuntResult.rosesGained}</strong>
                              </div>
                            </div>
                            <div style={{
                              flex: '1 1 140px',
                              padding: '10px 14px',
                              background: 'rgba(0,0,0,0.3)',
                              border: '1px solid rgba(251, 191, 36, 0.3)',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px'
                            }}>
                              <span style={{ fontSize: '1.6rem' }}>🧰</span>
                              <div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'uppercase' }}>Lootable Chest</div>
                                <strong style={{ color: '#fbbf24', fontSize: '0.95rem' }}>+1 {treasureHuntResult.chestLabel}</strong>
                                <div style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                  Open it from your Inventory.
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                        {/* Hunt Control Panel */}
                        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(0,0,0,0.3)' }}>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#c084fc', margin: '0' }}>
                            {activeTreasureHunt ? '🔍 Active Treasure Hunt' : '🗺️ Start a Hunt'}
                          </h3>

                          {!activeTreasureHunt ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', margin: '0' }}>
                                Select a zone to generate a list of clues. You must have reached the zone level requirement.
                              </p>
                              {[
                                { id: 'astrub_fields', name: 'Astrub Fields', req: 10 },
                                { id: 'astrub_forest', name: 'Astrub Forest', req: 15 },
                                { id: 'astrub_mines', name: 'Astrub Mines', req: 30 },
                                { id: 'jelly_peninsula', name: 'Jelly Peninsula', req: 50 },
                                { id: 'frozen_peaks', name: 'Frozen Peaks', req: 75 }
                              ].map(z => {
                                const meetsReq = level >= z.req;
                                return (
                                  <div key={z.id} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '10px 14px',
                                    background: 'rgba(255,255,255,0.02)',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    borderRadius: '8px'
                                  }}>
                                    <div>
                                      <strong style={{ color: '#fff', fontSize: '0.85rem' }}>{z.name}</strong>
                                      <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>Lvl {z.req}+ Required</span>
                                    </div>
                                    <button
                                      onClick={() => handleStartTreasureHunt(z.id)}
                                      disabled={!meetsReq}
                                      className={meetsReq ? 'btn btn-primary' : 'btn'}
                                      style={{
                                        padding: '6px 12px',
                                        fontSize: '0.75rem',
                                        fontWeight: 'bold',
                                        cursor: meetsReq ? 'pointer' : 'not-allowed',
                                        background: meetsReq ? 'linear-gradient(135deg, #a855f7, #6b21a8)' : 'rgba(255,255,255,0.05)',
                                        color: meetsReq ? '#fff' : 'var(--c-text-muted)'
                                      }}
                                    >
                                      Start Hunt
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
                                <div>
                                  <span style={{ color: 'var(--c-text-muted)' }}>Zone:</span>{' '}
                                  <strong style={{ color: '#fff' }}>{getZoneName(activeTreasureHunt.zoneId)}</strong>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--c-text-muted)' }}>Level:</span>{' '}
                                  <strong style={{ color: '#fff' }}>{activeTreasureHunt.level}</strong>
                                </div>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>Attempts Remaining:</span>
                                <strong style={{ color: activeTreasureHunt.attempts <= 1 ? '#f87171' : 'var(--c-gold)', fontSize: '0.9rem' }}>
                                  {'❤️'.repeat(activeTreasureHunt.attempts)}
                                </strong>
                              </div>

                              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '6px', borderLeft: '3px solid #c084fc' }}>
                                <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', display: 'block', textTransform: 'uppercase' }}>
                                  Clue {activeTreasureHunt.currentStep + 1} of {activeTreasureHunt.clues.length}:
                                </span>
                                {activeTreasureHunt.digReady ? (
                                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#fff', fontWeight: 'bold' }}>
                                    📍 You found the final dig site! Ready to dig up the chest.
                                  </p>
                                ) : (() => {
                                  const c = activeTreasureHunt.clues[activeTreasureHunt.currentStep];
                                  if (!c) return null;
                                  return (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
                                      <span style={{ fontSize: '1.6rem' }} title={c.landmark}>{LANDMARK_EMOJI[c.landmark] || '❓'}</span>
                                      <div>
                                        <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 'bold' }}>
                                          Head <span style={{ color: '#c084fc' }}>{DIRECTION_LABEL[c.dir as 'N' | 'S' | 'E' | 'W']}</span>
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
                                          Find: <span style={{ color: '#e9d5ff' }}>{c.landmark}</span>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()}
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', background: 'rgba(0,0,0,0.15)', padding: '8px 12px', borderRadius: '6px' }}>
                                <div>
                                  <span style={{ color: 'var(--c-text-muted)' }}>Start:</span>{' '}
                                  <strong style={{ color: '#fff' }}>[{activeTreasureHunt.startCoords[0]}, {activeTreasureHunt.startCoords[1]}]</strong>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--c-text-muted)' }}>Current Marker:</span>{' '}
                                  <strong style={{ color: '#fff' }}>[{activeTreasureHunt.currentCoords[0]}, {activeTreasureHunt.currentCoords[1]}]</strong>
                                </div>
                              </div>

                              {/* Clickable mini-map of nearby landmarks */}
                              {!activeTreasureHunt.digReady && activeTreasureHunt.status === 'active' && (() => {
                                const radius = 4;
                                const [curX, curY] = activeTreasureHunt.currentCoords;
                                const [gX, gY] = activeTreasureHunt.guessCoords;
                                const clue = activeTreasureHunt.clues[activeTreasureHunt.currentStep];
                                const dirHintCoords = (dx: number, dy: number) => {
                                  if (!clue) return false;
                                  if (clue.dir === 'N') return dx === 0 && dy > 0;
                                  if (clue.dir === 'S') return dx === 0 && dy < 0;
                                  if (clue.dir === 'E') return dy === 0 && dx > 0;
                                  if (clue.dir === 'W') return dy === 0 && dx < 0;
                                  return false;
                                };
                                const tiles: { x: number; y: number; landmark: string; dx: number; dy: number }[] = [];
                                // Render rows from north (high y) to south (low y)
                                for (let dy = radius; dy >= -radius; dy--) {
                                  for (let dx = -radius; dx <= radius; dx++) {
                                    const tx = curX + dx;
                                    const ty = curY + dy;
                                    const { landmark } = getLandmarksForCoordinate(tx, ty, activeTreasureHunt.zoneId);
                                    tiles.push({ x: tx, y: ty, landmark, dx, dy });
                                  }
                                }
                                return (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                      <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'uppercase' }}>Map (click a tile)</span>
                                      <span style={{ fontSize: '0.7rem', color: '#c084fc' }}>🧭 = you • 🎯 = your pick</span>
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>↑ North</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>W ←</span>
                                      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${radius * 2 + 1}, 34px)`, gap: '2px' }}>
                                        {tiles.map(t => {
                                          const isCurrent = t.dx === 0 && t.dy === 0;
                                          const isGuess = !isCurrent && t.x === gX && t.y === gY;
                                          const isOnDirAxis = dirHintCoords(t.dx, t.dy);
                                          return (
                                            <div
                                              key={`${t.x}_${t.y}`}
                                              onClick={() => {
                                                if (isCurrent) return;
                                                setActiveTreasureHunt((prev: any) => prev ? { ...prev, guessCoords: [t.x, t.y] } : null);
                                              }}
                                              title={`[${t.x}, ${t.y}] — ${t.landmark}`}
                                              style={{
                                                width: '34px',
                                                height: '34px',
                                                background: isCurrent
                                                  ? 'rgba(96,165,250,0.25)'
                                                  : isGuess
                                                    ? 'rgba(251,191,36,0.30)'
                                                    : isOnDirAxis
                                                      ? 'rgba(168,85,247,0.10)'
                                                      : 'rgba(255,255,255,0.03)',
                                                border: `1px solid ${isCurrent ? '#60a5fa' : isGuess ? 'var(--c-gold)' : isOnDirAxis ? 'rgba(168,85,247,0.35)' : 'rgba(255,255,255,0.06)'}`,
                                                borderRadius: '4px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '0.95rem',
                                                cursor: isCurrent ? 'default' : 'pointer',
                                                transition: 'transform 0.1s',
                                                userSelect: 'none'
                                              }}
                                            >
                                              {isCurrent ? '🧭' : isGuess ? '🎯' : (LANDMARK_EMOJI[t.landmark] || '·')}
                                            </div>
                                          );
                                        })}
                                      </div>
                                      <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>→ E</span>
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>↓ South</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', textAlign: 'center', maxWidth: '320px' }}>
                                      Click a tile in the direction of the clue that matches the landmark. Hover any tile to peek at its name.
                                    </div>
                                  </div>
                                );
                              })()}

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                                {activeTreasureHunt.status === 'fighting' ? (
                                  <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                    background: 'linear-gradient(135deg, rgba(168,85,247,0.12), rgba(126,34,206,0.08))',
                                    border: '1px solid rgba(168,85,247,0.4)',
                                    borderRadius: '8px',
                                    padding: '14px',
                                    textAlign: 'center'
                                  }}>
                                    <div style={{ fontSize: '2rem', animation: 'chestShake 0.9s ease-in-out infinite' }}>📦⚔️</div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#e9d5ff' }}>
                                      Cracking open the chest!
                                    </div>
                                    {activeMonster && (
                                      <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>
                                        Chest HP:{' '}
                                        <strong style={{ color: '#f87171' }}>
                                          {Math.max(0, Math.round(activeMonster.hp))}
                                        </strong>
                                        {' / '}
                                        <strong>{activeMonster.maxHp}</strong>
                                      </div>
                                    )}
                                    {activeMonster && (
                                      <div style={{
                                        height: '8px',
                                        background: 'rgba(0,0,0,0.4)',
                                        borderRadius: '4px',
                                        overflow: 'hidden',
                                        border: '1px solid rgba(255,255,255,0.08)'
                                      }}>
                                        <div style={{
                                          height: '100%',
                                          width: `${Math.max(0, Math.min(100, (activeMonster.hp / activeMonster.maxHp) * 100))}%`,
                                          background: 'linear-gradient(90deg, #f59e0b, #ef4444)',
                                          transition: 'width 0.3s ease-out'
                                        }} />
                                      </div>
                                    )}
                                    <button
                                      onClick={() => setActiveTab('adventure')}
                                      style={{
                                        padding: '8px 14px',
                                        fontSize: '0.8rem',
                                        fontWeight: 'bold',
                                        background: 'linear-gradient(135deg, #a855f7, #7e22ce)',
                                        color: '#fff',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        boxShadow: '0 0 10px rgba(168,85,247,0.35)'
                                      }}
                                    >
                                      ⚔️ Watch the Fight
                                    </button>
                                  </div>
                                ) : activeTreasureHunt.digReady ? (
                                  <button
                                    onClick={handleDigTreasure}
                                    className="btn btn-primary"
                                    style={{
                                      padding: '12px',
                                      fontSize: '0.85rem',
                                      fontWeight: 'bold',
                                      background: 'linear-gradient(135deg, #22c55e, #15803d)',
                                      color: '#000',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer',
                                      boxShadow: '0 0 15px rgba(34, 197, 94, 0.4)'
                                    }}
                                  >
                                    Dig Up Chest 🧰
                                  </button>
                                ) : (
                                  <button
                                    onClick={handleValidateCheckpoint}
                                    className="btn btn-primary"
                                    style={{
                                      padding: '10px',
                                      fontSize: '0.8rem',
                                      fontWeight: 'bold',
                                      background: 'linear-gradient(135deg, #a855f7, #7e22ce)',
                                      color: '#fff',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    Validate Landmark 🔍
                                  </button>
                                )}

                                <button
                                  onClick={() => {
                                    if (confirm("Are you sure you want to abandon this treasure hunt?")) {
                                      setActiveTreasureHunt(null);
                                    }
                                  }}
                                  style={{
                                    padding: '8px',
                                    fontSize: '0.75rem',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    color: '#f87171',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    transition: 'all 0.2s'
                                  }}
                                >
                                  Abandon Hunt 💀
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Rose Shop Panel */}
                        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(0,0,0,0.3)' }}>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#c084fc', margin: '0' }}>
                            🌹 Rose Shop
                          </h3>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '420px', paddingRight: '4px' }}>
                            {[
                              { id: 'golden_tofu_egg', name: 'Golden Tofu Egg', cost: 1000, desc: 'Hatch it in the Pets panel to receive a Golden Tofu companion!', icon: '🥚' },
                              { id: 'cawwot_dofus', name: 'Cawwot Dofus', cost: 5000, desc: 'Grants +45 Wisdom.', icon: '🥚' },
                              { id: 'golden_dragoturkey', name: 'Golden Dragoturkey', cost: 3000, desc: 'Grants HP and Wisdom.', icon: '🐴' },
                              { id: 'crimson_dragoturkey', name: 'Crimson Dragoturkey', cost: 3000, desc: 'Grants HP and Strength.', icon: '🐴' },
                              { id: 'ebony_dragoturkey', name: 'Ebony Dragoturkey', cost: 3000, desc: 'Grants HP and Agility.', icon: '🐴' },
                              { id: 'plum_dragoturkey', name: 'Plum Dragoturkey', cost: 6000, desc: 'Grants HP, Power, and Range.', icon: '🐴' },
                              { id: 'emerald_dofus', name: 'Emerald Dofus', cost: 15000, desc: 'Grants +200 HP.', icon: '🟢' },
                              { id: 'turquoise_dofus', name: 'Turquoise Dofus', cost: 25000, desc: 'Grants +40 Agility and Chance.', icon: '🔷' },
                              { id: 'crimson_dofus', name: 'Crimson Dofus', cost: 40000, desc: 'Grants +50 Strength and Intelligence.', icon: '🔴' },
                              { id: 'ochre_dofus', name: 'Ochre Dofus', cost: 80000, desc: 'Grants +1 AP.', icon: '🟡' },
                              { id: 'vulbis_dofus', name: 'Vulbis Dofus', cost: 100000, desc: 'Grants +1 MP.', icon: '🐉' }
                            ].map(item => {
                              const canAfford = rosesOfSands >= item.cost;
                              return (
                                <div key={item.id} style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '12px',
                                  padding: '10px',
                                  background: 'rgba(0,0,0,0.2)',
                                  border: '1px solid rgba(255,255,255,0.04)',
                                  borderRadius: '8px'
                                }}>
                                  <span style={{ fontSize: '2rem' }}>{item.icon}</span>
                                  <div style={{ flex: '1' }}>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>{item.name}</div>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)', lineHeight: '1.2', marginTop: '2px' }}>{item.desc}</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#c084fc', marginTop: '4px' }}>🌹 {item.cost} Roses</div>
                                  </div>
                                  <button
                                    onClick={() => handleBuyRoseShopItem(item.id, item.cost)}
                                    disabled={!canAfford}
                                    style={{
                                      padding: '6px 10px',
                                      fontSize: '0.72rem',
                                      fontWeight: 'bold',
                                      cursor: canAfford ? 'pointer' : 'not-allowed',
                                      background: canAfford ? 'linear-gradient(135deg, #a855f7, #6b21a8)' : 'rgba(255,255,255,0.05)',
                                      color: canAfford ? '#fff' : 'var(--c-text-muted)',
                                      border: 'none',
                                      borderRadius: '4px'
                                    }}
                                  >
                                    Buy
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {activeTab === 'spells' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  {/* Spells Banner */}
                  <div className="glass-panel" style={{
                    padding: '24px',
                    background: `linear-gradient(135deg, ${classTemplate.color}20, rgba(0,0,0,0.4))`,
                    border: `1px solid ${classTemplate.color}40`,
                    borderRadius: '12px'
                  }}>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      ⚡ Spell Upgrades
                    </h2>
                    <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Improve your class abilities. Upgrading spells increases their base damage and healing values by <strong style={{ color: 'var(--c-green)' }}>+15% per level</strong> (max level 5).
                    </p>
                  </div>

                  {/* Spells Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
                    {classTemplate.spells.map((spell) => {
                      const currentLvl = spellLevels[spell.name] || 1;
                      const isUnlocked = level >= (spell.levelRequired || 1);
                      const upgradeCost = currentLvl * 1000;
                      const reqCharLevel = currentLvl * 15;
                      const isMaxLevel = currentLvl >= 5;
                      const canAfford = gold >= upgradeCost;
                      const isCharLvlMet = level >= reqCharLevel;

                      // Calculate current and next level damage/heal
                      const spellLevelMult = 1 + (currentLvl - 1) * 0.15;
                      const nextSpellLevelMult = 1 + currentLvl * 0.15;

                      const curMinDmg = Math.round(spell.damageMin * spellLevelMult);
                      const curMaxDmg = Math.round(spell.damageMax * spellLevelMult);
                      const nextMinDmg = Math.round(spell.damageMin * nextSpellLevelMult);
                      const nextMaxDmg = Math.round(spell.damageMax * nextSpellLevelMult);

                      const curMinHeal = spell.healMin ? Math.round(spell.healMin * spellLevelMult) : null;
                      const curMaxHeal = spell.healMax ? Math.round(spell.healMax * spellLevelMult) : null;
                      const nextMinHeal = spell.healMin ? Math.round(spell.healMin * nextSpellLevelMult) : null;
                      const nextMaxHeal = spell.healMax ? Math.round(spell.healMax * nextSpellLevelMult) : null;

                      return (
                        <div
                          key={spell.name}
                          style={{
                            background: 'rgba(0,0,0,0.25)',
                            border: `1px solid ${isUnlocked ? 'rgba(251, 191, 36, 0.15)' : 'rgba(255,255,255,0.03)'}`,
                            borderRadius: '10px',
                            padding: '18px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                            opacity: isUnlocked ? 1 : 0.5,
                            position: 'relative'
                          }}
                        >
                          {/* Spell Info Header */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span style={{ fontSize: '2rem' }}>{spell.emoji}</span>
                              <div>
                                <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: 'bold', color: isUnlocked ? spell.color : 'var(--c-text-muted)' }}>
                                  {spell.name}
                                </h3>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>
                                  Lvl {currentLvl} / 5
                                </span>
                              </div>
                            </div>
                            <div>
                              <span style={{
                                fontSize: '0.65rem',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                background: isUnlocked ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: isUnlocked ? 'var(--c-green)' : 'var(--c-red)',
                                fontWeight: 'bold',
                                textTransform: 'uppercase'
                              }}>
                                {isUnlocked ? 'Unlocked' : `Requires Lvl ${spell.levelRequired}`}
                              </span>
                            </div>
                          </div>

                          {/* Spell Description/Stats */}
                          <div style={{ background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: '6px', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: 'var(--c-text-muted)' }}>Damage Range:</span>
                              <strong style={{ color: '#fff' }}>
                                {curMinDmg} - {curMaxDmg} {!isMaxLevel && <span style={{ color: 'var(--c-green)', fontSize: '0.75rem' }}>→ {nextMinDmg} - {nextMaxDmg}</span>}
                              </strong>
                            </div>

                            {curMinHeal && (
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--c-text-muted)' }}>Healing Range:</span>
                                <strong style={{ color: 'var(--c-green)' }}>
                                  {curMinHeal} - {curMaxHeal} {!isMaxLevel && <span style={{ color: '#60a5fa', fontSize: '0.75rem' }}>→ {nextMinHeal} - {nextMaxHeal}</span>}
                                </strong>
                              </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '6px', marginTop: '2px' }}>
                              <span style={{ color: 'var(--c-text-muted)' }}>Scaling:</span>
                              <strong style={{ color: 'var(--c-gold)' }}>
                                {spell.scalingStat ? spell.scalingStat.toUpperCase() : classTemplate.scalingAttribute.split(' ')[0].toUpperCase()}
                              </strong>
                            </div>
                          </div>

                          {/* Upgrade controls */}
                          {isUnlocked && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', gap: '10px' }}>
                              {!isMaxLevel ? (
                                <>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'uppercase' }}>Upgrade Cost:</span>
                                    <strong style={{ color: canAfford ? 'var(--c-gold)' : 'var(--c-red)', fontSize: '0.85rem' }}>
                                      🪙 {upgradeCost.toLocaleString()} Kamas
                                    </strong>
                                    <span style={{ fontSize: '0.65rem', color: isCharLvlMet ? 'var(--c-green)' : 'var(--c-red)' }}>
                                      {isCharLvlMet ? '✓ Level Met' : `Requires Lvl ${reqCharLevel}`}
                                    </span>
                                  </div>

                                  <button
                                    onClick={() => upgradeSpell(spell.name)}
                                    disabled={!canAfford || !isCharLvlMet}
                                    className="btn btn-primary"
                                    style={{
                                      padding: '8px 14px',
                                      fontSize: '0.75rem',
                                      fontWeight: 'bold',
                                      cursor: (!canAfford || !isCharLvlMet) ? 'not-allowed' : 'pointer',
                                      opacity: (!canAfford || !isCharLvlMet) ? 0.5 : 1
                                    }}
                                  >
                                    Upgrade ⚡
                                  </button>
                                </>
                              ) : (
                                <div style={{ width: '100%', textAlign: 'center', padding: '6px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '4px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', fontWeight: 'bold' }}>✨ MAX LEVEL REACHED (5)</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'colosseum' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  {/* Colosseum Banner */}
                  <div className="glass-panel" style={{
                    padding: '24px',
                    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(0,0,0,0.45))',
                    border: '1px solid #ef4444',
                    borderRadius: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        🏟️ Colosseum Arena
                      </h2>
                      <p style={{ margin: '0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                        Queue for turn-based PvP gladiator battles. Gain rating, climb the leaderboard, and earn Kolossokens to buy rare items.
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '16px' }}>
                      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                        <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Elo Rating</span>
                        <strong style={{ color: 'var(--c-gold)', fontSize: '1.25rem' }}>{colosseumRating}</strong>
                      </div>
                      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--c-border)' }}>
                        <span style={{ color: 'var(--c-text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Kolossokens</span>
                        <strong style={{ color: '#c084fc', fontSize: '1.25rem' }}>{kolossokens} 🪙</strong>
                      </div>
                    </div>
                  </div>

                  {/* Main Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>

                    {/* Battle Arena */}
                    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff', margin: '0' }}>⚔️ Matchmaking & Arena</h3>

                      {!activeColosseumMatch ? (
                        <div style={{ textAlign: 'center', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                          <span style={{ fontSize: '3rem' }}>🏟️</span>
                          <p style={{ color: 'var(--c-text-muted)', fontSize: '0.85rem', margin: '0' }}>
                            Ready to face the gladiators of the World of Twelve?
                          </p>
                          <button
                            onClick={handleStartColosseumMatch}
                            className="btn btn-primary"
                            style={{ padding: '12px 24px', fontSize: '0.9rem', fontWeight: 'bold' }}
                          >
                            Find PvP Match ⚔️
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {/* Fighter status bars */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
                            {/* Player */}
                            <div style={{ flex: 1 }}>
                              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>{charName} (Lvl {level})</span>
                              <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>
                                HP: {activeColosseumMatch.playerHp} / {activeColosseumMatch.playerMaxHp}
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${(activeColosseumMatch.playerHp / activeColosseumMatch.playerMaxHp) * 100}%`, height: '100%', background: 'var(--c-green)' }} />
                              </div>
                            </div>

                            <div style={{ alignSelf: 'center', fontWeight: 'bold', color: 'var(--c-gold)' }}>VS</div>

                            {/* Opponent */}
                            <div style={{ flex: 1, textAlign: 'right' }}>
                              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#f87171' }}>{activeColosseumMatch.opponentName}</span>
                              <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>
                                HP: {activeColosseumMatch.opponentHp} / {activeColosseumMatch.opponentMaxHp}
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden', display: 'flex', justifyContent: 'flex-end' }}>
                                <div style={{ width: `${(activeColosseumMatch.opponentHp / activeColosseumMatch.opponentMaxHp) * 100}%`, height: '100%', background: 'var(--c-red)' }} />
                              </div>
                            </div>
                          </div>

                          {/* Match logs */}
                          <div style={{
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '8px',
                            padding: '12px',
                            height: '180px',
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            fontSize: '0.8rem',
                            fontFamily: 'monospace'
                          }}>
                            {activeColosseumMatch.logs.map((log: string, idx: number) => (
                              <div key={idx} style={{
                                color: log.includes('VICTORY') ? 'var(--c-green)' : log.includes('DEFEAT') ? '#ef4444' : log.includes('🗡️') ? '#60a5fa' : log.includes('💥') ? '#f87171' : '#fff'
                              }}>
                                {log}
                              </div>
                            ))}
                          </div>

                          {(activeColosseumMatch.status === 'win' || activeColosseumMatch.status === 'loss') && (
                            <button
                              onClick={() => setActiveColosseumMatch(null)}
                              className="btn btn-primary"
                              style={{ padding: '10px', fontSize: '0.85rem', fontWeight: 'bold', width: '100%' }}
                            >
                              Ready for Next Match 👍
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Arena Shop */}
                    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff', margin: '0' }}>🛒 Colosseum Shop</h3>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {/* Wisdom Scroll */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: 'var(--c-gold)', display: 'block' }}>📖 Wisdom Scroll (+10)</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Permanently adds +10 Wisdom</span>
                          </div>
                          <button
                            onClick={handleBuyColosseumWisdom}
                            disabled={kolossokens < 500}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 500 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 500 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 500 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            500 Tokens 🪙
                          </button>
                        </div>

                        {/* Title 1 */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#fff', display: 'block' }}>« Colosseum Gladiator » Title</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Grains +15 Strength when active</span>
                          </div>
                          <button
                            onClick={() => handleBuyColosseumTitle('arena_gladiator', 1000)}
                            disabled={kolossokens < 1000 || completedAchievements.includes('arena_gladiator')}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: (kolossokens >= 1000 && !completedAchievements.includes('arena_gladiator')) ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: (kolossokens >= 1000 && !completedAchievements.includes('arena_gladiator')) ? '#000' : 'var(--c-text-muted)',
                              cursor: (kolossokens >= 1000 && !completedAchievements.includes('arena_gladiator')) ? 'pointer' : 'not-allowed'
                            }}
                          >
                            {completedAchievements.includes('arena_gladiator') ? 'Owned' : '1000 Tokens 🪙'}
                          </button>
                        </div>

                        {/* Title 2 */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#fff', display: 'block' }}>« Arena Champion » Title</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Grants +20 HP, +5 All Stats when active</span>
                          </div>
                          <button
                            onClick={() => handleBuyColosseumTitle('arena_champion', 3000)}
                            disabled={kolossokens < 3000 || completedAchievements.includes('arena_champion')}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: (kolossokens >= 3000 && !completedAchievements.includes('arena_champion')) ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: (kolossokens >= 3000 && !completedAchievements.includes('arena_champion')) ? '#000' : 'var(--c-text-muted)',
                              cursor: (kolossokens >= 3000 && !completedAchievements.includes('arena_champion')) ? 'pointer' : 'not-allowed'
                            }}
                          >
                            {completedAchievements.includes('arena_champion') ? 'Owned' : '3000 Tokens 🪙'}
                          </button>
                        </div>

                        {/* Sparkling Pebble */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#60a5fa', display: 'block' }}>💎 Sparkling Pebble</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Material for Level 50+ gladiator weapons</span>
                          </div>
                          <button
                            onClick={() => {
                              if (kolossokens < 150) { alert("Not enough tokens!"); return; }
                              setKolossokens(k => k - 150);
                              setInventory(inv => ({ ...inv, sparkling_pebble: (inv.sparkling_pebble || 0) + 1 }));
                              addLog("🏟️ Purchased 1x Sparkling Pebble! Added to inventory.", "success");
                            }}
                            disabled={kolossokens < 150}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 150 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 150 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 150 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            150 Tokens 🪙
                          </button>
                        </div>

                        {/* Crimson Pebble */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#f87171', display: 'block' }}>🔴 Crimson Pebble</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Material for Level 100+ legendary cloaks</span>
                          </div>
                          <button
                            onClick={() => {
                              if (kolossokens < 300) { alert("Not enough tokens!"); return; }
                              setKolossokens(k => k - 300);
                              setInventory(inv => ({ ...inv, crimson_pebble: (inv.crimson_pebble || 0) + 1 }));
                              addLog("🏟️ Purchased 1x Crimson Pebble! Added to inventory.", "success");
                            }}
                            disabled={kolossokens < 300}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 300 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 300 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 300 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            300 Tokens 🪙
                          </button>
                        </div>

                      </div>
                    </div>

                  </div>
                </div>
              )}


              {activeTab === 'almanax' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  {/* Almanax Header Banner */}
                  <div className="glass-panel" style={{
                    padding: '24px',
                    background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(0,0,0,0.4) 100%)',
                    border: '1px solid rgba(251, 191, 36, 0.25)',
                    borderRadius: '12px',
                    position: 'relative'
                  }}>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--c-gold)', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🗓️ The Almanax & Meridias
                    </h2>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Each day has its own Meridia protector and a specific offering request. Bring the offering to receive your daily Almanax blessing and earn valuable Almatokens.
                    </p>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                      <span className="badge" style={{ background: 'rgba(251,191,36,0.15)', color: 'var(--c-gold)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🪙 Almatokens Owned: {almatokens}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    {/* Offering & Claim Meridia Card */}
                    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                        Today's Meridia Quest
                      </h3>
                      {almanaxOffering ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                          <div style={{ background: 'rgba(251,191,36,0.05)', borderLeft: '3px solid var(--c-gold)', padding: '12px', borderRadius: '4px' }}>
                            <strong style={{ color: 'var(--c-gold)', fontSize: '0.9rem', display: 'block', marginBottom: '4px' }}>
                              Offering of the Day
                            </strong>
                            <span style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>
                              Make an offering to receive a {almanaxOffering.buffName} blessing ({almanaxOffering.buffDesc}).
                            </span>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: '6px' }}>
                            <div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', display: 'block', textTransform: 'uppercase' }}>Required Offering:</span>
                              <strong style={{ fontSize: '0.9rem', color: '#fff' }}>
                                {almanaxOffering.quantity}x {almanaxOffering.itemName}
                              </strong>
                            </div>
                            <span style={{
                              fontSize: '0.75rem',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              background: (inventory[almanaxOffering.id] || 0) >= almanaxOffering.quantity ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                              color: (inventory[almanaxOffering.id] || 0) >= almanaxOffering.quantity ? 'var(--c-green)' : 'var(--c-red)',
                              fontWeight: 'bold'
                            }}>
                              Have: {inventory[almanaxOffering.id] || 0}
                            </span>
                          </div>

                          <div style={{ background: 'rgba(16,185,129,0.05)', borderLeft: '3px solid var(--c-green)', padding: '12px', borderRadius: '4px' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--c-green)', display: 'block', fontWeight: 'bold' }}>Reward:</span>
                            <span style={{ fontSize: '0.8rem', color: '#fff' }}>
                              🎁 1x Almatoken, +{almanaxOffering.rewardXp} XP, +{almanaxOffering.rewardGold} Kamas, & Daily Blessing Buff
                            </span>
                          </div>

                          <button
                            onClick={claimAlmanaxDaily}
                            disabled={(inventory[almanaxOffering.id] || 0) < almanaxOffering.quantity || !!lastAlmanaxClaimedDate}
                            className="btn btn-primary"
                            style={{
                              padding: '12px',
                              width: '100%',
                              fontWeight: 'bold',
                              marginTop: '5px',
                              background: lastAlmanaxClaimedDate ? 'rgba(255,255,255,0.05)' : undefined,
                              border: lastAlmanaxClaimedDate ? '1px solid rgba(255,255,255,0.1)' : undefined,
                              color: lastAlmanaxClaimedDate ? 'var(--c-text-muted)' : undefined,
                              cursor: ((inventory[almanaxOffering.id] || 0) < almanaxOffering.quantity || !!lastAlmanaxClaimedDate) ? 'not-allowed' : 'pointer'
                            }}
                          >
                            {lastAlmanaxClaimedDate ? 'Already Claimed Today' : 'Make Offering & Claim Reward'}
                          </button>
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--c-text-muted)' }}>
                          Loading today's Meridia offering...
                        </div>
                      )}
                    </div>

                    {/* Almatoken Shop Card */}
                    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', color: 'var(--c-gold)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                        Almatoken Shop
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {[
                          { id: 'egg', name: 'Cawwot Pet Egg', cost: 5, desc: 'Hatch a legendary Cawwot pet (+wisdom).' },
                          { id: 'title', name: 'Sovereign Title', cost: 15, desc: 'Unlock a prestigious character title.' },
                          { id: 'buff', name: 'Almanax Blessing', cost: 2, desc: '1-hour double speed & XP boost.' }
                        ].map(item => {
                          const canAffordItem = almatokens >= item.cost;
                          return (
                            <div key={item.id} style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '10px',
                              background: 'rgba(0,0,0,0.15)',
                              border: '1px solid rgba(255,255,255,0.03)',
                              borderRadius: '6px'
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '70%' }}>
                                <strong style={{ color: '#fff', fontSize: '0.85rem' }}>{item.name}</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>{item.desc}</span>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                                  🪙 {item.cost}
                                </span>
                                <button
                                  onClick={() => buyShopItem(item.id)}
                                  disabled={!canAffordItem}
                                  className="btn btn-secondary"
                                  style={{
                                    padding: '4px 10px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    cursor: !canAffordItem ? 'not-allowed' : 'pointer',
                                    opacity: !canAffordItem ? 0.5 : 1
                                  }}
                                >
                                  Buy
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'anomaly' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  {/* Zaap Anomaly Prestige Banner */}
                  <div className="glass-panel" style={{
                    padding: '24px',
                    background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(0,0,0,0.5) 100%)',
                    border: '1px solid rgba(168, 85, 247, 0.35)',
                    borderRadius: '12px',
                    position: 'relative'
                  }}>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#c084fc', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🌌 Zaap Anomaly Prestige
                    </h2>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Prestige Rebirth resets your level, gold, baseline stats, inventory, and gathering tool upgrades back to default. In return, you receive permanent global stat multipliers and Zaap Anomaly Tokens used to purchase prestige upgrades.
                    </p>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                      <span className="badge" style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#e9d5ff', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🌌 Zaap Anomaly Tokens Owned: {prestigeTokens}
                      </span>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--c-text-muted)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        ⭐ Prestige Level: {prestigeLevel}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    {/* Rebirth Card */}
                    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                        Prestige Rebirth
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', margin: '10px 0' }}>⭐</div>
                        <h4 style={{ fontSize: '1.15rem', margin: '0 0 4px 0', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                          Available Rebirth Reward
                        </h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', margin: '4px 0 12px 0' }}>
                          Requires Level 100. Resets current progress for permanent prestige multipliers.
                        </p>

                        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '6px', textAlign: 'left', fontSize: '0.75rem', color: 'var(--c-text-muted)', display: 'flex', flexDirection: 'column', gap: '6px', border: '1px solid rgba(255,255,255,0.03)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Rebirth Tokens to Gain:</span>
                            <strong style={{ color: '#e9d5ff' }}>+{level >= 100 ? Math.max(10, calculateAscensionTokens(gold, level)) : 0} Anomaly Tokens</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Prestige Damage Bonus:</span>
                            <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}% ({(prestigeLevel + 1) * 5}% next)</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Prestige XP Boost:</span>
                            <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}% ({(prestigeLevel + 1) * 5}% next)</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Prestige Prospecting:</span>
                            <strong style={{ color: 'var(--c-gold)' }}>+{prestigeLevel * 5}% ({(prestigeLevel + 1) * 5}% next)</strong>
                          </div>
                        </div>

                        <button
                          onClick={handlePrestigeRebirth}
                          disabled={level < 100}
                          className="btn btn-primary"
                          style={{
                            padding: '12px',
                            width: '100%',
                            fontWeight: 'bold',
                            marginTop: '10px',
                            background: level >= 100 ? undefined : 'rgba(255,255,255,0.05)',
                            border: level >= 100 ? undefined : '1px solid rgba(255,255,255,0.1)',
                            color: level >= 100 ? undefined : 'var(--c-text-muted)',
                            cursor: level < 100 ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {level >= 100 ? 'Ascend / Rebirth Now!' : 'Requires Level 100 to Rebirth'}
                        </button>
                      </div>
                    </div>

                    {/* Upgrades Card */}
                    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', color: '#c084fc', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                        Anomaly Prestige Store
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '350px' }}>
                        {[
                          { id: 'xp', name: 'Wisdom of the Anomaly', desc: 'Increases combat & gathering XP by +10% per level.', multiplier: '10% XP' },
                          { id: 'prospecting', name: 'Luck of the Anomaly', desc: 'Increases prospecting rate by +15 flat per level.', multiplier: '+15 Prospecting' },
                          { id: 'kamas', name: 'Greed of the Anomaly', desc: 'Increases combat kamas drop by +10% per level.', multiplier: '10% Kamas' },
                          { id: 'gathering', name: 'Synergy of the Anomaly', desc: 'Reduces gathering duration by -5% per level.', multiplier: '-5% Time' },
                          { id: 'power', name: 'Power of the Anomaly', desc: 'Adds +5 to Strength, Intelligence, Agility, and Chance per level.', multiplier: '+5 Stats' }
                        ].map(upgrade => {
                          const currentLvl = prestigeUpgrades[upgrade.id] || 0;
                          const cost = Math.round(10 * Math.pow(1.5, currentLvl));
                          const canAfford = prestigeTokens >= cost;
                          return (
                            <div key={upgrade.id} style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '10px',
                              background: 'rgba(168, 85, 247, 0.05)',
                              border: '1px solid rgba(168, 85, 247, 0.1)',
                              borderRadius: '6px'
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '70%' }}>
                                <strong style={{ color: '#fff', fontSize: '0.85rem' }}>
                                  {upgrade.name} <span style={{ color: '#c084fc', fontSize: '0.75rem' }}>Lvl {currentLvl}</span>
                                </strong>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{upgrade.desc}</span>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                                  🌌 {cost} Tokens
                                </span>
                                <button
                                  onClick={() => handleBuyPrestigeUpgrade(upgrade.id)}
                                  disabled={!canAfford}
                                  className="btn btn-secondary"
                                  style={{
                                    padding: '4px 10px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    cursor: !canAfford ? 'not-allowed' : 'pointer',
                                    opacity: !canAfford ? 0.5 : 1
                                  }}
                                >
                                  Buy
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
      {/* ── Custom Confirm Modal ─────────────────────────────── */}
      {confirmConfig.isOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            border: '1px solid rgba(255,200,50,0.3)',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '480px',
            width: '100%',
            boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(255,200,50,0.1)',
            animation: 'fadeIn 0.2s ease'
          }}>
            <div style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '12px' }}>⚠️</div>
            <p style={{
              color: '#e8dfc0', fontSize: '1rem', lineHeight: '1.6',
              textAlign: 'center', margin: '0 0 28px 0'
            }}>
              {confirmConfig.message}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={confirmConfig.onCancel}
                style={{
                  padding: '10px 28px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.05)', color: '#aaa', cursor: 'pointer',
                  fontSize: '0.95rem', fontWeight: 600, transition: 'all 0.2s'
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
              >
                Cancel
              </button>
              <button
                onClick={confirmConfig.onConfirm}
                style={{
                  padding: '10px 28px', borderRadius: '8px', border: 'none',
                  background: 'linear-gradient(135deg, #f0a500, #e67e00)',
                  color: '#1a1a00', cursor: 'pointer',
                  fontSize: '0.95rem', fontWeight: 700, transition: 'all 0.2s'
                }}
                onMouseEnter={e => (e.currentTarget.style.filter = 'brightness(1.15)')}
                onMouseLeave={e => (e.currentTarget.style.filter = 'brightness(1)')}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Custom Prompt Modal ──────────────────────────────── */}
      {promptConfig.isOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            border: '1px solid rgba(255,200,50,0.3)',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '440px',
            width: '100%',
            boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(255,200,50,0.1)',
          }}>
            <p style={{
              color: '#e8dfc0', fontSize: '1rem', lineHeight: '1.6',
              textAlign: 'center', margin: '0 0 16px 0'
            }}>
              {promptConfig.message}
            </p>
            <input
              type="number"
              autoFocus
              defaultValue={promptConfig.defaultValue}
              id="custom-prompt-input"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '8px',
                border: '1px solid rgba(255,200,50,0.4)',
                background: 'rgba(0,0,0,0.4)', color: '#fff',
                fontSize: '1rem', marginBottom: '20px', boxSizing: 'border-box'
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const val = (document.getElementById('custom-prompt-input') as HTMLInputElement)?.value || '';
                  promptConfig.onConfirm(val);
                } else if (e.key === 'Escape') {
                  promptConfig.onCancel?.();
                }
              }}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={promptConfig.onCancel}
                style={{
                  padding: '10px 28px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.05)', color: '#aaa', cursor: 'pointer',
                  fontSize: '0.95rem', fontWeight: 600
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const val = (document.getElementById('custom-prompt-input') as HTMLInputElement)?.value || '';
                  promptConfig.onConfirm(val);
                }}
                style={{
                  padding: '10px 28px', borderRadius: '8px', border: 'none',
                  background: 'linear-gradient(135deg, #f0a500, #e67e00)',
                  color: '#1a1a00', cursor: 'pointer',
                  fontSize: '0.95rem', fontWeight: 700
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

  );
};

export default App;
