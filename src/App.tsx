import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Swords,
  Coins,
  Hammer,
  ShoppingBag,
  Backpack,
  Shield,
  User,
  Sparkles,
  Compass,
  ChevronRight,
  ChevronUp,
  ChevronDown,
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
  Calendar,
  Handshake
} from 'lucide-react';
import './App.css';
import { ItemIcon } from './components/ItemIcon';
import { MasteryTab } from './components/MasteryTab';
import { StatsTab } from './components/StatsTab';
import { RecipeCard } from './components/RecipeCard';
import { Pagination } from './components/Pagination';
import { QuestCard } from './components/QuestCard';
import { EncyclopediaTab } from './components/EncyclopediaTab';
import { ExploreTab } from './components/ExploreTab';

// Import Supabase configuration and database persistence
import { isSupabaseConfigured } from './supabaseConfig';

// Import local PNG assets
import logoImg from './assets/logo.png';
import iopImg from './assets/iop.png';
import sacrierImg from './assets/sacrier.png';
import craImg from './assets/cra.png';
import eniripsaImg from './assets/eniripsa.png';
import enutrofImg from './assets/enutrof.png';
import { ITEMS_DATABASE } from './game/Items';
import { playMusic, stopMusic, playSfx, refreshAudioVolumes } from './game/Audio';
import type { MusicId } from './game/Audio';
import { calculateAscensionTokens } from './game/AdvancedSystems';
import { getSupabase, subscribeMultiplayer, unsubscribeMultiplayer, subscribeUserSession, broadcastEvent } from './game/Multiplayer';
import { IdleCharacterData, saveIdleCharacter, loadIdleCharacters, deleteCharacter, fetchLeaderboard, checkCharacterNameExists } from './game/CharacterPersistence';
import { BOUNTIES_DATABASE, QUESTS_DATABASE } from './game/Quests';
import { LANDMARK_EMOJI, getLandmarksForCoordinate, DIRECTION_LABEL, generateTreasureHunt } from './game/TreasureHunt';
import { CLASSES } from './game/Classes';
import { MONSTERS, getDailyFeaturedMonster, BESTIARY_TIERS, getBestiaryTierIndex, getBestiaryBonus } from './game/Monsters';
import { getWeeklyFeaturedMiniBoss, getCurrentWeekKey, WEEKLY_MINIBOSS_TITLE_ID, WEEKLY_MINIBOSS_TITLE_THRESHOLD } from './game/MiniBosses';
import { promoteToMythic, MYTHIC_FORGE_REQUIRED_REFORGES, MYTHIC_ESSENCE_COST, MYTHIC_ESSENCE_ITEM_ID, MYTHIC_MODIFIERS, rerollItemStat, rerollCost } from './game/Forge';
import { BOSS_RUSH_MIN_LEVEL, BOSS_RUSH_STAGES_PER_CYCLE, buildBossRushStage, cycleClearReward } from './game/BossRush';
import {
  getCurrentTournamentChallenge,
  getCurrentTournamentWeekKey,
  incrementTournamentScore,
  loadTournamentScore,
  computeTournamentReward,
  isRewardClaimed,
  markRewardClaimed,
  postTournamentScore,
  fetchTournamentLeaderboard,
  type TournamentEntry,
} from './game/Tournament';
import { DUNGEONS } from './game/Dungeons';
import { RECIPES } from './game/Recipes';
import { SETS_DATABASE } from './game/Sets';
import { WORLD_EVENTS, getActiveWorldEvent, getWorldEventTimeRemaining, LORE_CARDS } from './game/WorldEvents';
import type { Spell, ClassTemplate, MonsterTemplate, EquipmentItem } from './game/types';

// Round 3 online wiring
import ChatWindow from './components/ChatWindow';
import { type ChatMessage } from './components/ChatWindow';
import RaidPanel from './components/RaidPanel';
import { msUntilNextWorldBossEvent } from './game/WorldBosses';

// Round 3 codex wiring (read-only panels)
import TrophyRoomPanel from './components/TrophyRoomPanel';
import LoreBookPanel from './components/LoreBookPanel';
import TalentTreePanel from './components/TalentTreePanel';
import type { ClassId as TalentClassId } from './game/TalentTrees';
import { aggregateTalentEffects, TALENT_TREES } from './game/TalentTrees';

// Round 4 deferred-panel wiring
import ToastContainer from './components/ToastContainer';
import SettingsPanel from './components/SettingsPanel';
import MusicWidget from './components/MusicWidget';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useDialog } from './components/useDialog';
import ResetCountdown from './components/ResetCountdown';
import LoadoutsPanel from './components/LoadoutsPanel';
import LoginStreakPanel from './components/LoginStreakPanel';
import { isDailyLoginAvailable, type DailyLoginState } from './game/DailyLogin';
import {
  type Loadout,
  type SuggestStatKey,
  suggestLoadoutSlots,
  loadLoadouts,
  saveLoadouts,
  createLoadout,
  updateLoadout,
  applyLoadout,
  MAX_LOADOUTS,
} from './game/Loadouts';
import ShoppingListPanel from './components/ShoppingListPanel';
import {
  type Wishlist,
  loadWishlist,
  saveWishlist,
  MAX_WISHLIST_ENTRIES,
} from './game/ShoppingList';
import { log, setDevLogsEnabled } from './game/Logger';
import DailyContractsPanel from './components/DailyContractsPanel';
import ExpeditionsPanel from './components/ExpeditionsPanel';
import AlmanaxPassPanel from './components/AlmanaxPassPanel';
import GuildBankPanel from './components/GuildBankPanel';
import {
  type GameSettings,
  DEFAULT_SETTINGS,
  DEFAULT_KEYBINDS,
  type KeybindAction,
  normaliseKeybindKey,
  makeToast,
  type ToastMessage,
  type ToastSeverity,
  loadLockedItems,
  saveLockedItems,
} from './game/Polish';
import { getDailyContractRefreshIn, getTodaysDailyContracts, CONTRACT_POOL, type DailyContract } from './game/DailyContracts';
import { EXPEDITIONS, resolveExpedition, type ExpeditionInstance, type ExpeditionTemplate } from './game/Expeditions';
import { ALMANAX_PASS_REWARDS, PREMIUM_PASS_COST_KAMAS, PREMIUM_PASS_COST_ALMATOKENS, type AlmanaxMission } from './game/AlmanaxPass';
import { depositToGuildBank, withdrawFromGuildBank } from './game/Social';
import { Settings as SettingsIcon } from 'lucide-react';
import { MEGA_PETS, canEvolveMega, applyMegaPetBonus } from './game/MegaPets';
import { MYTHIC_PETS, canEvolveMythic } from './game/MythicPets';
import { SPELL_VARIANTS, type SpellVariantKey } from './game/SpellVariants';
import { ZONE_BESTIARY, computeZoneMastery, getAllZoneMastery, getZoneDisplayName, MASTERY_DAMAGE_BONUS, KILLS_PER_MONSTER_FOR_MASTERY, type ZoneId } from './game/Bestiary';
import { getWeeklyQuest, getWeekKey, getWeeklyResetIn, type WeeklyQuest } from './game/WeeklyQuests';
import { getSeasonInfo, getSeasonalObjectives, getSeasonRewards, type SeasonalObjective, type SeasonReward } from './game/SeasonalLadder';
import { currentWorldBoss, isWorldBossActive, fetchWorldBossServer, submitWorldBossDamage, type WorldBossServer } from './game/WorldBosses';
import { COSMETIC_SKINS, type CosmeticSkin } from './game/Cosmetics';
// Interfaces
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
  isMega?: boolean;
  isMythic?: boolean;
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
  rune_chance: { name: 'Cha Rune', emoji: '💧', statKey: 'chance', xpGain: 5 },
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
  },
  bwork_cub: {
    id: 'bwork_cub',
    name: 'Bwork Cub',
    emoji: '👶🪓',
    foodId: 'iron',
    foodName: 'Iron Ore',
    eggCost: 7500,
    description: 'A small Bwork who loves iron. Grants raw Strength.',
    getBonusText: (level) => `+${Math.round(level * 1.2)} Strength`,
    applyBonus: (level, stats) => {
      stats.strength = (stats.strength || 0) + Math.round(level * 1.2);
    }
  },
  ivory_tofu: {
    id: 'ivory_tofu',
    name: 'Ivory Tofu',
    emoji: '🤍🐤',
    foodId: 'wheat',
    foodName: 'Golden Wheat',
    eggCost: 9500,
    description: 'A rare albino Tofu. Grants Wisdom and a small drop bonus.',
    getBonusText: (level) => `+${level} Wisdom, +${(level * 0.4).toFixed(1)}% Drop`,
    applyBonus: (level, stats) => {
      stats.wisdom = (stats.wisdom || 0) + level;
      stats.luckDropRate = (stats.luckDropRate || 0) + (level * 0.004);
    }
  },
  ghost_tofu: {
    id: 'ghost_tofu',
    name: 'Ghost Tofu',
    emoji: '👻',
    foodId: 'tofu_feather',
    foodName: 'Tofu Feather',
    eggCost: 14000,
    description: 'A ghostly Tofu. Phases through harm. Grants Vitality and crit.',
    getBonusText: (level) => `+${Math.round(level * 1.2)} Max HP, +${(level * 0.3).toFixed(1)}% Crit`,
    applyBonus: (level, stats) => {
      stats.maxHp = (stats.maxHp || 0) + Math.round(level * 1.2);
      stats.critChance = (stats.critChance || 0) + (level * 0.003);
    }
  },
  dragon_piglet: {
    id: 'dragon_piglet',
    name: 'Dragon Piglet',
    emoji: '🐉🐷',
    foodId: 'pandala_silk',
    foodName: 'Pandala Silk',
    eggCost: 25000,
    description: 'A miniature Dragon Pig. Grants raw Strength and Damage.',
    getBonusText: (level) => `+${level} Strength, +${Math.round(level * 0.6)} Damage`,
    applyBonus: (level, stats) => {
      stats.strength = (stats.strength || 0) + level;
      stats.damage = (stats.damage || 0) + Math.round(level * 0.6);
    }
  },
  pandawan_cub: {
    id: 'pandawan_cub',
    name: 'Pandawan Cub',
    emoji: '🐼',
    foodId: 'pandala_silk',
    foodName: 'Pandala Silk',
    eggCost: 18000,
    description: 'A bamboo-loving cub. Grants Wisdom and Vitality.',
    getBonusText: (level) => `+${level} Wisdom, +${Math.round(level * 1.5)} Max HP`,
    applyBonus: (level, stats) => {
      stats.wisdom = (stats.wisdom || 0) + level;
      stats.maxHp = (stats.maxHp || 0) + Math.round(level * 1.5);
    }
  },
  red_bow_meow: {
    id: 'red_bow_meow',
    name: 'Red Bow Meow',
    emoji: '🐱🔥',
    foodId: 'fish',
    foodName: 'Astrub Gudgeon',
    eggCost: 6000,
    description: 'A fiery red feline. Loves fish and grants Intelligence.',
    getBonusText: (level) => `+${level} Intelligence`,
    applyBonus: (level, stats) => {
      stats.intelligence = (stats.intelligence || 0) + level;
    }
  },
  red_dragoone: {
    id: 'red_dragoone',
    name: 'Red Dragoone',
    emoji: '🐉🔥',
    foodId: 'pandala_silk',
    foodName: 'Pandala Silk',
    eggCost: 15000,
    description: 'A legendary baby dragon. Loves Pandala Silk and grants Intelligence & Wisdom.',
    getBonusText: (level) => `+${level} Intelligence, +${Math.round(level * 0.5)} Wisdom`,
    applyBonus: (level, stats) => {
      stats.intelligence = (stats.intelligence || 0) + level;
      stats.wisdom = (stats.wisdom || 0) + Math.round(level * 0.5);
    }
  },
  // Premium legendary pet hatched from the `golden_tofu_egg` item sold in the
  // Roses-of-the-Sands shop (1000 roses). Tuned a bit above ivory_tofu since
  // it has no gold-shop alternative and roses are slow to accrue.
  golden_tofu: {
    id: 'golden_tofu',
    name: 'Golden Tofu',
    emoji: '✨🐤',
    foodId: 'tofu_feather',
    foodName: 'Tofu Feather',
    eggCost: 0,
    description: 'A legendary radiant Tofu. Grants raw Wisdom, Drop Chance, and a generous Crit boost.',
    getBonusText: (level) => `+${Math.round(level * 1.5)} Wisdom, +${(level * 0.6).toFixed(1)}% Drop, +${(level * 0.5).toFixed(1)}% Crit`,
    applyBonus: (level, stats) => {
      stats.wisdom = (stats.wisdom || 0) + Math.round(level * 1.5);
      stats.luckDropRate = (stats.luckDropRate || 0) + (level * 0.006);
      stats.critChance = (stats.critChance || 0) + (level * 0.005);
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
  weekly_miniboss_hunter: {
    id: 'weekly_miniboss_hunter',
    name: 'Hunter of the Week 🏹',
    bonusText: '+10 All Resistances (cosmetic prestige)',
    applyBonus: (stats) => {
      stats.strength = (stats.strength || 0) + 5;
      stats.intelligence = (stats.intelligence || 0) + 5;
      stats.agility = (stats.agility || 0) + 5;
      stats.chance = (stats.chance || 0) + 5;
    }
  },
  tournament_champion: {
    id: 'tournament_champion',
    name: 'Tournament Champion 🏟️',
    bonusText: '+40 Max HP, +10 Wisdom',
    applyBonus: (stats) => {
      stats.maxHp = (stats.maxHp || 0) + 40;
      stats.wisdom = (stats.wisdom || 0) + 10;
    }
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
  arena_legend: {
    id: 'arena_legend',
    name: 'Colosseum Legend 👑',
    bonusText: '+50 Max HP, +15 All Stats, +10 Wisdom',
    applyBonus: (stats) => {
      stats.maxHp = (stats.maxHp || 0) + 50;
      stats.strength = (stats.strength || 0) + 15;
      stats.intelligence = (stats.intelligence || 0) + 15;
      stats.agility = (stats.agility || 0) + 15;
      stats.chance = (stats.chance || 0) + 15;
      stats.wisdom = (stats.wisdom || 0) + 10;
    }
  },
  spire_conqueror: {
    id: 'spire_conqueror',
    name: 'Spire Conqueror 🗼',
    bonusText: '+100 Max HP, +20 All Stats, +1 AP',
    applyBonus: (stats) => {
      stats.maxHp = (stats.maxHp || 0) + 100;
      stats.strength = (stats.strength || 0) + 20;
      stats.intelligence = (stats.intelligence || 0) + 20;
      stats.agility = (stats.agility || 0) + 20;
      stats.chance = (stats.chance || 0) + 20;
      stats.ap = (stats.ap || 0) + 1;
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
  },
  millionaire: {
    id: 'millionaire',
    name: 'Millionaire',
    bonusText: '+10% Gold from combat',
    applyBonus: (stats) => { stats.kamasPct = (stats.kamasPct || 0) + 0.10; }
  },
  dofus_collector: {
    id: 'dofus_collector',
    name: 'Dofus Collector',
    bonusText: '+30 Max HP, +5 All Stats',
    applyBonus: (stats) => {
      stats.maxHp = (stats.maxHp || 0) + 30;
      stats.strength = (stats.strength || 0) + 5;
      stats.intelligence = (stats.intelligence || 0) + 5;
      stats.agility = (stats.agility || 0) + 5;
      stats.chance = (stats.chance || 0) + 5;
    }
  },
  bounty_hunter: {
    id: 'bounty_hunter',
    name: 'Bounty Hunter',
    bonusText: '+10 Strength, +10 Agility',
    applyBonus: (stats) => {
      stats.strength = (stats.strength || 0) + 10;
      stats.agility = (stats.agility || 0) + 10;
    }
  },
  dimensional_walker: {
    id: 'dimensional_walker',
    name: 'Dimensional Walker',
    bonusText: '+50 Max HP, +5% Drop Chance',
    applyBonus: (stats) => {
      stats.maxHp = (stats.maxHp || 0) + 50;
      stats.luckDropRate = (stats.luckDropRate || 0) + 0.05;
    }
  },
  zinit_climber: {
    id: 'zinit_climber',
    name: 'Zinit Climber',
    bonusText: '+1 AP',
    applyBonus: (stats) => { stats.ap = (stats.ap || 0) + 1; }
  },
  zinit_summit: {
    id: 'zinit_summit',
    name: 'Sage of the Summit',
    bonusText: '+1 AP, +1 MP',
    applyBonus: (stats) => {
      stats.ap = (stats.ap || 0) + 1;
      stats.mp = (stats.mp || 0) + 1;
    }
  },
  pandala_harmony: {
    id: 'pandala_harmony',
    name: 'Pandala Harmony',
    bonusText: '+20 Wisdom',
    applyBonus: (stats) => { stats.wisdom = (stats.wisdom || 0) + 20; }
  },
  frigost_survivor: {
    id: 'frigost_survivor',
    name: 'Frigost Survivor',
    bonusText: '+100 Max HP',
    applyBonus: (stats) => { stats.maxHp = (stats.maxHp || 0) + 100; }
  },
  fisherman: {
    id: 'fisherman',
    name: 'Master Fisherman',
    bonusText: '+10 Chance, +5 Wisdom',
    applyBonus: (stats) => {
      stats.chance = (stats.chance || 0) + 10;
      stats.wisdom = (stats.wisdom || 0) + 5;
    }
  },
  almanax_devotee: {
    id: 'almanax_devotee',
    name: 'Almanax Devotee',
    bonusText: '+15 Wisdom',
    applyBonus: (stats) => { stats.wisdom = (stats.wisdom || 0) + 15; }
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



export const isInventoryCraftSlot = (slot: string) => slot === 'key' || slot === 'food' || slot === 'scroll';

// Shared empty progress array for quests that haven't been started. Using one
// frozen module-level reference keeps React.memo equality stable across renders
// of <QuestCard> for inactive quests.
const EMPTY_QUEST_PROGRESS: number[] = Object.freeze([]) as unknown as number[];

export const getEquipmentItemFromId = (itemId: string): EquipmentItem | null => {
  const baseId = itemId.split('-')[0];
  const recipe = RECIPES.find(r => r.id === baseId);
  if (recipe) {
    return { ...recipe } as unknown as EquipmentItem;
  }
  const dbItem = ITEMS_DATABASE[baseId];
  if (dbItem && (baseId.endsWith('_dofus') || baseId.includes('dofus') || ['hat', 'cape', 'cloak', 'weapon', 'ring', 'amulet', 'boots', 'belt', 'dofus', 'shield'].includes(dbItem.type))) {
    return {
      id: dbItem.id,
      name: dbItem.name,
      slot: (baseId.endsWith('_dofus') || baseId.includes('dofus')) ? 'dofus' : (dbItem.type as any),
      rarity: (dbItem.rarity as any) || 'common',
      stats: dbItem.stats || {},
      cost: {},
    };
  }
  return null;
};

export const CRAFT_SLOT_LABELS: Record<string, string> = {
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
  const dbItem = ITEMS_DATABASE[itemId];
  if (dbItem) return dbItem.name;
  const recipe = RECIPES.find(r => r.id === itemId);
  return recipe?.name || itemId.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

const formatDropChance = (chance: number, itemId: string) => {
  return `${Math.min(chance * 100, 100).toFixed(itemId.endsWith('_dofus') ? 2 : 1)}%`;
};

const formatDropQty = (qty: [number, number]) => {
  return qty[0] === qty[1] ? `x${qty[0]}` : `x${qty[0]}-${qty[1]}`;
};

// Global cooldown between any food-eat action while in combat. Out of combat
// the cooldown is bypassed so the player can freely heal between fights.
// Named BREAD_* historically; applies to every consumable food (bread, soups,
// fried fish, omelette, stew).
export const BREAD_COOLDOWN_MS = 4000;
// Hard cap on how many foods the player can eat during a single combat
// encounter. Combined with BREAD_COOLDOWN_MS this prevents spam-healing through
// fights you couldn't otherwise win.
export const MAX_FOOD_PER_FIGHT = 3;

// Combat Challenges (module-scope so the array reference is stable across renders;
// otherwise `spawnMonster` would be recreated every render and break any effect
// that depends on it, e.g. the post-defeat recovery timer).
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

export const getCharacteristicPointCost = (currentValue: number) => {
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

export const getAffordableCharacteristicGain = (currentValue: number, availablePoints: number, requestedGain: number) => {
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
export function getMagingCap(itemInstance: EquipmentItem, statKey: string): MagingCapResult {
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

export const GATHER_RESOURCES = [
  { id: 'wheat', name: 'Golden Wheat', emoji: '🌾', duration: 3.5, levelReq: 1, color: '#fbbf24' },
  { id: 'wood', name: 'Ash Wood', emoji: '🪓', duration: 5.0, levelReq: 3, color: '#a16207' },
  { id: 'fish', name: 'Astrub Gudgeon', emoji: '🐟', duration: 6.5, levelReq: 5, color: '#60a5fa' },
  { id: 'iron', name: 'Iron Ore', emoji: '⛏️', duration: 8.0, levelReq: 8, color: '#94a3b8' },
  { id: 'sunflower_seed', name: 'Sunflower Seeds', emoji: '🌻', duration: 10.0, levelReq: 12, color: '#22c55e' }
];

// ============= HIRELING SYSTEM (A3) =============
// Passive NPC heroes that gather resources online and offline.
// Production rate is one resource per HIRELING_SECONDS_PER_UNIT seconds, per hireling.
export const HIRELING_SECONDS_PER_UNIT = 60;
export const HIRELING_HIRE_COST = 5000;
export const HIRELING_MAX_COUNT = 3;
const HIRELING_NAMES = [
  'Brikabrok', 'Justice Khan', 'Daria Nallog', 'Pandalf', 'Tichuk',
  'Kerubim', 'Joris', 'Otomai', 'Mr. Peabody', 'Allister'
];
export const HIRELING_LEVEL_LOCK = 5; // need character level >= this to start hiring
const pickHirelingName = (existing: string[]): string => {
  const free = HIRELING_NAMES.filter(n => !existing.includes(n));
  if (free.length === 0) return `Recruit ${Math.floor(Math.random() * 999)}`;
  return free[Math.floor(Math.random() * free.length)];
};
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
  { id: 'kaniger_fur', itemName: 'Kaniger Fur', itemEmoji: '🐆', quantity: 3, rewardXp: 4500, rewardGold: 2000, buffType: 'xp_bonus', buffName: 'Wild Hunter Blessing', buffDesc: '+20% extra combat experience (XP)' },
  { id: 'blop_petal', itemName: 'Blop Petal', itemEmoji: '🌸', quantity: 6, rewardXp: 3200, rewardGold: 1300, buffType: 'damage_bonus', buffName: "Blop's Vigour", buffDesc: '+10% increased damage' },
  { id: 'sparkling_pebble', itemName: 'Sparkling Pebble', itemEmoji: '✨', quantity: 5, rewardXp: 5500, rewardGold: 2200, buffType: 'gather_speed', buffName: "Geomancer's Speed", buffDesc: '+20% faster harvesting speed' },
  { id: 'crimson_pebble', itemName: 'Crimson Pebble', itemEmoji: '🩸', quantity: 4, rewardXp: 7500, rewardGold: 3000, buffType: 'damage_bonus', buffName: 'Crimson Resolve', buffDesc: '+10% increased damage' },
  { id: 'pandala_silk', itemName: 'Pandala Silk', itemEmoji: '🧵', quantity: 5, rewardXp: 9000, rewardGold: 3500, buffType: 'xp_bonus', buffName: 'Pandawan Wisdom', buffDesc: '+20% extra combat experience (XP)' },
  { id: 'mangrove_resin', itemName: 'Mangrove Resin', itemEmoji: '🟤', quantity: 6, rewardXp: 12000, rewardGold: 4500, buffType: 'damage_bonus', buffName: "Otomai's Brew", buffDesc: '+10% increased damage' },
  { id: 'venomtail_ivy', itemName: 'Venomtail Ivy', itemEmoji: '🌿', quantity: 6, rewardXp: 13000, rewardGold: 5000, buffType: 'xp_bonus', buffName: 'Toxic Inspiration', buffDesc: '+20% extra combat experience (XP)' },
  { id: 'frosty_pelt', itemName: 'Frosty Pelt', itemEmoji: '🥶', quantity: 4, rewardXp: 18000, rewardGold: 7500, buffType: 'gather_speed', buffName: 'Frigid Focus', buffDesc: '+20% faster harvesting speed' },
  { id: 'dimensional_shard', itemName: 'Dimensional Shard', itemEmoji: '💠', quantity: 3, rewardXp: 28000, rewardGold: 12000, buffType: 'damage_bonus', buffName: 'Dimensional Edge', buffDesc: '+10% increased damage' }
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

export const getInventoryItemDetails = (itemId: string) => {
  if (['sand_chest', 'gilded_chest', 'legendary_dragon_chest'].includes(itemId)) {
    const cleanName = itemId
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    const prices: Record<string, number> = {
      sand_chest: 250,
      gilded_chest: 800,
      legendary_dragon_chest: 3000
    };
    const emojis: Record<string, string> = {
      sand_chest: '📦',
      gilded_chest: '📦⭐',
      legendary_dragon_chest: '💎📦'
    };
    return {
      id: itemId,
      name: cleanName,
      emoji: emojis[itemId] || '📦',
      price: prices[itemId] || 500
    };
  }

  // First check if it is in the ITEMS_DATABASE
  const dbItem = ITEMS_DATABASE[itemId];
  if (dbItem) {
    return {
      id: itemId,
      name: dbItem.name,
      emoji: dbItem.icon || '📦',
      price: dbItem.price || 1
    };
  }

  // Handle runes
  if (itemId.startsWith('rune_')) {
    const rTemplate = RUNE_TEMPLATES[itemId];
    if (rTemplate) {
      return {
        id: itemId,
        name: rTemplate.name,
        emoji: rTemplate.emoji,
        price: 15
      };
    }
  }

  // Handle scrolls
  if (itemId.startsWith('scroll_')) {
    const stat = itemId.replace('scroll_', '');
    const capitalizedStat = stat.charAt(0).toUpperCase() + stat.slice(1);
    return {
      id: itemId,
      name: `${capitalizedStat} Scroll`,
      emoji: '📜',
      price: 500
    };
  }

  // Handle keys (if not in ITEMS_DATABASE)
  if (itemId.endsWith('_key') || itemId.includes('key')) {
    const cleanName = itemId
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    return {
      id: itemId,
      name: cleanName,
      emoji: '🔑',
      price: 50
    };
  }

  // Generic fallback
  const cleanName = itemId
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return {
    id: itemId,
    name: cleanName,
    emoji: '📦',
    price: 5
  };
};

export const getItemCategoryValue = (itemId: string) => {
  if (['bread', 'gudgeon_soup', 'fried_gudgeon', 'tofu_omelette', 'prespic_bristle_stew', 'sand_chest', 'gilded_chest', 'legendary_dragon_chest'].includes(itemId)) {
    return 1; // Consumables
  }
  if (itemId.startsWith('scroll_')) {
    return 2; // Scrolls
  }
  if (itemId.endsWith('_key') || itemId.includes('key')) {
    return 3; // Keys
  }
  if (itemId.startsWith('rune_')) {
    return 4; // Runes
  }
  return 5; // Standard materials
};

// --- Crafting recipe metadata (hoisted to module scope so memoized tab components
// can use them without taking unstable closures from App as props) ---
export const SET_LEVELS: Record<string, number> = {
  adventurer_set: 1,
  gobball_set: 10,
  tofu_set: 10,
  prespic_set: 20,
  red_scara_set: 30,
  green_scara_set: 30,
  blue_scara_set: 30,
  white_scara_set: 30,
  bwork_set: 50,
  feudala_set: 50,
  terradala_set: 50,
  akwadala_set: 50,
  aerdala_set: 50,
  kitsou_set: 60,
  ancestral_set: 70,
  glacial_set: 85,
  soft_oak_set: 100,
  moowolf_set: 110,
};

export const getOptimalLevel = (recipe: EquipmentItem): number => {
  if (recipe.setName && SET_LEVELS[recipe.setName] !== undefined) {
    return SET_LEVELS[recipe.setName];
  }
  const nonSetLevels: Record<string, number> = {
    iop_wooden_sword: 1,
    cra_wooden_bow: 1,
    eniripsa_wand: 1,
    royal_gobball_sword: 30,
    crackler_blade: 50,
    icebreaker_sword: 85,
    gladiator_greatsword: 80,
    god_rod: 50,
    toy_hammer: 70,
    ring_brave: 20,
    amulet_luck: 15,
    crackler_amulet: 50,
    dark_vlad_cape: 70,
    boots_speed: 40,
    ring_of_ap: 60,
    solomonk: 80,
    overlord_cloak: 100,
    blop_ring: 50,
    kaniger_boots: 60,
    moon_amulet: 90,
    tofu_dungeon_key: 10,
    gobball_dungeon_key: 15,
    prespic_dungeon_key: 25,
    crackler_dungeon_key: 50,
    moon_dungeon_key: 70,
    fried_gudgeon: 1,
    bread: 5,
    gudgeon_soup: 10,
    tofu_omelette: 15,
    prespic_bristle_stew: 25,
    cawwot_dofus: 40,
    turquoise_dofus: 60,
    crimson_dofus: 80,
    emerald_dofus: 80,
    moon_dofus: 90,
    vulbis_dofus: 100,
    ochre_dofus: 120,
    scroll_vitality: 1,
    scroll_strength: 1,
    scroll_intelligence: 1,
    scroll_agility: 1,
    scroll_chance: 1,
    scroll_wisdom: 1,
  };
  return nonSetLevels[recipe.id] || 1;
};

// Cost helper for the academy permanent upgrades shown in the Stats tab.
export const upgradeCost = (levelReq: number, multiplier = 1.6) => {
  return Math.round(100 * Math.pow(multiplier, levelReq));
};

// Stable callback factory: keeps the public callback reference stable across
// renders while always calling the latest closure value. Lets us pass handlers
// from App into React.memo'd tab components without breaking memoization.
export function useStableCallback<T extends (...args: any[]) => any>(fn: T): T {
  const ref = useRef(fn);
  ref.current = fn;
  return useCallback(((...args: any[]) => ref.current(...args)) as T, []);
}

// Enrich MONSTERS drops dynamically with craftable items based on their recipe ingredients
(() => {
  // Base recipe-equipment drop chances. Note these get multiplied at runtime
  // by `dropChanceMultiplier` (prospecting × prestige × MP × luck), which can
  // easily reach ~5–8× in mid/late game. Keep the *base* low so the displayed
  // chance after multipliers stays in idle-game range (~1.5% for commons,
  // sub-1% for rare, etc.) — otherwise gear stacks up too fast in a few hours.
  const RECIPE_RARITY_DROP_CHANCES: Record<string, number> = {
    common: 0.0025,      // 0.25% base  → ~1.5% with 6× multiplier
    rare: 0.0012,        // 0.12% base  → ~0.7% with 6× multiplier
    epic: 0.0005,        // 0.05% base  → ~0.3% with 6× multiplier
    legendary: 0.00015,  // 0.015% base → ~0.09% with 6× multiplier
    mythic: 0.00005,     // 0.005% base → ~0.03% with 6× multiplier
  };

  RECIPES.forEach(recipe => {
    // Exclude keys, food, scrolls, and dofus
    const isExcluded =
      recipe.slot === 'key' || recipe.id.endsWith('_key') ||
      recipe.slot === 'food' || recipe.id.endsWith('_soup') || recipe.id.endsWith('_bread') || recipe.id === 'bread' ||
      recipe.slot === 'scroll' || recipe.id.startsWith('scroll_') ||
      recipe.slot === 'dofus' || recipe.id.endsWith('_dofus');

    if (isExcluded) return;

    // Get drop chance based on recipe rarity
    const initialChance = RECIPE_RARITY_DROP_CHANCES[recipe.rarity] || 0.005;

    // Find all ingredients of this recipe
    const ingredientIds = Object.keys(recipe.cost || {});
    if (ingredientIds.length === 0) return;

    // Append this recipe item as a drop to monsters that drop any of its ingredients
    MONSTERS.forEach(monster => {
      const dropsIngredient = monster.drops?.some(drop => ingredientIds.includes(drop.item));
      if (dropsIngredient) {
        // Check if the item is already in the monster's drops to avoid duplicates
        const alreadyDrops = monster.drops.some(drop => drop.item === recipe.id);
        if (!alreadyDrops) {
          let baseChance = initialChance;
          // Adjust chance slightly based on the monster level (higher lvl bosses/mobs drop high lvl gear better)
          // If the recipe level required is higher than the monster level, reduce the chance
          const reqLvl = getOptimalLevel(recipe);
          if (monster.level < reqLvl) {
            baseChance *= 0.1; // 10 times rarer if monster is underleveled
          }

          if (baseChance > 0) {
            monster.drops.push({
              item: recipe.id,
              chance: baseChance,
              qty: [1, 1]
            });
          }
        }
      }
    });
  });
})();

function getSortedContributors(contributors: any): { name: string; damage: number; id: string }[] {
  if (!contributors) return [];
  return Object.entries(contributors)
    .map(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        return {
          id: key,
          name: (value as any).name || key,
          damage: Number((value as any).damage) || 0
        };
      } else {
        return {
          id: key,
          name: key,
          damage: Number(value) || 0
        };
      }
    })
    .sort((a, b) => b.damage - a.damage);
}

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
  const [showCreateForm, setShowCreateForm] = useState(false);

  const characterCreated = screen === 'game';
  const [selectedClassId, setSelectedClassId] = useState<'iop' | 'cra' | 'eniripsa' | 'sacrier' | 'enutrof'>('iop');
  const [charName, setCharName] = useState('');

  // Character stats
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [gold, setGold] = useState(100);
  const [statPoints, setStatPoints] = useState(0);
  const [purchasedStatsCount, setPurchasedStatsCount] = useState(0);
  const [baseStats, setBaseStats] = useState(normalizeBaseStats());

  // Level Up Overlay State
  const [levelUpOverlay, setLevelUpOverlay] = useState<{
    oldLevel: number;
    newLevel: number;
    statPointsGained: number;
    unlockedSpells: any[];
  } | null>(null);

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
    inputType?: string;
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
    inputType: 'text',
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

  const showPrompt = (message: string, defaultValue: string, onConfirm: (val: string) => void, onCancel?: () => void, inputType = 'text') => {
    setPromptConfig({
      isOpen: true,
      message,
      defaultValue,
      inputType,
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
    ring2: null,
    shield: null,
    amulet: null,
    boots: null,
    belt: null,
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
  const [autoRepeatDungeonId, setAutoRepeatDungeonId] = useState<string | null>(null);
  // Tracks whether the current dungeon run was launched from Explore Mode so we
  // can return the player to the explore map after completion / defeat instead
  // of leaving them in the regular zone-combat loop.
  const [dungeonStartedFromExplore, setDungeonStartedFromExplore] = useState<boolean>(false);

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
  const [activeTab, setActiveTab] = useState<'adventure' | 'gathering' | 'crafting' | 'shop' | 'inventory' | 'social' | 'mastery' | 'pets' | 'achievements' | 'quests' | 'spells' | 'almanax' | 'colosseum' | 'anomaly' | 'codex' | 'encyclopedia'>('adventure');



  // Guild & Perceptor States
  const [socialSubTab, setSocialSubTab] = useState<'leaderboard' | 'guild' | 'chat' | 'marketplace' | 'raid' | 'world_boss' | 'friends' | 'guild_bank'>('leaderboard');
  const [codexSubTab, setCodexSubTab] = useState<'trophies' | 'lore' | 'talents' | 'expeditions'>('trophies');
  const [unlockedTalents, setUnlockedTalents] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem('dofus_talents_v1');
      if (!raw) return new Set();
      const arr = JSON.parse(raw) as string[];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  });
  // ===== Round 4 deferred-panel state =====
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loadoutsOpen, setLoadoutsOpen] = useState(false);
  const [loadouts, setLoadouts] = useState<Loadout[]>([]);
  const [loginStreakOpen, setLoginStreakOpen] = useState(false);
  const [loginStreakState, setLoginStreakState] = useState<DailyLoginState | null>(null);
  const [shoppingListOpen, setShoppingListOpen] = useState(false);
  const [wishlist, setWishlist] = useState<Wishlist>([]);
  // In-game replacement for window.confirm / window.prompt — see useDialog().
  const dialog = useDialog();
  // Per-character item lock set (base item ids). Auto-sell and bulk-sell
  // operations skip ids in this set.
  const [lockedItems, setLockedItems] = useState<Set<string>>(() => new Set());
  // Transient "recently looted" buffer for the inventory mini-QoL chip row.
  // Not persisted — it's a session-scoped UX nicety.
  const [recentlyLooted, setRecentlyLooted] = useState<{ itemId: string; qty: number; ts: number }[]>([]);
  const [gameSettings, setGameSettings] = useState<GameSettings>(() => {
    try {
      const raw = localStorage.getItem('dofus_settings_v1');
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      const merged: GameSettings = {
        ...DEFAULT_SETTINGS,
        ...parsed,
        // Deep-merge keybinds so older saves get any newly-added action defaults.
        keybinds: { ...DEFAULT_KEYBINDS, ...(parsed.keybinds || {}) },
      } as GameSettings;
      // Clamp numeric ranges so a corrupted save can't blow past the slider bounds.
      const clamp = (v: unknown, min: number, max: number, fallback: number) => {
        const n = typeof v === 'number' && isFinite(v) ? v : fallback;
        return Math.max(min, Math.min(max, n));
      };
      merged.musicVolume = clamp(merged.musicVolume, 0, 1, DEFAULT_SETTINGS.musicVolume);
      merged.sfxVolume = clamp(merged.sfxVolume, 0, 1, DEFAULT_SETTINGS.sfxVolume);
      merged.autoSaveSec = clamp(merged.autoSaveSec, 10, 120, DEFAULT_SETTINGS.autoSaveSec);
      merged.toastDurationMs = clamp(merged.toastDurationMs, 1000, 8000, DEFAULT_SETTINGS.toastDurationMs);
      merged.combatTooltipDelayMs = clamp(merged.combatTooltipDelayMs, 0, 1500, DEFAULT_SETTINGS.combatTooltipDelayMs);
      return merged;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [contractsState, setContractsState] = useState<{
    date: string;
    accepted: string[];
    completed: string[];
    progress: Record<string, number>;
  }>(() => {
    try {
      const raw = localStorage.getItem('dofus_contracts_v1');
      if (raw) return JSON.parse(raw);
    } catch { /* fallthrough */ }
    return { date: new Date().toISOString().slice(0, 10), accepted: [], completed: [], progress: {} };
  });
  const [expeditionInstances, setExpeditionInstances] = useState<ExpeditionInstance[]>(() => {
    try {
      const raw = localStorage.getItem('dofus_expeditions_v1');
      if (raw) return JSON.parse(raw) as ExpeditionInstance[];
    } catch { /* fallthrough */ }
    return [];
  });
  const [almanaxPass, setAlmanaxPass] = useState<{
    almapointsTotal: number;
    premiumUnlocked: boolean;
    missionProgress: Record<string, number>;
    claimedRewards: number[];
    claimedPremiumRewards: number[];
    completedMissions: string[];
    date: string;
  }>(() => {
    try {
      const raw = localStorage.getItem('dofus_almanax_pass_v1');
      if (raw) return JSON.parse(raw);
    } catch { /* fallthrough */ }
    return {
      almapointsTotal: 0,
      premiumUnlocked: false,
      missionProgress: {},
      claimedRewards: [],
      claimedPremiumRewards: [],
      completedMissions: [],
      date: new Date().toISOString().slice(0, 10),
    };
  });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [friendsList, setFriendsList] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('dofus_friends_v1') || '[]') as string[];
    } catch {
      return [];
    }
  });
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
  // Per-spell combat priority: 0 = disabled, 1 = low, 2 = normal (default), 3 = high.
  // Used to weight the random spell selection in performCombatAction so the player
  // can favour or exclude specific abilities from the auto-combat rotation.
  const [spellPriorities, setSpellPriorities] = useState<Record<string, number>>({});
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
  // Local storage persistence helper for adventure banner minimization states
  const getInitialEventMinimizedState = (storageKey: string, activeVal: string | undefined) => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (!activeVal) return false;
      if (stored === activeVal) {
        return true; // User explicitly minimized this specific event
      }
      if (stored === 'restored_' + activeVal) {
        return false; // User explicitly restored this specific event
      }
      // First load or new event: default to minimized (true) on mobile, not minimized (false) on desktop
      return window.innerWidth <= 768;
    } catch {
      return false;
    }
  };

  const [hideMonsterOfDay, setHideMonsterOfDayState] = useState<boolean>(() => {
    const active = getDailyFeaturedMonster()?.name;
    return getInitialEventMinimizedState('minimized_MonsterOfDay_val', active);
  });
  const setHideMonsterOfDay = (val: boolean) => {
    setHideMonsterOfDayState(val);
    try {
      const active = getDailyFeaturedMonster()?.name;
      if (active) {
        if (val) {
          localStorage.setItem('minimized_MonsterOfDay_val', active);
        } else {
          localStorage.setItem('minimized_MonsterOfDay_val', 'restored_' + active);
        }
      }
    } catch { }
  };

  const [hideWeeklyTournament, setHideWeeklyTournamentState] = useState<boolean>(() => {
    const active = getCurrentTournamentWeekKey();
    return getInitialEventMinimizedState('minimized_WeeklyTournament_val', active);
  });
  const setHideWeeklyTournament = (val: boolean) => {
    setHideWeeklyTournamentState(val);
    try {
      const active = getCurrentTournamentWeekKey();
      if (active) {
        if (val) {
          localStorage.setItem('minimized_WeeklyTournament_val', active);
        } else {
          localStorage.setItem('minimized_WeeklyTournament_val', 'restored_' + active);
        }
      }
    } catch { }
  };

  const [hideFeaturedHunt, setHideFeaturedHuntState] = useState<boolean>(() => {
    const active = getCurrentWeekKey();
    return getInitialEventMinimizedState('minimized_FeaturedHunt_val', active);
  });
  const setHideFeaturedHunt = (val: boolean) => {
    setHideFeaturedHuntState(val);
    try {
      const active = getCurrentWeekKey();
      if (active) {
        if (val) {
          localStorage.setItem('minimized_FeaturedHunt_val', active);
        } else {
          localStorage.setItem('minimized_FeaturedHunt_val', 'restored_' + active);
        }
      }
    } catch { }
  };

  const [hideMoodEvent, setHideMoodEventState] = useState<boolean>(() => {
    const active = getActiveWorldEvent()?.name;
    return getInitialEventMinimizedState('minimized_MoodEvent_val', active);
  });
  const setHideMoodEvent = (val: boolean) => {
    setHideMoodEventState(val);
    try {
      const active = getActiveWorldEvent()?.name;
      if (active) {
        if (val) {
          localStorage.setItem('minimized_MoodEvent_val', active);
        } else {
          localStorage.setItem('minimized_MoodEvent_val', 'restored_' + active);
        }
      }
    } catch { }
  };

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
  const [questsSubTab, setQuestsSubTab] = useState<'campaign' | 'bounty' | 'alignment' | 'treasureHunt' | 'harvest' | 'daily' | 'seasonal'>('campaign');
  const [worldBossServer, setWorldBossServer] = useState<WorldBossServer | null>(null);
  const [worldBossLoading, setWorldBossLoading] = useState<boolean>(false);
  const [seasonXp, setSeasonXp] = useState<number>(0);
  const [seasonClaimedLevels, setSeasonClaimedLevels] = useState<number[]>([]);
  const [seasonObjectivesProgress, setSeasonObjectivesProgress] = useState<Record<string, number>>({});
  const [unlockedCosmeticSkins, setUnlockedCosmeticSkins] = useState<string[]>([]);
  const [equippedCosmeticSkins, setEquippedCosmeticSkins] = useState<Record<string, string>>({});
  const [claimedWorldBosses, setClaimedWorldBosses] = useState<string[]>([]);
  const [lastWorldBossChallenge, setLastWorldBossChallenge] = useState<number>(0);
  const [worldBossCombat, setWorldBossCombat] = useState<{
    playerHp: number;
    playerMaxHp: number;
    bossHp: number;
    bossMaxHp: number;
    damageDealt: number;
    isActive: boolean;
    logs: string[];
  } | null>(null);
  const [localWorldBossState, setLocalWorldBossState] = useState<any | null>(null);
  const worldBossFightDamageRef = useRef<number>(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [completedHarvestSouls, setCompletedHarvestSouls] = useState<string[]>([]);
  const [runeSockets, setRuneSockets] = useState<Record<string, string[]>>({
    hat: [], cloak: [], weapon: [], ring: [], ring2: [], shield: [], amulet: [], boots: [], belt: []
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
  const [craftingViewMode, setCraftingViewMode] = useState<'set' | 'individual'>('set');
  const [collapsedSets, setCollapsedSets] = useState<Record<string, boolean>>({});
  // Pagination for the flat crafting grids ("Other Equipment", individual view, consumables).
  // Keeps DOM size small so hover/click stays smooth even with 100+ recipes.
  const CRAFTING_PAGE_SIZE = 24;
  const [craftingEquipPage, setCraftingEquipPage] = useState(0);
  const [craftingConsumablesPage, setCraftingConsumablesPage] = useState(0);
  // Quest list pagination + memoized cards keep ticks from re-rendering 40+ quest cards.
  const QUESTS_PAGE_SIZE = 10;
  const [questsPage, setQuestsPage] = useState(0);
  // Quest tab filter: 'all' | 'active' | 'available' | 'completed'.
  // Lets the player focus on quests in progress vs. quests already cleared.
  const [questsFilter, setQuestsFilter] = useState<'all' | 'active' | 'available' | 'completed'>('all');
  // Dofus bad-luck protection: counts failed roll attempts per *_dofus item id.
  // Each miss adds +1% multiplicative bonus (capped at +400%). Resets on drop.
  const [dofusPity, setDofusPity] = useState<Record<string, number>>({});
  // Inventory materials filter (D1)
  const [inventorySearch, setInventorySearch] = useState('');
  // Inventory materials category filter: 'all' | 'consumables' | 'scrolls' | 'keys' | 'runes' | 'materials'
  // Mirrors the buckets returned by getItemCategoryValue() so filtering stays in lockstep with sorting.
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<'all' | 'consumables' | 'scrolls' | 'keys' | 'runes' | 'materials'>('all');
  // Crafted bag filters: slot bucket, rarity, and a "forgemaged only" toggle.
  // Filtering is applied to the stacked-bag groups so counts stay group-accurate.
  type CraftedSlotFilter = 'all' | 'hat' | 'cloak' | 'weapon' | 'shield' | 'ring' | 'amulet' | 'boots' | 'belt' | 'dofus';
  type CraftedRarityFilter = 'all' | 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  const [craftedSlotFilter, setCraftedSlotFilter] = useState<CraftedSlotFilter>('all');
  const [craftedRarityFilter, setCraftedRarityFilter] = useState<CraftedRarityFilter>('all');
  const [craftedFmOnly, setCraftedFmOnly] = useState<boolean>(false);
  const [forgemagicSearch, setForgemagicSearch] = useState('');
  const [forgemagicSlotFilter, setForgemagicSlotFilter] = useState<'all' | 'hat' | 'cloak' | 'weapon' | 'shield' | 'ring' | 'amulet' | 'boots' | 'belt'>('all');
  // Achievements filters: by category and by completion status. Kept UI-only (not persisted).
  type AchievementCategoryFilter = 'all' | 'level' | 'combat' | 'gathering' | 'crafting' | 'pet' | 'quest';
  type AchievementStatusFilter = 'all' | 'in_progress' | 'ready' | 'claimed' | 'locked';
  const [achievementCategoryFilter, setAchievementCategoryFilter] = useState<AchievementCategoryFilter>('all');
  const [achievementStatusFilter, setAchievementStatusFilter] = useState<AchievementStatusFilter>('all');
  // Idle auto-pause: if currentHp drops below this fraction of maxHp, pause adventure (0 disables)
  const [autoPauseHpThreshold, setAutoPauseHpThreshold] = useState<number>(0);
  // Hireling state (A3) - persistent NPC heroes that gather/craft passively
  const [hirelings, setHirelings] = useState<{ id: string; name: string; profession: 'gathering' | 'crafting' | 'idle'; targetId: string | null; hiredAt: number }[]>([]);
  const [hirelingLastTickAt, setHirelingLastTickAt] = useState<number>(Date.now());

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
  const [showInstallBanner, setShowInstallBannerState] = useState<boolean>(() => {
    try {
      const dismissedTime = localStorage.getItem('pwa_banner_dismissed_time');
      if (dismissedTime) {
        const timeDiff = Date.now() - parseInt(dismissedTime, 10);
        if (timeDiff < 5 * 24 * 60 * 60 * 1000) {
          return false; // Less than 5 days ago, do not show
        }
      }
      return true;
    } catch {
      return true;
    }
  });

  const handleDismissInstallBanner = () => {
    setShowInstallBannerState(false);
    try {
      localStorage.setItem('pwa_banner_dismissed_time', Date.now().toString());
    } catch { }
  };
  const [isKicked, setIsKicked] = useState(false);
  // Info popup for the header AP/MP stat box. Hovered or clicked to reveal what each stat does in combat.
  // The popup uses position: fixed (with a ref on the box) so it escapes the stacking context created
  // by the header's hover transform — otherwise other panels render above it.
  const [apMpInfoOpen, setApMpInfoOpen] = useState(false);
  const [apMpInfoPinned, setApMpInfoPinned] = useState(false);
  const [apMpInfoCoords, setApMpInfoCoords] = useState<{ top: number; right: number } | null>(null);
  const apMpBoxRef = useRef<HTMLDivElement | null>(null);
  const updateApMpInfoCoords = () => {
    const el = apMpBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setApMpInfoCoords({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
  };
  const [prestigeLevel, setPrestigeLevel] = useState<number>(0);
  const [prestigeTokens, setPrestigeTokens] = useState<number>(0);
  const [prestigeUpgrades, setPrestigeUpgrades] = useState<Record<string, number>>({
    xp: 0,
    prospecting: 0,
    kamas: 0,
    gathering: 0,
    power: 0,
    haste: 0,
    yield: 0,
    gladiator: 0
  });
  // --- PARAGON LEVELS (post-200 infinite XP track) ---
  const [paragonLevel, setParagonLevel] = useState<number>(0);
  const [paragonXp, setParagonXp] = useState<number>(0);
  const [paragonPoints, setParagonPoints] = useState<number>(0); // unspent
  const [paragonAllocations, setParagonAllocations] = useState<Record<string, number>>({
    vitality: 0,   // +50 max HP per point
    power: 0,      // +0.5% damage per point
    wisdom: 0,     // +0.5% XP per point
    fortune: 0     // +0.5% gold/drops per point
  });
  // --- COSMIC REBIRTH (second-tier prestige) ---
  const [cosmicLevel, setCosmicLevel] = useState<number>(0);
  const [cosmicShards, setCosmicShards] = useState<number>(0);
  const [cosmicUpgrades, setCosmicUpgrades] = useState<Record<string, number>>({
    eternalMight: 0,    // +5% global damage per level (max 20)
    eternalWisdom: 0,   // +5% global XP per level (max 20)
    eternalGreed: 0,    // +5% global gold per level (max 20)
    voidEcho: 0,        // +1% offline gain effectiveness per level (max 50)
    paragonSavings: 0   // +5% paragon levels retained on prestige (max 10)
  });
  // --- ETERNAL SPIRE (infinite scaling tower) ---
  const [spireBestFloor, setSpireBestFloor] = useState<number>(0);
  const [spireCurrentFloor, setSpireCurrentFloor] = useState<number>(1);
  const [spireShards, setSpireShards] = useState<number>(0);
  const [spireRunActive, setSpireRunActive] = useState<boolean>(false);
  // --- BOSS RUSH (10 bosses back-to-back, infinite cycles) ---
  // Active state is transient (lost on reload) — only the best cycle is persisted.
  const [bossRushActive, setBossRushActive] = useState<boolean>(false);
  const [bossRushCycle, setBossRushCycle] = useState<number>(1);
  const [bossRushStageIndex, setBossRushStageIndex] = useState<number>(1);
  const [bossRushBestCycle, setBossRushBestCycle] = useState<number>(0);
  // --- PROFESSION PRESTIGE (each gathering / crafting skill can prestige independently) ---
  const [professionPrestige, setProfessionPrestige] = useState<Record<string, number>>({});
  // --- SPELL VARIANTS (post-max-level spell forks) + Spell Shards currency ---
  const [spellShards, setSpellShards] = useState<number>(0);
  const [spellVariants, setSpellVariants] = useState<Record<string, 'A' | 'B'>>({});
  // --- BESTIARY ZONE MASTERY (cached buff zones; recomputed from achievementStats) ---
  // (No persisted state needed; derived from monstersKilled — see masteredZones memo below.)
  // --- WEEKLY QUEST ROULETTE ---
  const [weeklyQuestState, setWeeklyQuestState] = useState<{ weekKey: string; progress: number; claimed: boolean }>({
    weekKey: '',
    progress: 0,
    claimed: false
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
    log.debug('PWA', `install outcome: ${outcome}`);
    setDeferredPrompt(null);
  };

  // Idle loops toggles
  const [adventurePaused, setAdventurePaused] = useState(false);
  const [exploreModeActive, setExploreModeActive] = useState(false);
  const [selectedZone, setSelectedZone] = useState(0); // Index in MONSTERS
  const [combatMonsterFilter, setCombatMonsterFilter] = useState<'all' | 'early' | 'mid' | 'late' | 'endgame'>('all');
  const [combatMonsterSearch, setCombatMonsterSearch] = useState('');
  // Index into the *zone-filtered* MONSTERS list of the mob whose drop table
  // is currently being shown in the overlay. `null` = overlay closed.
  const [dropsModalMobIdx, setDropsModalMobIdx] = useState<number | null>(null);
  const [filterDungeonsByLevel, setFilterDungeonsByLevel] = useState(true);

  // Auto-select monster filter bracket based on level on start/level up
  useEffect(() => {
    if (level <= 20) {
      setCombatMonsterFilter('early');
    } else if (level <= 50) {
      setCombatMonsterFilter('mid');
    } else if (level <= 80) {
      setCombatMonsterFilter('late');
    } else {
      setCombatMonsterFilter('endgame');
    }
  }, [level]);

  const [activeMonster, setActiveMonster] = useState<any>(null);
  const activeMonsterRef = useRef<any>(null);
  useEffect(() => { activeMonsterRef.current = activeMonster; }, [activeMonster]);

  // Reset per-fight food-use counter every time a new combat begins (the
  // monster ref transitions from null → non-null). HP-update re-renders within
  // the same fight do not match this transition, so the counter is preserved
  // for the full encounter.
  useEffect(() => {
    const wasNull = prevActiveMonsterForFoodRef.current === null;
    const isNotNull = activeMonster !== null;
    if (wasNull && isNotNull) {
      setFoodUsesThisCombat(0);
    }
    prevActiveMonsterForFoodRef.current = activeMonster;
  }, [activeMonster]);

  // Auto-scroll on combat start/end in Explore Mode
  useEffect(() => {
    if (exploreModeActive) {
      if (activeMonster !== null) {
        // Combat started, scroll to fight arena
        setTimeout(() => {
          const combatEl = document.querySelector('.fight-arena-new') || document.querySelector('.tab-display-panel');
          if (combatEl) {
            combatEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 150);
      } else {
        // Combat ended, return to explore map viewport
        setTimeout(() => {
          const mapEl = document.querySelector('.tab-display-panel');
          if (mapEl) {
            mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 150);
      }
    }
  }, [activeMonster, exploreModeActive]);

  const [inspectedPlayer, setInspectedPlayer] = useState<any | null>(null);
  const [selectedInspectGearKey, setSelectedInspectGearKey] = useState<string | null>(null);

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
  // Counts food consumed during the current combat encounter. Resets to 0 each
  // time a new monster appears (see effect below). Out-of-combat eating does
  // not increment this counter.
  const [foodUsesThisCombat, setFoodUsesThisCombat] = useState(0);
  const prevActiveMonsterForFoodRef = useRef<any>(null);
  const [combatLogs, setCombatLogs] = useState<(string | { text: string; color?: string })[]>([]);
  const [hideCombatLogs, setHideCombatLogs] = useState(false);
  const combatProgressRef = useRef(0);
  const resetCombatProgress = () => {
    combatProgressRef.current = 0;
    const el = document.getElementById('combat-progress-bar');
    if (el) el.style.width = '0%';
  };
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<any>(null);
  useEffect(() => {
    const handleScroll = () => {
      isScrollingRef.current = true;
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 150);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const startBreadCooldown = useCallback(() => {
    const nextUseAt = Date.now() + BREAD_COOLDOWN_MS;
    nextBreadUseAtRef.current = nextUseAt;
    setBreadCooldownRemainingMs(BREAD_COOLDOWN_MS);
  }, []);

  // Recovery mode (when player dies)
  const [isRecovering, setIsRecovering] = useState(false);
  const recoveryProgressRef = useRef(0);
  const resetRecoveryProgress = () => {
    recoveryProgressRef.current = 0;
    const el = document.getElementById('recovery-progress-bar');
    if (el) el.style.width = '0%';
  };

  // Gathering
  const [activeGatherId, setActiveGatherId] = useState<string | null>(null);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<string | null>(null);
  const [selectedMageItemInstanceId, setSelectedMageItemInstanceId] = useState<string | null>(null);
  const [selectedRuneKey, setSelectedRuneKey] = useState<string | null>(null);
  const [craftingSubTab, setCraftingSubTab] = useState<'equipment' | 'consumables' | 'forgemagic'>('equipment');
  const [anomalySubTab, setAnomalySubTab] = useState<'prestige' | 'progression' | 'challenges' | 'masteries'>('prestige');
  const [mageHistory, setMageHistory] = useState<{ text: string; color: string; timestamp: string }[]>([]);

  // Reset paginated grids when filters/view change so users always land on page 1.
  useEffect(() => { setCraftingEquipPage(0); }, [craftingSearch, craftingFilter, craftingStatFilter, craftingViewMode, craftingSubTab]);
  useEffect(() => { setCraftingConsumablesPage(0); }, [craftingSearch, craftingFilter, craftingSubTab]);
  useEffect(() => { setQuestsPage(0); }, [questsSubTab]);

  const gatherProgressRef = useRef<Record<string, number>>({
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
    let talentDmgPct = 0;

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
        const tempStats: any = {};
        applyMegaPetBonus(activePet.id, template.applyBonus, activePet.level, tempStats, !!activePet.isMega);
        // Mythic tier: apply an additional fractional pass so the total bonus
        // = base × MYTHIC_PETS[id].bonusMultiplier (relative to base form).
        if (activePet.isMythic) {
          const mythic = MYTHIC_PETS[activePet.id];
          const mega = MEGA_PETS[activePet.id];
          if (mythic && mega) {
            const extra = mythic.bonusMultiplier - mega.bonusMultiplier;
            if (extra > 0) {
              template.applyBonus(Math.round(activePet.level * extra), tempStats);
            }
          }
        }

        hpBonus += tempStats.maxHp || 0;
        strBonus += tempStats.strength || 0;
        intBonus += tempStats.intelligence || 0;
        agiBonus += tempStats.agility || 0;
        chanceBonus += tempStats.chance || 0;
        wisBonus += tempStats.wisdom || 0;
        rawDmg += tempStats.damage || 0;
        critChanceBonus += tempStats.critChance || 0;
        petDropRateBonus = tempStats.luckDropRate || 0;
      }
    }

    // Add equipped/active mount bonuses
    if (equippedMount && mounts[equippedMount]) {
      const activeMount = mounts[equippedMount];
      if (activeMount.energy > 0) {
        // Generic level-scaled HP shared by all mounts.
        hpBonus += activeMount.level * 2;

        // Apply the mount's *base* legendary/template stats from ITEMS_DATABASE
        // so any data-driven mount (Korne legendaries, future mounts, etc.)
        // contributes its full statline. This was previously missing, which
        // is why Korne mounts appeared to "lose" their +AP/+stat/+HP bonuses.
        const mountTemplate = ITEMS_DATABASE[activeMount.id];
        if (mountTemplate?.stats) {
          const ms: any = mountTemplate.stats;
          hpBonus += ms.hp || 0;
          strBonus += ms.strength || 0;
          intBonus += ms.intelligence || 0;
          agiBonus += ms.agility || 0;
          chanceBonus += ms.chance || 0;
          wisBonus += ms.wisdom || 0;
          rawDmg += ms.damage || 0;
          extraAp += ms.ap || 0;
          extraMp += ms.mp || 0;
          critChanceBonus += ms.critChance || 0;
        }

        // Per-id custom level scaling for the dragoturkey lineup and
        // seasonal mounts. (These predate the data-driven block above.)
        if (activeMount.id === 'golden_dragoturkey') {
          wisBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'crimson_dragoturkey') {
          strBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'ebony_dragoturkey') {
          agiBonus += Math.floor(activeMount.level * 0.8);
        } else if (activeMount.id === 'plum_dragoturkey') {
          rawDmg += Math.floor(activeMount.level * 0.3);
        } else if (activeMount.id.startsWith('drago_season_')) {
          wisBonus += 15 + Math.floor(activeMount.level * 1.0);
        }
      }
    }

    // Add equipped Title bonus
    let titleDropRateBonus = 0;
    if (activeTitle) {
      if (!TITLES_DATABASE[activeTitle]) {
        const seasonMatch = activeTitle.match(/^title_season_(\d+)_recruit$/);
        const conquerorMatch = activeTitle.match(/^title_season_(\d+)_conqueror$/);
        const wbMatch = activeTitle.match(/^wb_champion_(.+)$/);
        
        if (seasonMatch) {
          const s = parseInt(seasonMatch[1], 10);
          TITLES_DATABASE[activeTitle] = {
            id: activeTitle,
            name: `Season ${s} Initiate`,
            bonusText: '+5 to All Stats',
            applyBonus: (stats) => {
              stats.strength = (stats.strength || 0) + 5;
              stats.intelligence = (stats.intelligence || 0) + 5;
              stats.agility = (stats.agility || 0) + 5;
              stats.chance = (stats.chance || 0) + 5;
              stats.wisdom = (stats.wisdom || 0) + 5;
            }
          };
        } else if (conquerorMatch) {
          const s = parseInt(conquerorMatch[1], 10);
          TITLES_DATABASE[activeTitle] = {
            id: activeTitle,
            name: `Season ${s} Conqueror 👑`,
            bonusText: '+20 to All Stats and +5% global Damage',
            applyBonus: (stats) => {
              stats.strength = (stats.strength || 0) + 20;
              stats.intelligence = (stats.intelligence || 0) + 20;
              stats.agility = (stats.agility || 0) + 20;
              stats.chance = (stats.chance || 0) + 20;
              stats.wisdom = (stats.wisdom || 0) + 20;
              stats.damagePct = (stats.damagePct || 0) + 0.05;
            }
          };
        } else if (wbMatch) {
          TITLES_DATABASE[activeTitle] = {
            id: activeTitle,
            name: `World Boss Champion (Week ${wbMatch[1]}) 👿`,
            bonusText: '+25 to All Stats and +10% Drop Chance',
            applyBonus: (stats) => {
              stats.strength = (stats.strength || 0) + 25;
              stats.intelligence = (stats.intelligence || 0) + 25;
              stats.agility = (stats.agility || 0) + 25;
              stats.chance = (stats.chance || 0) + 25;
              stats.wisdom = (stats.wisdom || 0) + 25;
              stats.luckDropRate = (stats.luckDropRate || 0) + 0.10;
            }
          };
        }
      }

      const titleTemplate = TITLES_DATABASE[activeTitle];
      if (titleTemplate) {
        const tempStats: any = {};
        if (titleTemplate.applyBonus) {
          titleTemplate.applyBonus(tempStats);
          hpBonus += tempStats.maxHp || 0;
          strBonus += tempStats.strength || 0;
          intBonus += tempStats.intelligence || 0;
          agiBonus += tempStats.agility || 0;
          chanceBonus += tempStats.chance || 0;
          wisBonus += tempStats.wisdom || 0;
          rawDmg += tempStats.damage || 0;
          extraAp += tempStats.ap || 0;
          extraMp += tempStats.mp || 0;
          titleDropRateBonus += tempStats.luckDropRate || 0;
          if (tempStats.damagePct) {
            talentDmgPct += tempStats.damagePct;
          }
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
    // ===== Talent Tree bonuses (Round 4 wiring) =====
    let talentSpellDmgPct = 0;
    let talentLifestealPct = 0;
    let talentDropPct = 0;
    let talentKamasPct = 0;
    let talentXpPct = 0;
    let talentHpPctBonus = 0;
    let talentHealPct = 0;
    let talentPiercePct = 0;
    try {
      const validTalentClasses: TalentClassId[] = ['iop', 'cra', 'eniripsa', 'sacrier', 'enutrof'];
      const classKey = (selectedClassId || 'iop').toLowerCase() as TalentClassId;
      if (validTalentClasses.includes(classKey)) {
        const t = aggregateTalentEffects(classKey, unlockedTalents);
        strBonus += t.flatStrength || 0;
        intBonus += t.flatIntelligence || 0;
        agiBonus += t.flatAgility || 0;
        chanceBonus += t.flatChance || 0;
        wisBonus += t.flatWisdom || 0;
        extraAp += t.apFlat || 0;
        extraMp += t.mpFlat || 0;
        critChanceBonus += t.critChancePct || 0;
        talentDmgPct += t.damagePct || 0;
        talentSpellDmgPct = t.spellDamagePct || 0;
        talentLifestealPct = t.lifestealPct || 0;
        talentDropPct = t.dropChancePct || 0;
        talentKamasPct = t.kamasPct || 0;
        talentXpPct = t.xpPct || 0;
        talentHpPctBonus = t.maxHpPct || 0;
        talentHealPct = t.healPct || 0;
        talentPiercePct = t.pierceResistPct || 0;
      }
    } catch { /* ignore */ }
    // ===== Paragon Level allocations (post-200 infinite XP track) =====
    const paragonVit = paragonAllocations?.vitality || 0;
    const paragonPow = paragonAllocations?.power || 0;
    const paragonWis = paragonAllocations?.wisdom || 0;
    const paragonFor = paragonAllocations?.fortune || 0;
    const paragonDmgPct = paragonPow * 0.005;
    const paragonXpPct = paragonWis * 0.005;
    const paragonGoldPct = paragonFor * 0.005;
    const paragonDropPct = paragonFor * 0.005;

    // ===== Cosmic Rebirth permanent perks =====
    const cosmicMight = cosmicUpgrades?.eternalMight || 0;
    const cosmicWisdomPerk = cosmicUpgrades?.eternalWisdom || 0;
    const cosmicGreed = cosmicUpgrades?.eternalGreed || 0;
    const cosmicDmgPct = cosmicMight * 0.05;
    const cosmicXpPct = cosmicWisdomPerk * 0.05;
    const cosmicGoldPct = cosmicGreed * 0.05;

    // Apply Paragon Vitality flat HP after talent % multiplier so it stays a flat reward.
    const finalMaxHp = Math.round(maxHp * (1 + talentHpPctBonus)) + paragonVit * 50;
    // Gear `damage` stat is kept raw here; `talentDmgPct` is exposed separately and applied
    // to the FULL spell damage in performCombatAction (so it buffs everything, not just gear).
    return {
      maxHp: finalMaxHp,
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
      luckDropRate: luckDropRate + petDropRateBonus + titleDropRateBonus + talentDropPct + paragonDropPct, // bonus additive drop rate multiplier
      talentDmgPct: talentDmgPct + paragonDmgPct + cosmicDmgPct,
      talentSpellDmgPct,
      talentLifestealPct,
      talentKamasPct: talentKamasPct + paragonGoldPct + cosmicGoldPct,
      talentXpPct: talentXpPct + paragonXpPct + cosmicXpPct,
      talentHealPct,
      talentPiercePct,
    };
  }, [selectedClassId, baseStats, equipped, pets, activeTitle, mounts, equippedMount, prestigeUpgrades, guild, unlockedLoreCards, unlockedTalents, paragonAllocations, cosmicUpgrades]);

  const dropChanceMultiplier = useMemo(() => {
    const prestigeProspectingMult = 1 + (prestigeLevel * 0.05);
    const prestigeProspectingFlat = (prestigeUpgrades?.prospecting || 0) * 15;
    const guildProspectingFlat = guild && guild.upgrades ? (guild.upgrades.prospecting || 0) * 3 : 0;
    const luckBonus = 1 + (computedStats.luckDropRate || 0);
    const baseProspecting = (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * luckBonus;
    return baseProspecting + ((prestigeProspectingFlat + guildProspectingFlat) * 0.01);
  }, [computedStats.mp, computedStats.luckDropRate, prestigeLevel, shopUpgrades.prospectingMultiplier, prestigeUpgrades, guild]);

  const totalEquipStats = useMemo(() => {
    const totals = { hp: 0, strength: 0, intelligence: 0, agility: 0, chance: 0, wisdom: 0, ap: 0, mp: 0 };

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

  // Prestige soft-cap: above prestige 25 the per-prestige XP requirement
  // grows linearly (rather than continuing at full rate) to avoid the late
  // prestige curve becoming impossibly long. Each prestige beyond 25 still
  // counts as a full cycle for floor purposes but lifetime totals slow down.
  const PRESTIGE_SOFT_CAP = 25;
  const prestigeXpFloor = (prestige: number): number => {
    if (prestige <= PRESTIGE_SOFT_CAP) return prestige * xpPerPrestigeCycle;
    const cappedPart = PRESTIGE_SOFT_CAP * xpPerPrestigeCycle;
    const overflow = (prestige - PRESTIGE_SOFT_CAP) * Math.round(xpPerPrestigeCycle * 0.5);
    return cappedPart + overflow;
  };

  // Compute the cumulative total XP a player has earned across all levels and all prestiges.
  // Uses max(lifetimeXp, prestige * xpPerPrestigeCycle) as the base so that players who
  // prestiged before lifetimeXp tracking was added still get a realistic floor.
  const computeTotalXP = (lvl: number, currentXp: number, baseLifetimeXp: number = 0, prestige: number = 0): number => {
    const prestigeFloor = prestigeXpFloor(prestige);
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

      const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setTimeout(() => {
            showPrompt('Enter your new password:', '', async (newPassword) => {
              if (!newPassword || newPassword.length < 6) {
                alert('Password must be at least 6 characters.');
                return;
              }
              const client = getSupabase();
              if (!client) return;
              const { error } = await client.auth.updateUser({ password: newPassword });
              if (error) {
                alert('Error updating password: ' + error.message);
              } else {
                alert('Password updated successfully! You are now logged in.');
              }
            }, () => { }, 'password');
          }, 500);
        }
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

  const handleForgotPassword = async () => {
    setAuthError('');
    setAuthMessage('');
    if (!authEmail) {
      setAuthError('Please enter your email address to reset your password.');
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

      const { error } = await client.auth.resetPasswordForEmail(authEmail, {
        redirectTo: window.location.origin,
      });

      if (error) {
        setAuthError(error.message);
      } else {
        setAuthMessage('Password reset email sent! Check your inbox.');
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during password reset request.');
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
      } else if (data.session) {
        setSessionUser(data.session.user);
        setScreen('creation');
        localStorage.removeItem('dofus_idle_guestMode');
        setGuestMode(false);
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
    setEquipped({ hat: null, cloak: null, weapon: null, ring: null, ring2: null, shield: null, amulet: null, boots: null, belt: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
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
    setSpellPriorities({});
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
    setPrestigeUpgrades({ xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0, haste: 0, yield: 0, gladiator: 0 });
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



  const handleLoadCharacter = (char: IdleCharacterData) => {
    if (char.id) setActiveCharId(char.id);
    if (char.name) setCharName(char.name);
    if (char.class_name) setSelectedClassId(char.class_name as any);
    setLevel(char.level ?? 1);
    setXp(char.xp ?? 0);
    if (char.gold !== undefined) setGold(char.gold); else setGold(100);
    if (char.stat_points !== undefined) setStatPoints(char.stat_points);
    if (char.base_stats) setBaseStats(normalizeBaseStats(char.base_stats));

    const resolvedEquipped: Record<string, EquipmentItem | null> = {
      hat: null,
      cloak: null,
      weapon: null,
      ring: null,
      ring2: null,
      shield: null,
      amulet: null,
      boots: null,
      belt: null,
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
          const eqItem = getEquipmentItemFromId(recipeId);
          if (eqItem) {
            resolvedEquipped[slot] = { ...eqItem, id: item };
          }
        } else if (typeof item === 'object' && !(item as any).stats) {
          const itemId = (item as any).id || '';
          const recipeId = itemId.split('-')[0];
          const eqItem = getEquipmentItemFromId(recipeId);
          if (eqItem) {
            resolvedEquipped[slot] = { ...eqItem, id: itemId };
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
          const eqItem = getEquipmentItemFromId(recipeId);
          if (eqItem) {
            resolvedBag.push({ ...eqItem, id: item });
          }
        } else if (typeof item === 'object' && !item.stats) {
          const itemId = item.id || '';
          const recipeId = itemId.split('-')[0];
          if (recipeId === 'bread') {
            migratedBreadCount += 1;
            return;
          }
          const eqItem = getEquipmentItemFromId(recipeId);
          if (eqItem) {
            resolvedBag.push({ ...eqItem, id: itemId });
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
            const eqItem = getEquipmentItemFromId(key);
            if (eqItem && !isInventoryCraftSlot(eqItem.slot)) {
              for (let i = 0; i < qty; i++) {
                resolvedBag.push({
                  ...eqItem,
                  id: `${eqItem.id}-${Date.now()}-migrated-${i}`
                });
              }
              delete loadedInv[key];
            }
          }
        });

        // One-time migration: legacy 'cawwot' inventory entries (shipped before
        // we routed pet eggs to petEggs) become petEggs.cawwot so the player
        // doesn't lose their drops. Same shape works for any other pet ids
        // that were accidentally dropped as raw inventory items.
        Object.keys(PET_TEMPLATES).forEach(petId => {
          const stuck = loadedInv[petId];
          if (typeof stuck === 'number' && stuck > 0) {
            char.friends.petEggs = char.friends.petEggs || {};
            char.friends.petEggs[petId] = (char.friends.petEggs[petId] || 0) + stuck;
            delete loadedInv[petId];
          }
        });

        setInventory(loadedInv);
      } else if (migratedBreadCount > 0) {
        setInventory(prev => ({ ...prev, bread: (prev.bread || 0) + migratedBreadCount }));
      }

      setCraftedInventory(resolvedBag);
      if (char.friends.exploreModeActive !== undefined) setExploreModeActive(char.friends.exploreModeActive);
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
      setPrestigeUpgrades(char.friends.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0, haste: 0, yield: 0, gladiator: 0 });
      // Paragon
      setParagonLevel((char.friends as any).paragonLevel || 0);
      setParagonXp((char.friends as any).paragonXp || 0);
      setParagonPoints((char.friends as any).paragonPoints || 0);
      setParagonAllocations((char.friends as any).paragonAllocations || { vitality: 0, power: 0, wisdom: 0, fortune: 0 });
      // Cosmic
      setCosmicLevel((char.friends as any).cosmicLevel || 0);
      setCosmicShards((char.friends as any).cosmicShards || 0);
      setCosmicUpgrades((char.friends as any).cosmicUpgrades || { eternalMight: 0, eternalWisdom: 0, eternalGreed: 0, voidEcho: 0, paragonSavings: 0 });
      // Spire
      setSpireBestFloor((char.friends as any).spireBestFloor || 0);
      setSpireCurrentFloor((char.friends as any).spireCurrentFloor || 1);
      setSpireShards((char.friends as any).spireShards || 0);
      // Boss Rush (only the best cycle persists; active runs reset on reload)
      setBossRushBestCycle((char.friends as any).bossRushBestCycle || 0);
      // Polish/retention systems (#12-#16)
      setProfessionPrestige((char.friends as any).professionPrestige || {});
      setSpellShards((char.friends as any).spellShards || 0);
      setSpellVariants((char.friends as any).spellVariants || {});
      setWeeklyQuestState((char.friends as any).weeklyQuestState || { weekKey: '', progress: 0, claimed: false });
      setLifetimeXp(char.friends.lifetimeXp || 0);
      if (char.friends.mastery) {
        const mergedMastery = getInitialMasteryState();
        Object.entries(char.friends.mastery).forEach(([key, val]) => {
          if (val && typeof val === 'object') {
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
        const legacyColosseumTitleIds = ['arena_gladiator', 'arena_champion', 'arena_legend'];
        setCompletedAchievements(
          char.friends.completedAchievements.filter((id: string) => !legacyColosseumTitleIds.includes(id))
        );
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
        setRuneSockets({ hat: [], cloak: [], weapon: [], ring: [], ring2: [], shield: [], amulet: [], boots: [], belt: [] });
      }
      if (char.friends.spellLevels) {
        setSpellLevels(char.friends.spellLevels);
      } else {
        setSpellLevels({});
      }
      if (char.friends.spellPriorities) {
        setSpellPriorities(char.friends.spellPriorities);
      } else {
        setSpellPriorities({});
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
      setGuild(char.friends.guild || null);
      setPerceptors(char.friends.perceptors || []);
      setRosesOfSands(char.friends.rosesOfSands || 0);
      setDofusPity(char.friends.dofusPity || {});
      setAutoPauseHpThreshold(typeof char.friends.autoPauseHpThreshold === 'number' ? char.friends.autoPauseHpThreshold : 0);
      setHirelings(Array.isArray(char.friends.hirelings) ? char.friends.hirelings : []);
      setHirelingLastTickAt(typeof char.friends.hirelingLastTickAt === 'number' ? char.friends.hirelingLastTickAt : Date.now());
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
      setDailyMedals(char.friends.dailyMedals || 0);
      setDailyChallenges(char.friends.dailyChallenges || []);
      setLastChallengeResetDate(char.friends.lastChallengeResetDate || null);
      // Migrate any Colosseum titles that were previously stored in
      // completedAchievements (legacy bug) into the purchasedTitles list.
      const legacyColosseumTitleIds = ['arena_gladiator', 'arena_champion', 'arena_legend'];
      const loadedAchievements: string[] = char.friends.completedAchievements || [];
      const loadedPurchasedTitles: string[] = char.friends.purchasedTitles || [];
      const migratedTitles = Array.from(new Set([
        ...loadedPurchasedTitles,
        ...loadedAchievements.filter(id => legacyColosseumTitleIds.includes(id)),
      ]));
      setPurchasedTitles(migratedTitles);
      const nowSeasonInfo = getSeasonInfo();
      const loadedSeasonNumber = char.friends.lastSavedSeasonNumber || nowSeasonInfo.seasonNumber;
      if (loadedSeasonNumber !== nowSeasonInfo.seasonNumber) {
        setSeasonXp(0);
        setSeasonClaimedLevels([]);
        setSeasonObjectivesProgress({});
      } else {
        setSeasonXp(char.friends.seasonXp || 0);
        setSeasonClaimedLevels(char.friends.seasonClaimedLevels || []);
        setSeasonObjectivesProgress(char.friends.seasonObjectivesProgress || {});
      }
      setUnlockedCosmeticSkins(char.friends.unlockedCosmeticSkins || []);
      setEquippedCosmeticSkins(char.friends.equippedCosmeticSkins || {});
      setClaimedWorldBosses(char.friends.claimedWorldBosses || []);
      setLastWorldBossChallenge(char.friends.lastWorldBossChallenge || 0);
      setUnlockedLoreCards(char.friends.unlockedLoreCards || []);
      setUnlockedTalents(new Set((char.friends as any).unlockedTalents || []));
      if (char.friends.loginStreak) {
        setLoginStreakState(char.friends.loginStreak);
      } else {
        try {
          const raw = localStorage.getItem(`astrubian_login_streak_${char.id || 'guest'}`);
          setLoginStreakState(raw ? JSON.parse(raw) : null);
        } catch {
          setLoginStreakState(null);
        }
      }
    } else {
      setPrestigeLevel(0);
      setParagonLevel(0);
      setParagonXp(0);
      setParagonPoints(0);
      setParagonAllocations({ vitality: 0, power: 0, wisdom: 0, fortune: 0 });
      setCosmicLevel(0);
      setCosmicShards(0);
      setCosmicUpgrades({ eternalMight: 0, eternalWisdom: 0, eternalGreed: 0, voidEcho: 0, paragonSavings: 0 });
      setSpireBestFloor(0);
      setSpireCurrentFloor(1);
      setSpireShards(0);
      setBossRushBestCycle(0);
      setProfessionPrestige({});
      setSpellShards(0);
      setSpellVariants({});
      setWeeklyQuestState({ weekKey: '', progress: 0, claimed: false });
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
      setSpellPriorities({});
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
      setGuild(null);
      setPerceptors([]);
      setRosesOfSands(0);
      setDofusPity({});
      setAutoPauseHpThreshold(0);
      setHirelings([]);
      setHirelingLastTickAt(Date.now());
      setActiveTreasureHunt(null);
      setKolossokens(0);
      setColosseumRating(1000);
      setActiveColosseumMatch(null);
      setMounts({});
      setEquippedMount(null);
      setDailyMedals(0);
      setDailyChallenges([]);
      setLastChallengeResetDate(null);
      setPurchasedTitles([]);
      setSeasonXp(0);
      setSeasonClaimedLevels([]);
      setSeasonObjectivesProgress({});
      setUnlockedCosmeticSkins([]);
      setEquippedCosmeticSkins({});
      setClaimedWorldBosses([]);
      setUnlockedLoreCards([]);
      setUnlockedTalents(new Set());
    }

    // Offline progress check
    if (char.updated_at) {
      const lastSaved = new Date(char.updated_at).getTime();
      const elapsedSeconds = (Date.now() - lastSaved) / 1000;
      if (elapsedSeconds > 60) {
        const cappedSeconds = elapsedSeconds;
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

        const offlinePrestigeUpgrades = char.friends?.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0, haste: 0, yield: 0, gladiator: 0 };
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

        const primaryStatVal = Math.max(playerStrength, playerIntelligence, playerAgility, playerChance);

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
 
           const dodgeChance = Math.min(0.75, playerMp * 0.05); // Cap dodge chance at 75% to prevent negative dmg/turn
           const monsterDmgPerTurn = Math.max(1, mitigatedMonsterDmg * (1 - dodgeChance));
 
           const playerTurnsToKill = Math.max(1, monster.maxHp / Math.max(1, playerDmgPerTurn));
           const monsterTurnsToKill = Math.max(1, (playerMaxHp * (1 + (char.level || 1) * 0.8)) / monsterDmgPerTurn);
 
           if (isNaN(playerTurnsToKill) || isNaN(monsterTurnsToKill) || !isFinite(playerTurnsToKill) || !isFinite(monsterTurnsToKill)) {
             return 0.5; // safe fallback
           }
 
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
          const offlineHasteLvl = Math.min(10, offlinePrestigeUpgrades.haste || 0);
          const offlinePrestigeHasteSpeedMult = 1 - offlineHasteLvl * 0.05;
          const offlineProfessionPrestige = ((char.friends as any)?.professionPrestige || {}) as Record<string, number>;
          const offlineProfSum = Object.values(offlineProfessionPrestige).reduce((s: number, n: number) => s + (n || 0), 0);
          const offlineProfSpeedMult = 1 - Math.min(0.5, offlineProfSum * 0.05);
          const gatherInterval = Math.max(0.1, getGatherDurationSeconds(baseDuration, toolLvl) * offlineMasterySpeedMult * offlinePrestigeGatherSpeedMult * offlinePrestigeHasteSpeedMult * offlineProfSpeedMult);

          const harvests = Math.floor(cappedSeconds / gatherInterval);
          if (harvests > 0) {
            masteryXpGained[activeGatherIdVal] = harvests * 5;
            const baseQty = 1.5; // Average of 1 and 2
            const multiplier = Math.floor((toolLvl - 1) / 5) + 1;
            const offlinePrestigeYieldDoubleChance = (offlinePrestigeUpgrades.yield || 0) * 0.05;
            const offlineProfYieldBonus = offlineProfSum * 0.05;
            const offlineDoubleYieldChance = ((offlineMasteryLvl - 1) * 0.005) + offlinePrestigeYieldDoubleChance + offlineProfYieldBonus;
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
              } else if (activeGatherIdVal === 'iron') {
                keyDropped = 'bouftou_dungeon_key';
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
              const savedPity: Record<string, number> = { ...(char.friends?.dofusPity || {}) };
              const offlinePity: Record<string, number> = { ...savedPity };
              monster.drops.forEach((drop: any) => {
                const isDofusItem = typeof drop.item === 'string' && drop.item.endsWith('_dofus');
                const baseChance = drop.chance * prospectingScale * prestigeProspectingMult;
                let dropQty = 0;
                let dofusHits = 0;
                for (let w = 0; w < wins; w++) {
                  const pityCount = isDofusItem ? (offlinePity[drop.item] || 0) : 0;
                  const pityMult = isDofusItem ? Math.min(5, 1 + pityCount * 0.01) : 1;
                  const finalChance = baseChance * pityMult;
                  if (Math.random() < finalChance) {
                    const qty = Math.floor(Math.random() * (drop.qty[1] - drop.qty[0] + 1)) + drop.qty[0];
                    dropQty += qty;
                    if (isDofusItem) {
                      offlinePity[drop.item] = 0;
                      dofusHits += 1;
                    }
                  } else if (isDofusItem) {
                    offlinePity[drop.item] = pityCount + 1;
                  }
                }
                if (isDofusItem && dofusHits === 0 && wins > 0) {
                  // remembered for save below
                }
                if (dropQty > 0) {
                  const eqItem = getEquipmentItemFromId(drop.item);
                  const isEquip = eqItem && !isInventoryCraftSlot(eqItem.slot);
                  if (isEquip && eqItem) {
                    for (let i = 0; i < dropQty; i++) {
                      equipmentLootedOffline.push({
                        ...eqItem,
                        id: `${eqItem.id}-${Date.now()}-offline-${i}`
                      });
                    }
                  } else {
                    itemsLooted[drop.item] = (itemsLooted[drop.item] || 0) + dropQty;
                  }
                }
              });
              // Persist pity counters updated during offline accrual
              setDofusPity(offlinePity);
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
    setActiveGatherId(restoredGatherId);
    // Always ensure adventure combat is unpaused and auto-plays when coming back/loading the character
    setAdventurePaused(false);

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
        exploreModeActive,
        inventory,
        shopUpgrades,
        toolsUpgrade,
        purchasedStatsCount,
        prestige: prestigeLevel,
        prestigeTokens,
        prestigeUpgrades,
        // Paragon (post-200 infinite XP track)
        paragonLevel,
        paragonXp,
        paragonPoints,
        paragonAllocations,
        // Cosmic Rebirth (meta-prestige)
        cosmicLevel,
        cosmicShards,
        cosmicUpgrades,
        // Eternal Spire (infinite tower)
        spireBestFloor,
        bossRushBestCycle,
        spireCurrentFloor,
        spireShards,
        // Polish/retention systems (#12-#16)
        professionPrestige,
        spellShards,
        spellVariants,
        weeklyQuestState,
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
        spellPriorities,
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
        hdvListings: [],
        guild: overrideGuild !== undefined ? overrideGuild : guild,
        perceptors: overridePerceptors !== undefined ? overridePerceptors : perceptors,
        rosesOfSands,
        activeTreasureHunt,
        completedHarvestSouls,
        runeSockets,
        dofusPity,
        autoPauseHpThreshold,
        hirelings,
        hirelingLastTickAt,
        dailyMedals,
        dailyChallenges,
        lastChallengeResetDate,
        purchasedTitles,
        seasonXp,
        seasonClaimedLevels,
        seasonObjectivesProgress,
        unlockedCosmeticSkins,
        equippedCosmeticSkins,
        claimedWorldBosses,
        lastWorldBossChallenge,
        lastSavedSeasonNumber: getSeasonInfo().seasonNumber,
        unlockedLoreCards,
        unlockedTalents: Array.from(unlockedTalents),
        loginStreak: loginStreakState
      }
    };

    const savedId = await saveIdleCharacter(charData);
    if (savedId && !activeCharId) {
      setActiveCharId(savedId);
    }
  }, [screen, activeCharId, getUserId, charName, selectedClassId, level, xp, gold, statPoints, baseStats, equipped, craftedInventory, selectedZone, inventory, shopUpgrades, toolsUpgrade, purchasedStatsCount, prestigeLevel, prestigeTokens, prestigeUpgrades, paragonLevel, paragonXp, paragonPoints, paragonAllocations, cosmicLevel, cosmicShards, cosmicUpgrades, spireBestFloor, spireCurrentFloor, spireShards, bossRushBestCycle, professionPrestige, spellShards, spellVariants, weeklyQuestState, lifetimeXp, activeGatherId, adventurePaused, exploreModeActive, mastery, pets, petEggs, completedAchievements, activeQuests, completedQuests, completedBounties, spellLevels, spellPriorities, activeTitle, achievementStats, combatKillStreak, lastAlmanaxClaimedDate, almanaxBuff, almatokens, alignment, alignmentLevel, alignmentXp, alignmentDailyOrder, zoneControl, kolossokens, colosseumRating, mounts, equippedMount, offlineReport, guild, perceptors, rosesOfSands, activeTreasureHunt, completedHarvestSouls, runeSockets, dofusPity, autoPauseHpThreshold, hirelings, hirelingLastTickAt, dailyMedals, dailyChallenges, lastChallengeResetDate, purchasedTitles, unlockedLoreCards, unlockedTalents, loginStreakState, seasonXp, seasonClaimedLevels, seasonObjectivesProgress, unlockedCosmeticSkins, equippedCosmeticSkins, claimedWorldBosses, lastWorldBossChallenge]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (saveGameRef.current) {
        void saveGameRef.current();
      }
    }, 10000); // Auto-save every 10 seconds
    return () => clearInterval(timer);
  }, []);

  // Auto-save on page unload to prevent loss of progress
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (saveGameRef.current) {
        void saveGameRef.current();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // ===== HIRELING ACCRUAL TICK =====
  // Each hireling produces 1 unit per HIRELING_SECONDS_PER_UNIT seconds, both online
  // and (on first tick after a fresh load) offline via the same delta calculation.
  useEffect(() => {
    if (screen !== 'game') return;
    if (hirelings.length === 0) return;
    const tickFn = () => {
      setHirelingLastTickAt(prevLast => {
        const now = Date.now();
        const deltaSec = Math.floor((now - prevLast) / 1000);
        if (deltaSec < HIRELING_SECONDS_PER_UNIT) return prevLast;
        const unitsPerHireling = Math.floor(deltaSec / HIRELING_SECONDS_PER_UNIT);
        const consumedSec = unitsPerHireling * HIRELING_SECONDS_PER_UNIT;
        const accrual: Record<string, number> = {};
        let totalNewItems = 0;
        hirelings.forEach(h => {
          if (h.profession !== 'gathering' || !h.targetId) return;
          accrual[h.targetId] = (accrual[h.targetId] || 0) + unitsPerHireling;
          totalNewItems += unitsPerHireling;
        });
        if (totalNewItems > 0) {
          setInventory(prev => {
            const next = { ...prev };
            Object.entries(accrual).forEach(([k, v]) => { next[k] = (next[k] || 0) + v; });
            return next;
          });
        }
        return prevLast + consumedSec * 1000;
      });
    };
    tickFn();
    const id = setInterval(tickFn, 30_000);
    return () => clearInterval(id);
  }, [screen, hirelings]);

  const estimateOfflineProgress = (player: any) => {
    if (!player.updated_at) return player;
    
    const lastSaved = new Date(player.updated_at).getTime();
    const elapsedSeconds = (Date.now() - lastSaved) / 1000;
    
    // Only estimate if they've been offline/inactive for more than 60 seconds
    if (elapsedSeconds <= 60) return player;
    
    const cappedSeconds = elapsedSeconds;
    
    const charPrestige = player.friends?.prestige || 0;
    const prestigeUpgrades = player.friends?.prestigeUpgrades || { xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0, haste: 0, yield: 0, gladiator: 0 };
    const prestigeXpMult = 1 + (charPrestige * 0.05) + ((prestigeUpgrades.xp || 0) * 0.10);
    const prestigeProspectingMult = 1 + (charPrestige * 0.05) + ((prestigeUpgrades.prospecting || 0) * 0.15);
    
    // Base stats
    const baseClass = CLASSES[player.class_name.toLowerCase()] || CLASSES.iop;
    let playerMaxHp = baseClass.baseHp + (player.base_stats?.vitality || 0) * 5;
    const powerLvl = prestigeUpgrades.power || 0;
    let playerStrength = (player.base_stats?.strength || 0) + (baseClass.statBonuses.strength || 0) + powerLvl * 5;
    let playerIntelligence = (player.base_stats?.intelligence || 0) + (baseClass.statBonuses.intelligence || 0) + powerLvl * 5;
    let playerAgility = (player.base_stats?.agility || 0) + (baseClass.statBonuses.agility || 0) + powerLvl * 5;
    let playerChance = (player.base_stats?.chance || 0) + (baseClass.statBonuses.chance || 0) + powerLvl * 5;
    let playerWisdom = (player.base_stats?.wisdom || 0) + (baseClass.statBonuses.wisdom || 0);
    let playerDamage = 0;
    let playerAp = baseClass.baseAp;
    let playerMp = baseClass.baseMp;
    
    // Resolve equipment
    const resolvedEquipped: Record<string, any> = {};
    if (player.equipment) {
      Object.entries(player.equipment).forEach(([slot, val]) => {
        if (val) {
          if (typeof val === 'string') {
            resolvedEquipped[slot] = ITEMS_DATABASE[val] || null;
          } else {
            resolvedEquipped[slot] = val;
          }
        }
      });
    }
    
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
    
    // Set counts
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
    
    const primaryStatVal = Math.max(playerStrength, playerIntelligence, playerAgility, playerChance);
    
    const availableSpells = baseClass.spells.filter(s => !s.levelRequired || (player.level || 1) >= s.levelRequired);
    const averageBaseDmg = availableSpells.reduce((acc, s) => acc + (s.damageMin + s.damageMax) / 2, 0) / (availableSpells.length || 1);
    const playerAvgDmg = Math.round((averageBaseDmg + playerDamage) * (1 + primaryStatVal / 100));
    
    const extraAp = Math.max(0, playerAp - 6);
    const doubleCastChance = extraAp * 0.15;
    const playerDmgPerTurn = playerAvgDmg * (1 + doubleCastChance);
    
    const getOfflineWinRate = (monster: any) => {
      const monsterAvgDmg = (monster.damageMin + monster.damageMax) / 2;
      const strengthReduction = Math.min(0.35, (playerStrength / (playerStrength + 1000)) * 0.35);
      const mitigatedMonsterDmg = Math.max(1, Math.round(monsterAvgDmg * (1 - strengthReduction)));
      
      const dodgeChance = Math.min(0.75, playerMp * 0.05); // Cap dodge chance at 75% to prevent negative dmg/turn
      const monsterDmgPerTurn = Math.max(1, mitigatedMonsterDmg * (1 - dodgeChance));
      
      const playerTurnsToKill = Math.max(1, monster.maxHp / Math.max(1, playerDmgPerTurn));
      const monsterTurnsToKill = Math.max(1, (playerMaxHp * (1 + (player.level || 1) * 0.8)) / monsterDmgPerTurn);
      
      if (isNaN(playerTurnsToKill) || isNaN(monsterTurnsToKill) || !isFinite(playerTurnsToKill) || !isFinite(monsterTurnsToKill)) {
        return 0.5; // safe fallback
      }
      
      if (playerTurnsToKill >= monsterTurnsToKill) {
        return Math.max(0.01, (monsterTurnsToKill / playerTurnsToKill) * 0.5);
      } else {
        return Math.min(0.95, 1 - (playerTurnsToKill / monsterTurnsToKill) * 0.2);
      }
    };
    
    const activeGatherIdVal = player.friends?.activeGatherId || null;
    const adventurePausedVal = player.friends?.adventurePaused !== undefined ? player.friends.adventurePaused : false;
    
    let xpGained = 0;
    let goldGained = 0;
    
    if (activeGatherIdVal) {
      if (!adventurePausedVal) {
        const zoneIdx = player.map_x !== undefined ? player.map_x : 0;
        const monster = MONSTERS[zoneIdx] || MONSTERS[0];
        const combatCycles = Math.floor(cappedSeconds / 12);
        const winRate = getOfflineWinRate(monster);
        const wins = Math.floor(combatCycles * winRate * 0.5); // 50% efficiency
        
        if (wins > 0) {
          const wisdomVal = player.base_stats?.wisdom || 0;
          const wisdomMultiplier = player.friends?.shopUpgrades?.wisdomMultiplier || 0;
          const wisdomXpScale = 1 + wisdomMultiplier * 0.20 + (wisdomVal * 0.02);
          xpGained = Math.round(wins * monster.xpReward * wisdomXpScale * prestigeXpMult);
          
          const prospectingMultiplier = player.friends?.shopUpgrades?.prospectingMultiplier || 0;
          const prospectingScale = 1 + prospectingMultiplier * 0.15;
          goldGained = Math.round(wins * monster.goldReward * prospectingScale * prestigeProspectingMult);
        }
      }
    } else if (!adventurePausedVal) {
      const zoneIdx = player.map_x !== undefined ? player.map_x : 0;
      const monster = MONSTERS[zoneIdx] || MONSTERS[0];
      
      const combatCycles = Math.floor(cappedSeconds / 12);
      const winRate = getOfflineWinRate(monster);
      const wins = Math.floor(combatCycles * winRate);
      
      if (wins > 0) {
        const wisdomVal = player.base_stats?.wisdom || 0;
        const wisdomMultiplier = player.friends?.shopUpgrades?.wisdomMultiplier || 0;
        const wisdomXpScale = 1 + wisdomMultiplier * 0.20 + (wisdomVal * 0.02);
        xpGained = Math.round(wins * monster.xpReward * wisdomXpScale * prestigeXpMult);
        
        const prospectingMultiplier = player.friends?.shopUpgrades?.prospectingMultiplier || 0;
        const prospectingScale = 1 + prospectingMultiplier * 0.15;
        goldGained = Math.round(wins * monster.goldReward * prospectingScale * prestigeProspectingMult);
      }
    }
    
    // Level up calculation
    let currentLvl = player.level;
    let tempXp = player.xp + xpGained;
    let lifetimeXpGained = xpGained;
    
    if (currentLvl < 200) {
      let nextXp = Math.round(150 * Math.pow(currentLvl, 2.2));
      while (tempXp >= nextXp && currentLvl < 200) {
        tempXp -= nextXp;
        currentLvl += 1;
        if (currentLvl >= 200) {
          tempXp = 0;
          break;
        }
        nextXp = Math.round(150 * Math.pow(currentLvl, 2.2));
      }
    }
    
    const updatedFriends = {
      ...player.friends,
      lifetimeXp: (player.friends?.lifetimeXp || 0) + lifetimeXpGained
    };
    
    return {
      ...player,
      level: currentLvl,
      xp: tempXp,
      gold: player.gold + goldGained,
      friends: updatedFriends
    };
  };

  // Load global leaderboard data
  const loadLeaderboardData = useCallback(async () => {
    setLoadingLeaderboard(true);
    const data = await fetchLeaderboard();
    
    const estimatedData = data.map((player: any) => {
      if (player.name === charName) return player;
      return estimateOfflineProgress(player);
    });

    const xpPerPrestigeCycle = (() => {
      let t = 0;
      for (let i = 1; i < 100; i++) t += Math.round(150 * Math.pow(i, 2.2));
      return t;
    })();
    const computeTotalXp = (lvl: number, xp: number, lifetimeXp: number = 0, prestige: number = 0) => {
      const prestigeFloor = prestige * xpPerPrestigeCycle;
      let total = Math.max(lifetimeXp, prestigeFloor);
      for (let i = 1; i < lvl; i++) total += Math.round(150 * Math.pow(i, 2.2));
      return total + xp;
    };

    estimatedData.sort((a: any, b: any) => {
      const totalXpA = computeTotalXp(a.level, a.xp, a.friends?.lifetimeXp || 0, a.friends?.prestige || 0);
      const totalXpB = computeTotalXp(b.level, b.xp, b.friends?.lifetimeXp || 0, b.friends?.prestige || 0);
      return totalXpB - totalXpA;
    });

    setAllCharactersList(estimatedData);
    setLeaderboardData(estimatedData.slice(0, 10));
    setLoadingLeaderboard(false);
  }, [charName]);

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
  const handleTabChange = async (tab: 'adventure' | 'gathering' | 'crafting' | 'shop' | 'inventory' | 'social' | 'mastery' | 'pets' | 'achievements' | 'quests' | 'spells' | 'almanax' | 'colosseum' | 'anomaly' | 'codex' | 'encyclopedia') => {
    if (screen === 'game') {
      void saveGameRef.current();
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
      isFarming: !adventurePaused && !isRecovering,
      onlineAt: new Date().toISOString()
    };

    subscribeMultiplayer(
      localPlayer,
      (players) => {
        setOnlinePlayers(players);
      },
      (event, payload) => {
        log.debug('Multiplayer', `event ${event}`, payload);
        if (event === 'duplicate_login_kick') {
          alert('You have been disconnected because your account was logged in from another device/tab.');
          handleLogout();
        }
        if (event === 'chat' && payload?.text) {
          setChatMessages(prev => [...prev.slice(-99), {
            id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            sender: payload.senderName || 'Stranger',
            text: payload.text,
            channel: (payload.channel || 'general') as 'general' | 'combat' | 'system',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            color: payload.color,
          }]);
        }
      }
    );

    return () => {
      unsubscribeMultiplayer();
    };
  }, [screen, activeCharId, charName, selectedClassId, selectedZone, level, adventurePaused, isRecovering]);

  // Persist friends list to localStorage so it survives reload.
  useEffect(() => {
    try {
      localStorage.setItem('dofus_friends_v1', JSON.stringify(friendsList));
    } catch { /* ignore */ }
  }, [friendsList]);

  // Persist unlocked talents.
  useEffect(() => {
    try {
      localStorage.setItem('dofus_talents_v1', JSON.stringify(Array.from(unlockedTalents)));
    } catch { /* ignore */ }
  }, [unlockedTalents]);

  // Persist GameSettings and propagate dev-log toggle to the Logger module.
  useEffect(() => {
    try {
      localStorage.setItem('dofus_settings_v1', JSON.stringify(gameSettings));
    } catch { /* ignore */ }
    setDevLogsEnabled(!!gameSettings.devLogsEnabled);
  }, [gameSettings]);

  // Background music: plays on ALL screens (including login), reacts to volume/mute changes.
  useEffect(() => {
    refreshAudioVolumes(gameSettings.musicVolume, gameSettings.soundEnabled);
    if (gameSettings.soundEnabled) {
      playMusic('bg');
    } else {
      stopMusic();
    }
  }, [gameSettings.soundEnabled, gameSettings.musicVolume]);


  // Accessibility: apply CSS body classes from settings so the theme + font
  // scale + motion preferences are global without per-component plumbing.
  useEffect(() => {
    const body = document.body;
    body.classList.toggle('a11y-high-contrast', !!gameSettings.highContrast);
    body.classList.toggle('a11y-reduce-motion', !!gameSettings.reducedMotion);
    body.classList.toggle('a11y-font-large', gameSettings.fontScale === 'large');
    body.classList.toggle('a11y-font-xlarge', gameSettings.fontScale === 'xlarge');
    body.classList.toggle('theme-dofus-day', gameSettings.themeMode === 'dofus-day');
  }, [gameSettings.highContrast, gameSettings.reducedMotion, gameSettings.fontScale, gameSettings.themeMode]);

  // Route every legacy window.alert through the themed in-game modal so we
  // don't have to touch the ~35 scattered call sites. The patch is installed
  // once per mount and restored on unmount; if anything goes wrong we fall
  // back to the native alert silently.
  useEffect(() => {
    const native = window.alert;
    window.alert = (msg?: any) => {
      try {
        void dialog.alert(String(msg ?? ''));
      } catch {
        try { native?.(msg); } catch { /* noop */ }
      }
    };
    return () => {
      window.alert = native;
    };
  }, [dialog]);

  // Load gear loadouts whenever the active character changes.
  useEffect(() => {
    const key = activeCharId || 'guest';
    setLoadouts(loadLoadouts(key));
    setLockedItems(loadLockedItems(key));
    setWishlist(loadWishlist(key));
    try {
      const raw = localStorage.getItem(`astrubian_login_streak_${key}`);
      setLoginStreakState(raw ? JSON.parse(raw) : null);
    } catch { setLoginStreakState(null); }
  }, [activeCharId]);

  // Persist login streak per character.
  useEffect(() => {
    if (!loginStreakState) return;
    try {
      const key = activeCharId || 'guest';
      localStorage.setItem(`astrubian_login_streak_${key}`, JSON.stringify(loginStreakState));
    } catch { /* ignore */ }
  }, [loginStreakState, activeCharId]);

  // Persist gear loadouts on every change, keyed by the active character.
  useEffect(() => {
    const key = activeCharId || 'guest';
    saveLoadouts(key, loadouts);
  }, [loadouts, activeCharId]);

  // Persist locked-item set on every change, keyed by the active character.
  useEffect(() => {
    const key = activeCharId || 'guest';
    saveLockedItems(key, lockedItems);
  }, [lockedItems, activeCharId]);

  // Persist crafting wishlist on every change, keyed by the active character.
  useEffect(() => {
    const key = activeCharId || 'guest';
    saveWishlist(key, wishlist);
  }, [wishlist, activeCharId]);

  // Global keybind dispatcher. Skips when the user is typing in an input/textarea.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't capture while typing into form fields.
      const t = e.target as HTMLElement | null;
      if (t) {
        const tag = t.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable) return;
      }
      // Ignore modifier-only combos so browser shortcuts (Ctrl+S, Cmd+R) still work.
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = normaliseKeybindKey(e.key);
      if (!key) return;
      const binds = gameSettings.keybinds;
      // Find the first action whose configured key matches.
      const action = (Object.keys(binds) as KeybindAction[]).find(k => binds[k] === key);
      if (!action) return;
      switch (action) {
        case 'openLoadouts':
          e.preventDefault();
          setLoadoutsOpen(v => !v);
          break;
        case 'openShoppingList':
          e.preventDefault();
          setShoppingListOpen(v => !v);
          break;
        case 'openSettings':
          e.preventDefault();
          setSettingsOpen(v => !v);
          break;
        case 'forceSave':
          e.preventDefault();
          // saveGameRef is set further down; guard against being called before mount.
          if (saveGameRef.current) {
            void saveGameRef.current();
            addLog('💾 Saved game (keybind).', 'info');
          }
          break;
        case 'togglePause':
          e.preventDefault();
          setAdventurePaused(prev => !prev);
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [gameSettings.keybinds]);

  // Toggle the lock state for an item base id (e.g. 'wood', or a craft recipe id).
  const toggleItemLock = useCallback((itemId: string) => {
    setLockedItems(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  }, []);

  // Persist contracts state, with auto-reset on UTC date change.
  useEffect(() => {
    try {
      localStorage.setItem('dofus_contracts_v1', JSON.stringify(contractsState));
    } catch { /* ignore */ }
  }, [contractsState]);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    if (contractsState.date !== today) {
      setContractsState({ date: today, accepted: [], completed: [], progress: {} });
    }
  }, [contractsState.date]);

  // Persist expedition instances.
  useEffect(() => {
    try {
      localStorage.setItem('dofus_expeditions_v1', JSON.stringify(expeditionInstances));
    } catch { /* ignore */ }
  }, [expeditionInstances]);

  // Persist Almanax pass state, auto-reset missions on UTC date change.
  useEffect(() => {
    try {
      localStorage.setItem('dofus_almanax_pass_v1', JSON.stringify(almanaxPass));
    } catch { /* ignore */ }
  }, [almanaxPass]);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    if (almanaxPass.date !== today) {
      setAlmanaxPass(prev => ({
        ...prev,
        date: today,
        missionProgress: {},
        completedMissions: [],
      }));
    }
  }, [almanaxPass.date]);

  // Auto-reset alignment daily order on date change
  useEffect(() => {
    if (alignmentDailyOrder) {
      const todayStr = new Date().toDateString();
      if (alignmentDailyOrder.lastGeneratedDate !== todayStr) {
        setAlignmentDailyOrder(null);
      }
    }
  }, [alignmentDailyOrder]);

  // Toast dispatcher
  const pushToast = useCallback((severity: ToastSeverity, title: string, body?: string, iconEmoji?: string, durationMs?: number) => {
    const t = makeToast(severity, title, body, iconEmoji, durationMs);
    setToasts(prev => [...prev, t]);
    const dur = t.durationMs || 4500;
    window.setTimeout(() => {
      setToasts(prev => prev.filter(x => x.id !== t.id));
    }, dur);
  }, []);
  const dismissToast = useCallback((id: string) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  // One-time auto-respec migration: when the talent point formula tightens,
  // auto-refund any character whose existing unlocks exceed the new budget.
  // Runs after save data has populated level/prestige (gated by localStorage flag).
  // Placed AFTER pushToast definition to avoid TDZ on the dependency array.
  useEffect(() => {
    if (screen !== 'game' || !charName) return;
    try {
      if (localStorage.getItem('dofus_talents_v2_respec_done') === 'true') return;
      const validTalentClasses: TalentClassId[] = ['iop', 'cra', 'eniripsa', 'sacrier', 'enutrof'];
      const classKey = (selectedClassId || 'iop').toLowerCase() as TalentClassId;
      if (!validTalentClasses.includes(classKey)) return;
      const tree = TALENT_TREES[classKey];
      if (!tree) return;
      const budget = Math.floor(Math.max(0, level - 5) / 3) + prestigeLevel * 4;
      const cap = Math.min(31, budget);
      if (unlockedTalents.size > cap) {
        const refunded = unlockedTalents.size;
        setUnlockedTalents(new Set());
        pushToast('info', 'Talent tree rebalanced', `Refunded ${refunded} talent points — pick a new build with the tighter budget!`, '🔄', 8000);
      }
      localStorage.setItem('dofus_talents_v2_respec_done', 'true');
    } catch { /* ignore */ }
  }, [screen, charName, level, prestigeLevel, selectedClassId, unlockedTalents.size, pushToast]);

  // Send a chat message: broadcast it to multiplayer + add to local list immediately.
  const handleSendChat = useCallback((text: string, channel: 'general' | 'combat' | 'system' = 'general') => {
    if (!text.trim()) return;
    const msg: ChatMessage = {
      id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      sender: charName || 'You',
      text: text.trim(),
      channel,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      color: CLASSES[selectedClassId]?.color,
    };
    setChatMessages(prev => [...prev.slice(-99), msg]);
    try {
      broadcastEvent('chat', {
        senderName: msg.sender,
        text: msg.text,
        channel: msg.channel,
        color: msg.color,
      });
    } catch { /* ignore - offline mode */ }
  }, [charName, selectedClassId]);

  // Add message helper
  const addLog = (message: string, type: 'info' | 'success' | 'damage' | 'heal' | 'defeat' | string = 'info', customColor?: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let color = '#94a3b8';
    if (customColor) color = customColor;
    else if (type === 'success') color = '#22c55e';
    else if (type === 'damage') color = '#ef4444';
    else if (type === 'heal') color = '#10b981';
    else if (type === 'defeat') color = '#ec4899';

    const formatted = `[${time}] ${message}`;
    setCombatLogs(prev => [{ text: formatted, color }, ...prev].slice(0, 50));
  };

  // Helper: Trigger floating combat text
  const addFloatingText = (text: string, color: string, side: 'player' | 'monster', isCrit = false) => {
    if (isScrollingRef.current) return;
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
  }, [selectedZone, activeDungeonId, dungeonStage]);

  // Trigger Explore Combat with a monster from the selected zone
  const startExploreCombat = useCallback((isArch: boolean = false, monsterType?: string) => {
    let template = MONSTERS[selectedZone];
    if (monsterType) {
      const found = MONSTERS.find(m => m.type === monsterType);
      if (found) {
        template = found;
      }
    }
    if (!template) return;

    const monsterName = isArch
      ? `👑 Archmonster ${template.name}`.replace(' (Boss)', '')
      : template.name;

    const hpMult = isArch ? 1.5 : 1.0;
    const dmgMult = isArch ? 1.2 : 1.0;

    const newMonster = {
      ...template,
      name: monsterName,
      maxHp: Math.round(template.maxHp * hpMult),
      hp: Math.round(template.maxHp * hpMult),
      damageMin: Math.round(template.damageMin * dmgMult),
      damageMax: Math.round(template.damageMax * dmgMult),
      isExplore: true,
      isArchmonster: isArch
    };

    setActiveMonster(newMonster);
    activeMonsterRef.current = newMonster;

    // Roll random challenge
    const hasChallenge = Math.random() < 0.6;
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

    if (isArch) {
      addLog(`🚨 Archmonster Encounter! A wild ${monsterName} (Lvl ${template.level}) jumped out! 3x XP/Kamas/Drops!`, 'warning');
      playSfx('boss');
    } else {
      addLog(`⚔️ Exploration Encounter: A wild ${monsterName} (Lvl ${template.level}) appears!`, 'info');
    }
  }, [selectedZone]);

  const enterDungeonFromExplore = useCallback((dungeonId: string) => {
    const dungeon = DUNGEONS.find(d => d.id === dungeonId);
    if (!dungeon) return;
    const keyCount = inventory[dungeon.keyRequired] || 0;
    if (level < dungeon.levelReq) {
      addLog(`❌ Level ${dungeon.levelReq} required to enter ${dungeon.name}!`, 'danger');
      return;
    }
    if (keyCount <= 0) {
      addLog(`❌ You need 1x ${dungeon.name} Key to enter!`, 'danger');
      return;
    }
    setInventory(prev => ({ ...prev, [dungeon.keyRequired]: keyCount - 1 }));
    setActiveDungeonId(dungeon.id);
    setDungeonStage(0);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    resetCombatProgress();
    setExploreModeActive(false);
    setDungeonStartedFromExplore(true);
    addLog(`🏰 Entered ${dungeon.name} from the explore portal! Stage 1/${dungeon.stages.length} beginning. You'll return here when the run ends.`, 'success');
  }, [inventory, level, addLog, setExploreModeActive]);

  const addEquipmentLoot = useCallback((itemId: string) => {
    const eqItem = getEquipmentItemFromId(itemId);
    if (eqItem) {
      setCraftedInventory(prev => [...prev, { ...eqItem, id: `${eqItem.id}-${Date.now()}` }]);
      addLog(`🎁 Looted Equipment from Chest: ${eqItem.name}!`, 'success');
    }
  }, []);

  // Initialize monster on zone change or startup
  useEffect(() => {
    // Skip auto-spawn when an Eternal Spire or Boss Rush run is active — those modes spawn their own next-stage boss explicitly.
    // Also skip auto-spawn in Explore Mode, as fights are triggered by exploration steps.
    if (characterCreated && !activeMonster && !isRecovering && !spireRunActive && !bossRushActive && !exploreModeActive) {
      let active = true;
      const trySpawn = () => {
        if (!active) return;
        if (isScrollingRef.current) {
          setTimeout(trySpawn, 150);
        } else {
          spawnMonster();
        }
      };
      trySpawn();
      return () => { active = false; };
    }
  }, [characterCreated, activeMonster, spawnMonster, isRecovering, spireRunActive, bossRushActive, exploreModeActive]);

  // Zone selection handler
  const handleZoneSelect = (index: number) => {
    if (selectedZone !== index) {
      setSelectedZone(index);
      setActiveMonster(null);
      activeMonsterRef.current = null;
      resetCombatProgress();
      setAdventurePaused(true);
    }
  };

  // Paragon XP curve: paragon level N → XP needed = 200_000 * 1.08^N (capped reasonable at very high levels).
  const getParagonXpForNext = (lvl: number) => {
    return Math.round(200000 * Math.pow(1.08, Math.min(lvl, 500)));
  };

  // Level Up
  const checkLevelUp = (currentXp: number) => {
    let currentLvl = level;
    if (currentLvl >= 200) {
      setLevel(200);
      // ✨ Post-cap XP spills into Paragon Levels (infinite progression).
      let pXp = paragonXp + currentXp;
      let pLvl = paragonLevel;
      let pGained = 0;
      let nextP = getParagonXpForNext(pLvl);
      while (pXp >= nextP) {
        pXp -= nextP;
        pLvl += 1;
        pGained += 1;
        nextP = getParagonXpForNext(pLvl);
      }
      if (pGained > 0) {
        setParagonLevel(pLvl);
        setParagonPoints(prev => prev + pGained);
        addLog(`🌟 PARAGON LEVEL UP! You gained ${pGained} Paragon Level${pGained > 1 ? 's' : ''} (now P${pLvl}). Spend points in the Anomaly tab.`, 'success');
        addFloatingText(`PARAGON +${pGained} 🌟`, '#fbbf24', 'player', true);
      }
      setParagonXp(pXp);
      setXp(0);
      return;
    }

    let nextXp = Math.round(150 * Math.pow(currentLvl, 2.2));
    let tempXp = currentXp;
    let leveled = false;
    let levelsGained = 0;
    let xpConsumed = 0;

    let paragonOverflow = 0;
    while (tempXp >= nextXp && currentLvl < 200) {
      xpConsumed += nextXp;
      tempXp -= nextXp;
      currentLvl += 1;
      levelsGained += 1;
      leveled = true;
      if (currentLvl >= 200) {
        // Hit the 200 cap mid-batch: spill any remaining XP into paragon instead of dropping it.
        paragonOverflow = tempXp;
        tempXp = 0;
        break;
      }
      nextXp = Math.round(150 * Math.pow(currentLvl, 2.2));
    }

    if (paragonOverflow > 0) {
      let pXp = paragonXp + paragonOverflow;
      let pLvl = paragonLevel;
      let pGained = 0;
      let nextP = getParagonXpForNext(pLvl);
      while (pXp >= nextP) {
        pXp -= nextP;
        pLvl += 1;
        pGained += 1;
        nextP = getParagonXpForNext(pLvl);
      }
      if (pGained > 0) {
        setParagonLevel(pLvl);
        setParagonPoints(prev => prev + pGained);
        addLog(`🌟 PARAGON LEVEL UP! You gained ${pGained} Paragon Level${pGained > 1 ? 's' : ''} (now P${pLvl}). Spend points in the Anomaly tab.`, 'success');
      }
      setParagonXp(pXp);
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
      playSfx('levelup');

      // Detect unlocked spells
      const classTemplate = CLASSES[selectedClassId];
      const unlockedSpells = classTemplate
        ? classTemplate.spells.filter(s => s.levelRequired > level && s.levelRequired <= currentLvl)
        : [];

      setLevelUpOverlay({
        oldLevel: level,
        newLevel: currentLvl,
        statPointsGained: pointsGained,
        unlockedSpells
      });
    } else {
      setXp(currentXp);
    }
  };

  // --- SEASONAL SYSTEM HELPERS ---
  const getSeasonLevel = (xpVal: number): number => {
    return Math.min(20, Math.floor(xpVal / 1000) + 1);
  };

  const gainSeasonXp = useCallback((amount: number) => {
    setSeasonXp(prev => {
      const currentLevel = getSeasonLevel(prev);
      const nextXp = prev + amount;
      const nextLevel = getSeasonLevel(nextXp);
      if (nextLevel > currentLevel) {
        setTimeout(() => {
          addLog(`🏆 SEASON UP! You reached Season Level ${nextLevel}! Claim your rewards in the Season tab! 🎖️`, 'success');
        }, 50);
      }
      return nextXp;
    });
  }, []);

  const trackSeasonalObjective = useCallback((
    type: 'combat' | 'gather' | 'kolossium' | 'dungeon' | 'hunt',
    targetKey?: string,
    amount: number = 1
  ) => {
    const weekKey = getWeekKey(new Date());
    const objectives = getSeasonalObjectives(weekKey);
    
    setSeasonObjectivesProgress(prev => {
      let changed = false;
      const nextProgress = { ...prev };
      
      for (const obj of objectives) {
        let match = false;
        if (obj.type === type) {
          if (type === 'combat') {
            const mKey = (targetKey || '').toLowerCase();
            const oKey = (obj.targetKey || '').toLowerCase();
            // Match gobball to gobball, tofu to tofu, etc.
            if (mKey.includes(oKey) || (oKey === 'gobball' && mKey.includes('bouftou'))) {
              match = true;
            }
          } else if (type === 'gather') {
            if (obj.targetKey === targetKey) {
              match = true;
            }
          } else {
            match = true;
          }
        }
        
        if (match) {
          const currentCount = prev[obj.id] || 0;
          if (currentCount < obj.qtyNeeded) {
            const nextCount = Math.min(obj.qtyNeeded, currentCount + amount);
            nextProgress[obj.id] = nextCount;
            changed = true;
            
            if (nextCount >= obj.qtyNeeded) {
              setTimeout(() => {
                gainSeasonXp(obj.xpReward);
                addLog(`🏆 Seasonal Objective Completed: ${obj.description}! (+${obj.xpReward} Season XP)`, 'success');
              }, 50);
            }
          }
        }
      }
      
      return changed ? nextProgress : prev;
    });
  }, [gainSeasonXp]);

  // Check rating objective when colosseumRating changes
  useEffect(() => {
    const weekKey = getWeekKey(new Date());
    const objectives = getSeasonalObjectives(weekKey);
    const ratingObj = objectives.find(obj => obj.description.includes('Rating'));
    if (ratingObj && colosseumRating >= ratingObj.qtyNeeded) {
      setSeasonObjectivesProgress(prev => {
        if ((prev[ratingObj.id] || 0) < ratingObj.qtyNeeded) {
          setTimeout(() => {
            gainSeasonXp(ratingObj.xpReward);
            addLog(`🏆 Seasonal Objective Completed: ${ratingObj.description}! (+${ratingObj.xpReward} Season XP)`, 'success');
          }, 50);
          return {
            ...prev,
            [ratingObj.id]: ratingObj.qtyNeeded
          };
        }
        return prev;
      });
    }
  }, [colosseumRating, gainSeasonXp]);

  const [seasonTimeLeft, setSeasonTimeLeft] = useState('');
  useEffect(() => {
    const updateTime = () => {
      const info = getSeasonInfo(new Date());
      const diff = info.endsAt.getTime() - Date.now();
      if (diff <= 0) {
        setSeasonTimeLeft('Resets shortly');
        return;
      }
      const days = Math.floor(diff / (86400 * 1000));
      const hours = Math.floor((diff % (86400 * 1000)) / (3600 * 1000));
      const mins = Math.floor((diff % (3600 * 1000)) / (60 * 1000));
      setSeasonTimeLeft(`${days}d ${hours}h ${mins}m`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleClaimSeasonReward = (rewardLevel: number, reward: any) => {
    const sLevel = getSeasonLevel(seasonXp);
    if (sLevel < rewardLevel) return;
    if (seasonClaimedLevels.includes(rewardLevel)) return;

    setSeasonClaimedLevels(prev => [...prev, rewardLevel]);

    const rId = reward.rewardId || reward.id;
    const rName = reward.rewardName || reward.name;

    if (reward.type === 'title') {
      setPurchasedTitles(prev => prev.includes(rId) ? prev : [...prev, rId]);
      addLog(`🏆 Claimed Reward: Title "${rName}" unlocked!`, 'success');
    } else if (reward.type === 'cosmetic') {
      setUnlockedCosmeticSkins(prev => prev.includes(rId) ? prev : [...prev, rId]);
      addLog(`🏆 Claimed Reward: Cosmetic skin "${rName}" unlocked! Apply it in your cosmetics tab.`, 'success');
    } else if (reward.type === 'mount') {
      setMounts(prev => {
        if (prev[rId]) return prev;
        return {
          ...prev,
          [rId]: {
            id: rId,
            name: rName,
            level: 1,
            xp: 0,
            energy: 10000,
            generation: 1
          }
        };
      });
      addLog(`🏆 Claimed Reward: Mount "${rName}" unlocked! Check your mounts!`, 'success');
    } else if (reward.type === 'kamas') {
      setGold(prev => prev + reward.amount);
      addLog(`🏆 Claimed Reward: +${reward.amount.toLocaleString()} Kamas!`, 'success');
    } else if (reward.type === 'cosmetic_tokens') {
      setAlmatokens(prev => prev + reward.amount);
      addLog(`🏆 Claimed Reward: +${reward.amount} Almatokens!`, 'success');
    }
  };

  const refreshWorldBoss = useCallback(async () => {
    setWorldBossLoading(true);
    try {
      const activeBoss = currentWorldBoss();
      const serverBoss = await fetchWorldBossServer(activeBoss.id);
      setWorldBossServer(serverBoss);
    } catch (err) {
      console.error('Error fetching world boss:', err);
    } finally {
      setWorldBossLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'social') {
      refreshWorldBoss();
      const interval = setInterval(refreshWorldBoss, 15000);
      return () => clearInterval(interval);
    }
  }, [activeTab, refreshWorldBoss]);

  const startWorldBossChallenge = () => {
    if (!worldBossServer) return;
    const now = Date.now();
    const cooldownMs = 10 * 60 * 1000;
    if (now - lastWorldBossChallenge < cooldownMs) {
      const remainingSecs = Math.ceil((cooldownMs - (now - lastWorldBossChallenge)) / 1000);
      addLog(`⏳ World Boss challenge is on cooldown! Try again in ${remainingSecs}s.`, 'info');
      return;
    }

    setLastWorldBossChallenge(now);

    const pMaxHp = computedStats.maxHp;
    setWorldBossCombat({
      playerHp: pMaxHp,
      playerMaxHp: pMaxHp,
      bossHp: worldBossServer.hp,
      bossMaxHp: worldBossServer.max_hp,
      damageDealt: 0,
      isActive: true,
      logs: [`⚔️ Combat began against ${worldBossServer.name}!`]
    });
  };

  useEffect(() => {
    if (!worldBossCombat || !worldBossCombat.isActive) return;

    const interval = setInterval(() => {
      setWorldBossCombat(prev => {
        if (!prev || !prev.isActive) return prev;

        const baseDmg = 50 + level * 5;
        const statBonus = (computedStats.strength + computedStats.intelligence + computedStats.agility + computedStats.chance) * 2;
        const playerDmg = Math.round((baseDmg + statBonus) * (0.9 + Math.random() * 0.2));
        
        const nextBossHp = Math.max(0, prev.bossHp - playerDmg);
        const nextDamageDealt = prev.damageDealt + playerDmg;

        const bossBaseDmg = 30 + level * 3;
        const bossDmg = Math.round(bossBaseDmg * (0.8 + Math.random() * 0.4));
        const nextPlayerHp = Math.max(0, prev.playerHp - bossDmg);

        const newLogs = [...prev.logs];
        newLogs.unshift(`🗡️ You strike ${worldBossServer?.name || 'Boss'} for ${playerDmg.toLocaleString()} damage!`);
        newLogs.unshift(`💥 ${worldBossServer?.name || 'Boss'} deals ${bossDmg.toLocaleString()} damage to you!`);

        const isFinished = nextPlayerHp <= 0 || nextBossHp <= 0;
        
        if (isFinished) {
          clearInterval(interval);
          setTimeout(() => {
            if (worldBossServer) {
              submitWorldBossDamage(worldBossServer.id, { id: activeCharId || 'guest', name: charName }, nextDamageDealt).then(() => {
                addLog(`🎉 Challenge completed! Contributed ${nextDamageDealt.toLocaleString()} damage to the World Boss!`, 'success');
                
                // Increment seasonal objective
                trackSeasonalObjective('combat', 'world_boss', 1);
                // Grant seasonal XP
                gainSeasonXp(30);

                refreshWorldBoss();
              }).catch(err => {
                console.error('Error submitting world boss damage:', err);
              });
            }
          }, 100);

          return {
            ...prev,
            playerHp: nextPlayerHp,
            bossHp: nextBossHp,
            damageDealt: nextDamageDealt,
            isActive: false,
            logs: [`💀 Combat Ended! Total damage dealt: ${nextDamageDealt.toLocaleString()}`, ...newLogs]
          };
        }

        return {
          ...prev,
          playerHp: nextPlayerHp,
          bossHp: nextBossHp,
          damageDealt: nextDamageDealt,
          logs: newLogs
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [worldBossCombat, charName, level, computedStats, worldBossServer, refreshWorldBoss, gainSeasonXp, trackSeasonalObjective]);

  const claimWorldBossReward = (bossId: string) => {
    if (!worldBossServer || worldBossServer.id !== bossId) return;
    if (worldBossServer.hp > 0) return;
    if (claimedWorldBosses.includes(bossId)) return;

    const sortedContribs = getSortedContributors(worldBossServer.contributors);
    const damageContributed = sortedContribs
      .find(c => c.id === activeCharId || c.name === charName)?.damage || 0;
    if (damageContributed <= 0) {
      addLog(`❌ You did not contribute any damage to this World Boss!`, 'error');
      return;
    }

    setClaimedWorldBosses(prev => [...prev, bossId]);

    let kamasReward = 0;
    let almatokensReward = 0;
    let rewardTier = '';

    if (damageContributed >= 10000000) {
      kamasReward = 10000;
      almatokensReward = 50;
      rewardTier = 'Tier 1 (10M+ damage)';
    } else if (damageContributed >= 1000000) {
      kamasReward = 5000;
      almatokensReward = 20;
      rewardTier = 'Tier 2 (1M+ damage)';
    } else if (damageContributed >= 100000) {
      kamasReward = 1000;
      almatokensReward = 5;
      rewardTier = 'Tier 3 (100k+ damage)';
    } else {
      kamasReward = 200;
      almatokensReward = 1;
      rewardTier = 'Tier 4 (Participation)';
    }

    const myRank = sortedContribs.findIndex(c => c.id === activeCharId || c.name === charName);
    const isTop = sortedContribs.length === 0 || myRank === 0;

    setGold(prev => prev + kamasReward);
    setAlmatokens(prev => prev + almatokensReward);

    if (isTop) {
      setPurchasedTitles(prev => prev.includes('world_slayer') ? prev : [...prev, 'world_slayer']);
      addLog(`🏆 WORLD SLAYER! You are the Top Contributor! Title « World Slayer » unlocked!`, 'success');
    }

    // Grant the boss's signature dofus reward. Previously the data declared
    // a `topRewardItemId` (grozilla_dofus, light_dofus, etc.) but the claim
    // flow ignored it entirely — players just got kamas. Now top-10 ranked
    // contributors with at least Tier-3 damage (100k+) get the equipment +
    // a small bundle of forge stones for the Reroll Forge.
    const rewardItemId = (worldBossServer as any).topRewardItemId as string | undefined;
    if (rewardItemId && damageContributed >= 100000 && (myRank === -1 ? false : myRank < 10)) {
      const eqItem = getEquipmentItemFromId(rewardItemId);
      if (eqItem) {
        setCraftedInventory(prev => [
          ...prev,
          { ...eqItem, id: `${eqItem.id}-${Date.now()}-worldboss` }
        ]);
        addLog(`💎 Top-10 reward! You received a ${eqItem.name} for slaying ${worldBossServer.name}!`, 'success');
        addFloatingText(`+1 ${eqItem.name}! 💎`, '#fbbf24', 'player', true);
      }
      const forgeStonesGranted = myRank === 0 ? 5 : myRank < 3 ? 3 : 2;
      setInventory(prev => ({
        ...prev,
        forge_stone: (prev.forge_stone || 0) + forgeStonesGranted
      }));
      addLog(`⚒️ +${forgeStonesGranted} Forge Stone${forgeStonesGranted > 1 ? 's' : ''} earned for top-10 contribution.`, 'success');
    }

    addLog(`👿 Claimed rewards for defeating ${worldBossServer.name}: +${kamasReward.toLocaleString()} Kamas, +${almatokensReward} Almatokens! (${rewardTier})`, 'success');
  };

  // Mastery XP Gained helper
  const gainMasteryXp = (key: string, xpGained: number) => {
    setMastery(prev => {
      const current = prev[key] || { level: 1, xp: 0 };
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
        playSfx('levelup');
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
    if (pets[eggId] || (petEggs[eggId] || 0) > 0) {
      addLog(`❌ You already own ${template.name}!`, 'damage');
      return;
    }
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

  const evolvePetMega = (eggId: string) => {
    const pet = pets[eggId];
    if (!pet) return;
    const mega = MEGA_PETS[eggId];
    if (!mega) {
      addLog(`❌ Evolved form not found for this pet.`, 'damage');
      return;
    }
    if (pet.isMega) {
      addLog(`❌ Your ${pet.name} is already evolved!`, 'info');
      return;
    }
    if (pet.level < mega.evolveAtLevel) {
      addLog(`❌ Pet must be Level ${mega.evolveAtLevel} to evolve!`, 'damage');
      return;
    }

    const { eligible, missing } = canEvolveMega(eggId, pet.level, inventory);
    if (!eligible) {
      if (missing && missing.length > 0) {
        const missingText = missing.map(m => {
          const itemDef = ITEMS_DATABASE[m.itemId];
          return `${m.needed - m.have}x ${itemDef ? itemDef.name : m.itemId}`;
        }).join(', ');
        addLog(`❌ Missing materials to evolve: ${missingText}`, 'damage');
      } else {
        addLog(`❌ Cannot evolve right now.`, 'damage');
      }
      return;
    }

    // Deduct cost
    setInventory(prev => {
      const next = { ...prev };
      mega.evolveCost.forEach(cost => {
        next[cost.itemId] = Math.max(0, (next[cost.itemId] || 0) - cost.qty);
      });
      return next;
    });

    // Update pet status
    setPets(prev => {
      const current = prev[eggId];
      if (!current) return prev;
      return {
        ...prev,
        [eggId]: {
          ...current,
          name: mega.megaName,
          isMega: true
        }
      };
    });

    addLog(`🧬 Congratulations! Your pet has evolved into ${mega.megaName}! ${mega.megaEmoji}`, 'success');
    addFloatingText(`EVOLVED! 🧬`, '#eab308', 'player', true);
  };

  const evolvePetMythic = (eggId: string) => {
    const pet = pets[eggId];
    if (!pet) return;
    const mythic = MYTHIC_PETS[eggId];
    if (!mythic) {
      addLog(`❌ Mythic form not available for this pet.`, 'damage');
      return;
    }
    if (pet.isMythic) {
      addLog(`❌ Your ${pet.name} is already Mythic!`, 'info');
      return;
    }
    if (!pet.isMega) {
      addLog(`❌ The pet must be its Mega form before ascending to Mythic.`, 'damage');
      return;
    }
    if (pet.level < mythic.evolveAtLevel) {
      addLog(`❌ Pet must be Level ${mythic.evolveAtLevel} to ascend!`, 'damage');
      return;
    }
    const { eligible, missing } = canEvolveMythic(eggId, pet.level, !!pet.isMega, inventory);
    if (!eligible) {
      if (missing && missing.length > 0) {
        const missingText = missing.map(m => {
          const itemDef = ITEMS_DATABASE[m.itemId];
          return `${m.needed - m.have}x ${itemDef ? itemDef.name : m.itemId}`;
        }).join(', ');
        addLog(`❌ Missing materials to ascend: ${missingText}`, 'damage');
      } else {
        addLog(`❌ Cannot ascend right now.`, 'damage');
      }
      return;
    }
    setInventory(prev => {
      const next = { ...prev };
      mythic.evolveCost.forEach(cost => {
        next[cost.itemId] = Math.max(0, (next[cost.itemId] || 0) - cost.qty);
      });
      return next;
    });
    setPets(prev => {
      const current = prev[eggId];
      if (!current) return prev;
      return {
        ...prev,
        [eggId]: {
          ...current,
          name: mythic.mythicName,
          isMythic: true
        }
      };
    });
    addLog(`✨🧬 ASCENDED! Your pet has reached its Mythic form: ${mythic.mythicName}! ${mythic.mythicEmoji}`, 'success');
    addFloatingText(`MYTHIC! ✨🧬`, '#a855f7', 'player', true);
  };

  // ===== PROFESSION PRESTIGE =====
  const PROFESSION_PRESTIGE_KEYS = ['wheat', 'fish', 'wood', 'iron', 'sunflower_seed'];
  const handleProfessionPrestige = (key: string) => {
    if (!PROFESSION_PRESTIGE_KEYS.includes(key)) {
      alert("This profession can't be prestiged.");
      return;
    }
    const m = mastery[key];
    if (!m || m.level < 99) {
      alert(`This profession must reach Mastery Lvl 99 to prestige (currently ${m?.level || 1}).`);
      return;
    }
    showConfirm(`Prestige your ${key.replace('_', ' ').toUpperCase()} profession? Mastery resets to Lvl 1, but you permanently gain +5% gather speed AND +5% drop rate to ALL gathering professions per profession-prestige level.`, () => {
      setProfessionPrestige(prev => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
      setMastery(prev => ({ ...prev, [key]: { level: 1, xp: 0 } }));
      setTimeout(async () => {
        await saveGameRef.current();
        addLog(`🌾 Profession Prestige! ${key.toUpperCase()} reset to Lvl 1, gathering bonuses permanently boosted.`, 'success');
      }, 200);
    });
  };
  const totalProfessionPrestige = PROFESSION_PRESTIGE_KEYS.reduce((s, k) => s + (professionPrestige[k] || 0), 0);
  const professionGatherSpeedMult = 1 - Math.min(0.5, totalProfessionPrestige * 0.05); // -5% per level, capped -50%
  const professionYieldBonusPct = totalProfessionPrestige * 0.05; // +5% extra double-yield chance per level

  // ===== SPELL VARIANTS =====
  const handleUnlockSpellVariant = (spellName: string, variant: SpellVariantKey) => {
    const pair = SPELL_VARIANTS[spellName];
    if (!pair) {
      alert("This spell has no variant fork available.");
      return;
    }
    const currentLvl = spellLevels[spellName] || 1;
    if (currentLvl < 5) {
      alert("Spell must be Level 5 to fork into a variant.");
      return;
    }
    if (spellVariants[spellName] === variant) {
      alert("You've already chosen this variant for this spell.");
      return;
    }
    if (spellShards < pair.shardCost) {
      alert(`You need ${pair.shardCost} Spell Shards (you have ${spellShards}).`);
      return;
    }
    setSpellShards(s => s - pair.shardCost);
    setSpellVariants(prev => ({ ...prev, [spellName]: variant }));
    const v = pair.variants[variant];
    addLog(`🔀 Spell Variant unlocked: ${spellName} → ${v.name} ${v.emoji} (-${pair.shardCost} Spell Shards)`, 'success');
  };

  // ===== BESTIARY ZONE MASTERY =====
  const masteredZones = useMemo(() => {
    const set = new Set<string>();
    (Object.keys(ZONE_BESTIARY) as ZoneId[]).forEach(z => {
      if (computeZoneMastery(z, achievementStats.monstersKilled || {}).mastered) set.add(z);
    });
    return set;
  }, [achievementStats.monstersKilled]);

  // ===== WEEKLY QUEST ROULETTE =====
  const currentWeekKey = getWeekKey();
  const currentWeeklyQuest: WeeklyQuest = useMemo(
    () => getWeeklyQuest(level, currentWeekKey),
    [level, currentWeekKey]
  );
  // Auto-reset weekly quest progress when the week changes
  useEffect(() => {
    if (weeklyQuestState.weekKey !== currentWeekKey) {
      setWeeklyQuestState({ weekKey: currentWeekKey, progress: 0, claimed: false });
    }
  }, [currentWeekKey, weeklyQuestState.weekKey]);

  const handleClaimWeeklyQuest = () => {
    if (weeklyQuestState.claimed) {
      alert("You've already claimed this week's quest.");
      return;
    }
    if (weeklyQuestState.progress < currentWeeklyQuest.qtyRequired) {
      alert(`Defeat ${currentWeeklyQuest.qtyRequired - weeklyQuestState.progress} more ${currentWeeklyQuest.monsterName}.`);
      return;
    }
    setGold(g => g + currentWeeklyQuest.rewardKamas);
    setPrestigeTokens(t => t + currentWeeklyQuest.rewardPrestigeTokens);
    setSpellShards(s => s + currentWeeklyQuest.rewardSpellShards);
    checkLevelUp(xp + currentWeeklyQuest.rewardXp);
    setWeeklyQuestState(prev => ({ ...prev, claimed: true }));
    addLog(`🌟 Weekly Quest Complete! Reward: ${currentWeeklyQuest.rewardKamas} Gold, ${currentWeeklyQuest.rewardXp} XP, +${currentWeeklyQuest.rewardPrestigeTokens} Anomaly Tokens, +${currentWeeklyQuest.rewardSpellShards} Spell Shards.`, 'success');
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
      'frozen_peaks': 80,
      'pandala_pagoda': 100,
      'frigost_village': 130,
      'sufokia_reef': 160,
      'mount_zinit': 190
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
    } else if (itemId.endsWith('_egg') && PET_TEMPLATES[itemId.slice(0, -'_egg'.length)]) {
      // Pet eggs (e.g. golden_tofu_egg) skip inventory and route directly to
      // petEggs, auto-hatching when the player doesn't already own the pet.
      const petId = itemId.slice(0, -'_egg'.length);
      const tpl = PET_TEMPLATES[petId];
      if (pets[petId]) {
        addLog(`❌ You already own a ${tpl.name}! Refunding ${cost} 🌹.`, 'damage');
        setRosesOfSands(prev => prev + cost);
        return;
      }
      setPets(prev => ({
        ...prev,
        [petId]: { id: petId, name: tpl.name, level: 1, xp: 0, active: false }
      }));
      addLog(`🌹 Purchased and hatched a baby ${tpl.name}! ${tpl.emoji}`, 'success');
      addFloatingText(`HATCHED! ${tpl.emoji}`, '#10b981', 'player', true);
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

  const breakItemsIntoRunes = (instancesToBreak: EquipmentItem[]) => {
    if (!instancesToBreak || instancesToBreak.length === 0) return;

    let newBag = [...craftedInventory];
    const runesGained: Record<string, number> = {};
    const brokenNames: string[] = [];

    instancesToBreak.forEach(instance => {
      const index = newBag.findIndex(i => i.id === instance.id);
      if (index === -1) return;

      newBag.splice(index, 1);
      brokenNames.push(instance.name);

      Object.entries(instance.stats).forEach(([stat, val]) => {
        if (val <= 0) return;
        let runeKey = '';
        if (stat === 'hp') runeKey = 'rune_hp';
        else if (stat === 'strength') runeKey = 'rune_strength';
        else if (stat === 'intelligence') runeKey = 'rune_intelligence';
        else if (stat === 'agility') runeKey = 'rune_agility';
        else if (stat === 'chance') runeKey = 'rune_chance';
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
    });

    if (brokenNames.length === 0) return;

    setCraftedInventory(newBag);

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

    const nameText = brokenNames.length > 1 ? `${brokenNames.length}x ${brokenNames[0]}` : brokenNames[0];
    addLog(`🔨 Broke ${nameText} and extracted: ${runeListText || 'nothing (poor stats)'}!`, 'success');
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
              forgeCount: ((inst as any).forgeCount || 0) + 1,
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
                forgeCount: ((inst as any).forgeCount || 0) + 1,
                stats: {
                  ...inst.stats,
                  [lostStat]: Math.max(0, ((inst.stats as any)[lostStat] || 0) - lostAmt)
                }
              };
            }
            return inst;
          });
        });
      } else {
        // No-sink failure still counts as a forgemagic attempt for mythic gating.
        setCraftedInventory(prev => prev.map(inst =>
          inst.id === selectedMageItemInstanceId
            ? { ...inst, forgeCount: ((inst as any).forgeCount || 0) + 1 }
            : inst));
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
            const normTarget = obj.target.replace('bouftou', 'gobball');
            const normMonster = monsterId.replace('bouftou', 'gobball');
            const isMatch = normTarget === normMonster ||
              (normTarget === 'gobball' && (normMonster === 'royal_gobball' || normMonster === 'gobball_royal' || normMonster === 'black_gobball')) ||
              (normTarget === 'gobball_royal' && normMonster === 'royal_gobball') ||
              (normTarget === 'royal_gobball' && normMonster === 'gobball_royal') ||
              (normTarget === 'sunflower_giant' && normMonster === 'sunflower');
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
        .map(([k, q]) => `${q}x ${ITEMS_DATABASE[k]?.name || k.replace('_', ' ')}`)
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

  // Stable callback refs so memoized <QuestCard> children don't see new
  // `onAccept` / `onClaim` props on every game tick.
  const acceptQuestRef = useRef(acceptQuest);
  acceptQuestRef.current = acceptQuest;
  const stableAcceptQuest = useCallback((id: string) => acceptQuestRef.current(id), []);
  const claimQuestRewardRef = useRef(claimQuestReward);
  claimQuestRewardRef.current = claimQuestReward;
  const stableClaimQuestReward = useCallback((id: string) => claimQuestRewardRef.current(id), []);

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
          const dmg = Math.round((20 + level * 3) * (1 + (computedStats.strength + computedStats.intelligence + computedStats.agility + computedStats.chance) * 0.005));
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
          // Gladiator's Might: +15% Kolossokens per level
          const gladiatorMult = 1 + ((prestigeUpgrades?.gladiator || 0) * 0.15);
          const tokensGained = Math.round((10 + level * 0.5) * gladiatorMult);
          setColosseumRating(r => r + ratingChange);
          setKolossokens(k => k + tokensGained);
          gainSeasonXp(10);
          trackSeasonalObjective('kolossium');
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
  }, [activeColosseumMatch, level, computedStats, colosseumRating, prestigeUpgrades?.gladiator]);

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

    // Dynamic Kolossium scaling: opponents get tougher as the player's rating rises above 1000.
    const ratingScale = Math.min(5.0, 1 + Math.max(0, colosseumRating - 1000) / 1000);
    const tier = ratingScale >= 4 ? 'Champion' : ratingScale >= 2.5 ? 'Elite' : ratingScale >= 1.5 ? 'Veteran' : '';
    const tierLabel = tier ? ` ${tier}` : '';

    // Opponent stats scale with player level and rating
    const oppMaxHp = Math.round(computedStats.maxHp * (0.85 + Math.random() * 0.3) * ratingScale);
    const oppDmg = Math.round((20 + level * 3) * (0.8 + Math.random() * 0.3) * ratingScale);

    setActiveColosseumMatch({
      opponentName: oppName,
      opponentClass: oppClass,
      playerMaxHp: computedStats.maxHp,
      playerHp: computedStats.maxHp,
      opponentMaxHp: oppMaxHp,
      opponentHp: oppMaxHp,
      opponentDmg: oppDmg,
      logs: [`🏟️ Matchmaking complete! Queued against ${oppName} (Lvl ${level}${tierLabel}, x${ratingScale.toFixed(2)} scaling). Fight!`],
      status: 'active'
    });
    addLog(`🏟️ Kolossium match started: ${oppName} (Lvl ${level}${tierLabel}) — opponent scaled x${ratingScale.toFixed(2)} (Rating ${colosseumRating}).`, 'info');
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

  const handleBuyColosseumVitality = () => {
    if (kolossokens < 400) {
      alert("Not enough Kolossokens!");
      return;
    }
    setKolossokens(k => k - 400);
    setBaseStats(prev => ({ ...prev, vitality: prev.vitality + 30 }));
    addLog("🏟️ Purchased and read a Vitality Scroll! Permanently gained +30 Vitality! ❤️", "success");
  };

  const handleBuyColosseumPower = () => {
    if (kolossokens < 800) {
      alert("Not enough Kolossokens!");
      return;
    }
    setKolossokens(k => k - 800);
    setBaseStats(prev => ({
      ...prev,
      strength: prev.strength + 10,
      intelligence: prev.intelligence + 10,
      agility: prev.agility + 10,
      chance: prev.chance + 10
    }));
    addLog("🏟️ Purchased and read a Scroll of Power! Permanently gained +10 to All Stats! 💪", "success");
  };

  const handleBuySpireShopItem = (itemId: string, cost: number) => {
    if (spireShards < cost) {
      alert(`Not enough Spire Shards! (Need ${cost}, have ${spireShards})`);
      return;
    }
    if (itemId === 'spire_conqueror_title') {
      if (purchasedTitles.includes('spire_conqueror')) {
        alert('You already own the Spire Conqueror title!');
        return;
      }
      setSpireShards(s => s - cost);
      setPurchasedTitles(prev => prev.includes('spire_conqueror') ? prev : [...prev, 'spire_conqueror']);
      addLog(`🗼 Unlocked Title: « ${TITLES_DATABASE.spire_conqueror?.name} »! 🏆`, 'success');
      return;
    }
    if (itemId === 'sparkling_pebble' || itemId === 'crimson_pebble' || itemId === 'mythic_essence' || itemId === 'forge_stone') {
      setSpireShards(s => s - cost);
      setInventory(prev => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
      const itemName = ITEMS_DATABASE[itemId]?.name || itemId.replace('_', ' ');
      addLog(`💎 Purchased 1x ${itemName} from the Spire Shop!`, 'success');
      return;
    }
    if (itemId === 'spell_shards') {
      setSpireShards(s => s - cost);
      setSpellShards(s => s + 5);
      addLog(`💎 Exchanged ${cost} Spire Shards for +5 Spell Shards.`, 'success');
      return;
    }
    if (itemId === 'anomaly_tokens') {
      setSpireShards(s => s - cost);
      setPrestigeTokens(t => t + 1);
      addLog(`💎 Exchanged ${cost} Spire Shards for +1 Anomaly Token.`, 'success');
      return;
    }
  };

  const handleBuyColosseumMount = (mountId: string, cost: number) => {
    const template = ITEMS_DATABASE[mountId];
    if (!template) {
      alert("Mount not found!");
      return;
    }
    if (kolossokens < cost) {
      alert("Not enough Kolossokens!");
      return;
    }
    const alreadyOwned = Object.values(mounts).some(m => m.id === mountId);
    if (alreadyOwned) {
      alert(`You already own a ${template.name}!`);
      return;
    }
    setKolossokens(k => k - cost);
    const newId = `mount_${mountId}_${Date.now()}`;
    setMounts(prev => ({
      ...prev,
      [newId]: {
        id: mountId,
        name: template.name,
        level: 1,
        xp: 0,
        energy: 1000,
        active: false
      }
    }));
    addLog(`🏟️ Purchased a brand new ${template.name} from the Colosseum Shop! Check your Stable!`, 'success');
  };

  const handleBuyColosseumTitle = (titleId: string, cost: number) => {
    if (kolossokens < cost) {
      alert("Not enough Kolossokens!");
      return;
    }
    if (purchasedTitles.includes(titleId)) {
      alert("You already own this title!");
      return;
    }
    setKolossokens(k => k - cost);
    setPurchasedTitles(prev => prev.includes(titleId) ? prev : [...prev, titleId]);
    addLog(`🏟️ Unlocked Colosseum Title: « ${TITLES_DATABASE[titleId]?.name} »! 🏆`, "success");
  };


  const handleAttackPrism = (zoneId: string) => {
    if (alignment === 'neutral') return;
    const bontaVal = zoneControl[zoneId] || 50;
    const activeZoneControlled = (alignment === 'bonta' && bontaVal > 50) || (alignment === 'brakmar' && bontaVal < 50);
    if (activeZoneControlled) {
      alert("Your faction already controls this zone!");
      return;
    }
    if (activeDungeonId) {
      alert("Finish your current dungeon run first!");
      return;
    }
    if (isRecovering) {
      alert("Recovering from defeat... Please wait.");
      return;
    }

    // Automatically pause current grinding/adventure and clear current monster
    setAdventurePaused(true);
    setActiveMonster(null);
    activeMonsterRef.current = null;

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

    // Automatically switch to the adventure tab and start the combat
    setAdventurePaused(false);
    setScreen('game');
    setActiveTab('adventure');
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

  // ===== HIRELING HANDLERS (A3) =====
  const handleHireHireling = () => {
    if (hirelings.length >= HIRELING_MAX_COUNT) {
      addLog(`🚫 Hireling roster is full (${HIRELING_MAX_COUNT}/${HIRELING_MAX_COUNT}).`, 'damage');
      return;
    }
    if (level < HIRELING_LEVEL_LOCK) {
      addLog(`🚫 Reach level ${HIRELING_LEVEL_LOCK} before hiring helpers.`, 'damage');
      return;
    }
    if (gold < HIRELING_HIRE_COST) {
      addLog(`🚫 Not enough Gold. Need ${HIRELING_HIRE_COST}.`, 'damage');
      return;
    }
    const name = pickHirelingName(hirelings.map(h => h.name));
    const newH = {
      id: `hireling-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      profession: 'idle' as 'idle' | 'gathering' | 'crafting',
      targetId: null,
      hiredAt: Date.now()
    };
    setGold(prev => prev - HIRELING_HIRE_COST);
    setHirelings(prev => [...prev, newH]);
    addLog(`🤝 Hired ${name}! Assign them a gathering target.`, 'success');
  };

  const handleAssignHireling = (hirelingId: string, targetResourceId: string) => {
    setHirelings(prev => prev.map(h => h.id === hirelingId
      ? { ...h, profession: 'gathering' as const, targetId: targetResourceId }
      : h));
    setHirelingLastTickAt(Date.now());
    const res = GATHER_RESOURCES.find(r => r.id === targetResourceId);
    addLog(`👷 Assigned hireling to gather ${res?.name || targetResourceId}.`, 'info');
  };

  const handleDismissHireling = (hirelingId: string) => {
    const target = hirelings.find(h => h.id === hirelingId);
    if (!target) return;
    const refund = Math.floor(HIRELING_HIRE_COST * 0.5);
    setHirelings(prev => prev.filter(h => h.id !== hirelingId));
    setGold(prev => prev + refund);
    addLog(`👋 Dismissed ${target.name}. Refunded ${refund} Gold.`, 'info');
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
      addLog(`❌ Not enough Gold! Upgrading ${spellName} requires ${upgradeCost} Gold.`, 'damage');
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
    addFloatingText(`-${upgradeCost} Gold 🪙`, '#ef4444', 'player');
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
      // Haste of the Anomaly: -5% gathering tick interval per level (max 10 levels => -50%)
      const hasteLvl = Math.min(10, prestigeUpgrades?.haste || 0);
      const prestigeHasteSpeedMult = 1 - hasteLvl * 0.05;
      // Profession Prestige: -5% per total profession-prestige level (capped -50%) on gather speed.
      const profSum = Object.values(professionPrestige || {}).reduce((s, n) => s + (n || 0), 0);
      const profSpeedMult = 1 - Math.min(0.5, profSum * 0.05);
      let mountSpeedMult = 1;
      if (equippedMount && mounts[equippedMount]) {
        const activeMount = mounts[equippedMount];
        if (activeMount.energy > 0 && activeMount.id.startsWith('drago_season_')) {
          mountSpeedMult = 1 - Math.min(0.20, activeMount.level * 0.002);
        }
      }
      const masterySpeedMult = (1 - (masteryLvl - 1) * 0.005) * prestigeGatherSpeedMult * prestigeHasteSpeedMult * profSpeedMult * mountSpeedMult;
      const totalDurationMs = getGatherDurationSeconds(resource.duration, toolLvl) * 1000 * masterySpeedMult;
      const increment = (intervalTime / totalDurationMs) * 100;

      const nextProg = (gatherProgressRef.current[activeGatherId] || 0) + increment;
      gatherProgressRef.current[activeGatherId] = nextProg;

      const el = document.getElementById(`gather-progress-${activeGatherId}`);
      if (el) {
        el.style.width = `${Math.min(100, nextProg)}%`;
      }

      if (nextProg >= 100) {
        gatherProgressRef.current[activeGatherId] = 0;
        if (el) {
          el.style.width = '0%';
        }
        const yieldLvl = toolsUpgrade[activeGatherId] || 1;
        const baseQty = Math.floor(Math.random() * 2) + 1; // 1 to 2
        const multiplier = Math.floor((yieldLvl - 1) / 5) + 1;

        const gatherZoneId = getZoneIdForGather(activeGatherId);
        const isFactionZoneControlled = (alignment === 'bonta' && (zoneControl[gatherZoneId] || 50) > 50) || (alignment === 'brakmar' && (zoneControl[gatherZoneId] || 50) < 50);
        // Yield of the Anomaly: +5% double yield chance per level
        const prestigeYieldDoubleChance = (prestigeUpgrades?.yield || 0) * 0.05;
        // Profession Prestige: +5% double-yield chance per profession-prestige level (any profession).
        const profYieldBonus = profSum * 0.05;
        const doubleYieldChance = ((masteryLvl - 1) * 0.005) + (isFactionZoneControlled ? 0.15 : 0.0) + prestigeYieldDoubleChance + profYieldBonus;
        const isDoubleYield = Math.random() < doubleYieldChance;
        let finalQty = baseQty * multiplier;
        if (isDoubleYield) {
          finalQty *= 2;
        }

        gainMasteryXp(activeGatherId, 5);
        gainSeasonXp(1);
        trackSeasonalObjective('gather', activeGatherId, finalQty);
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
            } else if (activeGatherId === 'iron') {
              keyDropped = 'bouftou_dungeon_key';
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

        // Only log if a key was dropped to avoid spamming harvest logs
        if (extraLootMsg.includes('Also found')) {
          setTimeout(() => {
            const keyName = extraLootMsg.split('Also found 1x ')[1]?.replace('! 🔑', '') || 'Dungeon Key';
            addLog(`🔑 Found rare drop: 1x ${keyName}!`, 'heal');
          }, 0);
        }
      }

    }, intervalTime);

    return () => clearInterval(timer);
  }, [characterCreated, activeGatherId, toolsUpgrade, level, mastery, prestigeUpgrades?.haste, prestigeUpgrades?.yield, professionPrestige]);

  // --- BACKGROUND ADVENTURE / AUTO-COMBAT LOOP ---
  useEffect(() => {
    if (!characterCreated || adventurePaused || isRecovering) return;

    const intervalTime = 100; // Tick every 100ms
    const timer = setInterval(() => {
      if (!activeMonsterRef.current) return;

      // Haste of the Anomaly: -5% combat cycle time per level (max 10 levels => -50%)
      const hasteLvl = Math.min(10, prestigeUpgrades?.haste || 0);
      const hasteSpeedMult = 1 / Math.max(0.5, 1 - hasteLvl * 0.05);
      combatProgressRef.current += 5 * hasteSpeedMult; // baseline: 2.0s full turn cycle (20 ticks of 100ms)
      const el = document.getElementById('combat-progress-bar');
      if (el) {
        el.style.width = `${combatProgressRef.current}%`;
      }
      const elMini = document.getElementById('combat-progress-bar-mini');
      if (elMini) {
        elMini.style.width = `${combatProgressRef.current}%`;
      }
      if (combatProgressRef.current >= 100) {
        // Action tick! Both deal damage
        performCombatActionRef.current();
        combatProgressRef.current = 0;
        if (el) {
          el.style.width = '0%';
        }
        if (elMini) {
          elMini.style.width = '0%';
        }
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [characterCreated, adventurePaused, isRecovering, prestigeUpgrades?.haste]);

  useEffect(() => {
    if (breadCooldownRemainingMs <= 0) return;

    const timer = setInterval(() => {
      setBreadCooldownRemainingMs(Math.max(0, nextBreadUseAtRef.current - Date.now()));
    }, 250);

    return () => clearInterval(timer);
  }, [breadCooldownRemainingMs]);

  // --- RECOVERY TICK LOOP ---
  // Use refs for maxHp/spawnMonster so the effect only depends on `isRecovering`.
  // Otherwise frequent re-renders (e.g. while gathering ticks every 100ms) would
  // tear down the setInterval before it ever fires, leaving the player stuck in
  // RECOVERING with 0 progress forever.
  const recoveryMaxHpRef = useRef(0);
  const spawnMonsterRef = useRef<() => void>(() => { });
  const exploreModeActiveRef = useRef(false);
  useEffect(() => { recoveryMaxHpRef.current = computedStats.maxHp; }, [computedStats.maxHp]);
  useEffect(() => { spawnMonsterRef.current = spawnMonster; }, [spawnMonster]);
  useEffect(() => { exploreModeActiveRef.current = exploreModeActive; }, [exploreModeActive]);
  useEffect(() => {
    if (!isRecovering) return;

    const intervalTime = 100;
    const timer = setInterval(() => {
      recoveryProgressRef.current += 2.5; // 4 seconds total recovery time
      const el = document.getElementById('recovery-progress-bar');
      if (el) {
        el.style.width = `${recoveryProgressRef.current}%`;
      }
      if (recoveryProgressRef.current >= 100) {
        setIsRecovering(false);
        const targetHp = recoveryMaxHpRef.current > 0 ? recoveryMaxHpRef.current : 100;
        setCurrentHp(targetHp);
        if (!exploreModeActiveRef.current) {
          spawnMonsterRef.current();
          addLog('💖 Fully recovered! Returning to combat.', 'success');
        } else {
          addLog('💖 Fully recovered! Ready to explore again.', 'success');
        }
        recoveryProgressRef.current = 0;
        if (el) {
          el.style.width = '0%';
        }
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isRecovering]);

  // Perform combat attack calculations
  const performCombatAction = () => {
    const currentMonster = activeMonsterRef.current;
    if (!currentMonster) return;

    // A. Player attacks Monster
    const castSpell = (isDouble: boolean) => {
      // Select class spell with weighted random — higher-tier spells are cast much more often.
      // Priorities (set by the player in the Spells panel) further bias the random pick:
      //   0 = disabled (excluded), 1 = low (×0.3), 2 = normal (default, ×1), 3 = high (×3).
      // If the player disabled every spell we fall back to all level-unlocked spells so the
      // combat loop never deadlocks.
      const levelUnlocked = classTemplate.spells.filter(s => !s.levelRequired || level >= s.levelRequired);
      const priorityMult = (name: string) => {
        const p = spellPriorities[name];
        if (p === undefined) return 1;
        if (p === 0) return 0;
        if (p === 1) return 0.3;
        if (p === 3) return 3;
        return 1;
      };
      let availableSpells = levelUnlocked.filter(s => (spellPriorities[s.name] ?? 2) !== 0);
      if (availableSpells.length === 0) availableSpells = levelUnlocked;
      let spell = classTemplate.spells[0];
      if (availableSpells.length > 0) {
        // Use each spell's original index in the class template for the base tier weight
        // so disabling/raising priority on one spell doesn't reshuffle the others' bias.
        const weights = availableSpells.map((s) => {
          const origIdx = classTemplate.spells.indexOf(s);
          const tier = (origIdx + 1) * (origIdx + 1);
          return tier * priorityMult(s.name);
        });
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let roll = Math.random() * totalWeight;
        for (let i = 0; i < weights.length; i++) {
          roll -= weights[i];
          if (roll <= 0) { spell = availableSpells[i]; break; }
        }
      }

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

      // ----- SPELL VARIANT (post-max-level fork) -----
      const variantKey = spellVariants[spell.name];
      const variantPair = SPELL_VARIANTS[spell.name];
      const variantDef = variantKey && variantPair ? variantPair.variants[variantKey] : null;
      const variantDmgMult = variantDef ? variantDef.damageMult : 1;
      const variantCritFlat = variantDef ? variantDef.critFlat : 0;
      const variantLifestealAdd = variantDef ? variantDef.lifestealAdd : 0;
      const variantAoeSplash = variantDef ? variantDef.aoeSplashPct : 0;

      // Check Crit — spell's innate crit + equipment/agility crit are additive (Dofus-style),
      // capped at 95% so a crit is never guaranteed (and lucky strikes can still proc).
      const effectiveCritChance = Math.min(0.95, (spell.critChance || 0) + (computedStats.critChance || 0) + variantCritFlat);
      const isCrit = Math.random() < effectiveCritChance;
      const rawDamage = Math.floor(Math.random() * (spell.damageMax - spell.damageMin + 1)) + spell.damageMin;

      // Scale damage with spell's specific scaling stat (falling back to class template primary)
      let statScale = 1;
      const primaryStat = spell.scalingStat || (
        selectedClassId === 'iop' ? 'strength' :
          selectedClassId === 'cra' ? 'agility' :
            selectedClassId === 'eniripsa' ? 'intelligence' :
              selectedClassId === 'enutrof' ? 'chance' :
                'strength' // sacrier
      );
      statScale = 1 + (computedStats[primaryStat as keyof typeof computedStats] || 0) / 100;

      // Berserker Rage passive scaling for Sacrier (up to +60% damage as HP approaches 0)
      let berserkerMult = 1;
      if (selectedClassId === 'sacrier') {
        berserkerMult = 1 + (1 - currentHp / computedStats.maxHp) * 0.6;
      }

      // Punishment sweet-spot logic (1.7x damage if HP is between 40% and 60% of Max HP)
      let isEmpoweredPunishment = false;
      let punishmentMult = 1;
      if (selectedClassId === 'sacrier' && spell.name === 'Punishment') {
        const hpPercent = currentHp / computedStats.maxHp;
        if (hpPercent >= 0.4 && hpPercent <= 0.6) {
          isEmpoweredPunishment = true;
          punishmentMult = 1.7;
        }
      }

      // Sacrier's Fury bonus damage (+25% if current HP is below 30% of Max HP)
      let furyMult = 1;
      let isEmpoweredFury = false;
      if (selectedClassId === 'sacrier' && spell.name === 'Fury') {
        const hpPercent = currentHp / computedStats.maxHp;
        if (hpPercent < 0.3) {
          isEmpoweredFury = true;
          furyMult = 1.25;
        }
      }

      // Lucky Strike (Chance/Water): chance to deal double damage, rolls independently of crit
      const isLuckyStrike = !isCrit && Math.random() < (computedStats.luckyStrikeChance || 0);

      const spellLevel = spellLevels[spell.name] || 1;
      const spellLevelMult = 1 + (spellLevel - 1) * 0.15;

      const prestigeDmgMult = 1 + (prestigeLevel * 0.05);
      const monsterMasteryLvl = mastery[currentMonster.type]?.level || 1;
      const masteryDmgMult = 1 + (monsterMasteryLvl - 1) * 0.005;
      // Talent multipliers: damagePct + spellDamagePct + pierceResistPct all add up as one
      // outgoing damage bonus. (No monster resist system exists yet, so pierce behaves as
      // bonus damage. Stacks additively so multiple damage talents don't multiply explosively.)
      const talentSpellDmgMult = 1
        + ((computedStats as any).talentDmgPct || 0)
        + ((computedStats as any).talentSpellDmgPct || 0)
        + ((computedStats as any).talentPiercePct || 0);
      // Bestiary Zone Mastery: +10% damage in zones where every monster has been farmed to 100%.
      const combatZoneIdForBuff = activePrismZone || getZoneIdForCombat(selectedZone);
      const zoneMasteryBonus = masteredZones.has(combatZoneIdForBuff) ? MASTERY_DAMAGE_BONUS : 0;
      const zoneMasteryMult = 1 + zoneMasteryBonus;
      let finalDamage = Math.round((rawDamage + computedStats.damage) * statScale * berserkerMult * punishmentMult * furyMult * prestigeDmgMult * masteryDmgMult * spellLevelMult * talentSpellDmgMult * variantDmgMult * zoneMasteryMult);
      if (isCrit) finalDamage = Math.round(finalDamage * 1.5);
      if (isLuckyStrike) finalDamage = Math.round(finalDamage * 2.0);
      if (activeFightDamageBonusRef.current > 0) {
        finalDamage = Math.round(finalDamage * (1 + activeFightDamageBonusRef.current));
      }

      // Apply healing if spell supports it
      let healText = '';
      const talentHealMult = 1 + ((computedStats as any).talentHealPct || 0);
      if (spell.healMin && spell.healMax) {
        const baseHeal = Math.floor(Math.random() * (spell.healMax - spell.healMin + 1)) + spell.healMin;
        // Chance-scaled spells use chance for healing, otherwise intelligence
        const healStat = spell.scalingStat === 'chance' ? computedStats.chance : computedStats.intelligence;
        const finalHeal = Math.round(baseHeal * (1 + healStat / 100) * spellLevelMult * talentHealMult);
        setCurrentHp(prev => Math.min(computedStats.maxHp, prev + finalHeal));
        addFloatingText(`+${finalHeal} HP`, '#10b981', 'player');
        setPlayerFlashHeal(true);
        setTimeout(() => setPlayerFlashHeal(false), 300);
        healText = ` and healed ${finalHeal} HP`;
      }

      // Talent + Spell Variant lifesteal stacks. Variant lifesteal is per-hit on the chosen spell.
      const talentLifesteal = (computedStats as any).talentLifestealPct || 0;
      const totalLifesteal = talentLifesteal + variantLifestealAdd;
      if (totalLifesteal > 0 && finalDamage > 0) {
        const stealAmt = Math.max(1, Math.round(finalDamage * totalLifesteal * talentHealMult));
        setCurrentHp(prev => Math.min(computedStats.maxHp, prev + stealAmt));
        addFloatingText(`+${stealAmt} HP 🩸`, '#10b981', 'player');
        setPlayerFlashHeal(true);
        setTimeout(() => setPlayerFlashHeal(false), 300);
        healText = healText ? `${healText} (+${stealAmt} 🩸)` : ` and stole ${stealAmt} HP`;
      }
      // Spell Variant AoE splash: deals an extra fraction of damage. With no real multi-target
      // combat yet, we model it as bonus damage to the current monster (cleave-style).
      if (variantAoeSplash > 0 && finalDamage > 0) {
        const splash = Math.max(1, Math.round(finalDamage * variantAoeSplash));
        finalDamage += splash;
      }

      // Sacrier's Foot life-steal (heals 20% of damage dealt)
      if (selectedClassId === 'sacrier' && spell.name === "Sacrier's Foot") {
        const stealAmt = Math.round(finalDamage * 0.20);
        setCurrentHp(prev => Math.min(computedStats.maxHp, prev + stealAmt));
        addFloatingText(`+${stealAmt} HP 🩸`, '#10b981', 'player');
        setPlayerFlashHeal(true);
        setTimeout(() => setPlayerFlashHeal(false), 300);
        healText = ` and stole ${stealAmt} HP`;
      }

      // Sacrier's Attraction life-steal (heals 10% of damage dealt)
      if (selectedClassId === 'sacrier' && spell.name === "Attraction") {
        const stealAmt = Math.round(finalDamage * 0.10);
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

      // Get element colors/details based on scalingStat (or fallback primaryStat)
      const spellStat = spell.scalingStat || primaryStat;
      let elementColor = '#ef4444';
      let elementSymbol = '';
      let elementText = 'Neutral';
      if (spellStat === 'strength') {
        elementColor = '#ca8a04'; // Earth (Yellow-brown)
        elementSymbol = '🪨';
        elementText = 'Earth';
      } else if (spellStat === 'intelligence') {
        elementColor = '#ef4444'; // Fire (Red)
        elementSymbol = '🔥';
        elementText = 'Fire';
      } else if (spellStat === 'agility') {
        elementColor = '#16a34a'; // Air (Green)
        elementSymbol = '💨';
        elementText = 'Air';
      } else if (spellStat === 'chance') {
        elementColor = '#3b82f6'; // Water (Blue)
        elementSymbol = '💧';
        elementText = 'Water';
      } else {
        elementColor = '#9ca3af'; // Neutral (Grey)
        elementSymbol = '⚔️';
        elementText = 'Neutral';
      }

      addLog(`${doubleText}✨ You cast ${spell.emoji} ${spell.name}${isCrit ? ' (CRITICAL!)' : ''}${empoweredText}${luckyText} on ${currentMonster.name} for ${finalDamage} [${elementText}] damage${healText}!`, 'damage', elementColor);
      addFloatingText(`-${finalDamage} HP ${elementSymbol}`, elementColor, 'monster', isCrit);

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
    // Frigost monsters apply a frostbite chill; equipped frostResist trims their bite.
    // Cold/ice types currently live in the snow_/frost_/glacial_/ice_/snowfoux/count_harebourg roster.
    const isFrigost = /^(snow_|frost_|glacial_|ice_|snowfoux$|frigost_)/.test(currentMonster.type);
    const frostResist = isFrigost ? ((computedStats as any).frostResist || 0) : 0;
    // Each point of frostResist trims 1% of the cold hit, capped at 60%.
    const frostMitigation = Math.min(0.6, frostResist * 0.01);
    const mitigatedDamage = Math.max(1, Math.round(mobDamage * (1 - strengthReduction) * (1 - frostMitigation)));

    combatTookDamageRef.current = true;
    if (activeChallenge?.name === 'Overkill') {
      setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
    }

    // Apply damage first (do NOT clamp yet) so the auto-heal cannot resurrect
    // a player from a lethal hit. If raw post-damage HP <= 0, the hit was
    // lethal and no food can save them — the player dies this tick.
    const rawNextHp = currentHp - mitigatedDamage;
    let nextPlayerHp = Math.max(0, rawNextHp);

    if (rawNextHp > 0 && shopUpgrades.autoHealBread && nextPlayerHp <= computedStats.maxHp * 0.3) {
      const foodsList = [
        { id: 'fried_gudgeon' as const, percent: 0.25, name: 'Fried Gudgeon', emoji: '🍤' },
        { id: 'bread' as const, percent: 0.35, name: 'Astrubian Bread', emoji: '🍞' },
        { id: 'gudgeon_soup' as const, percent: 0.45, name: 'Astrubian Gudgeon Soup', emoji: '🥣' },
        { id: 'tofu_omelette' as const, percent: 0.55, name: 'Tofu Omelette', emoji: '🍳' },
        { id: 'prespic_bristle_stew' as const, percent: 0.65, name: 'Prespic Bristle Stew', emoji: '🍲' }
      ];
      const foodToUse = foodsList.find(f => (inventory[f.id] || 0) >= 1);
      if (foodToUse) {
        const healMult = 1 + ((computedStats as any).talentHealPct || 0);
        const healQty = Math.round(computedStats.maxHp * foodToUse.percent * healMult);
        nextPlayerHp = Math.min(computedStats.maxHp, nextPlayerHp + healQty);
        setInventory(prev => ({ ...prev, [foodToUse.id]: Math.max(0, (prev[foodToUse.id] || 0) - 1) }));
        addLog(`${foodToUse.emoji} Auto-consumed 1 ${foodToUse.name} to heal ${healQty} HP!`, 'success');
        addFloatingText(`+${healQty} HP ${foodToUse.emoji}`, '#10b981', 'player', true);

        if (activeChallenge?.name === 'Barbarian') {
          setActiveChallenge((prev: any) => prev ? { ...prev, status: 'failed' } : null);
        }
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
    // Auto-pause adventure if HP drops below the configured safety threshold (D5)
    if (autoPauseHpThreshold > 0 && nextPlayerHp > 0 && !adventurePaused) {
      const hpFraction = nextPlayerHp / Math.max(1, computedStats.maxHp);
      if (hpFraction <= autoPauseHpThreshold) {
        setAdventurePaused(true);
        addLog(`🛡️ Auto-pause triggered (HP at ${Math.round(hpFraction * 100)}% — below ${Math.round(autoPauseHpThreshold * 100)}% threshold).`, 'info');
      }
    }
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
    resetCombatProgress();

    if (!monster || !monster.drops) {
      log.warn('Idle Game', 'monster or drops is undefined in handleMonsterDefeated', monster);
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
    
    // Exploration Mode drop multiplier: Double Drops (+100%) for explore, 5x for Archmonsters
    const exploreDropsMult = 1.0 + (monster.isExplore ? 1.00 : 0) + (monster.isArchmonster ? 3.0 : 0);
    const baseProspecting = (1 + shopUpgrades.prospectingMultiplier * 0.15) * (1 + computedStats.mp * 0.10) * prestigeProspectingMult * (1 + (computedStats.luckDropRate || 0)) * masteryProspectingMult * (isFactionCombatZoneControlled && combatZoneId === 'jelly_peninsula' ? 1.15 : 1.0) * exploreDropsMult;

    // Chance (Water): each 100 points gives +1 bonus item qty on successful drops
    const chanceQtyBonus = computedStats.chance / 100;
    const pityUpdates: Record<string, number> = {};
    monster.drops.forEach((drop: any) => {
      const isDofusItem = typeof drop.item === 'string' && drop.item.endsWith('_dofus');
      const pityCount = isDofusItem ? (dofusPity[drop.item] || 0) : 0;
      // +1% per miss, capped at +400% (every ~4 expected attempts becomes guaranteed in worst-case streak)
      const pityMult = isDofusItem ? Math.min(5, 1 + pityCount * 0.01) : 1;
      const finalChance = drop.chance * baseProspecting * pityMult;
      if (Math.random() < finalChance) {
        let qty = Math.floor(Math.random() * (drop.qty[1] - drop.qty[0] + 1)) + drop.qty[0];
        const bonusQty = Math.floor(chanceQtyBonus) + (Math.random() < (chanceQtyBonus % 1) ? 1 : 0);
        qty += bonusQty;

        const eqItem = getEquipmentItemFromId(drop.item);
        if (eqItem && !isInventoryCraftSlot(eqItem.slot)) {
          for (let i = 0; i < qty; i++) {
            equipmentLooted.push({
              ...eqItem,
              id: `${eqItem.id}-${Date.now()}-${i}`
            });
          }
        }
        itemsLooted.push({ item: drop.item, qty });
        if (isDofusItem) {
          pityUpdates[drop.item] = 0;
          if (pityCount >= 50) {
            addLog(`💎 The Eliatropes smiled on you after ${pityCount} attempts!`, 'success');
          }
        }
      } else if (isDofusItem) {
        pityUpdates[drop.item] = pityCount + 1;
      }
    });
    if (Object.keys(pityUpdates).length > 0) {
      setDofusPity(prev => {
        const next = { ...prev };
        Object.entries(pityUpdates).forEach(([k, v]) => { next[k] = v; });
        return next;
      });
    }

    // Pet eggs that drop in combat (e.g. `cawwot_egg` from Kokoko) should
    // route to the petEggs pool instead of clogging the regular inventory,
    // and auto-hatch if the matching pet isn't owned yet.
    const eggLoot: { eggId: string; petId: string; qty: number }[] = [];
    itemsLooted.forEach(l => {
      if (typeof l.item === 'string' && l.item.endsWith('_egg')) {
        const petId = l.item.slice(0, -'_egg'.length);
        if (PET_TEMPLATES[petId]) {
          eggLoot.push({ eggId: l.item, petId, qty: l.qty });
        }
      }
    });
    if (eggLoot.length > 0) {
      setPetEggs(prev => {
        const next = { ...prev };
        eggLoot.forEach(e => { next[e.petId] = (next[e.petId] || 0) + e.qty; });
        return next;
      });
      // Auto-hatch each egg type the player doesn't already own a pet for.
      // (We only hatch the FIRST egg of any unowned species; remaining stay
      // in the petEggs pool for whatever the player wants to do with them.)
      eggLoot.forEach(e => {
        const tpl = PET_TEMPLATES[e.petId];
        if (!tpl) return;
        if (pets[e.petId]) return;
        setPetEggs(prev => ({
          ...prev,
          [e.petId]: Math.max(0, (prev[e.petId] || 0) - 1)
        }));
        setPets(prev => ({
          ...prev,
          [e.petId]: { id: e.petId, name: tpl.name, level: 1, xp: 0, active: false }
        }));
        addLog(`🐣 A wild egg hatched into a baby ${tpl.name}! ${tpl.emoji}`, 'success');
        addFloatingText(`HATCHED! ${tpl.emoji}`, '#10b981', 'player', true);
      });
    }

    // Update inventories
    setInventory(prev => {
      const nextInv = { ...prev };
      itemsLooted.forEach(l => {
        // Skip pet eggs; they were rerouted to petEggs above.
        if (eggLoot.some(e => e.eggId === l.item)) return;
        const eqItem = getEquipmentItemFromId(l.item);
        const isEquip = eqItem && !isInventoryCraftSlot(eqItem.slot);
        if (!isEquip) {
          nextInv[l.item] = (nextInv[l.item] || 0) + l.qty;
        }
      });
      return nextInv;
    });

    if (equipmentLooted.length > 0) {
      setCraftedInventory(prev => [...prev, ...equipmentLooted]);
    }

    // Track recently looted resources for the inventory mini-QoL row.
    if (itemsLooted.length > 0) {
      setRecentlyLooted(prev => {
        const next = [...itemsLooted.map(l => ({ itemId: l.item, qty: l.qty, ts: Date.now() })), ...prev];
        // Cap at the most recent N to keep the chip row tidy.
        return next.slice(0, 8);
      });
    }

    // Update daily contract progress
    setContractsState(prev => {
      const nextProgress = { ...prev.progress };
      let updated = false;
      prev.accepted.forEach(cid => {
        if (prev.completed.includes(cid)) return;
        const contract = CONTRACT_POOL.find(c => c.id === cid);
        if (contract) {
          const mType = (monster.type || '').toLowerCase().replace('bouftou', 'gobball');
          const cType = (contract.monsterType || '').toLowerCase().replace('bouftou', 'gobball');
          if (mType.includes(cType) || cType.includes(mType)) {
            const current = nextProgress[cid] || 0;
            if (current < contract.qtyRequired) {
              nextProgress[cid] = current + 1;
              updated = true;
            }
          }
        }
      });
      if (!updated) return prev;
      return {
        ...prev,
        progress: nextProgress
      };
    });

    // Determine challenge success
    let isChallengeSuccess = false;
    let challengeBonusText = '';
    let finalXp = 0;
    let finalGold = 0;

    const prestigeXpMult = 1 + (prestigeLevel * 0.05) + ((prestigeUpgrades?.xp || 0) * 0.10);
    const talentXpMult = 1 + ((computedStats as any).talentXpPct || 0);
    const xpScale = (1 + shopUpgrades.wisdomMultiplier * 0.20 + (computedStats.wisdom * 0.02)) * prestigeXpMult * talentXpMult;
    
    // Exploration Mode multipliers: Double XP/Drops, +50% Gold for explore, 5x total for Archmonsters
    let exploreBonusText = '';
    let exploreXpMult = 1.0;
    let exploreGoldMult = 1.0;
    if (monster.isExplore) {
      exploreXpMult += 1.0; // Double XP (+100%)
      exploreGoldMult += 0.5; // +50% Gold
      exploreBonusText += ' 🗺️ Exploration Bonus (Double XP/Drops, +50% Gold)';
    }
    if (monster.isArchmonster) {
      exploreXpMult = 5.0; // 5x total XP
      exploreGoldMult = 5.0; // 5x total Gold
      exploreBonusText += ' 👑 Archmonster (5x Rewards)';
    }

    const baseFinalXp = Math.round(monster.xpReward * xpScale * (isFactionCombatZoneControlled && combatZoneId === 'frozen_peaks' ? 1.15 : 1.0) * exploreXpMult);
    const talentKamasMult = 1 + ((computedStats as any).talentKamasPct || 0);
    const goldScale = (1 + ((prestigeUpgrades?.kamas || 0) * 0.10)) * talentKamasMult;
    const baseFinalGold = Math.round(monster.goldReward * goldScale * exploreGoldMult);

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

    const featuredMonster = getDailyFeaturedMonster();
    const isFeatured = monster.type === featuredMonster?.type;

    const streakBonusMult = Math.min(0.50, combatKillStreak * 0.02);
    let streakBonusText = '';
    if (streakBonusMult > 0 && isFeatured) {
      const streakXpBonus = Math.round(finalXp * streakBonusMult);
      const streakGoldBonus = Math.round(finalGold * streakBonusMult);
      finalXp += streakXpBonus;
      finalGold += streakGoldBonus;
      streakBonusText = ` 🔥 Streak x${combatKillStreak + 1} (+${Math.round(streakBonusMult * 100)}%)`;
    }

    let dailyBonusText = '';
    if (isFeatured) {
      finalXp += Math.round(finalXp * 0.30);
      finalGold += Math.round(finalGold * 0.15);
      dailyBonusText = ' ⭐ Monster of the Day (+30% XP, +15% Gold)';
    }

    // Weekly tournament score increment. Maps monster type -> challenge metric.
    try {
      const challenge = getCurrentTournamentChallenge();
      const wk = getCurrentTournamentWeekKey();
      const charId = activeCharId || 'default';
      let delta = 0;
      if (challenge.metric === 'gobball_kills' && /^(gobball|royal_gobball|frost_gobball|bouftou|black_bouftou|royal_bouftou)$/.test(monster.type)) delta = 1;
      else if (challenge.metric === 'crackler_kills' && /^(crackler|royal_crackler|ice_crackler)$/.test(monster.type)) delta = 1;
      else if (challenge.metric === 'frigost_kills' && /^(snow_|frost_|glacial_|ice_|snowfoux$|frigost_)/.test(monster.type)) delta = 1;
      else if (challenge.metric === 'tofu_kills' && /^(tofu|snow_tofu)$/.test(monster.type)) delta = 1;
      if (delta > 0) {
        const next = incrementTournamentScore(charId, wk, delta);
        postTournamentScore(charId, charName || 'Anonymous', wk, challenge.id, next);
      }
    } catch { /* never let tournament tracking break combat */ }

    // Weekly featured mini-boss bonus: double rewards on the base monster of
    // this week's featured mini-boss + once enough are killed this week, grant
    // the cosmetic "Hunter of the Week" title.
    const weeklyMini = getWeeklyFeaturedMiniBoss();
    let weeklyBonusText = '';
    if (monster.type === weeklyMini.baseMonsterType) {
      finalXp += Math.round(finalXp * 1.0);
      finalGold += Math.round(finalGold * 1.0);
      weeklyBonusText = ' 🏹 Featured Hunt (2x XP & Gold)';
      try {
        const weekKey = getCurrentWeekKey();
        const storageKey = `astrubian_weekly_mini_kills_${activeCharId || 'default'}_${weekKey}`;
        const prev = parseInt(localStorage.getItem(storageKey) || '0', 10) || 0;
        const next = prev + 1;
        localStorage.setItem(storageKey, String(next));
        if (next >= WEEKLY_MINIBOSS_TITLE_THRESHOLD && !completedAchievements.includes(WEEKLY_MINIBOSS_TITLE_ID)) {
          setCompletedAchievements(p => [...p, WEEKLY_MINIBOSS_TITLE_ID]);
          addLog(`🎖️ Unlocked title: « ${TITLES_DATABASE[WEEKLY_MINIBOSS_TITLE_ID]?.name} »`, 'success');
        }
      } catch { /* localStorage unavailable */ }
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
    gainSeasonXp(1);
    trackSeasonalObjective('combat', monster.type, 1);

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
      bestKillStreak: Math.max(prev.bestKillStreak || 0, isFeatured ? combatKillStreak + 1 : 0)
    }));
    trackQuestKill(monster.type, 1);

    // ===== SPELL SHARDS DROP (1% from monsters level 100+, scaling with monster level) =====
    if ((monster.level || 0) >= 100) {
      const shardChance = 0.01 + Math.min(0.04, (monster.level - 100) * 0.0005);
      if (Math.random() < shardChance) {
        const qty = 1 + (Math.random() < 0.25 ? 1 : 0);
        setSpellShards(s => s + qty);
        addLog(`🔮 Looted ${qty} Spell Shard${qty > 1 ? 's' : ''}!`, 'success');
      }
    }

    // ===== WEEKLY QUEST PROGRESS =====
    if (monster.type === currentWeeklyQuest.monsterType && weeklyQuestState.weekKey === currentWeekKey && !weeklyQuestState.claimed) {
      setWeeklyQuestState(prev => {
        if (prev.claimed) return prev;
        const nextProgress = Math.min(currentWeeklyQuest.qtyRequired, prev.progress + 1);
        if (nextProgress === currentWeeklyQuest.qtyRequired && prev.progress < currentWeeklyQuest.qtyRequired) {
          setTimeout(() => addLog(`🌟 Weekly Quest Ready: claim your ${currentWeeklyQuest.difficultyTier} reward in the Quests tab!`, 'success'), 200);
        }
        return { ...prev, progress: nextProgress };
      });
    }

    if (isFeatured) {
      const newStreak = combatKillStreak + 1;
      setCombatKillStreak(newStreak);
      if ([5, 10, 25, 50].includes(newStreak)) {
        setTimeout(() => {
          addLog(`🔥 Kill streak: ${newStreak}! (+${Math.min(50, newStreak * 2)}% combat rewards)`, 'info');
        }, 80);
      }
    } else {
      setCombatKillStreak(0);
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
      const rosesGained = Math.floor(Math.random() * (huntLvl * 2.0)) + Math.round(huntLvl * 1.0) + 15;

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
      gainSeasonXp(20);
      trackSeasonalObjective('hunt');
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

    const dropsStr = itemsLooted.map(l => `${l.qty}x ${ITEMS_DATABASE[l.item]?.name || l.item.replace('_', ' ')}`).join(', ');
    addLog(`🏆 Defeated ${monster.name}! Earned ${finalXpGained} XP and ${finalGoldGained} Gold.${challengeBonusText}${streakBonusText}${dailyBonusText}${weeklyBonusText}${bestiaryBonusText}${varietyBonusText}${exploreBonusText}${dropsStr ? ` Looted: ${dropsStr}` : ''}`, 'success');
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

    // Eternal Spire progression check
    if (spireRunActive && (monster as any).isSpire) {
      const clearedFloor: number = (monster as any).spireFloor || spireCurrentFloor;
      handleSpireVictory(clearedFloor);
    }

    // Boss Rush progression check
    if (bossRushActive && (monster as any).isBossRush) {
      const cycle: number = (monster as any).bossRushCycle || bossRushCycle;
      const stage: number = (monster as any).bossRushStageIndex || bossRushStageIndex;
      handleBossRushVictory(cycle, stage);
    }
  };

  const handleDungeonCompleted = (dungeon: any) => {
    setActiveDungeonId(null);
    setDungeonStage(0);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    resetCombatProgress();

    gainSeasonXp(15);
    trackSeasonalObjective('dungeon');

    // Talent XP/Kamas mults apply to dungeon chest rewards too, so capstone investments scale endgame.
    const dungeonTalentXpMult = 1 + ((computedStats as any).talentXpPct || 0);
    const dungeonTalentKamasMult = 1 + ((computedStats as any).talentKamasPct || 0);
    const finalXp = Math.round(dungeon.chestReward.xp * dungeonTalentXpMult);
    const finalGold = Math.round(dungeon.chestReward.gold * dungeonTalentKamasMult);
    const { finalXpGained, finalGoldGained } = handleGuildAndPerceptorRewards(finalXp, finalGold, null, true);
    setGold(prev => prev + finalGoldGained);
    checkLevelUp(xp + finalXpGained);

    let dofusLooted = null;
    if (dungeon.chestReward.dofusDropRate) {
      const chance = dungeon.chestReward.dofusDropRate.chance;
      const item = dungeon.chestReward.dofusDropRate.item;
      if (Math.random() < chance) {
        dofusLooted = item;
        const eqItem = getEquipmentItemFromId(item);
        if (eqItem) {
          const itemInstance = { ...eqItem, id: `${item}-${Date.now()}` };
          setCraftedInventory(prev => [...prev, itemInstance]);
        }
      }
    }

    addLog(
      `🏆 Dungeon Complete! You completed the ${dungeon.name}! Reward: ${finalXp} XP, ${finalGold} Gold.${dofusLooted ? ` You also found a legendary ${dofusLooted.replace('dofus', 'Dofus').replace('_', ' ')}! 🥚` : ''}`,
      'success'
    );

    // If the player entered through the Explore-mode portal, send them back to
    // the explore map instead of looping the regular Combat tab. Auto-Repeat is
    // a Dungeons-tab feature, so we override it in this case.
    if (dungeonStartedFromExplore) {
      setDungeonStartedFromExplore(false);
      setExploreModeActive(true);
      addLog(`🌿 You step out of the ${dungeon.name} portal and return to the explore map.`, 'info');
    } else if (autoRepeatDungeonId === dungeon.id) {
      const currentKeys = inventory[dungeon.keyRequired] || 0;
      if (currentKeys > 0) {
        setInventory(prev => ({ ...prev, [dungeon.keyRequired]: currentKeys - 1 }));
        setTimeout(() => {
          setActiveDungeonId(dungeon.id);
          setDungeonStage(0);
          setActiveMonster(null);
          activeMonsterRef.current = null;
          resetCombatProgress();
          addLog(`🏰 Auto-Repeat: Re-entered ${dungeon.name}! Deducted 1 key (Remaining: ${currentKeys - 1}).`, 'success');
        }, 1500);
      } else {
        setAutoRepeatDungeonId(null);
        addLog(`🏰 Auto-Repeat: Stopped (Out of keys for ${dungeon.name}).`, 'info');
      }
    }

    try {
      const challenge = getCurrentTournamentChallenge();
      if (challenge.metric === 'dungeon_clears') {
        const wk = getCurrentTournamentWeekKey();
        const charId = activeCharId || 'default';
        const next = incrementTournamentScore(charId, wk, 1);
        postTournamentScore(charId, charName || 'Anonymous', wk, challenge.id, next);
      }
    } catch { /* ignore */ }
  };

  const handlePlayerDefeated = (monster: any) => {
    resetCombatProgress();
    setActiveChallenge(null);
    setCombatKillStreak(0);
    setIsRecovering(true);
    if (exploreModeActive) {
      setActiveMonster(null);
      activeMonsterRef.current = null;
    }
    resetRecoveryProgress();
    // Start recovery at 10% HP so the player isn't visually stuck at 0/max and
    // so any external code checking `currentHp > 0` doesn't misbehave.
    setCurrentHp(Math.max(1, Math.round(computedStats.maxHp * 0.1)));
    if (activePrismZone) {
      addLog(`🛡️ Territory War Defeat! Failed to secure the Prism in ${getZoneName(activePrismZone)}!`, 'defeat');
      setActivePrismZone(null);
    }
    if (spireRunActive) {
      handleSpireDefeat();
    }
    if (bossRushActive) {
      handleBossRushDefeat();
    }
    if (activeDungeonId) {
      const returningToExplore = dungeonStartedFromExplore;
      setActiveDungeonId(null);
      setDungeonStage(0);
      setAutoRepeatDungeonId(null);
      if (returningToExplore) {
        setDungeonStartedFromExplore(false);
        setExploreModeActive(true);
        addLog(`💀 Defeated in the dungeon by ${monster.name}! You collapse back onto the explore map to recover.`, 'defeat');
      } else {
        addLog(`💀 Defeated in the dungeon by ${monster.name}! Dungeon run failed.`, 'defeat');
      }
    } else if (monster.type === 'treasure_chest') {
      setActiveTreasureHunt(null);
      addLog(`💀 Defeated by the Giant Chest! The treasure slipped away... Treasure Hunt failed!`, 'defeat');
    } else {
      addLog(`💀 Defeated by ${monster.name}! Recovering health to fight again...`, 'defeat');
    }
    addFloatingText('KNOCKED OUT 💀', '#ef4444', 'player', true);
    playSfx('death');
  };

  useEffect(() => {
    performCombatActionRef.current = performCombatAction;
  });

  // --- SHOP UPGRADES HANDLERS ---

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
    addLog(`☀️ Offering accepted! Earned 1x Almatoken, +${almanaxOffering.rewardXp} XP, and +${almanaxOffering.rewardGold} Gold.`, 'success');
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
      if (pets.cawwot || (petEggs.cawwot || 0) > 0) {
        addLog('❌ You already own or have hatched a Cawwot Pet!', 'damage');
        return;
      }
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

  const getRecipeRecommendation = (recipe: EquipmentItem) => {
    // Level 1-15: Adventurer Set is recommended for everyone!
    if (level <= 15) {
      if (recipe.setName === 'adventurer_set') {
        return { recommended: true, reason: 'Level 1-15 Starter Set' };
      }
    }

    // Level 10-45 recommendations:
    if (level >= 10 && level <= 45) {
      if (selectedClassId === 'iop' || selectedClassId === 'sacrier') {
        if (recipe.setName === 'gobball_set') return { recommended: true, reason: 'Best Strength & HP Set' };
        if (recipe.setName === 'green_scara_set') return { recommended: true, reason: 'Earth & HP Scarab Set' };
      }
      if (selectedClassId === 'cra') {
        if (recipe.setName === 'tofu_set') return { recommended: true, reason: 'Best Agility Match (AP/MP bonus)' };
        if (recipe.setName === 'white_scara_set') return { recommended: true, reason: 'Air & HP Scarab Set' };
      }
      if (selectedClassId === 'eniripsa') {
        if (recipe.setName === 'red_scara_set') return { recommended: true, reason: 'Best Intelligence Set' };
      }
      if (selectedClassId === 'enutrof') {
        if (recipe.setName === 'blue_scara_set') return { recommended: true, reason: 'Chance & HP Scarab Set' };
        if (recipe.id === 'fish_scale_ring' || recipe.id === 'amulet_luck' || recipe.id === 'tofu_amulet') {
          return { recommended: true, reason: 'Chance & Wisdom Stats' };
        }
      }
      // Wisdom/leveling set for all classes
      if (recipe.setName === 'prespic_set') return { recommended: true, reason: 'Leveling & Wisdom Booster' };
    }

    // Level 45-80 recommendations:
    if (level >= 45 && level <= 85) {
      if (selectedClassId === 'iop' || selectedClassId === 'sacrier') {
        if (recipe.setName === 'bwork_set') return { recommended: true, reason: 'Strength & MP Set' };
        if (recipe.setName === 'ancestral_set') return { recommended: true, reason: 'Strength & HP Set' };
        if (recipe.setName === 'terradala_set') return { recommended: true, reason: 'Earth & HP Dala Set' };
      }
      if (selectedClassId === 'enutrof') {
        if (recipe.setName === 'ancestral_set') return { recommended: true, reason: 'Chance & HP Set' };
        if (recipe.setName === 'akwadala_set') return { recommended: true, reason: 'Chance & HP Dala Set' };
      }
      if (selectedClassId === 'eniripsa') {
        if (recipe.setName === 'feudala_set') return { recommended: true, reason: 'Intelligence Set' };
      }
      if (selectedClassId === 'cra') {
        if (recipe.setName === 'glacial_set') return { recommended: true, reason: 'Agility & HP Set' };
        if (recipe.setName === 'aerdala_set') return { recommended: true, reason: 'Agility & HP Dala Set' };
      }
    }

    // Level 80-140 recommendations:
    if (level >= 80) {
      if (selectedClassId === 'iop' || selectedClassId === 'sacrier') {
        if (recipe.setName === 'moowolf_set') return { recommended: true, reason: 'High Strength Set' };
        if (recipe.setName === 'soft_oak_set') return { recommended: true, reason: 'Strength/Intelligence Set' };
        if (recipe.id === 'solomonk') return { recommended: true, reason: 'High Strength/Agility Gear' };
      }
      if (selectedClassId === 'eniripsa') {
        if (recipe.setName === 'soft_oak_set') return { recommended: true, reason: 'Intelligence & HP Set' };
      }
      if (selectedClassId === 'cra') {
        if (recipe.id === 'solomonk') return { recommended: true, reason: 'High Agility & HP Hat' };
      }
    }

    return { recommended: false, reason: '' };
  };

  const getMonsterDescription = (mob: any): string => {
    if (!mob) return '';
    const descriptions: Record<string, string> = {
      tofu: 'Astrub Tofu is a speedy, feather-shedding avian creature that roams the fields of Astrub, picking at seeds.',
      sunflower: 'Wild Sunflower is a corrupted plant spirit that whips adventurers with thorny vines and spreads toxic spores.',
      gobball: 'Meadow Gobball is a woolly, grass-munching beast known for its stubbornness and valuable fleece.',
      prespic: 'Wild Prespic is a spike-shooting woodland rodent capable of reflecting damage back to its attackers.',
      alpha_prespic: 'The fearsome Alpha Prespic is the pack leader of the forest prespics, possessing sharper quills and higher reflectivity.',
      royal_gobball: 'The Royal Gobball rules the meadow pastures. Defeating this crowned monarch demands high survivability.',
      crackler: 'Stone Crackler is a rocky elemental forged from boulders, highly resistant to physical blows.',
      royal_crackler: 'Royal Crackler is a mountain titan made of solid mineral, defending its cavernous domain with seismic smashes.',
      blop: 'Blops are jelly-like blob organisms that absorb elemental power and duplicate when split.',
      kaniger: 'Kanigers are striped, feline wildmen that hunt down trespassers in the rocky plains with high agility.',
      kokoko: 'Kokoko is a possessed coconut tree creature inhabiting tropical shores, throwing heavy coconuts at invaders.',
      moon: 'The legendary Moon is an ancient monkey deity ruling over Moon Island, wielding a powerful magical mallet.',
      dark_vlad: 'Dark Vlad is a fiery, spectral warrior riding a demonic mount, unleashing hellfire on anyone brave enough to challenge him.',
      grozilla: 'Grozilla is a prehistoric reptilian titan slumbering under deep craters, capable of crushing whole parties underfoot.',
      kralove: 'Kralove Giant is an abyssal kraken that rules the dark ocean depths with massive crushing tentacles.',
      soft_oak: 'Soft Oak is an ancient, corrupted tree spirit of immense age, guarding forest secrets with root binds.',
      kimbo: 'Kimbo is a legendary guardian primate dwelling at the summit of the canopy, mastering complex grid-based elemental fields.',
      bouftou: 'Wild Gobball is a aggressive forest variant of the common Gobball, tough and fierce.',
      black_bouftou: 'Black Gobball is a rarer, dark-furred subspecies with tougher horns and aggressive temper.',
      royal_bouftou: 'The Royal Gobball rules the pastures, demanding high resilience to withstand its crown-crushing charges.',
      bwork: 'Bwork Scout is a green-skinned goblinoid sent to patrol the borders of the Bwork camp.',
      bwork_warrior: 'Bwork Warrior is a bloodthirsty green-skinned fighter armed with heavy crude steel axes.',
      bwork_mage: 'Bwork Mage is a spellcaster of the Bwork tribe, hurling fireballs and invoking minor lightning bolts.',
      bwork_chief: 'Bwork Chief is the absolute leader of the Bwork tribe, demanding respect and gold tribute.',
      pandikaze: 'Pandikazes are martial artist fighters of Pandala, using wind-infused kicks and palm strikes.',
      bamboo_bandit: 'Bamboo Bandit is a stealthy thief of Pandala who ambushes travelers to steal their precious rice and bamboo.',
      tanuki: 'Tanuki is a mischievous forest spirit of Pandala that shifts shapes and plays illusions to confuse foes.',
      firefoux: 'Firefoux is a mystical fire-fox beast that channels hot spiritual embers to singe attackers.',
      sun_pandawa: 'Sun Pandawa is a solar-devoted monk of Pandala practicing fiery martial arts.',
      moon_pandawa: 'Moon Pandawa is a lunar monk of Pandala using shadow strikes and drunken defense stances.',
      plain_pandawa_cub: 'Plain Pandawa Cub is a young, playful panda creature that rolls around the grassy plains.',
      kitsou_nakatomi: 'Kitsou Nakatomi is the ancient multi-tailed fox boss, capable of cloning itself and healing with fire magic.',
      drunken_master: 'Drunken Master is a legendary Pandawa martial artist who gains speed and power from special sake brews.',
      dragon_pig: 'Dragon Pig is a legendary beast combining draconic breath with pig-like gluttony, guarding its swamp maze.',
      sramva_shadow: 'Sramva of Srambad is a shadow assassin sent by the god Sram to eliminate mortal threats in absolute secrecy.',
      enutrosor_avarice: 'Avarice of Enutrosor is a golden elemental representing greed, turning its victims to solid gold.',
      xelorium_chronoseer: 'Xelorium Chronoseer is a clockwork guardian patrolling the time rifts to prevent timeline alterations.',
      ecaflipus_lucky_paw: 'Lucky Paw of Ecaflipus is a feline high-roller that uses dice rolls to determine its luck and combat buffs.',
      inglorium_archon: 'Archon of Inglorium is a divine guardian sentinel standing at the pearly gates of the gods.',
      brutas_warmaster: 'Warmaster of Brutas is a demonic general forged in blood battles, thriving on the pain of its enemies.',
      frigost_yeti: 'Frigost Yeti is a woolly, ice-dwelling beast that throws snowballs and crushes travelers in frozen passes.',
      frigost_tengu: 'Frigost Tengu is a winged mountain demon of Frigost, calling down blizzards and ice storm curses.',
      mush_mush: 'Mush-Mush Sprite is a frozen mushroom spirit that spreads spores to slow down the target\'s speed.',
    };
    return descriptions[mob.type] || `${mob.name} is a dangerous level ${mob.level} creature native to the lands of Astrub.`;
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

  // Renders a memoized RecipeCard. Stable `stableCraft` keeps memo equality
  // intact so combat/HP/MP ticks in App.tsx don't cascade re-renders into
  // every recipe card on the crafting page.
  const renderRecipeCard = (recipe: EquipmentItem) => (
    <RecipeCard
      key={recipe.id}
      recipe={recipe}
      inventory={inventory}
      craftedInventory={craftedInventory}
      equipped={equipped}
      level={level}
      selectedClassId={selectedClassId}
      onCraft={stableCraft}
    />
  );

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

    // Combat-only anti-spam: enforce a global food cooldown AND a per-fight
    // usage cap so the player can't click their way through a fight they
    // shouldn't be able to win. Outside of combat (no active monster) eating
    // is unrestricted.
    const inCombat = activeMonster !== null;
    if (inCombat) {
      if (breadCooldownRemainingMs > 0) {
        addLog(`⏳ Still chewing — wait ${Math.ceil(breadCooldownRemainingMs / 1000)}s before eating again.`, 'info');
        return;
      }
      if (foodUsesThisCombat >= MAX_FOOD_PER_FIGHT) {
        addLog(`🍽️ You've already eaten ${MAX_FOOD_PER_FIGHT} foods this fight — finish the enemy or take the hit!`, 'danger');
        return;
      }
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

    if (inCombat) {
      setFoodUsesThisCombat(prev => prev + 1);
      startBreadCooldown();
    }

    const usesLabel = inCombat ? ` (${foodUsesThisCombat + 1}/${MAX_FOOD_PER_FIGHT} this fight)` : '';
    addLog(`${emoji} Consumed 1 ${name} and healed ${healQty} HP!${isStew ? ' Next fight: +5% damage.' : ''}${usesLabel}`, 'success');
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

    playSfx('craft');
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

  // Stable callback ref so the memoized <RecipeCard> children don't see a new
  // `onCraft` prop every render (which would defeat React.memo on the card).
  const handleCraftRef = useRef(handleCraft);
  handleCraftRef.current = handleCraft;
  const stableCraft = useCallback((recipe: EquipmentItem, qty: number) => {
    handleCraftRef.current(recipe, qty);
  }, []);

  // --- EQUIP/UNEQUIP GEAR ---
  const handleEquip = (item: EquipmentItem) => {
    let slot: string = item.slot;
    if (slot === 'ring') {
      if (selectedEquipSlot === 'ring' || selectedEquipSlot === 'ring2') {
        slot = selectedEquipSlot;
      } else if (!equipped.ring) {
        slot = 'ring';
      } else if (!equipped.ring2) {
        slot = 'ring2';
      } else {
        slot = 'ring';
      }
    }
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

  // --- LOADOUTS / GEAR PRESETS ---
  const handleSaveCurrentLoadout = (name: string, emoji?: string) => {
    if (loadouts.length >= MAX_LOADOUTS) {
      addLog(`🎽 Loadout cap reached (${MAX_LOADOUTS}). Delete one first.`, 'info');
      return;
    }
    const next = createLoadout(name, equipped, emoji);
    setLoadouts(prev => [...prev, next]);
    addLog(`🎽 Saved loadout "${next.name}".`, 'success');
  };

  const handleOverwriteLoadout = (id: string) => {
    setLoadouts(prev => prev.map(l => l.id === id ? updateLoadout(l, equipped) : l));
    const target = loadouts.find(l => l.id === id);
    if (target) addLog(`🎽 Updated loadout "${target.name}" with current gear.`, 'success');
  };

  const handleRenameLoadout = (id: string, newName: string) => {
    setLoadouts(prev => prev.map(l => l.id === id ? { ...l, name: newName, updatedAt: Date.now() } : l));
  };

  const handleDeleteLoadout = (id: string) => {
    setLoadouts(prev => prev.filter(l => l.id !== id));
  };

  const handleApplyLoadout = (id: string) => {
    const target = loadouts.find(l => l.id === id);
    if (!target) return;
    const result = applyLoadout(target, equipped, craftedInventory);
    setEquipped(result.newEquipped);
    setCraftedInventory(result.newInventory);
    if (result.swappedSlots.length > 0) {
      addLog(`🎽 Equipped loadout "${target.name}" (${result.swappedSlots.length} slot(s) swapped).`, 'success');
    } else {
      addLog(`🎽 Loadout "${target.name}" applied (no changes needed).`, 'info');
    }
    if (result.missing.length > 0) {
      addLog(`⚠️ ${result.missing.length} slot(s) left empty — missing items: ${result.missing.map(m => m.baseId).join(', ')}.`, 'info');
    }
  };

  const handleSuggestLoadout = (target: SuggestStatKey) => {
    const { picks } = suggestLoadoutSlots(target, equipped, craftedInventory);
    if (Object.keys(picks).length === 0) {
      addLog(`🧠 No equippable items found for ${target}.`, 'info');
      return;
    }
    // Swap in the picks slot-by-slot, returning the displaced gear to the bag.
    setEquipped(prev => {
      const next: any = { ...prev };
      for (const [slot, item] of Object.entries(picks)) {
        next[slot] = item;
      }
      return next;
    });
    setCraftedInventory(prev => {
      const pickedIds = new Set(Object.values(picks).map(p => p.id));
      const displacedFromBag = prev.filter(i => !pickedIds.has(i.id));
      // Add displaced equipped items back to the bag if they weren't a pick.
      const displacedFromGear = Object.entries(picks)
        .map(([slot]) => equipped[slot])
        .filter((i): i is any => !!i && !pickedIds.has(i.id));
      return [...displacedFromBag, ...displacedFromGear];
    });
    addLog(`🧠 Suggested ${target} loadout equipped (${Object.keys(picks).length} slots).`, 'success');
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
      // Same routing as live combat: pet eggs go to petEggs (auto-hatching
      // when the matching pet isn't owned yet), everything else to inventory.
      const eggClaims: { eggId: string; petId: string; qty: number }[] = [];
      Object.entries(offlineReport.items).forEach(([item, qty]) => {
        if (typeof item === 'string' && item.endsWith('_egg')) {
          const petId = item.slice(0, -'_egg'.length);
          if (PET_TEMPLATES[petId]) eggClaims.push({ eggId: item, petId, qty: qty as number });
        }
      });
      if (eggClaims.length > 0) {
        setPetEggs(prev => {
          const next = { ...prev };
          eggClaims.forEach(e => { next[e.petId] = (next[e.petId] || 0) + e.qty; });
          return next;
        });
        eggClaims.forEach(e => {
          const tpl = PET_TEMPLATES[e.petId];
          if (!tpl || pets[e.petId]) return;
          setPetEggs(prev => ({
            ...prev,
            [e.petId]: Math.max(0, (prev[e.petId] || 0) - 1)
          }));
          setPets(prev => ({
            ...prev,
            [e.petId]: { id: e.petId, name: tpl.name, level: 1, xp: 0, active: false }
          }));
          addLog(`🐣 An egg from your offline session hatched into a baby ${tpl.name}! ${tpl.emoji}`, 'success');
        });
      }
      setInventory(prev => {
        const nextInv = { ...prev };
        Object.entries(offlineReport.items).forEach(([item, qty]) => {
          if (eggClaims.some(e => e.eggId === item)) return;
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
      saveGameRef.current();
    }, 200);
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
      // Reset Paragon, retaining a fraction based on Cosmic 'paragonSavings' perk (5% per level, max 50%)
      const retainPct = Math.min(0.5, (cosmicUpgrades?.paragonSavings || 0) * 0.05);
      const retainedParagon = Math.floor(paragonLevel * retainPct);
      const retainedPoints = Math.floor(paragonPoints * retainPct);
      setParagonLevel(retainedParagon);
      setParagonXp(0);
      setParagonPoints(retainedPoints);
      if (retainPct === 0) {
        setParagonAllocations({ vitality: 0, power: 0, wisdom: 0, fortune: 0 });
      } else {
        setParagonAllocations(prev => ({
          vitality: Math.floor((prev.vitality || 0) * retainPct),
          power: Math.floor((prev.power || 0) * retainPct),
          wisdom: Math.floor((prev.wisdom || 0) * retainPct),
          fortune: Math.floor((prev.fortune || 0) * retainPct)
        }));
      }
      // Reset spire run (best floor preserved)
      setSpireRunActive(false);
      setSpireCurrentFloor(1);
      setPurchasedStatsCount(0);
      setLevel(1);
      setXp(0);
      setGold(100);
      setStatPoints(0);
      setBaseStats(normalizeBaseStats());
      setEquipped({ hat: null, cloak: null, weapon: null, ring: null, ring2: null, shield: null, amulet: null, boots: null, belt: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
      setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, tofu_omelette: 0, prespic_bristle_stew: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, tofu_dungeon_key: 0, prespic_dungeon_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0, prespic_bristle: 0 });
      setCraftedInventory([]);
      setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
      setCurrentHp(CLASSES[selectedClassId].baseHp);
      setActiveDungeonId(null);
      setDungeonStage(0);
      setSpellLevels({});

      setTimeout(async () => {
        await saveGameRef.current();
        addLog(`⭐ REBIRTH SUCCESSFUL! You are now Prestige ${nextPrestige} and earned +${tokensEarned} Anomaly Tokens!`, 'success');
      }, 500);
    });
  };

  const handleBuyPrestigeUpgrade = (upgradeId: string, maxLevel?: number) => {
    const currentLevel = prestigeUpgrades[upgradeId] || 0;
    if (maxLevel !== undefined && currentLevel >= maxLevel) {
      alert("This Anomaly perk is already at its maximum level!");
      return;
    }
    const cost = Math.round(10 * Math.pow(1.5, currentLevel));
    if (prestigeTokens >= cost) {
      setPrestigeTokens(prev => prev - cost);
      setPrestigeUpgrades(prev => ({
        ...prev,
        [upgradeId]: currentLevel + 1
      }));
      setTimeout(async () => {
        await saveGameRef.current();
        addLog(`🌌 Upgraded permanent attribute ${upgradeId.toUpperCase()} to level ${currentLevel + 1}!`, 'success');
      }, 200);
    } else {
      alert("You need more Zaap Anomaly Tokens to purchase this upgrade!");
    }
  };

  // --- PARAGON: spend an unspent point on a category ---
  const handleSpendParagonPoint = (category: 'vitality' | 'power' | 'wisdom' | 'fortune') => {
    if (paragonPoints <= 0) {
      alert("No unspent Paragon Points available. Reach Level 200 first and keep grinding XP!");
      return;
    }
    setParagonPoints(p => p - 1);
    setParagonAllocations(prev => ({ ...prev, [category]: (prev[category] || 0) + 1 }));
    addLog(`🌟 Paragon point invested in ${category.toUpperCase()}.`, 'info');
  };

  // --- COSMIC REBIRTH: meta-prestige that resets Anomaly progress for permanent Cosmic Shards ---
  const COSMIC_REBIRTH_MIN_PRESTIGE = 50;
  const computeCosmicShards = (prestigeAtRebirth: number) => {
    return Math.max(1, Math.floor(prestigeAtRebirth / 5));
  };
  const handleCosmicRebirth = async () => {
    if (prestigeLevel < COSMIC_REBIRTH_MIN_PRESTIGE) {
      alert(`Cosmic Rebirth requires at least Prestige ${COSMIC_REBIRTH_MIN_PRESTIGE}.`);
      return;
    }
    const shardsEarned = computeCosmicShards(prestigeLevel);
    showConfirm(`COSMIC REBIRTH: Trade your current Prestige Level (${prestigeLevel}), all Anomaly Tokens, and all purchased Anomaly perks for ${shardsEarned} permanent Cosmic Shard${shardsEarned > 1 ? 's' : ''}? Your character will fully reset (level, gold, gear, Paragon, etc.) but Cosmic Shards persist forever and unlock the Cosmic Store. This is permanent.`, async () => {
      setCosmicLevel(c => c + 1);
      setCosmicShards(s => s + shardsEarned);
      // Reset prestige progress
      setPrestigeLevel(0);
      setPrestigeTokens(0);
      setPrestigeUpgrades({ xp: 0, prospecting: 0, kamas: 0, gathering: 0, power: 0, haste: 0, yield: 0, gladiator: 0 });
      // Reset paragon
      setParagonLevel(0);
      setParagonXp(0);
      setParagonPoints(0);
      setParagonAllocations({ vitality: 0, power: 0, wisdom: 0, fortune: 0 });
      // Full character reset (mirrors handlePrestigeRebirth)
      setPurchasedStatsCount(0);
      setLevel(1);
      setXp(0);
      setGold(100);
      setStatPoints(0);
      setBaseStats(normalizeBaseStats());
      setEquipped({ hat: null, cloak: null, weapon: null, ring: null, ring2: null, shield: null, amulet: null, boots: null, belt: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
      setInventory({ wheat: 0, bread: 0, fish: 0, gudgeon_soup: 0, fried_gudgeon: 0, tofu_omelette: 0, prespic_bristle_stew: 0, wood: 0, iron: 0, sunflower_seed: 0, tofu_feather: 0, gobball_leather: 0, royal_horn: 0, tofu_key: 0, gobball_key: 0, tofu_dungeon_key: 0, prespic_dungeon_key: 0, blop_petal: 0, kaniger_fur: 0, coconut: 0, moon_comb: 0, grozilla_scale: 0, kralove_tentacle: 0, soft_oak_bark: 0, kimbo_fur: 0, prespic_bristle: 0 });
      setCraftedInventory([]);
      setToolsUpgrade({ wheat: 1, fish: 1, wood: 1, iron: 1, sunflower_seed: 1 });
      setCurrentHp(CLASSES[selectedClassId].baseHp);
      setActiveDungeonId(null);
      setDungeonStage(0);
      setSpellLevels({});
      // Spire keeps best floor (legacy progress) but resets the active run.
      setSpireRunActive(false);
      setSpireCurrentFloor(1);
      setTimeout(async () => {
        await saveGameRef.current();
        addLog(`🌌✨ COSMIC REBIRTH! You ascended into the Cosmos and earned +${shardsEarned} Cosmic Shard${shardsEarned > 1 ? 's' : ''}! (Cosmic Level: ${cosmicLevel + 1})`, 'success');
      }, 500);
    });
  };

  const handleBuyCosmicUpgrade = (upgradeId: string, maxLevel: number, baseCost: number) => {
    const currentLevel = cosmicUpgrades[upgradeId] || 0;
    if (currentLevel >= maxLevel) {
      alert("This Cosmic perk is already at its maximum level!");
      return;
    }
    const cost = Math.round(baseCost * Math.pow(1.4, currentLevel));
    if (cosmicShards < cost) {
      alert(`You need ${cost} Cosmic Shards (you have ${cosmicShards}).`);
      return;
    }
    setCosmicShards(s => s - cost);
    setCosmicUpgrades(prev => ({ ...prev, [upgradeId]: currentLevel + 1 }));
    setTimeout(async () => {
      await saveGameRef.current();
      addLog(`✨ Cosmic perk ${upgradeId.toUpperCase()} → Lvl ${currentLevel + 1}! (-${cost} Shards)`, 'success');
    }, 200);
  };

  // --- ETERNAL SPIRE: infinite scaling tower of bosses ---
  const buildSpireMonster = (floor: number) => {
    // Pick a base monster from the existing roster, scaled hard for the floor.
    const basePool = MONSTERS.filter(m => m.level >= 50 && m.type !== 'treasure_chest');
    const base = basePool.length > 0
      ? basePool[Math.floor(Math.random() * basePool.length)]
      : MONSTERS[0];
    const hpMult = 1 + floor * 0.04;
    const dmgMult = 1 + floor * 0.025;
    const xpMult = 1 + floor * 0.05;
    const goldMult = 1 + floor * 0.03;
    const finalHp = Math.round((base.maxHp || 1000) * hpMult);
    return {
      ...base,
      type: `spire_${base.type}_f${floor}`,
      name: `${base.name} 🗼 [Spire F${floor}]`,
      level: Math.max(base.level, 100 + floor),
      maxHp: finalHp,
      hp: finalHp,
      damageMin: Math.round((base.damageMin || 20) * dmgMult),
      damageMax: Math.round((base.damageMax || 30) * dmgMult),
      xpReward: Math.round((base.xpReward || 100) * xpMult),
      goldReward: Math.round((base.goldReward || 50) * goldMult),
      isSpire: true,
      spireFloor: floor
    } as any;
  };
  const handleEnterSpire = () => {
    if (level < 100) {
      alert("The Eternal Spire requires Level 100 or higher to enter.");
      return;
    }
    if (activeDungeonId) {
      alert("Finish your current dungeon run first!");
      return;
    }
    if (activeColosseumMatch && activeColosseumMatch.status === 'active') {
      alert("Finish your Kolossium match first!");
      return;
    }
    if (isRecovering) {
      alert("You're recovering from defeat. Wait a moment.");
      return;
    }
    const floor = Math.max(1, spireCurrentFloor);
    const monster = buildSpireMonster(floor);
    setSpireRunActive(true);
    setAdventurePaused(false);
    setActiveMonster(monster);
    activeMonsterRef.current = monster;
    resetCombatProgress();
    addLog(`🗼 You enter the Eternal Spire — Floor ${floor}. ${monster.name} appears!`, 'info');
  };
  const handleSpireDefeat = () => {
    if (!spireRunActive) return;
    const lostFloor = spireCurrentFloor;
    setSpireRunActive(false);
    setSpireCurrentFloor(1);
    addLog(`💀 The Spire breaks you on Floor ${lostFloor}. Your run resets to Floor 1. (Best: F${spireBestFloor})`, 'defeat');
  };
  const handleSpireVictory = (floor: number) => {
    const shardsEarned = Math.max(1, Math.floor(2 + floor * 0.5));
    setSpireShards(s => s + shardsEarned);
    setSpireBestFloor(prev => Math.max(prev, floor));
    setSpireCurrentFloor(floor + 1);
    addLog(`🗼✨ Spire Floor ${floor} cleared! +${shardsEarned} Spire Shards. (Best Floor: F${Math.max(spireBestFloor, floor)})`, 'success');
    // Auto-advance: spawn the next floor's boss after a short pause.
    setTimeout(() => {
      if (!spireRunActive) return;
      const nextFloor = floor + 1;
      const nextMonster = buildSpireMonster(nextFloor);
      setActiveMonster(nextMonster);
      activeMonsterRef.current = nextMonster;
      resetCombatProgress();
      addLog(`🗼 Floor ${nextFloor} — ${nextMonster.name} appears!`, 'info');
    }, 1500);
  };
  const handleLeaveSpire = () => {
    if (!spireRunActive) return;
    setSpireRunActive(false);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    resetCombatProgress();
    addLog(`🗼 You retreat from the Eternal Spire (Floor ${spireCurrentFloor}). Best: F${spireBestFloor}.`, 'info');
  };

  // ===================== BOSS RUSH =====================
  // 10 bosses back-to-back (BOSS_RUSH_ROSTER); each cycle scales harder. Cycle
  // clear grants kamas + xp; milestone cycles (5, 10) drop bonus currencies.
  const buildBossRushMonster = (cycle: number, stageIndex: number) => {
    const stage = buildBossRushStage(stageIndex, cycle);
    if (!stage) return null;
    const m: any = { ...stage.monster, isBossRush: true, bossRushStageIndex: stageIndex, bossRushCycle: cycle, hp: stage.monster.maxHp };
    return m;
  };
  const handleEnterBossRush = () => {
    if (level < BOSS_RUSH_MIN_LEVEL) {
      alert(`Boss Rush requires Level ${BOSS_RUSH_MIN_LEVEL} or higher to enter.`);
      return;
    }
    if (activeDungeonId) { alert("Finish your current dungeon run first!"); return; }
    if (spireRunActive) { alert("Finish or leave your Spire run first!"); return; }
    if (activeColosseumMatch && activeColosseumMatch.status === 'active') {
      alert("Finish your Kolossium match first!");
      return;
    }
    if (isRecovering) { alert("You're recovering from defeat. Wait a moment."); return; }

    setBossRushActive(true);
    setBossRushCycle(1);
    setBossRushStageIndex(1);
    setAdventurePaused(false);
    const monster = buildBossRushMonster(1, 1);
    if (!monster) {
      addLog(`⚠️ Could not start Boss Rush — roster monster missing.`, 'damage');
      setBossRushActive(false);
      return;
    }
    setActiveMonster(monster);
    activeMonsterRef.current = monster;
    resetCombatProgress();
    addLog(`👑 Boss Rush begins! Cycle 1 — Stage 1/${BOSS_RUSH_STAGES_PER_CYCLE}: ${monster.name} appears!`, 'success');
  };
  const handleBossRushDefeat = () => {
    if (!bossRushActive) return;
    const lostCycle = bossRushCycle;
    const lostStage = bossRushStageIndex;
    setBossRushActive(false);
    addLog(`💀 Boss Rush ended on Cycle ${lostCycle}, Stage ${lostStage}. (Best: C${bossRushBestCycle})`, 'defeat');
  };
  const handleBossRushVictory = (clearedCycle: number, clearedStage: number) => {
    const isCycleEnd = clearedStage >= BOSS_RUSH_STAGES_PER_CYCLE;
    if (!isCycleEnd) {
      const nextStage = clearedStage + 1;
      setBossRushStageIndex(nextStage);
      addLog(`👑 Stage ${clearedStage}/${BOSS_RUSH_STAGES_PER_CYCLE} cleared! Next boss inbound...`, 'success');
      setTimeout(() => {
        if (!bossRushActive) return;
        const monster = buildBossRushMonster(clearedCycle, nextStage);
        if (!monster) return;
        setActiveMonster(monster);
        activeMonsterRef.current = monster;
        resetCombatProgress();
        addLog(`👑 Cycle ${clearedCycle} — Stage ${nextStage}/${BOSS_RUSH_STAGES_PER_CYCLE}: ${monster.name} appears!`, 'info');
      }, 1500);
      return;
    }
    // Cycle clear: grant rewards.
    const reward = cycleClearReward(clearedCycle);
    setGold(prev => prev + reward.kamas);
    checkLevelUp(xp + reward.xp);
    setBossRushBestCycle(prev => Math.max(prev, clearedCycle));
    let bonusMsg = '';
    if (clearedCycle >= 5 && clearedCycle < 10) {
      setStatPoints(prev => prev + 1);
      setInventory(prev => ({ ...prev, mythic_essence: (prev.mythic_essence || 0) + 3 }));
      bonusMsg = ` Bonus: +1 Stat Point, +3 Mythic Essence!`;
    } else if (clearedCycle >= 10) {
      setStatPoints(prev => prev + 2);
      setInventory(prev => ({ ...prev, mythic_essence: (prev.mythic_essence || 0) + 5 }));
      setPrestigeTokens(prev => prev + 1);
      bonusMsg = ` Bonus: +2 Stat Points, +5 Mythic Essence, +1 Prestige Token!`;
    }
    addLog(`🏆 BOSS RUSH CYCLE ${clearedCycle} CLEARED! +${reward.kamas.toLocaleString()} Kamas, +${reward.xp.toLocaleString()} XP.${bonusMsg}`, 'success');
    addFloatingText(`CYCLE ${clearedCycle} CLEAR! 🏆`, '#fbbf24', 'player', true);
    // Advance to next cycle, stage 1.
    const nextCycle = clearedCycle + 1;
    setBossRushCycle(nextCycle);
    setBossRushStageIndex(1);
    setTimeout(() => {
      if (!bossRushActive) return;
      const monster = buildBossRushMonster(nextCycle, 1);
      if (!monster) return;
      setActiveMonster(monster);
      activeMonsterRef.current = monster;
      resetCombatProgress();
      addLog(`👑 Cycle ${nextCycle} begins! Stage 1/${BOSS_RUSH_STAGES_PER_CYCLE}: ${monster.name} appears!`, 'info');
    }, 2000);
  };
  const handleLeaveBossRush = () => {
    if (!bossRushActive) return;
    setBossRushActive(false);
    setActiveMonster(null);
    activeMonsterRef.current = null;
    resetCombatProgress();
    addLog(`👑 You retreat from Boss Rush at Cycle ${bossRushCycle}, Stage ${bossRushStageIndex}. (Best: C${bossRushBestCycle})`, 'info');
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
      equipment: { hat: null, cloak: null, weapon: null, ring: null, ring2: null, shield: null, amulet: null, boots: null, belt: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null },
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
        almatokens: 0,
        dailyMedals: 0,
        dailyChallenges: [],
        lastChallengeResetDate: null,
        purchasedTitles: [],
        unlockedLoreCards: [],
        unlockedTalents: []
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
      setEquipped({ hat: null, cloak: null, weapon: null, ring: null, ring2: null, shield: null, amulet: null, boots: null, belt: null, dofus1: null, dofus2: null, dofus3: null, dofus4: null, dofus5: null, dofus6: null });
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
      ) : (screen === 'auth' || screen === 'creation') ? (
        <div className="auth-screen-wrapper">
          {/* Stone pillars flanking the center card */}
          <div className="pillars-flanking-wrapper">
            <div className="pillar-column left-1">
              <img src={iopImg} className="pillar-character" alt="Iop" style={{ height: '150px' }} />
              <div className="pillar-stone"></div>
            </div>
            <div className="pillar-column left-2">
              <img src={craImg} className="pillar-character" alt="Cra" style={{ height: '140px' }} />
              <div className="pillar-stone"></div>
            </div>
            <div className="pillar-column right-1">
              <img src={sacrierImg} className="pillar-character" alt="Sacrier" style={{ height: '150px' }} />
              <div className="pillar-stone"></div>
            </div>
            <div className="pillar-column right-2">
              <img src={enutrofImg} className="pillar-character" alt="Enutrof" style={{ height: '155px' }} />
              <div className="pillar-stone"></div>
            </div>
          </div>

          <div className="auth-screen-content">
            {screen === 'auth' ? (
              <div className="creation-main-card" style={{ maxWidth: '460px' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <img src={logoImg} alt="Astrubian Tales Logo" style={{ maxWidth: '230px', width: '100%', height: 'auto', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} />
                  <h2 style={{ fontSize: '1.2rem', color: 'var(--c-gold)', marginTop: '16px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>
                    Account Login / Creation
                  </h2>
                  <p style={{ color: 'var(--c-text-muted)', fontSize: '0.82rem', marginTop: '6px' }}>Sign in to save your character progress in the cloud, or play as guest!</p>
                </div>

                <form onSubmit={handleSignIn}>
                  <div style={{ marginBottom: '16px', textAlign: 'left' }}>
                    <label className="premium-form-label">Email Address</label>
                    <input
                      type="email"
                      placeholder="name@domain.com"
                      value={authEmail}
                      onChange={e => setAuthEmail(e.target.value)}
                      required
                      className="premium-input-field"
                    />
                  </div>

                  <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label className="premium-form-label" style={{ margin: 0 }}>Password</label>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={authLoading}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#3b82f6',
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          padding: '0',
                          textDecoration: 'underline'
                        }}
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={authPassword}
                      onChange={e => setAuthPassword(e.target.value)}
                      required
                      className="premium-input-field"
                    />
                  </div>

                  {authError && (
                    <div style={{ color: '#ef4444', fontSize: '0.8rem', marginBottom: '16px', textAlign: 'center', fontWeight: 'bold' }}>
                      ❌ {authError}
                    </div>
                  )}

                  {authMessage && (
                    <div style={{ color: '#10b981', fontSize: '0.8rem', marginBottom: '16px', textAlign: 'center', fontWeight: 'bold' }}>
                      ✉️ {authMessage}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="premium-action-btn-gold"
                    >
                      <Key size={16} />
                      {authLoading ? 'Connecting...' : 'Sign In'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSignUp}
                      disabled={authLoading}
                      style={{
                        padding: '12px',
                        background: '#3b82f6',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseOver={e => e.currentTarget.style.background = '#2563eb'}
                      onMouseOut={e => e.currentTarget.style.background = '#3b82f6'}
                    >
                      Create Account
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', margin: '10px 0' }}>
                      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }}></div>
                      <span style={{ padding: '0 10px', fontSize: '0.65rem', color: 'var(--c-text-muted)', fontWeight: 'bold' }}>OR</span>
                      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }}></div>
                    </div>

                    <button
                      type="button"
                      onClick={handlePlayAsGuest}
                      style={{
                        padding: '12px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                      onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                    >
                      Play as Guest (Local Save)
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="creation-main-card">
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <img src={logoImg} alt="Astrubian Tales Logo" style={{ maxWidth: '230px', width: '100%', height: 'auto', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} />

                  {sessionUser ? (
                    <div className="account-pill-bar">
                      <div className="account-pill-icon">👤</div>
                      <span>Logged in as: <strong style={{ color: 'var(--c-gold)' }}>{sessionUser.email}</strong></span>
                      <span>|</span>
                      <button onClick={handleLogout} className="account-pill-btn">
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <div className="account-pill-bar">
                      <span>Playing in <strong style={{ color: '#10b981' }}>Guest Mode</strong></span>
                      <span>|</span>
                      <button onClick={handleLogout} className="account-pill-btn" style={{ color: '#3b82f6' }}>
                        Back to Sign In
                      </button>
                    </div>
                  )}
                </div>

                {/* Saved Characters List */}
                {savedCharacters.length > 0 && (
                  <div style={{ marginBottom: '24px', textAlign: 'left' }}>
                    <h3 className="premium-form-label">Your Saved Characters</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {savedCharacters.map(char => {
                        const cls = CLASSES[char.class_name];
                        return (
                          <div
                            key={char.id || char.name}
                            onClick={() => handleLoadCharacter(char)}
                            className="premium-char-card"
                          >
                            <div className="premium-char-avatar-box" style={{ borderColor: cls?.color || '#555' }}>
                              <img src={cls?.img} alt={char.class_name} />
                            </div>
                            <div style={{ flex: 1, textAlign: 'left' }}>
                              <div style={{ fontWeight: 'bold', fontSize: '1.05rem', color: '#fff' }}>{char.name}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                                <span style={{ color: cls?.color, fontWeight: 'bold' }}>{cls?.name || char.class_name}</span> • Level {char.level}
                              </div>
                            </div>

                            <div className="premium-char-controls" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                                🪙 {char.gold} Gold
                              </span>
                              <button
                                className="premium-play-now-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleLoadCharacter(char);
                                }}
                              >
                                Play Now <Key size={14} />
                              </button>
                              <button
                                onClick={(e) => handleDeleteCharacter(char.id || '', e)}
                                className="premium-char-settings-btn"
                                title="Delete character"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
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

                {/* Create New Character — collapsible when characters exist */}
                {savedCharacters.length > 0 && !showCreateForm ? (
                  <button
                    onClick={() => setShowCreateForm(true)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      marginTop: '8px',
                      borderRadius: '8px',
                      border: '1px dashed rgba(255,255,255,0.15)',
                      background: 'rgba(255,255,255,0.03)',
                      color: 'var(--c-gold)',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      letterSpacing: '0.5px',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(245,158,11,0.08)'; e.currentTarget.style.borderColor = 'rgba(245,158,11,0.35)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                  >
                    ＋ Create New Character
                  </button>
                ) : (
                  <form onSubmit={handleCreateCharacter}>
                    <div style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '20px 0 12px' }}>
                      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }}></div>
                      <span style={{ padding: '0 12px', fontSize: '0.72rem', color: 'var(--c-text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Create New Character</span>
                      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }}></div>
                      {savedCharacters.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowCreateForm(false)}
                          style={{ background: 'none', border: 'none', color: 'var(--c-text-muted)', cursor: 'pointer', fontSize: '1.1rem', marginLeft: '4px', padding: '0 4px', lineHeight: 1 }}
                          title="Close"
                        >✕</button>
                      )}
                    </div>

                    {/* Name + Class on one compact row on desktop */}
                    <div style={{ marginBottom: '12px', textAlign: 'left' }}>
                      <label className="premium-form-label">Character Name</label>
                      <input
                        type="text"
                        placeholder="Enter character name..."
                        value={charName}
                        onChange={e => setCharName(e.target.value)}
                        maxLength={14}
                        required
                        className="premium-input-field"
                      />
                    </div>

                    <div style={{ textAlign: 'left', marginBottom: '12px' }}>
                      <label className="premium-form-label">Select Class</label>
                      <div className="premium-class-select-grid">
                        {Object.values(CLASSES).map(cls => (
                          <div
                            key={cls.id}
                            onClick={() => setSelectedClassId(cls.id)}
                            className={`premium-class-card ${selectedClassId === cls.id ? 'selected' : ''}`}
                          >
                            <img src={cls.img} alt={cls.name} />
                            <div className="premium-class-card-name">{cls.name}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="premium-class-desc-box" style={{ borderLeft: `4px solid ${CLASSES[selectedClassId].color}`, padding: '8px 12px', marginBottom: '12px', fontSize: '0.82rem' }}>
                      <div className="premium-class-desc-title" style={{ fontSize: '0.85rem' }}>{CLASSES[selectedClassId].name}</div>
                      <p style={{ margin: '2px 0 0 0', lineHeight: 1.4 }}>{CLASSES[selectedClassId].description}</p>
                      <div className="premium-class-desc-attr" style={{ marginTop: '4px', fontSize: '0.78rem' }}>
                        ⭐ Scales: {CLASSES[selectedClassId].scalingAttribute}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="premium-action-btn-gold"
                    >
                      🔑 Begin Adventure
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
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
                        {Object.entries(offlineReport.resources || {}).map(([resource, qty]) => {
                          const details = getInventoryItemDetails(resource);
                          return (
                            <div key={resource} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '6px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{details?.emoji || '📦'} {details?.name || resource}:</span>
                              <strong style={{ color: 'var(--c-green)' }}>+{qty as number}</strong>
                            </div>
                          );
                        })}
                        {Object.entries(offlineReport.items || {}).map(([item, qty]) => {
                          const details = getInventoryItemDetails(item);
                          return (
                            <div key={item} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '6px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{details?.emoji || '⚔️'} {details?.name || item}:</span>
                              <strong style={{ color: 'var(--c-blue)' }}>+{qty as number}</strong>
                            </div>
                          );
                        })}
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
                  onClick={handleDismissInstallBanner}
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
          {/* Main Header Bar */}
          <div className="premium-header-panel">
            <div className="header-top-row">
              <div className="header-profile-section">
                <div className="header-avatar-circle" style={{ borderColor: classTemplate.color }}>
                  <img src={classTemplate.img} alt={charName} />
                </div>
                <div className="header-profile-details">
                  <div className="header-name-row">
                    <h1 className="header-char-name">{charName}</h1>
                    {activeTitle && (
                      <span style={{ fontSize: '0.62rem', background: 'rgba(251, 191, 36, 0.12)', color: 'var(--c-gold)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(251, 191, 36, 0.25)', fontWeight: 'bold' }}>
                        « {TITLES_DATABASE[activeTitle]?.name} »
                      </span>
                    )}
                    {prestigeLevel > 0 && (
                      <span className="header-prestige-badge">Prestige {prestigeLevel}</span>
                    )}
                  </div>
                  <div className="header-class-level-row">
                    <span style={{ color: classTemplate.color, textTransform: 'uppercase' }}>{classTemplate.name}</span>
                    <span className="header-level-pill">Lv {level}</span>
                  </div>
                  <div className="header-xp-bar-container">
                    <div className="header-xp-bar-bg">
                      <div className="header-xp-bar-fill" style={{ width: `${(xp / xpNeeded) * 100}%` }} />
                    </div>
                    <span className="header-xp-text">XP: {xp} / {xpNeeded}</span>
                  </div>
                </div>
              </div>

              {/* Stats Grid on Header */}
              <div className="header-stats-grid">
                <div className="header-stat-box stat-hp">
                  <span className="header-stat-icon">❤️</span>
                  <div className="header-stat-info">
                    <span className="header-stat-label">HP</span>
                    <span className="header-stat-value">{currentHp} / {computedStats.maxHp}</span>
                  </div>
                </div>

                <div className="header-stat-box stat-gold">
                  <span className="header-stat-icon">🪙</span>
                  <div className="header-stat-info">
                    <span className="header-stat-label">Gold</span>
                    <span className="header-stat-value">{gold}</span>
                  </div>
                </div>

                <div
                  ref={apMpBoxRef}
                  className="header-stat-box stat-apmp"
                  onMouseEnter={() => { updateApMpInfoCoords(); setApMpInfoOpen(true); }}
                  onMouseLeave={() => { if (!apMpInfoPinned) setApMpInfoOpen(false); }}
                  onClick={() => {
                    updateApMpInfoCoords();
                    setApMpInfoPinned(prev => {
                      const next = !prev;
                      setApMpInfoOpen(next);
                      return next;
                    });
                  }}
                  style={{ cursor: 'help' }}
                >
                  <span className="header-stat-icon">⚡</span>
                  <div className="header-stat-info">
                    <span className="header-stat-label">AP / MP <span style={{ opacity: 0.6, fontSize: '0.7em' }}>ⓘ</span></span>
                    <span className="header-stat-value">{computedStats.ap} / {computedStats.mp}</span>
                  </div>
                  {apMpInfoOpen && apMpInfoCoords && createPortal((() => {
                    const extraAp = Math.max(0, computedStats.ap - 6);
                    const doubleCastPct = Math.min(100, Math.round(extraAp * 15));
                    const dodgePct = Math.min(100, Math.round(computedStats.mp * 5));
                    return (
                      <div
                        onClick={e => e.stopPropagation()}
                        onMouseEnter={() => setApMpInfoOpen(true)}
                        onMouseLeave={() => { if (!apMpInfoPinned) setApMpInfoOpen(false); }}
                        style={{
                          position: 'fixed',
                          top: apMpInfoCoords.top,
                          right: apMpInfoCoords.right,
                          zIndex: 10000,
                          width: '320px',
                          background: 'rgba(7, 10, 18, 0.98)',
                          border: '1px solid var(--c-gold)',
                          borderRadius: '8px',
                          padding: '14px 16px',
                          boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
                          fontSize: '0.78rem',
                          color: 'var(--c-text)',
                          textAlign: 'left',
                          cursor: 'default',
                          animation: 'fadeIn 0.15s ease-out',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <strong style={{ color: 'var(--c-gold)', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.75rem' }}>
                            ⚡ AP / MP — How They Work
                          </strong>
                          {apMpInfoPinned && (
                            <button
                              onClick={() => { setApMpInfoPinned(false); setApMpInfoOpen(false); }}
                              style={{ background: 'none', border: 'none', color: 'var(--c-text-muted)', cursor: 'pointer', fontSize: '0.85rem', padding: 0 }}
                              title="Close"
                            >✕</button>
                          )}
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <div style={{ color: '#fbbf24', fontWeight: 'bold', marginBottom: '2px' }}>⚡ Action Points (AP) — {computedStats.ap}</div>
                          <div style={{ color: 'var(--c-text-muted)', lineHeight: '1.4' }}>
                            Every point of AP above the base of <strong style={{ color: '#fff' }}>6</strong> gives a <strong style={{ color: 'var(--c-green)' }}>+15%</strong> chance to cast a <strong style={{ color: '#fff' }}>free second spell</strong> on the same turn (a "double-cast").
                          </div>
                          <div style={{ marginTop: '4px', color: extraAp > 0 ? 'var(--c-green)' : 'var(--c-text-muted)' }}>
                            You have <strong>+{extraAp} AP</strong> over base → <strong>{doubleCastPct}% double-cast chance</strong>.
                          </div>
                        </div>

                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '10px' }}>
                          <div style={{ color: '#60a5fa', fontWeight: 'bold', marginBottom: '2px' }}>👟 Movement Points (MP) — {computedStats.mp}</div>
                          <div style={{ color: 'var(--c-text-muted)', lineHeight: '1.4' }}>
                            Each point of MP gives a <strong style={{ color: 'var(--c-green)' }}>+5%</strong> chance to <strong style={{ color: '#fff' }}>fully dodge</strong> an incoming attack (no damage taken), and a <strong style={{ color: 'var(--c-green)' }}>+10%</strong> bonus to <strong style={{ color: '#fff' }}>prospecting</strong> (better loot rolls).
                          </div>
                          <div style={{ marginTop: '4px', color: computedStats.mp > 0 ? 'var(--c-green)' : 'var(--c-text-muted)' }}>
                            With {computedStats.mp} MP → <strong>{dodgePct}% dodge</strong> and <strong>+{computedStats.mp * 10}%</strong> prospecting.
                          </div>
                        </div>

                        <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed rgba(255,255,255,0.05)', fontSize: '0.7rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>
                          Stack AP rings/belts for raw DPS, stack MP boots for survival + drop rate.
                        </div>
                      </div>
                    );
                  })(), document.body)}
                </div>

                <div
                  className="header-stat-box stat-points"
                  onClick={() => setActiveTab('shop')}
                  style={{ cursor: 'pointer' }}
                  title="Open Stats page"
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveTab('shop'); } }}
                >
                  <span className="header-stat-icon">🎖️</span>
                  <div className="header-stat-info">
                    <span className="header-stat-label">Stats</span>
                    <span className="header-stat-value">{statPoints} Pts</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Status Info Bar */}
            <div className="header-bottom-bar">
              <div className="header-pills-row">
                <div className="header-info-pill">
                  <span>⏳ Daily Reset:</span>
                  <ResetCountdown />
                </div>

                <div className="header-info-pill" title="Current Active Gathering Target">
                  <span>🌾 Gather:</span>
                  <span style={{ color: activeGatherId ? '#fbbf24' : 'var(--c-text-muted)', fontWeight: 'bold' }}>
                    {(() => {
                      const resource = activeGatherId ? GATHER_RESOURCES.find(r => r.id === activeGatherId) : null;
                      return resource ? `${resource.emoji} ${resource.name.replace('Golden ', '').replace('Ash ', '')}` : 'Paused';
                    })()}
                  </span>
                </div>

                <div className="header-info-pill" title="Current Active Adventure Target">
                  <span>⚔️ Adventure:</span>
                  <span style={{
                    fontWeight: 'bold',
                    color: isRecovering ? 'var(--c-red)' : adventurePaused ? 'var(--c-text-muted)' : '#10b981'
                  }}>
                    {isRecovering ? '💀 Recovery' : adventurePaused ? 'Paused' : (activeMonster ? activeMonster.name.replace('Astrub ', '').replace('Wild ', '') : (MONSTERS[selectedZone]?.name.replace('Astrub ', '').replace('Wild ', '') || 'Monster'))}
                  </span>
                </div>

                {(() => {
                  const claimAvailable = isDailyLoginAvailable(loginStreakState);
                  return (
                    <button
                      onClick={() => {
                        saveGame();
                        setLoginStreakOpen(true);
                      }}
                      className="header-info-pill"
                      style={{
                        background: claimAvailable ? 'rgba(251, 191, 36, 0.12)' : 'rgba(0, 0, 0, 0.25)',
                        border: `1px solid ${claimAvailable ? '#fbbf24' : 'rgba(255, 255, 255, 0.04)'}`,
                        color: claimAvailable ? '#fbbf24' : '#cbd5e1',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontWeight: 'bold'
                      }}
                      title={claimAvailable ? "Today's daily reward is ready!" : 'Daily login streak'}
                    >
                      🎁 Daily
                      {loginStreakState && <span>({loginStreakState.streak}/7)</span>}
                      {claimAvailable && (
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fbbf24', display: 'inline-block' }} />
                      )}
                    </button>
                  );
                })()}
              </div>

              <button
                className="switch-char-btn"
                onClick={async () => {
                  await saveGame();
                  setScreen('creation');
                  resetAllCharacterStates();
                }}
              >
                🔄 Switch Character
              </button>
            </div>
          </div>

          {/* Main Grid: Sidebar & Body */}
          <div className="game-layout-grid">

            {/* Sidebar Navigation */}
            <div className="glass-panel sidebar-premium-container" style={{ padding: '14px', height: 'fit-content', position: 'relative' }}>

              {/* Mobile Navigation Dropdown */}
              <div className="mobile-nav-container">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="mobile-nav-trigger"
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {activeTab === 'adventure' && '⚔️ Adventure'}
                    {activeTab === 'gathering' && '🌾 Farming'}
                    {activeTab === 'crafting' && '🔨 Crafting'}
                    {activeTab === 'quests' && '📜 Quests'}
                    {activeTab === 'shop' && '📊 Stats'}
                    {activeTab === 'inventory' && '🎒 Inventory'}
                    {activeTab === 'spells' && '⚡ Spells'}
                    {activeTab === 'pets' && '🐾 Pets'}
                    {activeTab === 'mastery' && '👑 Mastery'}
                    {activeTab === 'achievements' && '⭐ Succès'}
                    {activeTab === 'anomaly' && '🌌 Zaap Anomaly'}
                    {activeTab === 'social' && '🏆 Social & Rank'}
                    {activeTab === 'colosseum' && '🏟️ Colosseum'}
                    {activeTab === 'encyclopedia' && '📖 Encyclopedia'}
                  </span>
                  <span>{isMobileMenuOpen ? '▴' : '▾'}</span>
                </button>

                {isMobileMenuOpen && (
                  <div className="mobile-nav-dropdown">
                    <button onClick={() => { handleTabChange('adventure'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'adventure' ? 'active' : ''}`}>⚔️ Adventure</button>
                    <button onClick={() => { handleTabChange('gathering'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'gathering' ? 'active' : ''}`}>🌾 Farming</button>
                    <button onClick={() => { handleTabChange('crafting'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'crafting' ? 'active' : ''}`}>🔨 Crafting</button>
                    <button onClick={() => { handleTabChange('quests'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'quests' ? 'active' : ''}`}>📜 Quests</button>
                    <button onClick={() => { handleTabChange('shop'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'shop' ? 'active' : ''}`}>📊 Stats</button>
                    <button onClick={() => { handleTabChange('inventory'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'inventory' ? 'active' : ''}`}>🎒 Inventory</button>
                    <button onClick={() => { handleTabChange('spells'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'spells' ? 'active' : ''}`}>⚡ Spells</button>
                    <button onClick={() => { handleTabChange('pets'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'pets' ? 'active' : ''}`}>🐾 Pets</button>
                    <button onClick={() => { handleTabChange('mastery'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'mastery' ? 'active' : ''}`}>👑 Mastery</button>
                    <button onClick={() => { handleTabChange('achievements'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'achievements' ? 'active' : ''}`}>⭐ Succès</button>
                    <button onClick={() => { handleTabChange('anomaly'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'anomaly' ? 'active' : ''}`}>🌌 Zaap Anomaly</button>
                    <button onClick={() => { handleTabChange('social'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'social' ? 'active' : ''}`}>🏆 Social & Rank</button>
                    <button onClick={() => { handleTabChange('colosseum'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'colosseum' ? 'active' : ''}`}>🏟️ Colosseum</button>
                    <button onClick={() => { handleTabChange('encyclopedia'); setIsMobileMenuOpen(false); }} className={`mobile-nav-opt ${activeTab === 'encyclopedia' ? 'active' : ''}`}>📖 Encyclopedia</button>
                  </div>
                )}
              </div>

              <div className="sidebar-nav">
                <div className="sidebar-category-header">Activities</div>

                <button className={`sidebar-nav-btn ${activeTab === 'adventure' ? 'active' : ''}`} onClick={() => handleTabChange('adventure')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Swords size={16} />
                    <span>Adventure ⚔️</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'gathering' ? 'active' : ''}`} onClick={() => handleTabChange('gathering')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} />
                    <span>Farming 🌾</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'crafting' ? 'active' : ''}`} onClick={() => handleTabChange('crafting')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Hammer size={16} />
                    <span>Crafting 🔨</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'quests' ? 'active' : ''}`} onClick={() => handleTabChange('quests')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={16} />
                    <span>Quests 📜</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'encyclopedia' ? 'active' : ''}`} onClick={() => handleTabChange('encyclopedia')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={16} />
                    <span>Encyclopedia 📖</span>
                  </div>
                </button>

                <div className="sidebar-category-header">Hero</div>

                <button className={`sidebar-nav-btn ${activeTab === 'shop' ? 'active' : ''}`} onClick={() => handleTabChange('shop')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShoppingBag size={16} />
                    <span>Stats 📊</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => handleTabChange('inventory')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Backpack size={16} />
                    <span>Inventory 🎒</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'spells' ? 'active' : ''}`} onClick={() => handleTabChange('spells')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={16} />
                    <span>Spells ⚡</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'pets' ? 'active' : ''}`} onClick={() => handleTabChange('pets')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <User size={16} />
                    <span>Pets 🐾</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'mastery' ? 'active' : ''}`} onClick={() => handleTabChange('mastery')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={16} />
                    <span>Mastery 👑</span>
                  </div>
                </button>

                <div className="sidebar-category-header">Progression</div>

                <button className={`sidebar-nav-btn ${activeTab === 'achievements' ? 'active' : ''}`} onClick={() => handleTabChange('achievements')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Award size={16} />
                    <span>Succès ⭐</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'anomaly' ? 'active' : ''}`} onClick={() => handleTabChange('anomaly')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} />
                    <span>Zaap Anomaly 🌌</span>
                  </div>
                </button>

                <div className="sidebar-category-header">Multiplayer</div>

                <button className={`sidebar-nav-btn ${activeTab === 'social' ? 'active' : ''}`} onClick={() => handleTabChange('social')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Award size={16} />
                    <span>Social & Rank 🏆</span>
                  </div>
                </button>

                <button className={`sidebar-nav-btn ${activeTab === 'colosseum' ? 'active' : ''}`} onClick={() => handleTabChange('colosseum')}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Swords size={16} />
                    <span>Colosseum 🏟️</span>
                  </div>
                </button>
              </div>

            </div>

            {/* Main Tab Panel Display */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', minWidth: 0 }}>
              {(activeMonster || (!adventurePaused && !isRecovering && characterCreated)) && activeTab !== 'adventure' && (
                <div className="glass-panel combat-mini-monitor" style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  padding: '10px 18px',
                  background: 'rgba(26, 26, 26, 0.85)',
                  border: '1px solid rgba(251, 191, 36, 0.25)',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.35)',
                  backdropFilter: 'blur(8px)',
                  flexWrap: 'wrap',
                  width: '100%',
                }}>
                  {/* Left Column: Combat type & enemy details */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.2rem' }}>
                      {(activeMonster || activeDungeonId) ? (activeDungeonId ? '🏟️' : '⚔️') : '⚔️'}
                    </span>
                    <div>
                      <div style={{ fontSize: '0.62rem', color: 'var(--c-gold)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {activeDungeonId ? 'Dungeon Run' : 'Combat Active'}
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#f8fafc' }}>
                        {activeMonster ? activeMonster.name : 'Searching...'} <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{activeMonster ? `Lvl ${activeMonster.level}` : ''}</span>
                      </div>
                    </div>
                  </div>

                  {/* Turn Loading Bar */}
                  <div style={{ flex: '1 1 120px', minWidth: '100px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', marginBottom: '4px', color: 'var(--c-text-muted)', fontWeight: 'bold' }}>
                      <span>TURN PROGRESS</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div id="combat-progress-bar-mini" style={{ height: '100%', width: `0%`, background: 'var(--c-gold)', transition: 'width 0.1s linear' }} />
                    </div>
                  </div>

                  {/* Hero HP */}
                  <div style={{ minWidth: '120px', flex: '0 1 140px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginBottom: '4px', fontWeight: 'bold' }}>
                      <span style={{ color: '#f87171' }}>❤️ Hero</span>
                      <span style={{ color: '#f8fafc' }}>{currentHp} / {computedStats.maxHp}</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(0,0,0,0.3)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.max(0, Math.min(100, (currentHp / Math.max(1, computedStats.maxHp)) * 100))}%`, background: 'var(--c-red)', transition: 'width 0.2s ease' }} />
                    </div>
                  </div>

                  {/* Enemy HP */}
                  <div style={{ minWidth: '120px', flex: '0 1 140px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginBottom: '4px', fontWeight: 'bold' }}>
                      <span style={{ color: activeMonster?.color || 'var(--c-gold)' }}>👿 Enemy</span>
                      <span style={{ color: '#f8fafc' }}>{activeMonster ? `${activeMonster.hp} / ${activeMonster.maxHp}` : '- / -'}</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(0,0,0,0.3)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${activeMonster ? Math.max(0, Math.min(100, (activeMonster.hp / Math.max(1, activeMonster.maxHp)) * 100)) : 0}%`, background: 'var(--c-red)', transition: 'width 0.2s ease' }} />
                    </div>
                  </div>

                  {/* Action Button: Jump to fight page */}
                  <button
                    onClick={() => handleTabChange('adventure')}
                    className="premium-btn-gold"
                    style={{
                      padding: '6px 12px',
                      fontSize: '0.68rem',
                      height: 'fit-content',
                      textTransform: 'uppercase',
                      fontWeight: 'bold',
                      margin: 0,
                      boxShadow: 'none',
                    }}
                  >
                    👁️ View Fight
                  </button>
                </div>
              )}
              <div className="glass-panel tab-display-panel" style={{ minHeight: '420px' }}>

              {/* TAB 1: ADVENTURE (FIGHT ARENA) */}
              {activeTab === 'adventure' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Mode Toggle Switch */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                    <div style={{
                      display: 'inline-flex',
                      background: 'rgba(0, 0, 0, 0.4)',
                      padding: '4px',
                      borderRadius: '10px',
                      border: '1px solid var(--c-border)'
                    }}>
                      <button
                        onClick={() => {
                          setExploreModeActive(false);
                        }}
                        style={{
                          padding: '6px 16px',
                          borderRadius: '8px',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          fontSize: '0.8rem',
                          background: !exploreModeActive ? 'var(--c-gold)' : 'transparent',
                          color: !exploreModeActive ? '#000' : 'var(--c-text-muted)',
                          transition: 'all 0.2s'
                        }}
                      >
                        📋 List Mode
                      </button>
                      <button
                        onClick={() => {
                          setExploreModeActive(true);
                          setActiveMonster(null);
                          activeMonsterRef.current = null;
                        }}
                        style={{
                          padding: '6px 16px',
                          borderRadius: '8px',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          fontSize: '0.8rem',
                          background: exploreModeActive ? 'var(--c-gold)' : 'transparent',
                          color: exploreModeActive ? '#000' : 'var(--c-text-muted)',
                          transition: 'all 0.2s'
                        }}
                      >
                        🗺️ Explore Mode
                      </button>
                    </div>
                  </div>

                  {exploreModeActive && (
                    <div style={{ display: activeMonster === null ? 'block' : 'none', width: '100%' }}>
                      <ExploreTab
                        charClass={selectedClassId}
                        charLevel={level}
                        selectedZone={selectedZone}
                        activeMonster={activeMonster}
                        isRecovering={isRecovering}
                        addLog={addLog}
                        gainGold={(g: number) => setGold(prev => prev + g)}
                        gainResource={(resId: string, qty: number) => setInventory(prev => ({ ...prev, [resId]: (prev[resId] || 0) + qty }))}
                        addEquipmentLoot={addEquipmentLoot}
                        startExploreCombat={startExploreCombat}
                        gainProfessionXp={gainMasteryXp}
                        addSpellShards={(qty: number) => setSpellShards(prev => prev + qty)}
                        currentHp={currentHp}
                        maxHp={computedStats.maxHp}
                        inventory={inventory}
                        handleUseFood={handleUseFood}
                        setCurrentHp={setCurrentHp}
                        enterDungeon={enterDungeonFromExplore}
                        foodCooldownRemainingMs={breadCooldownRemainingMs}
                        foodUsesThisCombat={foodUsesThisCombat}
                        maxFoodPerFight={MAX_FOOD_PER_FIGHT}
                        onExitExploreMode={() => setExploreModeActive(false)}
                      />
                    </div>
                  )}

                  {(!exploreModeActive || activeMonster !== null) && (
                    <>

                  {(() => {
                    const featured = getDailyFeaturedMonster();
                    const weeklyMini = getWeeklyFeaturedMiniBoss();
                    const weeklyBase = MONSTERS.find(m => m.type === weeklyMini.baseMonsterType);
                    const streakBonusPct = Math.min(50, combatKillStreak * 2);
                    let weeklyKills = 0;
                    try {
                      const weekKey = getCurrentWeekKey();
                      const storageKey = `astrubian_weekly_mini_kills_${activeCharId || 'default'}_${weekKey}`;
                      weeklyKills = parseInt(localStorage.getItem(storageKey) || '0', 10) || 0;
                    } catch { /* ignore */ }
                    const tournamentChallenge = getCurrentTournamentChallenge();
                    const tournamentWeek = getCurrentTournamentWeekKey();
                    const tournamentCharId = activeCharId || 'default';
                    const tournamentScore = loadTournamentScore(tournamentCharId, tournamentWeek);
                    const tournamentReward = computeTournamentReward(tournamentChallenge, tournamentScore);
                    const tournamentClaimed = isRewardClaimed(tournamentCharId, tournamentWeek);

                    const visibleEvents = [
                      {
                        id: 'monster', active: !hideMonsterOfDay, node: (
                          <div key="monster" className="event-card-premium yellow-glow">
                            <button
                              className="event-card-close-btn"
                              onClick={() => setHideMonsterOfDay(true)}
                              title="Minimize banner"
                            >
                              ✕
                            </button>
                            <div className="event-card-icon-container">
                              {featured.avatar}
                            </div>
                            <span className="event-card-label">Monster of the Day</span>
                            <h4 className="event-card-title">{featured.name.replace(' (Boss)', '')}</h4>
                            <span className="event-card-subtitle" style={{ color: 'var(--c-gold)' }}>
                              +30% XP, +15% Gold
                            </span>
                            {combatKillStreak > 0 && (
                              <div style={{ fontSize: '0.62rem', color: '#f87171', marginTop: '6px', fontWeight: 'bold' }}>
                                🔥 Streak: x{combatKillStreak} (+{streakBonusPct}%)
                              </div>
                            )}
                          </div>
                        )
                      },

                      {
                        id: 'mood', active: !hideMoodEvent, node: (() => {
                          const moodVal = getActiveWorldEvent();
                          const mods = moodVal.modifiers || {};
                          const bonuses = [
                            mods.combatXpBonus ? `+${Math.round(mods.combatXpBonus * 100)}% Combat XP` : null,
                            mods.combatDropBonus ? `+${Math.round(mods.combatDropBonus * 100)}% Drops` : null,
                            mods.gatheringXpBonus ? `+${Math.round(mods.gatheringXpBonus * 100)}% Gather XP` : null,
                            mods.gatheringSpeedBonus ? `+${Math.round(mods.gatheringSpeedBonus * 100)}% Gather Speed` : null,
                            mods.kamasBonus ? `+${Math.round(mods.kamasBonus * 100)}% Gold` : null,
                            mods.dailyOrderBonus ? `+${Math.round(mods.dailyOrderBonus * 100)}% Orders` : null,
                            mods.breadHealBonus ? `+${Math.round(mods.breadHealBonus * 100)}% Bread Heal` : null,
                          ].filter(Boolean).join(' · ');
                          return (
                            <div key="mood" className="event-card-premium orange-glow">
                              <button
                                className="event-card-close-btn"
                                onClick={() => setHideMoodEvent(true)}
                                title="Minimize banner"
                              >
                                ✕
                              </button>
                              <div className="event-card-icon-container">
                                {moodVal.emoji || '🎭'}
                              </div>
                              <span className="event-card-label">World Mood Event</span>
                              <h4 className="event-card-title">{moodVal.name}</h4>
                              <span className="event-card-subtitle" style={{ color: '#f97316' }}>
                                {bonuses || 'Standard Conditions'}
                              </span>
                            </div>
                          );
                        })()
                      }
                    ].filter(e => e.active && e.node);

                    const hasMinimized = hideMonsterOfDay || hideMoodEvent;

                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {/* Minimized Banners Restoration Bar */}
                        {hasMinimized && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', padding: '6px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px dashed rgba(255,255,255,0.08)' }}>
                            <span style={{ fontSize: '0.68rem', color: 'var(--c-text-muted)', fontWeight: 'bold' }}>Minimized Events:</span>
                            {hideMonsterOfDay && (
                              <button
                                onClick={() => setHideMonsterOfDay(false)}
                                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '3px 8px', borderRadius: '4px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', color: 'var(--c-gold)', fontSize: '0.65rem', fontWeight: 'bold', cursor: 'pointer' }}
                              >
                                ➕ Monster of the Day
                              </button>
                            )}
                            {hideMoodEvent && (
                              <button
                                onClick={() => setHideMoodEvent(false)}
                                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '3px 8px', borderRadius: '4px', background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.25)', color: '#f97316', fontSize: '0.65rem', fontWeight: 'bold', cursor: 'pointer' }}
                              >
                                ➕ World Mood Event
                              </button>
                            )}
                          </div>
                        )}

                        {/* Event Carousel Row */}
                        {visibleEvents.length > 0 && (
                          <div className="event-carousel-row" style={{ gridTemplateColumns: `repeat(${visibleEvents.length}, 1fr)` }}>
                            {visibleEvents.map(e => e.node)}
                          </div>
                        )}
                        {/* Active Challenge Detail Bar */}
                        {activeChallenge && (
                          <div className="quick-heal-container-new" style={{
                            background: 'rgba(34, 211, 238, 0.05)',
                            border: '1px solid rgba(34, 211, 238, 0.2)',
                            padding: '10px 16px',
                            borderRadius: '10px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '1rem' }}>💎</span>
                              <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Challenger {activeChallenge.name} Active
                              </span>
                            </div>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                              {activeChallenge.description} (+{activeChallenge.bonus * 100}% rewards)
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Active Dungeon Info Banner */}
                  {activeDungeonId && (() => {
                    const dungeon = DUNGEONS.find(d => d.id === activeDungeonId);
                    if (!dungeon) return null;
                    const totalStages = dungeon.stages.length;
                    return (
                      <div className="glass-panel" style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 16px',
                        background: 'rgba(251, 191, 36, 0.08)',
                        border: '1px solid rgba(251, 191, 36, 0.3)',
                        borderRadius: '10px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.25)',
                        gap: '12px',
                        flexDirection: 'row',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '1.3rem' }}>🏟️</span>
                          <div>
                            <div style={{ fontSize: '0.62rem', color: 'var(--c-gold)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                              Dungeon Run Active
                            </div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#fff' }}>
                              {dungeon.name}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                            Stage {dungeonStage + 1} / {totalStages}
                          </span>
                          <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{
                              height: '100%',
                              width: `${((dungeonStage + 1) / totalStages) * 100}%`,
                              background: 'var(--c-gold)',
                              boxShadow: '0 0 6px var(--c-gold)',
                              transition: 'width 0.3s ease'
                            }} />
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Active Fight Arena Container */}
                  <div
                    className={`fight-arena-new ${playerHitShake || monsterHitShake ? 'shake' : ''} ${monsterFlashDamage ? 'flash-damage' : ''} ${playerFlashDamage ? 'flash-damage' : ''} ${playerFlashHeal ? 'flash-heal' : ''}`}
                  >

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
                    <div className="arena-entity-card">
                      <div className="arena-entity-image-box">
                        <img src={classTemplate.img} alt={charName} className="arena-entity-image" />
                      </div>
                      <h3 className="arena-entity-name">{charName}</h3>
                      <div className="arena-entity-desc" style={{ color: classTemplate.color }}>Lvl {level} {classTemplate.name}</div>

                      <div className="arena-entity-hp-row">
                        <span>HP:</span>
                        <span className="arena-entity-hp-val">{currentHp} / {computedStats.maxHp}</span>
                      </div>
                      <div className="arena-progress-container">
                        <div className="arena-progress-fill-hp" style={{ width: `${(currentHp / computedStats.maxHp) * 100}%` }} />
                      </div>
                    </div>

                    {/* Middle: Turn Progress & VS icon */}
                    <div className="arena-vs-panel">
                      {isRecovering ? (
                        <div style={{ width: '120px', textAlign: 'center' }}>
                          <Skull size={32} color="var(--c-red)" style={{ margin: '0 auto 8px auto', display: 'block' }} />
                          <div style={{ fontSize: '0.75rem', color: 'var(--c-red)', fontWeight: 'bold' }}>RECOVERING</div>
                          <div className="arena-progress-container" style={{ marginTop: '8px' }}>
                            <div id="recovery-progress-bar" className="arena-progress-fill-hp" style={{ width: `${recoveryProgressRef.current}%`, background: 'var(--c-red)', boxShadow: '0 0 6px rgba(239, 68, 68, 0.35)' }} />
                          </div>
                        </div>
                      ) : (
                        <div style={{ width: '120px', textAlign: 'center' }}>
                          <div className="arena-vs-icon-box" style={{ margin: '0 auto 8px auto' }}>
                            <Swords size={20} color="var(--c-gold)" />
                          </div>

                          <div className="arena-control-row" style={{ justifyContent: 'center' }}>
                            <button
                              onClick={() => setAdventurePaused(!adventurePaused)}
                              className="arena-play-pause-btn"
                            >
                              {adventurePaused ? <Play size={16} color="var(--c-green)" /> : <Pause size={16} color="var(--c-gold)" />}
                            </button>
                            <select
                              value={autoPauseHpThreshold}
                              onChange={(e) => setAutoPauseHpThreshold(Number(e.target.value))}
                              title="Auto-pause adventure when HP drops below this fraction of your max HP."
                              className="arena-pause-select"
                            >
                              <option value={0}>🛡️ Off</option>
                              <option value={0.15}>🛡️ 15%</option>
                              <option value={0.25}>🛡️ 25%</option>
                              <option value={0.4}>🛡️ 40%</option>
                              <option value={0.6}>🛡️ 60%</option>
                            </select>
                          </div>

                          <div className="arena-progress-container">
                            <div id="combat-progress-bar" className="arena-progress-fill-combat" style={{ width: `${combatProgressRef.current}%` }} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right side: Monster Card */}
                    {activeMonster ? (
                      <div className="arena-entity-card">
                        <div className="arena-entity-image-box">
                          {activeMonster.img && (activeMonster.img.startsWith('/') || activeMonster.img.includes('data:') || activeMonster.img.includes('blob:') || activeMonster.img.includes('static') || activeMonster.img.includes('assets/')) ? (
                            <img
                              src={activeMonster.img}
                              alt={activeMonster.name}
                              className="arena-entity-image"
                              style={{
                                transform: 'scaleX(-1)', // Monster facing player
                                mixBlendMode: ['blop', 'kaniger', 'kokoko', 'moon', 'grozilla', 'kralove', 'soft_oak', 'kimbo'].includes(activeMonster.type) ? 'screen' : 'normal'
                              }}
                            />
                          ) : (
                            <span className="arena-entity-emoji">{activeMonster.img || '👾'}</span>
                          )}
                        </div>
                        <h3 className="arena-entity-name" style={{ color: activeMonster.isArchmonster ? '#fbbf24' : activeMonster.color, textShadow: activeMonster.isArchmonster ? '0 0 10px rgba(251, 191, 36, 0.4)' : undefined }}>
                          {activeMonster.isArchmonster ? '👑 ' : ''}{activeMonster.name}
                        </h3>
                        <div className="arena-entity-desc">Lvl {activeMonster.level} Monster</div>

                        <div className="arena-entity-hp-row">
                          <span>HP:</span>
                          <span className="arena-entity-hp-val">{activeMonster.hp} / {activeMonster.maxHp}</span>
                        </div>
                        <div className="arena-progress-container">
                          <div className="arena-progress-fill-hp" style={{ width: `${(activeMonster.hp / activeMonster.maxHp) * 100}%`, background: 'var(--c-red)', boxShadow: '0 0 6px rgba(239, 68, 68, 0.35)' }} />
                        </div>
                      </div>
                    ) : (
                      <div style={{ width: '220px', textAlign: 'center', color: 'var(--c-text-muted)', fontSize: '0.8rem', zIndex: 10 }}>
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

                    if (foods.length === 0) {
                      return (
                        <div className="quick-heal-container-new">
                          <span className="quick-heal-label">
                            ⚡ Quick Heal:
                          </span>
                          <button
                            onClick={() => {
                              handleTabChange('crafting');
                              setCraftingSubTab('consumables');
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              background: 'rgba(245, 158, 11, 0.1)',
                              border: '1px solid rgba(245, 158, 11, 0.3)',
                              color: 'var(--c-gold)',
                              borderRadius: '6px',
                              fontSize: '0.72rem',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            <span>🔨</span>
                            <span>No Food! Craft Consumables</span>
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div className="quick-heal-container-new">
                        <span className="quick-heal-label">
                          ⚡ Quick Heal:
                        </span>
                        <div className="quick-heal-pills">
                          {foods.map(food => {
                            const count = inventory[food.id] || 0;
                            const inCombat = activeMonster !== null;
                            const isCooling = inCombat && breadCooldownRemainingMs > 0;
                            const isCapReached = inCombat && foodUsesThisCombat >= MAX_FOOD_PER_FIGHT;
                            const isStew = food.id === 'prespic_bristle_stew';
                            const fullHpBlock = !isStew && currentHp >= computedStats.maxHp;
                            const isDisabled = isCooling || isCapReached || fullHpBlock;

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
                                  background: isCooling ? 'rgba(255,255,255,0.03)' : fullHpBlock ? 'rgba(0,0,0,0.2)' : isStew ? 'rgba(168, 85, 247, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                  border: isCooling ? '1px solid rgba(255,255,255,0.04)' : fullHpBlock ? '1px solid var(--c-border)' : isStew ? '1px solid rgba(168, 85, 247, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
                                  color: isCooling ? 'var(--c-text-muted)' : fullHpBlock ? 'var(--c-text-muted)' : isStew ? '#c084fc' : '#4ade80',
                                  borderRadius: '6px',
                                  fontSize: '0.72rem',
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
                                  background: 'rgba(0,0,0,0.35)',
                                  padding: '1px 5px',
                                  borderRadius: '4px',
                                  fontSize: '0.62rem',
                                  color: 'var(--c-text-muted)',
                                  fontWeight: 'normal'
                                }}>
                                  x{count}
                                </span>
                                {isCooling && (
                                  <span style={{ fontSize: '0.62rem', color: 'var(--c-gold)', marginLeft: '2px' }}>
                                    ({Math.ceil(breadCooldownRemainingMs / 1000)}s)
                                  </span>
                                )}
                                {!isCooling && isCapReached && (
                                  <span style={{ fontSize: '0.62rem', color: '#f87171', marginLeft: '2px' }}>
                                    (max {MAX_FOOD_PER_FIGHT})
                                  </span>
                                )}
                                {!isCooling && !isCapReached && inCombat && (
                                  <span style={{ fontSize: '0.6rem', color: 'var(--c-text-muted)', marginLeft: '2px' }}>
                                    ({foodUsesThisCombat}/{MAX_FOOD_PER_FIGHT})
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
                  <div className="combat-console-premium">
                    <div className="console-header" onClick={() => setHideCombatLogs(!hideCombatLogs)}>
                      <h4 className="console-title">Adventure Combat Console</h4>
                      <button className="console-caret-btn">
                        {hideCombatLogs ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                      </button>
                    </div>
                    {!hideCombatLogs && (
                      <div className="console-logs-container">
                        {combatLogs.length > 0 ? (
                          combatLogs.map((logObj, idx) => {
                            const logText = typeof logObj === 'string' ? logObj : logObj.text;
                            let logColor = typeof logObj === 'object' && logObj.color ? logObj.color : '#94a3b8';
                            if (typeof logObj === 'string') {
                              if (logObj.includes('Defeated') || logObj.includes('Looted:')) {
                                logColor = 'var(--c-green)';
                              } else if (logObj.includes('hits') || logObj.includes('damage') || logObj.includes('critically hit')) {
                                logColor = 'var(--c-red)';
                              } else if (logObj.includes('LEVEL UP')) {
                                logColor = '#a855f7';
                              }
                            }
                            return (
                              <div key={idx} style={{ color: logColor }}>
                                {logText}
                              </div>
                            );
                          })
                        ) : (
                          <div style={{ color: 'var(--c-text-muted)' }}>Adventure logs will show up here. Auto-combat triggers automatically.</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Monster Search & Filter Controls */}
                  {!exploreModeActive && (
                    <>
                      <div className="glass-panel" style={{
                    padding: '12px 16px',
                    display: 'flex',
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    background: 'rgba(0,0,0,0.2)',
                    border: '1px solid var(--c-border)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '240px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>🔍 Search:</span>
                      <input
                        type="text"
                        placeholder="Search monsters by name or level..."
                        value={combatMonsterSearch}
                        onChange={(e) => setCombatMonsterSearch(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '6px 12px',
                          background: '#18181b',
                          border: '1px solid #3f3f46',
                          borderRadius: '6px',
                          color: '#fff',
                          fontSize: '0.85rem'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--c-gold)', fontWeight: 'bold' }}>🎯 Level Filter:</span>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {[
                          { id: 'all', name: 'All' },
                          { id: 'early', name: '1-20' },
                          { id: 'mid', name: '21-50' },
                          { id: 'late', name: '51-80' },
                          { id: 'endgame', name: '81+' }
                        ].map(f => (
                          <button
                            key={f.id}
                            onClick={() => setCombatMonsterFilter(f.id as any)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '4px',
                              border: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              background: combatMonsterFilter === f.id ? 'var(--c-gold)' : 'rgba(255, 255, 255, 0.05)',
                              color: combatMonsterFilter === f.id ? '#000' : '#cbd5e1',
                              transition: 'all 0.2s'
                            }}
                          >
                            {f.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Zone Selector Bar */}
                  <div className="monster-explorer-layout">
                    {/* Left Pane: Monster Cards Grid */}
                    <div className="monster-list-column">
                      <div className="monster-grid-new">
                        {(() => {
                          const filteredAndSortedMobs = [...MONSTERS]
                            .filter(mob => mob.type !== 'alpha_prespic')
                            .sort((a, b) => a.level - b.level)
                            .filter(mob => {
                              if (!combatMonsterSearch) return true;
                              const query = combatMonsterSearch.toLowerCase();
                              return mob.name.toLowerCase().includes(query) || String(mob.level).includes(query);
                            })
                            .filter(mob => {
                              if (combatMonsterFilter === 'all') return true;
                              if (combatMonsterFilter === 'early') return mob.level <= 20;
                              if (combatMonsterFilter === 'mid') return mob.level > 20 && mob.level <= 50;
                              if (combatMonsterFilter === 'late') return mob.level > 50 && mob.level <= 80;
                              if (combatMonsterFilter === 'endgame') return mob.level > 80;
                              return true;
                            });

                          if (filteredAndSortedMobs.length === 0) {
                            return (
                              <div style={{ gridColumn: '1 / -1', padding: '40px', color: 'var(--c-text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>
                                No monsters match your search or filter.
                              </div>
                            );
                          }

                          return filteredAndSortedMobs.map((mob) => {
                            const zoneIdx = MONSTERS.indexOf(mob);
                            const featured = getDailyFeaturedMonster();
                            const isFeatured = mob.type === featured.type;
                            const isSelected = selectedZone === zoneIdx;
                            const tooltip = `${mob.name}\nLevel: ${mob.level}${isFeatured ? '\n⭐ Monster of the Day (+30% XP, +15% Gold)' : ''}\n\nPotential Drops:\n` + mob.drops.map((d: any) => {
                              const activeChance = d.chance * dropChanceMultiplier;
                              return `- ${formatItemName(d.item)} ${formatDropQty(d.qty)}: ${formatDropChance(activeChance, d.item)}`;
                            }).join('\n');

                            return (
                              <div
                                key={mob.type}
                                onClick={() => handleZoneSelect(zoneIdx)}
                                title={tooltip}
                                className={`monster-card-new ${isSelected ? 'selected' : ''}`}
                                style={{
                                  border: isSelected ? '2px solid #3b82f6' : isFeatured ? '1px solid rgba(251, 191, 36, 0.5)' : undefined
                                }}
                              >
                                <div className="monster-card-header-new">
                                  <div className="monster-card-info-new">
                                    <span className="monster-card-avatar-new">{mob.avatar}</span>
                                    <h4 className="monster-card-title-new">{mob.name.replace(' (Boss)', '')}</h4>
                                  </div>
                                  <span className="monster-card-level-new">Lvl {mob.level}+</span>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* ===== DROPS DETAIL OVERLAY ===== */}
                    {dropsModalMobIdx !== null && (() => {
                      const modalMob = MONSTERS[dropsModalMobIdx];
                      if (!modalMob) return null;
                      return (
                        <div
                          onClick={() => setDropsModalMobIdx(null)}
                          style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0,0,0,0.75)',
                            zIndex: 9999,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px'
                          }}
                        >
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="glass-panel"
                            style={{
                              width: '100%',
                              maxWidth: '480px',
                              maxHeight: '85vh',
                              display: 'flex',
                              flexDirection: 'column',
                              padding: '20px',
                              gap: '14px',
                              border: '1px solid rgba(59, 130, 246, 0.4)',
                              borderRadius: '12px'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '1.6rem' }}>{modalMob.avatar}</span>
                                <div>
                                  <h3 style={{ margin: 0, fontSize: '1rem', color: modalMob.color || '#fff', fontWeight: 'bold' }}>
                                    {modalMob.name.replace(' (Boss)', '')}
                                  </h3>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                                    Lvl {modalMob.level}+ · {modalMob.drops.length} possible drops
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => setDropsModalMobIdx(null)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  background: 'rgba(255,255,255,0.05)',
                                  border: '1px solid rgba(255,255,255,0.1)',
                                  borderRadius: '50%',
                                  color: '#fff',
                                  fontSize: '0.85rem',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                                title="Close"
                              >
                                ×
                              </button>
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                              Chances shown include your current prospecting & MP multipliers (×{dropChanceMultiplier.toFixed(2)}).
                            </div>
                            <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '4px' }}>
                              {[...modalMob.drops]
                                .map((d: any) => ({ d, active: d.chance * dropChanceMultiplier }))
                                .sort((a, b) => b.active - a.active)
                                .map(({ d, active }) => {
                                  const isDofus = d.item.endsWith('_dofus');
                                  const pct = Math.min(100, active * 100);
                                  return (
                                    <div key={d.item} className="monster-drop-row-new" style={{ background: 'rgba(0,0,0,0.18)', padding: '6px 10px', borderRadius: '6px' }}>
                                      <span className={`monster-drop-name-new ${isDofus ? 'dofus' : ''}`}>
                                        {isDofus ? '⭐ ' : ''}{formatItemName(d.item)}
                                      </span>
                                      <div className="monster-drop-chance-container">
                                        <svg width="12" height="12" viewBox="0 0 36 36" style={{ flexShrink: 0 }}>
                                          <path
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke="rgba(255,255,255,0.08)"
                                            strokeWidth="4"
                                          />
                                          <path
                                            strokeDasharray={`${pct}, 100`}
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke={isDofus ? '#fbbf24' : pct >= 100 ? '#10b981' : pct >= 50 ? '#f59e0b' : '#3b82f6'}
                                            strokeWidth="4"
                                          />
                                        </svg>
                                        <span style={{ color: isDofus ? '#fbbf24' : pct >= 100 ? '#10b981' : '#94a3b8', fontWeight: 'bold' }}>
                                          {formatDropChance(active, d.item)}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Right Pane: Selected Monster Sidebar Detail */}
                    {(() => {
                      const activeSelectedMob = MONSTERS[selectedZone];
                      if (!activeSelectedMob) return null;
                      const featured = getDailyFeaturedMonster();
                      const isFeatured = activeSelectedMob.type === featured.type;

                      return (
                        <div className="monster-detail-sidebar">
                          <div className="monster-detail-preview-box">
                            {activeSelectedMob.img ? (
                              <img
                                src={activeSelectedMob.img}
                                alt={activeSelectedMob.name}
                                className="monster-detail-image"
                                style={{
                                  mixBlendMode: ['blop', 'kaniger', 'kokoko', 'moon', 'grozilla', 'kralove', 'soft_oak', 'kimbo'].includes(activeSelectedMob.type) ? 'screen' : 'normal'
                                }}
                              />
                            ) : (
                              <span className="monster-detail-emoji">{activeSelectedMob.avatar}</span>
                            )}
                          </div>

                          <div style={{ textAlign: 'center' }}>
                            <h3 style={{ margin: '0', fontSize: '1.1rem', fontWeight: 'bold', color: activeSelectedMob.color || '#fff' }}>
                              {activeSelectedMob.name}
                            </h3>
                            <span style={{ fontSize: '0.72rem', color: '#fbbf24', background: 'rgba(0,0,0,0.3)', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', display: 'inline-block', marginTop: '6px' }}>
                              Lvl {activeSelectedMob.level}+ {isFeatured ? '⭐ Featured' : ''}
                            </span>
                          </div>

                          <p className="monster-detail-desc">
                            {getMonsterDescription(activeSelectedMob)}
                          </p>

                          <table className="monster-stat-table">
                            <tbody>
                              <tr>
                                <td className="monster-stat-label">❤️ Max HP</td>
                                <td className="monster-stat-val">{activeSelectedMob.maxHp} HP</td>
                              </tr>
                              <tr>
                                <td className="monster-stat-label">⚔️ Min Damage</td>
                                <td className="monster-stat-val">{activeSelectedMob.damageMin} DMG</td>
                              </tr>
                              <tr>
                                <td className="monster-stat-label">💥 Max Damage</td>
                                <td className="monster-stat-val">{activeSelectedMob.damageMax} DMG</td>
                              </tr>
                              <tr>
                                <td className="monster-stat-label">✨ XP Reward</td>
                                <td className="monster-stat-val" style={{ color: '#c084fc' }}>+{activeSelectedMob.xpReward} XP</td>
                              </tr>
                              <tr>
                                <td className="monster-stat-label">💰 Kamas Reward</td>
                                <td className="monster-stat-val" style={{ color: '#fbbf24' }}>+{activeSelectedMob.goldReward} Kamas</td>
                              </tr>
                            </tbody>
                          </table>

                          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => setDropsModalMobIdx(selectedZone)}
                              style={{
                                width: '100%',
                                padding: '8px',
                                background: 'rgba(59, 130, 246, 0.12)',
                                border: '1px solid rgba(59, 130, 246, 0.4)',
                                borderRadius: '8px',
                                color: '#93c5fd',
                                fontSize: '0.8rem',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px'
                              }}
                              title="View full drop table"
                            >
                              🎁 View Drops ({activeSelectedMob.drops.length})
                            </button>
                            <button
                              onClick={() => {
                                if (!activeMonster || activeMonster.type !== activeSelectedMob.type) {
                                  setActiveMonster(null);
                                  activeMonsterRef.current = null;
                                  resetCombatProgress();
                                  setAdventurePaused(false);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                } else {
                                  setAdventurePaused(!adventurePaused);
                                }
                              }}
                              className="start-fight-btn"
                              style={{
                                width: '100%',
                                padding: '10px',
                                background: (!adventurePaused && activeMonster?.type === activeSelectedMob.type)
                                  ? 'rgba(239, 68, 68, 0.15)'
                                  : 'rgba(34, 197, 94, 0.15)',
                                border: (!adventurePaused && activeMonster?.type === activeSelectedMob.type)
                                  ? '1px solid #ef4444'
                                  : '1px solid #22c55e',
                                color: (!adventurePaused && activeMonster?.type === activeSelectedMob.type)
                                  ? '#ef4444'
                                  : '#4ade80',
                                borderRadius: '8px',
                                fontSize: '0.85rem',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'all 0.2s'
                              }}
                            >
                              {(!adventurePaused && activeMonster?.type === activeSelectedMob.type) ? (
                                <>
                                  <Pause size={16} /> Pause Fight
                                </>
                              ) : (
                                <>
                                  <Play size={16} /> Start Fight
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="glass-panel" style={{ padding: '16px', background: 'rgba(0,0,0,0.15)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>
                        🏰 Dungeon Challenges
                      </h3>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--c-text-muted)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={filterDungeonsByLevel}
                          onChange={(e) => setFilterDungeonsByLevel(e.target.checked)}
                          style={{ cursor: 'pointer' }}
                        />
                        Auto-filter by Level
                      </label>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                      {DUNGEONS.filter(dungeon => !filterDungeonsByLevel || level >= dungeon.levelReq).map(dungeon => {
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
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ fontSize: '0.7rem', color: hasKey ? 'var(--c-green)' : 'var(--c-red)' }}>
                                  Key: {keyCount}x {dungeon.keyRequired.replace(/_/g, ' ')}
                                </span>
                                {hasKey && (
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem', color: 'var(--c-text-muted)', cursor: 'pointer', userSelect: 'none' }}>
                                    <input
                                      type="checkbox"
                                      checked={autoRepeatDungeonId === dungeon.id}
                                      onChange={(e) => {
                                        setAutoRepeatDungeonId(e.target.checked ? dungeon.id : null);
                                      }}
                                      style={{ cursor: 'pointer', width: '12px', height: '12px' }}
                                    />
                                    Auto-Repeat 🔁
                                  </label>
                                )}
                              </div>

                              {isRunActive ? (
                                <button
                                  onClick={() => {
                                    const wasFromExplore = dungeonStartedFromExplore;
                                    setActiveDungeonId(null);
                                    setDungeonStage(0);
                                    setActiveMonster(null);
                                    activeMonsterRef.current = null;
                                    resetCombatProgress();
                                    setAutoRepeatDungeonId(null);
                                    setDungeonStartedFromExplore(false);
                                    if (wasFromExplore) {
                                      setExploreModeActive(true);
                                      addLog('🏃 You ran away from the dungeon portal and stepped back onto the explore map.', 'info');
                                    } else {
                                      addLog('🏃 You ran away from the dungeon and abandoned the run!', 'info');
                                    }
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
                                    resetCombatProgress();
                                    setDungeonStartedFromExplore(false);
                                    addLog(`🏰 Entered ${dungeon.name}! Stage 1/${dungeon.stages.length} beginning.`, 'success');
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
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

                      </>
                    )}
                    </>
                  )}
                </div>
              )}

              {/* TAB 2: GATHERING (RESOURCES) */}
              {activeTab === 'gathering' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>

                  {/* ACTIVE HARVESTING ACTIVITIES (Parchment Scroll) */}
                  <div className="medieval-parchment-scroll">
                    <div className="scroll-header-badge">
                      <h3 className="scroll-header-title">Active Harvesting Activities</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                      {GATHER_RESOURCES.map(res => {
                        const toolLvl = toolsUpgrade[res.id] || 1;
                        const actualDuration = getGatherDurationSeconds(res.duration, toolLvl).toFixed(1);
                        const isLocked = level < res.levelReq;
                        const isActive = activeGatherId === res.id;

                        return (
                          <div
                            key={res.id}
                            className={`scroll-resource-card ${isActive ? 'active-gather' : ''}`}
                            style={{ opacity: isLocked ? 0.55 : 1 }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ fontSize: '2.2rem', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>{res.emoji}</span>
                                <div>
                                  <h4 className="scroll-text-primary" style={{ margin: '0', fontSize: '1rem' }}>{res.name}</h4>
                                  <span className="scroll-text-muted" style={{ fontSize: '0.72rem' }}>
                                    Lvl {res.levelReq} Required • Speed: {actualDuration}s
                                  </span>
                                </div>
                              </div>

                              {!isLocked && (
                                <button
                                  onClick={() => setActiveGatherId(isActive ? null : res.id)}
                                  className={`wood-action-button ${isActive ? 'stop-btn' : ''}`}
                                >
                                  {isActive ? 'STOP' : 'HARVEST'}
                                </button>
                              )}
                            </div>

                            {isLocked ? (
                              <div style={{ background: 'rgba(0,0,0,0.4)', padding: '8px', borderRadius: '4px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--c-red)', marginTop: '14px', fontWeight: 'bold', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                🔒 Unlock at lvl {res.levelReq}
                              </div>
                            ) : (
                              <div className="scroll-progress-container">
                                <div
                                  id={`gather-progress-${res.id}`}
                                  className={`scroll-progress-fill ${isActive ? 'active-glow' : ''}`}
                                  style={{
                                    width: `${gatherProgressRef.current[res.id] || 0}%`,
                                    background: isActive ? undefined : res.color || 'var(--c-gold)'
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* TOOLMASTER'S FORGE */}
                  <div className="stone-forge-panel">
                    <div className="forge-header-badge">
                      <h3 className="forge-header-title">Toolmaster's Forge</h3>
                    </div>

                    <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                      <span className="scroll-text-primary" style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                        🛡️ Gathering Tool Mastery
                      </span>
                      {(() => {
                        const totalUpgrades = Object.values(toolsUpgrade).reduce((sum: number, val: number) => sum + val, 0);
                        const maxPossible = GATHER_RESOURCES.length * 10;
                        const percent = Math.round((totalUpgrades / maxPossible) * 100);
                        return (
                          <div>
                            <div style={{ width: '100%', height: '10px', background: 'rgba(0, 0, 0, 0.4)', borderRadius: '5px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '6px' }}>
                              <div style={{ height: '100%', width: `${percent}%`, background: 'linear-gradient(90deg, #f59e0b, #ef4444)', boxShadow: '0 0 8px rgba(245, 158, 11, 0.6)' }} />
                            </div>
                            <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>
                              Global farming mastery progression: <strong>{percent}%</strong> ({totalUpgrades} / {maxPossible} Total Tool Levels)
                            </span>
                          </div>
                        );
                      })()}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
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
                            className={`forge-tool-card ${isLocked ? 'locked' : ''}`}
                          >
                            <span style={{ fontSize: '2rem', display: 'block', margin: '4px 0', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}>{toolEmoji}</span>
                            <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#fff', margin: '4px 0' }}>{toolName}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)', marginBottom: '12px' }}>
                              Lvl {lvl} (+{speedBonus}% Speed)<br />
                              Speed: {cycleTime}s
                            </div>
                            <button
                              disabled={isLocked || lvl >= 10 || gold < cost}
                              onClick={() => handleToolUpgrade(res.id)}
                              className="forge-action-button"
                            >
                              {lvl >= 10 ? 'MAX LEVEL' : `Upgrade ${cost}g`}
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
                      onClick={() => { setCraftingSubTab('equipment'); setCraftingFilter('all'); }}
                      style={{
                        padding: '10px 20px',
                        background: craftingSubTab === 'equipment' ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                        color: craftingSubTab === 'equipment' ? '#000' : '#fff',
                        border: 'none',
                        borderRadius: '6px 6px 0 0',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🛡️ Equipment Recipes
                    </button>
                    <button
                      onClick={() => { setCraftingSubTab('consumables'); setCraftingFilter('all'); }}
                      style={{
                        padding: '10px 20px',
                        background: craftingSubTab === 'consumables' ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                        color: craftingSubTab === 'consumables' ? '#000' : '#fff',
                        border: 'none',
                        borderRadius: '6px 6px 0 0',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🧪 Consumables & Keys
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

                  {craftingSubTab === 'equipment' && (
                    <>
                      <h3 style={{ margin: '0 0 20px 0', padding: '12px 0 4px 0', fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase', paddingLeft: '10px' }}>🛡️ Workshop Equipment Recipes</h3>

                      {/* Search and Filters */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '16px', borderRadius: '10px', border: '1px solid var(--c-border)' }}>
                        <div style={{ flex: '2', minWidth: '200px' }}>
                          <input
                            type="text"
                            placeholder="Search equipment..."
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
                        <div style={{ flex: '1', minWidth: '150px' }}>
                          <select
                            value={craftingFilter}
                            onChange={e => setCraftingFilter(e.target.value as any)}
                            style={{
                              width: '100%',
                              padding: '10px',
                              background: 'rgba(0,0,0,0.3)',
                              border: '1px solid var(--c-border)',
                              borderRadius: '6px',
                              color: '#fff',
                              outline: 'none',
                              fontSize: '0.85rem',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="all">All Categories</option>
                            <option value="hat">Hats</option>
                            <option value="cloak">Cloaks</option>
                            <option value="weapon">Weapons</option>
                            <option value="shield">Shields</option>
                            <option value="ring">Rings</option>
                            <option value="amulet">Amulets</option>
                            <option value="boots">Boots</option>
                            <option value="belt">Belts</option>
                          </select>
                        </div>
                        <div style={{ flex: '1', minWidth: '150px' }}>
                          <select
                            value={craftingStatFilter}
                            onChange={e => setCraftingStatFilter(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '10px',
                              background: 'rgba(0,0,0,0.3)',
                              border: '1px solid var(--c-border)',
                              borderRadius: '6px',
                              color: '#fff',
                              outline: 'none',
                              fontSize: '0.85rem',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="all">All Stats</option>
                            <option value="strength">Strength</option>
                            <option value="intelligence">Intelligence</option>
                            <option value="agility">Agility</option>
                            <option value="chance">Chance</option>
                            <option value="wisdom">Wisdom</option>
                            <option value="hp">HP</option>
                            <option value="ap">AP</option>
                            <option value="mp">MP</option>
                          </select>
                        </div>
                      </div>

                      {/* View Mode Toggle Row */}
                      <div className="crafting-display-mode-row">
                        <span style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', fontWeight: 600, paddingLeft: '10px' }}>Display Mode:</span>
                        <button
                          onClick={() => setCraftingViewMode('set')}
                          style={{
                            padding: '6px 14px',
                            background: craftingViewMode === 'set' ? 'linear-gradient(135deg, #fbbf24, #d97706)' : 'rgba(255,255,255,0.05)',
                            color: craftingViewMode === 'set' ? '#000' : '#fff',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          📦 Group by Sets (Panoplies)
                        </button>
                        <button
                          onClick={() => setCraftingViewMode('individual')}
                          style={{
                            padding: '6px 14px',
                            background: craftingViewMode === 'individual' ? 'linear-gradient(135deg, #fbbf24, #d97706)' : 'rgba(255,255,255,0.05)',
                            color: craftingViewMode === 'individual' ? '#000' : '#fff',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          🔍 Individual Items
                        </button>
                      </div>

                      {craftingViewMode === 'set' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Sets (Panoplies) List */}
                          {SETS_DATABASE.sort((a, b) => (SET_LEVELS[a.id] || 0) - (SET_LEVELS[b.id] || 0)).map(setDef => {
                            const setRecipes = RECIPES.filter(r => r.setName === setDef.id);
                            const matchingRecipes = setRecipes.filter(recipe => {
                              if (recipe.slot === 'dofus') return false;
                              const isEquip = ['hat', 'cloak', 'weapon', 'shield', 'ring', 'amulet', 'boots', 'belt'].includes(recipe.slot);
                              if (!isEquip) return false;
                              const matchesSearch = recipe.name.toLowerCase().includes(craftingSearch.toLowerCase());
                              const matchesSlot = craftingFilter === 'all' || recipe.slot === craftingFilter;
                              const matchesStat = craftingStatFilter === 'all' || (recipe.stats && (recipe.stats as any)[craftingStatFilter] !== undefined);
                              return matchesSearch && matchesSlot && matchesStat;
                            });

                            if (matchingRecipes.length === 0) return null;

                            let ownedCount = 0;
                            setRecipes.forEach(recipe => {
                              const isEquipped = equipped[recipe.slot]?.id?.startsWith(recipe.id + '-') || equipped[recipe.slot]?.id === recipe.id;
                              const bagCount = isInventoryCraftSlot(recipe.slot)
                                ? (inventory[recipe.id] || 0)
                                : craftedInventory.filter(item => item.id === recipe.id || item.id?.startsWith(recipe.id + '-')).length;
                              if (isEquipped || bagCount > 0) {
                                ownedCount++;
                              }
                            });

                            const isCollapsed = collapsedSets[setDef.id] !== false;

                            const setEmoji = setDef.name.match(/[\p{Emoji}\u200d]+/gu)?.[0] || '🛡️';
                            const cleanSetName = setDef.name.replace(/[\p{Emoji}\u200d]+/gu, '').trim();

                            return (
                              <div key={setDef.id} className="glass-panel" style={{ border: isCollapsed ? '1px solid rgba(255,255,255,0.05)' : '1px solid var(--c-gold)', borderRadius: '12px', padding: '16px', background: 'rgba(15,23,42,0.4)', transition: 'border-color 0.2s' }}>
                                <div
                                  onClick={() => setCollapsedSets(prev => ({ ...prev, [setDef.id]: !isCollapsed }))}
                                  className="set-header-clickable"
                                  style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '16px',
                                    borderBottom: isCollapsed ? 'none' : '1px solid rgba(255,255,255,0.05)',
                                    paddingBottom: isCollapsed ? '0' : '12px',
                                    marginBottom: isCollapsed ? '0' : '12px',
                                    cursor: 'pointer',
                                    userSelect: 'none',
                                    borderRadius: '8px',
                                    padding: '8px'
                                  }}
                                >
                                  {/* Left section: Icon + Name + Bonuses */}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1', minWidth: '300px', flexWrap: 'wrap' }}>
                                    {/* Set Icon Emoji Box */}
                                    <div style={{
                                      width: '48px',
                                      height: '48px',
                                      background: 'rgba(255, 255, 255, 0.03)',
                                      border: '1px solid rgba(255, 255, 255, 0.08)',
                                      borderRadius: '10px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: '1.8rem',
                                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)'
                                    }}>
                                      {setEmoji}
                                    </div>

                                    {/* Set Name & Level */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                      <h3 style={{ margin: '0', fontSize: '1.1rem', color: '#fff', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {cleanSetName}
                                        <span style={{ fontSize: '0.68rem', background: 'rgba(251,191,36,0.12)', color: '#fbbf24', padding: '1px 6px', borderRadius: '10px', fontWeight: 'bold', border: '1px solid rgba(251,191,36,0.2)' }}>
                                          Lv. {SET_LEVELS[setDef.id] || 1}
                                        </span>
                                      </h3>

                                      {/* Bonuses Row */}
                                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }} onClick={e => e.stopPropagation()}>
                                        {setDef.bonuses.map((bonus, bIdx) => (
                                          <div
                                            key={bIdx}
                                            style={{
                                              fontSize: '0.65rem',
                                              fontWeight: '600',
                                              color: '#f8fafc',
                                              background: 'rgba(30, 41, 59, 0.65)',
                                              padding: '2px 6px 2px 2px',
                                              borderRadius: '4px',
                                              border: '1px solid rgba(255,255,255,0.06)',
                                              display: 'inline-flex',
                                              alignItems: 'center',
                                              gap: '4px'
                                            }}
                                            title={bonus.bonusText}
                                          >
                                            <span style={{
                                              fontSize: '0.58rem',
                                              background: 'rgba(255, 255, 255, 0.08)',
                                              color: 'var(--c-text-muted)',
                                              padding: '1px 4px',
                                              borderRadius: '3px',
                                              fontWeight: 'bold',
                                              textTransform: 'uppercase'
                                            }}>
                                              {bonus.count} pcs
                                            </span>
                                            <span style={{ fontSize: '0.62rem' }}>
                                              {bonus.bonusText.split(', ').slice(0, 2).join(', ')}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Right section: Item Slots, Owned Progress, Show/Hide Button */}
                                  <div className="crafting-set-header-right" onClick={e => e.stopPropagation()}>
                                    {/* Set Pieces Item Icons */}
                                    <div style={{ display: 'flex', gap: '4px', background: 'rgba(0,0,0,0.15)', padding: '4px 6px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                                      {setRecipes.map(recipe => {
                                        const isEquipped = equipped[recipe.slot]?.id?.startsWith(recipe.id + '-') || equipped[recipe.slot]?.id === recipe.id;
                                        const bagCount = isInventoryCraftSlot(recipe.slot)
                                          ? (inventory[recipe.id] || 0)
                                          : craftedInventory.filter(item => item.id === recipe.id || item.id?.startsWith(recipe.id + '-')).length;
                                        const isOwned = isEquipped || bagCount > 0;
                                        return (
                                          <div key={recipe.id} style={{ opacity: isOwned ? 1 : 0.25, filter: isOwned ? 'none' : 'grayscale(100%)', transition: 'all 0.2s', border: isOwned ? '1px solid var(--c-gold)' : '1px solid transparent', borderRadius: '4px', overflow: 'hidden' }}>
                                            <ItemIcon slot={recipe.slot} rarity={recipe.rarity} size={24} itemId={recipe.id} itemName={recipe.name} />
                                          </div>
                                        );
                                      })}
                                    </div>

                                    {/* Circular Progress & Pieces Owned */}
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                                      <span style={{ fontSize: '0.65rem', color: ownedCount === setRecipes.length ? '#22c55e' : 'var(--c-text-muted)', fontWeight: 'bold' }}>
                                        📦 {ownedCount}/{setRecipes.length} pieces owned
                                      </span>
                                      {(() => {
                                        const percentage = Math.round((ownedCount / setRecipes.length) * 100);
                                        const radius = 12;
                                        const circumference = 2 * Math.PI * radius;
                                        const strokeDashoffset = circumference - (percentage / 100) * circumference;
                                        return (
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', fontWeight: 'bold' }}>
                                            <svg width="18" height="18" viewBox="0 0 32 32">
                                              <circle cx="16" cy="16" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                                              <circle
                                                cx="16"
                                                cy="16"
                                                r={radius}
                                                fill="none"
                                                stroke={ownedCount === setRecipes.length ? '#22c55e' : '#fbbf24'}
                                                strokeWidth="3"
                                                strokeDasharray={circumference}
                                                strokeDashoffset={strokeDashoffset}
                                                strokeLinecap="round"
                                                transform="rotate(-90 16 16)"
                                                style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                                              />
                                            </svg>
                                            <span style={{ color: ownedCount === setRecipes.length ? '#22c55e' : '#fbbf24' }}>{percentage}%</span>
                                          </div>
                                        );
                                      })()}
                                    </div>

                                    {/* Clickable Show Recipes Button */}
                                    <div
                                      onClick={() => setCollapsedSets(prev => ({ ...prev, [setDef.id]: !isCollapsed }))}
                                      className="craft-btn"
                                      style={{
                                        padding: '8px 14px',
                                        fontSize: '0.72rem',
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        borderRadius: '8px',
                                        background: isCollapsed ? 'linear-gradient(135deg, #fbbf24, #d97706)' : 'rgba(255,255,255,0.06)',
                                        border: isCollapsed ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                        color: isCollapsed ? '#020617' : '#fff',
                                        transition: 'all 0.2s',
                                        userSelect: 'none'
                                      }}
                                    >
                                      {isCollapsed ? 'Show Recipes ▾' : 'Hide Recipes ▴'}
                                    </div>
                                  </div>
                                </div>

                                {!isCollapsed && (
                                  <div className="crafting-grid">
                                    {matchingRecipes.map(recipe => renderRecipeCard(recipe))}
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          <div style={{ marginTop: '12px' }}>
                            <h3 style={{ margin: '0 0 12px 0', fontSize: '0.95rem', color: 'var(--c-gold)', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                              ⚔️ Other Equipment & Items
                            </h3>
                            {(() => {
                              const sorted = RECIPES.filter(recipe => {
                                if (recipe.setName) return false;
                                if (recipe.slot === 'dofus') return false;
                                const isEquip = ['hat', 'cloak', 'weapon', 'shield', 'ring', 'amulet', 'boots', 'belt'].includes(recipe.slot);
                                if (!isEquip) return false;
                                const matchesSearch = recipe.name.toLowerCase().includes(craftingSearch.toLowerCase());
                                const matchesSlot = craftingFilter === 'all' || recipe.slot === craftingFilter;
                                const matchesStat = craftingStatFilter === 'all' || (recipe.stats && (recipe.stats as any)[craftingStatFilter] !== undefined);
                                return matchesSearch && matchesSlot && matchesStat;
                              }).sort((a, b) => getOptimalLevel(a) - getOptimalLevel(b));
                              const pageCount = Math.max(1, Math.ceil(sorted.length / CRAFTING_PAGE_SIZE));
                              const safePage = Math.min(craftingEquipPage, pageCount - 1);
                              const visible = sorted.slice(safePage * CRAFTING_PAGE_SIZE, (safePage + 1) * CRAFTING_PAGE_SIZE);
                              return (
                                <>
                                  <div className="crafting-grid">
                                    {visible.map(recipe => renderRecipeCard(recipe))}
                                  </div>
                                  <Pagination
                                    page={safePage}
                                    pageCount={pageCount}
                                    onChange={setCraftingEquipPage}
                                    totalLabel={`${sorted.length} item${sorted.length === 1 ? '' : 's'}`}
                                  />
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      ) : (
                        (() => {
                          const sorted = RECIPES.filter(recipe => {
                            if (recipe.slot === 'dofus') return false;
                            const isEquip = ['hat', 'cloak', 'weapon', 'shield', 'ring', 'amulet', 'boots', 'belt'].includes(recipe.slot);
                            if (!isEquip) return false;
                            const matchesSearch = recipe.name.toLowerCase().includes(craftingSearch.toLowerCase());
                            const matchesSlot = craftingFilter === 'all' || recipe.slot === craftingFilter;
                            const matchesStat = craftingStatFilter === 'all' || (recipe.stats && (recipe.stats as any)[craftingStatFilter] !== undefined);
                            return matchesSearch && matchesSlot && matchesStat;
                          }).sort((a, b) => getOptimalLevel(a) - getOptimalLevel(b));
                          const pageCount = Math.max(1, Math.ceil(sorted.length / CRAFTING_PAGE_SIZE));
                          const safePage = Math.min(craftingEquipPage, pageCount - 1);
                          const visible = sorted.slice(safePage * CRAFTING_PAGE_SIZE, (safePage + 1) * CRAFTING_PAGE_SIZE);
                          return (
                            <>
                              <div className="crafting-grid">
                                {visible.map(recipe => renderRecipeCard(recipe))}
                              </div>
                              <Pagination
                                page={safePage}
                                pageCount={pageCount}
                                onChange={setCraftingEquipPage}
                                totalLabel={`${sorted.length} item${sorted.length === 1 ? '' : 's'}`}
                              />
                            </>
                          );
                        })()
                      )}
                    </>
                  )}

                  {craftingSubTab === 'consumables' && (
                    <>
                      <h3 style={{ margin: '0 0 20px 0', padding: '12px 0 4px 0', fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase', paddingLeft: '10px' }}>🧪 Consumables & Keys Crafting</h3>

                      {/* Search and Filters */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '16px', borderRadius: '10px', border: '1px solid var(--c-border)' }}>
                        <div style={{ flex: '2', minWidth: '200px' }}>
                          <input
                            type="text"
                            placeholder="Search consumables/keys..."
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
                        <div style={{ flex: '1', minWidth: '150px' }}>
                          <select
                            value={craftingFilter}
                            onChange={e => setCraftingFilter(e.target.value as any)}
                            style={{
                              width: '100%',
                              padding: '10px',
                              background: 'rgba(0,0,0,0.3)',
                              border: '1px solid var(--c-border)',
                              borderRadius: '6px',
                              color: '#fff',
                              outline: 'none',
                              fontSize: '0.85rem',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="all">All Categories</option>
                            <option value="food">Foods</option>
                            <option value="key">Keys</option>
                            <option value="scroll">Scrolls</option>
                          </select>
                        </div>
                      </div>

                      {(() => {
                        const sorted = RECIPES.filter(recipe => {
                          const isConsumable = ['food', 'key', 'scroll'].includes(recipe.slot);
                          if (!isConsumable) return false;
                          const matchesSearch = recipe.name.toLowerCase().includes(craftingSearch.toLowerCase());
                          const matchesSlot = craftingFilter === 'all' || recipe.slot === craftingFilter;
                          return matchesSearch && matchesSlot;
                        }).sort((a, b) => {
                          const getPriority = (slot: string) => {
                            if (slot === 'food') return 1;
                            if (slot === 'scroll') return 2;
                            if (slot === 'key') return 3;
                            return 4;
                          };
                          const prioA = getPriority(a.slot);
                          const prioB = getPriority(b.slot);
                          if (prioA !== prioB) return prioA - prioB;
                          return getOptimalLevel(a) - getOptimalLevel(b);
                        });
                        const pageCount = Math.max(1, Math.ceil(sorted.length / CRAFTING_PAGE_SIZE));
                        const safePage = Math.min(craftingConsumablesPage, pageCount - 1);
                        const visible = sorted.slice(safePage * CRAFTING_PAGE_SIZE, (safePage + 1) * CRAFTING_PAGE_SIZE);
                        return (
                          <div style={{ marginTop: '16px' }}>
                            <div className="crafting-grid">
                              {visible.map(recipe => renderRecipeCard(recipe))}
                            </div>
                            <Pagination
                              page={safePage}
                              pageCount={pageCount}
                              onChange={setCraftingConsumablesPage}
                              totalLabel={`${sorted.length} item${sorted.length === 1 ? '' : 's'}`}
                            />
                          </div>
                        );
                      })()}
                    </>
                  )}

                  {craftingSubTab === 'forgemagic' && (
                    <div className="glass-panel" style={{ padding: '24px', border: '1px solid var(--c-border)' }}>
                      <h3 style={{ margin: '0 0 20px 0', padding: '12px 0 4px 0', fontSize: '1.1rem', color: 'var(--c-gold)', textTransform: 'uppercase' }}>✨ Forgemagic Workshop</h3>
                      <p style={{ margin: '0 0 20px 0', fontSize: '0.85rem', color: 'var(--c-text-muted)' }}>
                        Apply magic runes to improve equipment stats. Runes are obtained by breaking down crafted items in your bag. Maging can fail, which may degrade other stats (sink)!
                      </p>

                      {/* Mythic Promotion Forge — gated to legendary items with 10+ forgemagic attempts */}
                      {(() => {
                        const rawActiveItem = craftedInventory.find(i => i.id === selectedMageItemInstanceId);
                        const activeItem = rawActiveItem && !isInventoryCraftSlot(rawActiveItem.slot) && rawActiveItem.slot !== 'dofus' ? rawActiveItem : undefined;
                        if (!activeItem) return null;
                        if (activeItem.rarity !== 'legendary' && activeItem.rarity !== 'mythic') return null;
                        const forgeCount = (activeItem as any).forgeCount || 0;
                        const essenceQty = (inventory as any)[MYTHIC_ESSENCE_ITEM_ID] || 0;
                        const canPromote = activeItem.rarity === 'legendary' && forgeCount >= MYTHIC_FORGE_REQUIRED_REFORGES && essenceQty >= MYTHIC_ESSENCE_COST;
                        const isMythic = activeItem.rarity === 'mythic';
                        const currentMod = isMythic ? MYTHIC_MODIFIERS.find(m => m.id === (activeItem as any).mythicModifier) : null;
                        return (
                          <div style={{
                            background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.10) 0%, rgba(0,0,0,0.4) 100%)',
                            padding: '14px 16px',
                            borderRadius: '10px',
                            border: '1px solid rgba(236, 72, 153, 0.35)',
                            marginBottom: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                              <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#ec4899', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                🌟 Mythic Forge {isMythic ? '— Promoted' : ''}
                              </h4>
                              <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>
                                Forge attempts: <strong style={{ color: forgeCount >= MYTHIC_FORGE_REQUIRED_REFORGES ? '#22c55e' : '#fff' }}>{forgeCount} / {MYTHIC_FORGE_REQUIRED_REFORGES}</strong>
                                {' · '}Mythic essence: <strong style={{ color: essenceQty >= MYTHIC_ESSENCE_COST ? '#22c55e' : '#fff' }}>{essenceQty} / {MYTHIC_ESSENCE_COST}</strong>
                              </span>
                            </div>
                            {isMythic && currentMod && (
                              <div style={{ fontSize: '0.85rem', color: '#fff' }}>
                                <strong style={{ color: '#ec4899' }}>{currentMod.emoji} {currentMod.name}</strong> — {currentMod.description}
                              </div>
                            )}
                            {!isMythic && (
                              <>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
                                  Battle-hardened legendaries can ascend to <strong style={{ color: '#ec4899' }}>Mythic</strong> rarity. Gains +1 socket and a unique modifier you pick below. Permanent.
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
                                  {MYTHIC_MODIFIERS.map(mod => (
                                    <button
                                      key={mod.id}
                                      className="btn"
                                      disabled={!canPromote}
                                      onClick={async () => {
                                        const ok = await dialog.confirm(`Promote ${activeItem.name} to MYTHIC with modifier "${mod.name}"? This permanently consumes ${MYTHIC_ESSENCE_COST} Mythic Essence and cannot be undone.`);
                                        if (!ok) return;
                                        const result = promoteToMythic(activeItem, mod.id);
                                        if (!result.ok) {
                                          addLog(`❌ Promotion failed: ${result.reason}`, 'damage');
                                          return;
                                        }
                                        setInventory(prev => ({ ...prev, [MYTHIC_ESSENCE_ITEM_ID]: Math.max(0, ((prev as any)[MYTHIC_ESSENCE_ITEM_ID] || 0) - MYTHIC_ESSENCE_COST) }));
                                        setCraftedInventory(prev => prev.map(inst => inst.id === selectedMageItemInstanceId ? { ...result.item, id: inst.id } : inst));
                                        addLog(`🌟 ${activeItem.name} is now MYTHIC! Modifier: ${mod.emoji} ${mod.name}.`, 'success');
                                      }}
                                      style={{
                                        padding: '8px 10px',
                                        fontSize: '0.75rem',
                                        background: canPromote ? 'rgba(236, 72, 153, 0.15)' : 'rgba(255,255,255,0.04)',
                                        border: '1px solid rgba(236, 72, 153, 0.35)',
                                        borderRadius: '6px',
                                        color: canPromote ? '#fff' : 'var(--c-text-muted)',
                                        cursor: canPromote ? 'pointer' : 'not-allowed',
                                        textAlign: 'left',
                                        opacity: canPromote ? 1 : 0.6
                                      }}
                                      title={mod.description}
                                    >
                                      <div style={{ fontWeight: 'bold', color: '#ec4899' }}>{mod.emoji} {mod.name}</div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>{mod.description}</div>
                                    </button>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })()}

                      {/* ===== REROLL FORGE ===== */}
                      {/* Spend forge_stones to re-roll a single stat on any equipment.
                          Common items cost 1 stone; mythics cost 25. The reroll uses
                          the existing rerollItemStat helper from game/Forge.ts. */}
                      {(() => {
                        const rawActiveItem = craftedInventory.find(i => i.id === selectedMageItemInstanceId);
                        const activeItem = rawActiveItem && !isInventoryCraftSlot(rawActiveItem.slot) && rawActiveItem.slot !== 'dofus' ? rawActiveItem : undefined;
                        if (!activeItem) return null;
                        const cost = rerollCost(activeItem);
                        const stoneQty = (inventory as any).forge_stone || 0;
                        const canPay = stoneQty >= cost;
                        const rerollableStats = Object.entries(activeItem.stats || {})
                          .filter(([, v]) => typeof v === 'number' && (v as number) !== 0)
                          .map(([k]) => k as keyof NonNullable<typeof activeItem.stats>);
                        return (
                          <div style={{
                            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.10) 0%, rgba(0,0,0,0.4) 100%)',
                            padding: '14px 16px',
                            borderRadius: '10px',
                            border: '1px solid rgba(245, 158, 11, 0.35)',
                            marginBottom: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                              <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                ⚒️ Reroll Forge
                              </h4>
                              <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>
                                Forge stones: <strong style={{ color: canPay ? '#22c55e' : '#fff' }}>{stoneQty}</strong>
                                {' · '}Cost per reroll: <strong style={{ color: '#f59e0b' }}>{cost}</strong>
                                {' · '}Rarity: <strong style={{ textTransform: 'capitalize' }}>{activeItem.rarity}</strong>
                              </span>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
                              Re-roll a single stat on this item. The new value can be lower or higher than the current one — it's a true gamble. Stats already near the cap roll smaller deltas. AP and MP slots only roll upward (safe).
                            </p>
                            {rerollableStats.length === 0 ? (
                              <div style={{ fontSize: '0.78rem', color: '#ef4444' }}>
                                This item has no rerollable stats.
                              </div>
                            ) : (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
                                {rerollableStats.map(statKey => {
                                  const cur = (activeItem.stats as any)?.[statKey] || 0;
                                  const display = statKey === 'critChance' ? `${(cur * 100).toFixed(1)}%` : String(cur);
                                  const label = String(statKey).toUpperCase();
                                  return (
                                    <button
                                      key={String(statKey)}
                                      className="btn"
                                      disabled={!canPay}
                                      onClick={async () => {
                                        const ok = await dialog.confirm(`Reroll ${label} on ${activeItem.name}? Cost: ${cost} Forge Stone${cost > 1 ? 's' : ''}. The new value could be higher or lower.`);
                                        if (!ok) return;
                                        if (((inventory as any).forge_stone || 0) < cost) return;
                                        const { item: rerolled, delta } = rerollItemStat(activeItem, statKey as any);
                                        setInventory(prev => ({ ...prev, forge_stone: Math.max(0, (prev.forge_stone || 0) - cost) }));
                                        setCraftedInventory(prev => prev.map(inst =>
                                          inst.id === selectedMageItemInstanceId
                                            ? { ...rerolled, id: inst.id, forgeCount: ((inst as any).forgeCount || 0) + 1 }
                                            : inst));
                                        const sign = delta > 0 ? '+' : '';
                                        const deltaTxt = statKey === 'critChance' ? `${sign}${(delta * 100).toFixed(1)}%` : `${sign}${Math.round(delta)}`;
                                        if (delta > 0) {
                                          addLog(`⚒️ Reroll SUCCESS! ${label} on ${activeItem.name} changed by ${deltaTxt}.`, 'success');
                                          addFloatingText(`${deltaTxt} ${label}!`, '#22c55e', 'player', true);
                                        } else if (delta < 0) {
                                          addLog(`⚒️ Reroll DOWN. ${label} on ${activeItem.name} changed by ${deltaTxt}.`, 'damage');
                                          addFloatingText(`${deltaTxt} ${label}`, '#ef4444', 'player', false);
                                        } else {
                                          addLog(`⚒️ Reroll: ${label} unchanged on ${activeItem.name}.`, 'info');
                                        }
                                      }}
                                      style={{
                                        padding: '8px 10px',
                                        fontSize: '0.75rem',
                                        background: canPay ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255,255,255,0.04)',
                                        border: '1px solid rgba(245, 158, 11, 0.35)',
                                        borderRadius: '6px',
                                        color: canPay ? '#fff' : 'var(--c-text-muted)',
                                        cursor: canPay ? 'pointer' : 'not-allowed',
                                        textAlign: 'left',
                                        opacity: canPay ? 1 : 0.6
                                      }}
                                      title={`Reroll ${label} (current: ${display})`}
                                    >
                                      <div style={{ fontWeight: 'bold', color: '#f59e0b' }}>🎲 {label}</div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>Current: {display}</div>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })()}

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
                                        <ItemIcon slot={activeItem.slot} rarity={activeItem.rarity} size={38} itemId={activeItem.id} itemName={activeItem.name} />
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
                             
                             {/* Search and Filter */}
                             <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                               <input
                                 type="text"
                                 value={forgemagicSearch}
                                 onChange={(e) => setForgemagicSearch(e.target.value)}
                                 placeholder="🔍 Search gear..."
                                 style={{
                                   flex: 1,
                                   background: 'rgba(0,0,0,0.3)',
                                   border: '1px solid var(--c-border)',
                                   borderRadius: '6px',
                                   color: 'var(--c-text)',
                                   padding: '6px 10px',
                                   fontSize: '0.75rem',
                                   outline: 'none'
                                 }}
                               />
                               <select
                                 value={forgemagicSlotFilter}
                                 onChange={(e: any) => setForgemagicSlotFilter(e.target.value)}
                                 style={{
                                   background: 'rgba(0,0,0,0.3)',
                                   border: '1px solid var(--c-border)',
                                   borderRadius: '6px',
                                   color: 'var(--c-text)',
                                   padding: '6px 10px',
                                   fontSize: '0.75rem',
                                   outline: 'none',
                                   cursor: 'pointer'
                                 }}
                               >
                                 <option value="all">All slots</option>
                                 <option value="hat">Hat</option>
                                 <option value="cloak">Cloak</option>
                                 <option value="weapon">Weapon</option>
                                 <option value="shield">Shield</option>
                                 <option value="ring">Ring</option>
                                 <option value="amulet">Amulet</option>
                                 <option value="boots">Boots</option>
                                 <option value="belt">Belt</option>
                               </select>
                             </div>

                             {(() => {
                               const mageableItems = craftedInventory.filter(i => {
                                 if (isInventoryCraftSlot(i.slot) || i.slot === 'dofus') return false;
                                 if (forgemagicSlotFilter !== 'all' && i.slot !== forgemagicSlotFilter) return false;
                                 if (forgemagicSearch.trim()) {
                                   const query = forgemagicSearch.toLowerCase();
                                   return i.name.toLowerCase().includes(query) || i.id.toLowerCase().includes(query);
                                 }
                                 return true;
                               });
                              if (mageableItems.length === 0) {
                                return (
                                  <p style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', fontStyle: 'italic' }}>
                                    No mageable equipment in your bag. Craft gear first, or break it for runes! (Dofus, food, scrolls and keys cannot be forgemaged.)
                                  </p>
                                );
                              }
                              const statsSignature = (inst: EquipmentItem) =>
                                JSON.stringify(
                                  Object.entries(inst.stats || {})
                                    .filter(([, v]) => (v as number) !== 0)
                                    .sort(([a], [b]) => a.localeCompare(b))
                                );

                              const stackedMageable: { item: EquipmentItem; count: number; instances: EquipmentItem[]; isMaged: boolean }[] = [];
                              mageableItems.forEach(instance => {
                                const baseId = getBaseRecipeId(instance.id);
                                const sig = statsSignature(instance);
                                const eqItem = getEquipmentItemFromId(baseId);
                                const baseSig = eqItem ? statsSignature(eqItem) : sig;
                                const isMaged = sig !== baseSig;
                                const existing = stackedMageable.find(group =>
                                  getBaseRecipeId(group.item.id) === baseId && statsSignature(group.item) === sig
                                );
                                if (existing) {
                                  existing.count += 1;
                                  existing.instances.push(instance);
                                } else {
                                  stackedMageable.push({
                                    item: instance,
                                    count: 1,
                                    instances: [instance],
                                    isMaged
                                  });
                                }
                              });

                              return (
                                <div className="smithmagic-item-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '500px', overflowY: 'auto', paddingRight: '4px' }}>
                                  {stackedMageable.map(group => {
                                    const inst = group.item;
                                    const isSelected = selectedMageItemInstanceId ? group.instances.some(i => i.id === selectedMageItemInstanceId) : false;
                                    return (
                                      <div
                                        key={group.instances[0].id}
                                        onClick={() => {
                                          setSelectedMageItemInstanceId(group.instances[0].id);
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
                                          <ItemIcon slot={inst.slot} rarity={inst.rarity} size={30} itemId={inst.id} itemName={inst.name} />
                                          <div>
                                            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: isSelected ? 'var(--c-gold)' : '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                              {inst.name}
                                              {group.count > 1 && (
                                                <span style={{
                                                  background: 'var(--c-gold)',
                                                  color: '#000',
                                                  fontSize: '0.65rem',
                                                  padding: '1px 6px',
                                                  borderRadius: '10px',
                                                  fontWeight: 'bold'
                                                }}>
                                                  x{group.count}
                                                </span>
                                              )}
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

              {/* TAB 4: STATS */}
              {activeTab === 'shop' && (
                <StatsTab
                  gold={gold}
                  statPoints={statPoints}
                  baseStats={baseStats}
                  totalEquipStats={totalEquipStats}
                  statPointCost={statPointCost}
                  shopUpgrades={shopUpgrades}
                  handleResetAttributes={handleResetAttributes}
                  handleAssignStat={handleAssignStat}
                  handleBuyStatPoint={handleBuyStatPoint}
                  handleBuyUpgrade={handleBuyUpgrade}
                />
              )}

              {/* TAB 5: INVENTORY & BAG */}
              {activeTab === 'inventory' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {/* Recently looted strip (transient, last 8 drops). */}
                  {recentlyLooted.length > 0 && (
                    <div className="glass-panel" style={{ padding: '10px 14px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        🆕 Recently looted
                      </span>
                      {recentlyLooted.map((loot, idx) => {
                        const isLocked = lockedItems.has(loot.itemId);
                        const displayName = ITEMS_DATABASE[loot.itemId]?.name || (loot.itemId.charAt(0).toUpperCase() + loot.itemId.slice(1).replace(/_/g, ' '));
                        return (
                          <button
                            key={`${loot.itemId}-${loot.ts}-${idx}`}
                            onClick={(e) => {
                              if (e.shiftKey) toggleItemLock(loot.itemId);
                            }}
                            title={`${displayName} ×${loot.qty}${isLocked ? ' (locked)' : ''}\nShift+click to ${isLocked ? 'unlock' : 'lock'}`}
                            style={{
                              padding: '4px 8px',
                              borderRadius: 4,
                              border: '1px solid ' + (isLocked ? '#b45309' : 'rgba(148,163,184,0.3)'),
                              background: isLocked ? 'rgba(120,53,15,0.25)' : 'rgba(30,41,59,0.4)',
                              color: '#e2e8f0',
                              fontSize: '0.75rem',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              minHeight: 'auto',
                              textTransform: 'none',
                              boxShadow: 'none',
                            }}
                          >
                            {isLocked && '🔒 '}{displayName} <span style={{ opacity: 0.6 }}>×{loot.qty}</span>
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setRecentlyLooted([])}
                        title="Clear recently looted"
                        aria-label="Clear recently looted"
                        style={{
                          marginLeft: 'auto',
                          padding: '4px 8px',
                          borderRadius: 4,
                          background: 'transparent',
                          color: 'var(--c-text-muted)',
                          border: '1px solid rgba(148,163,184,0.3)',
                          cursor: 'pointer',
                          fontSize: '0.7rem',
                          minHeight: 'auto',
                          textTransform: 'none',
                          boxShadow: 'none',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Left Column: Equipment Slots representation | Right Column: Materials list */}
                  <div className="inventory-grid">

                    {/* Equipment Sheet */}
                    <div className="glass-panel" style={{ padding: '20px' }}>
                      <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Equipped Gear</h3>

                      <div className="equipped-gear-layout" style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '24px 12px', borderRadius: '12px' }}>
                        {/* Hat, Cloak, Belt, Shield slots */}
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

                          {/* BELT SLOT */}
                          {(() => {
                            const item = equipped.belt;
                            const isSelected = selectedEquipSlot === 'belt';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty BELT Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'belt')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>🎗️</span> : <span style={{ fontSize: '0.6rem', color: 'var(--c-text-muted)' }}>BELT</span>}
                              </div>
                            );
                          })()}

                          {/* SHIELD SLOT */}
                          {(() => {
                            const item = equipped.shield;
                            const isSelected = selectedEquipSlot === 'shield';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty SHIELD Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'shield')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>🛡️</span> : <span style={{ fontSize: '0.6rem', color: 'var(--c-text-muted)' }}>SHLD</span>}
                              </div>
                            );
                          })()}

                        </div>

                        {/* Middle Class Image display */}
                        <div style={{ textAlign: 'center' }}>
                          <img src={classTemplate.img} alt={charName} style={{ width: '96px', height: '96px', objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} />
                          <div style={{ marginTop: '10px', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>{classTemplate.name} Silhouette</div>
                        </div>

                        {/* Weapon, Amulet, Ring, Ring 2, Boots */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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

                          {/* RING 2 SLOT */}
                          {(() => {
                            const item = equipped.ring2;
                            const isSelected = selectedEquipSlot === 'ring2';
                            const tooltip = item
                              ? `${item.name} (${item.rarity.toUpperCase()})\n` + Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('\n') + `\n\nClick to view/unequip`
                              : 'Empty RING 2 Slot';
                            return (
                              <div
                                className={`equip-slot ${item ? 'filled' : ''}`}
                                style={isSelected ? { borderColor: 'var(--c-gold)', boxShadow: '0 0 10px var(--c-gold)', transform: 'scale(1.05)', transition: 'all 0.2s' } : { transition: 'all 0.2s' }}
                                onClick={() => item && setSelectedEquipSlot(isSelected ? null : 'ring2')}
                                title={tooltip}
                              >
                                {item ? <span style={{ fontSize: '1.5rem' }}>💍</span> : <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)' }}>RNG2</span>}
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
                        <div className="dofus-slots-container" style={{ display: 'flex', justifyContent: 'center', flexWrap: 'nowrap', gap: '10px' }}>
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
                          legendary: '#fbbf24',
                          mythic: '#ec4899'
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
                            { name: 'Health Points', value: totalEquipStats.hp, label: 'HP', emoji: '❤️', tip: 'Total HP added by your equipment.' },
                            { name: 'Strength', value: totalEquipStats.strength, label: 'Strength', emoji: '🪨', tip: 'Boosts damage for strength-scaling (Earth) spells.' },
                            { name: 'Intelligence', value: totalEquipStats.intelligence, label: 'Intelligence', emoji: '🔥', tip: 'Boosts damage and healing for intelligence-scaling (Fire) spells.' },
                            { name: 'Agility', value: totalEquipStats.agility, label: 'Agility', emoji: '💨', tip: 'Boosts damage for agility-scaling (Air) spells.' },
                            { name: 'Chance', value: totalEquipStats.chance, label: 'Chance', emoji: '💧', tip: 'Boosts damage for chance-scaling (Water) spells and Lucky Strike chance.' },
                            { name: 'Wisdom', value: totalEquipStats.wisdom, label: 'Wisdom', emoji: '🎓', tip: 'Increases XP gain.' },
                            { name: 'AP', value: totalEquipStats.ap, label: 'AP', emoji: '⚡', tip: 'Each AP above the base of 6 gives +15% chance to cast a free second spell on the same turn.' },
                            { name: 'MP', value: totalEquipStats.mp, label: 'MP', emoji: '👟', tip: 'Each MP gives +5% chance to fully dodge an incoming attack, and +10% prospecting (drop rolls).' },
                          ].filter(stat => stat.value !== 0).map(stat => (
                            <div key={stat.name} title={stat.tip} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', cursor: 'help' }}>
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
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase' }}>Gathered Materials</h3>
                        <input
                          type="text"
                          value={inventorySearch}
                          onChange={(e) => setInventorySearch(e.target.value)}
                          placeholder="🔍 Search…"
                          style={{
                            background: 'rgba(0,0,0,0.3)',
                            border: '1px solid var(--c-border)',
                            borderRadius: '6px',
                            color: 'var(--c-text)',
                            padding: '6px 10px',
                            fontSize: '0.75rem',
                            width: '160px',
                            outline: 'none'
                          }}
                        />
                      </div>

                      {/* Category filter chips — keep buckets in sync with getItemCategoryValue() */}
                      {(() => {
                        const categoryCounts: Record<string, number> = { all: 0, consumables: 0, scrolls: 0, keys: 0, runes: 0, materials: 0 };
                        for (const id of Object.keys(inventory)) {
                          const qty = inventory[id] || 0;
                          if (qty <= 0) continue;
                          categoryCounts.all += 1;
                          const cat = getItemCategoryValue(id);
                          if (cat === 1) categoryCounts.consumables += 1;
                          else if (cat === 2) categoryCounts.scrolls += 1;
                          else if (cat === 3) categoryCounts.keys += 1;
                          else if (cat === 4) categoryCounts.runes += 1;
                          else categoryCounts.materials += 1;
                        }
                        const chips: { key: typeof inventoryCategoryFilter; label: string; icon: string }[] = [
                          { key: 'all',         label: 'All',         icon: '📦' },
                          { key: 'consumables', label: 'Consumables', icon: '🍞' },
                          { key: 'scrolls',     label: 'Scrolls',     icon: '📜' },
                          { key: 'keys',        label: 'Keys',        icon: '🔑' },
                          { key: 'runes',       label: 'Runes',       icon: '✨' },
                          { key: 'materials',   label: 'Materials',   icon: '🌿' },
                        ];
                        return (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                            {chips.map(chip => {
                              const active = inventoryCategoryFilter === chip.key;
                              const count = categoryCounts[chip.key];
                              return (
                                <button
                                  key={chip.key}
                                  onClick={() => setInventoryCategoryFilter(chip.key)}
                                  style={{
                                    padding: '5px 10px',
                                    fontSize: '0.72rem',
                                    fontWeight: 'bold',
                                    background: active ? 'rgba(251, 191, 36, 0.15)' : 'rgba(0,0,0,0.25)',
                                    color: active ? 'var(--c-gold)' : 'var(--c-text-muted)',
                                    border: active ? '1px solid var(--c-gold)' : '1px solid var(--c-border)',
                                    borderRadius: '999px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    transition: 'all 0.15s'
                                  }}
                                >
                                  <span>{chip.icon}</span>
                                  <span>{chip.label}</span>
                                  <span style={{ opacity: 0.7, fontSize: '0.65rem' }}>({count})</span>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })()}

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                        {Object.keys(inventory)
                          .filter(id => (inventory[id] || 0) > 0)
                          .map(id => getInventoryItemDetails(id))
                          .filter(mat => {
                            if (inventoryCategoryFilter === 'all') return true;
                            const cat = getItemCategoryValue(mat.id);
                            if (inventoryCategoryFilter === 'consumables') return cat === 1;
                            if (inventoryCategoryFilter === 'scrolls') return cat === 2;
                            if (inventoryCategoryFilter === 'keys') return cat === 3;
                            if (inventoryCategoryFilter === 'runes') return cat === 4;
                            if (inventoryCategoryFilter === 'materials') return cat === 5;
                            return true;
                          })
                          .filter(mat => {
                            const q = inventorySearch.trim().toLowerCase();
                            if (!q) return true;
                            return mat.name.toLowerCase().includes(q) || mat.id.toLowerCase().includes(q);
                          })
                          .sort((a, b) => {
                            const catA = getItemCategoryValue(a.id);
                            const catB = getItemCategoryValue(b.id);
                            if (catA !== catB) return catA - catB;
                            return a.name.localeCompare(b.name);
                          })
                          .map(mat => {
                            const isConsumable = (['bread', 'gudgeon_soup', 'fried_gudgeon', 'tofu_omelette', 'prespic_bristle_stew', 'sand_chest', 'gilded_chest', 'legendary_dragon_chest'].includes(mat.id) || mat.id.startsWith('scroll_')) && (inventory[mat.id] || 0) > 0;
                            const isSelected = selectedInventoryItem === mat.id;
                            const isFoodConsumable = ['bread', 'gudgeon_soup', 'fried_gudgeon', 'tofu_omelette', 'prespic_bristle_stew'].includes(mat.id);
                            const isBreadCoolingDown = isFoodConsumable && breadCooldownRemainingMs > 0;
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
                                title={isConsumable ? (mat.id.endsWith('_chest') ? 'Click to Open / Sell' : 'Click to Eat / Sell') : 'Click to Sell'}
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
                        const mat = getInventoryItemDetails(selectedInventoryItem);
                        if (!mat) return null;
                        const count = inventory[mat.id] || 0;
                        const isFoodMat = ['bread', 'gudgeon_soup', 'fried_gudgeon', 'tofu_omelette', 'prespic_bristle_stew'].includes(mat.id);
                        const isInCombatPanel = activeMonster !== null;
                        const isBreadCoolingDown = isFoodMat && breadCooldownRemainingMs > 0;
                        const isFoodCoolingDown = isBreadCoolingDown;
                        const isFightFoodCapReached = isFoodMat && isInCombatPanel && foodUsesThisCombat >= MAX_FOOD_PER_FIGHT;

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
                                const disabled = isFoodCoolingDown || isFightFoodCapReached || disabledNoEffect;
                                const healLabel =
                                  mat.id === 'gudgeon_soup' ? '+45% HP'
                                    : mat.id === 'fried_gudgeon' ? '+25% HP'
                                      : mat.id === 'tofu_omelette' ? '+55% HP'
                                        : isStew ? '+65% HP, +5% dmg next fight'
                                          : '+35% HP';
                                const label = isFoodCoolingDown
                                  ? `Cooldown ${Math.ceil(breadCooldownRemainingMs / 1000)}s`
                                  : isFightFoodCapReached
                                    ? `Fight Limit (${foodUsesThisCombat}/${MAX_FOOD_PER_FIGHT})`
                                    : disabledNoEffect
                                      ? 'Already at full HP'
                                      : `Eat (${healLabel})${isInCombatPanel ? ` — ${foodUsesThisCombat}/${MAX_FOOD_PER_FIGHT}` : ''}`;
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
                              {['sand_chest', 'gilded_chest', 'legendary_dragon_chest'].includes(mat.id) && count > 0 && (
                                <button
                                  onClick={() => handleOpenChest(mat.id)}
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
                                  Open Chest 📦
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
                        const eqItem = getEquipmentItemFromId(baseId);
                        const baseSig = eqItem ? statsSignature(eqItem) : sig;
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

                      // Filter the stacked groups by slot / rarity / forgemaged toggle.
                      const groupMatchesFilters = (group: { item: EquipmentItem; isMaged: boolean }) => {
                        if (craftedSlotFilter !== 'all' && group.item.slot !== craftedSlotFilter) return false;
                        if (craftedRarityFilter !== 'all' && group.item.rarity !== craftedRarityFilter) return false;
                        if (craftedFmOnly && !group.isMaged) return false;
                        return true;
                      };
                      const filteredBag = stackedBag.filter(groupMatchesFilters);

                      // Chip counts: how many *groups* (item stacks) match each individual chip.
                      const slotCounts: Record<CraftedSlotFilter, number> = { all: stackedBag.length, hat: 0, cloak: 0, weapon: 0, shield: 0, ring: 0, amulet: 0, boots: 0, belt: 0, dofus: 0 };
                      const rarityCounts: Record<CraftedRarityFilter, number> = { all: stackedBag.length, common: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 };
                      let fmCount = 0;
                      for (const g of stackedBag) {
                        if ((slotCounts as any)[g.item.slot] !== undefined) (slotCounts as any)[g.item.slot] += 1;
                        if ((rarityCounts as any)[g.item.rarity] !== undefined) (rarityCounts as any)[g.item.rarity] += 1;
                        if (g.isMaged) fmCount += 1;
                      }

                      const slotOptions: { key: CraftedSlotFilter; label: string }[] = [
                        { key: 'all',    label: 'All slots' },
                        { key: 'hat',    label: 'Hat' },
                        { key: 'cloak',  label: 'Cloak' },
                        { key: 'weapon', label: 'Weapon' },
                        { key: 'shield', label: 'Shield' },
                        { key: 'ring',   label: 'Ring' },
                        { key: 'amulet', label: 'Amulet' },
                        { key: 'boots',  label: 'Boots' },
                        { key: 'belt',   label: 'Belt' },
                        { key: 'dofus',  label: 'Dofus' },
                      ];
                      const rarityOptions: { key: CraftedRarityFilter; label: string }[] = [
                        { key: 'all',       label: 'All rarities' },
                        { key: 'common',    label: 'Common' },
                        { key: 'rare',      label: 'Rare' },
                        { key: 'epic',      label: 'Epic' },
                        { key: 'legendary', label: 'Legendary' },
                        { key: 'mythic',    label: 'Mythic' },
                      ];
                      const filtersActive = craftedSlotFilter !== 'all' || craftedRarityFilter !== 'all' || craftedFmOnly;
                      const selectStyle: React.CSSProperties = {
                        background: 'rgba(0,0,0,0.3)',
                        border: '1px solid var(--c-border)',
                        borderRadius: '6px',
                        color: 'var(--c-text)',
                        padding: '6px 10px',
                        fontSize: '0.75rem',
                        outline: 'none',
                        cursor: 'pointer',
                      };

                      return (
                        <>
                          {/* Compact filter bar — dropdowns + FM toggle on a single line */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '14px' }}>
                            <select
                              value={craftedSlotFilter}
                              onChange={e => setCraftedSlotFilter(e.target.value as CraftedSlotFilter)}
                              style={selectStyle}
                            >
                              {slotOptions.map(o => (
                                <option key={o.key} value={o.key}>{o.label} ({slotCounts[o.key]})</option>
                              ))}
                            </select>
                            <select
                              value={craftedRarityFilter}
                              onChange={e => setCraftedRarityFilter(e.target.value as CraftedRarityFilter)}
                              style={selectStyle}
                            >
                              {rarityOptions.map(o => (
                                <option key={o.key} value={o.key}>{o.label} ({rarityCounts[o.key]})</option>
                              ))}
                            </select>
                            <button
                              onClick={() => setCraftedFmOnly(v => !v)}
                              title="Show only forgemaged items"
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.72rem',
                                fontWeight: 'bold',
                                background: craftedFmOnly ? 'rgba(168, 85, 247, 0.18)' : 'rgba(0,0,0,0.25)',
                                color: craftedFmOnly ? '#c084fc' : 'var(--c-text-muted)',
                                border: craftedFmOnly ? '1px solid #a855f7' : '1px solid var(--c-border)',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                            >
                              ✨ Forgemaged ({fmCount})
                            </button>
                            <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                              {filteredBag.length} of {stackedBag.length} stack{stackedBag.length === 1 ? '' : 's'}
                            </span>
                            {filtersActive && (
                              <button
                                onClick={() => { setCraftedSlotFilter('all'); setCraftedRarityFilter('all'); setCraftedFmOnly(false); }}
                                style={{
                                  padding: '6px 10px',
                                  fontSize: '0.7rem',
                                  fontWeight: 'bold',
                                  background: 'transparent',
                                  color: 'var(--c-text-muted)',
                                  border: '1px dashed var(--c-border)',
                                  borderRadius: '6px',
                                  cursor: 'pointer'
                                }}
                              >
                                ✕ Clear
                              </button>
                            )}
                          </div>

                          {filteredBag.length > 0 ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                              {filteredBag.map(({ item, count, instances, isMaged }) => {
                            const rarityColor = item.rarity === 'mythic' ? '#ec4899' : item.rarity === 'legendary' ? '#f59e0b' : item.rarity === 'epic' ? '#a855f7' : item.rarity === 'rare' ? '#3b82f6' : '#94a3b8';
                            const baseId = item.id.split('-')[0];
                            const isLocked = lockedItems.has(baseId);
                            return (
                              <div
                                key={instances[0].id}
                                className="gear-item-card"
                                onDoubleClick={() => handleEquip(instances[0])}
                                onClick={(e) => {
                                  if (e.shiftKey) toggleItemLock(baseId);
                                }}
                                title="Double-click to equip • Shift+click to toggle lock"
                                style={{
                                  ...(isMaged ? { border: '1px solid #a855f7', boxShadow: 'inset 0 0 12px rgba(168,85,247,0.08)' } : {}),
                                  ...(isLocked ? { outline: '2px solid #b45309' } : {}),
                                  cursor: 'pointer',
                                }}
                              >
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                                  <ItemIcon slot={item.slot} rarity={item.rarity} size={40} itemId={item.id} itemName={item.name} />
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
                                    onClick={async () => {
                                      if (count === 1) {
                                        breakItemsIntoRunes([instances[0]]);
                                      } else {
                                        const qtyStr = await dialog.prompt(`How many ${item.name} to break? (Max: ${count})`, String(count));
                                        if (!qtyStr) return;
                                        const qty = parseInt(qtyStr, 10);
                                        if (isNaN(qty) || qty <= 0) return;
                                        const actualQty = Math.min(qty, count);
                                        breakItemsIntoRunes(instances.slice(0, actualQty));
                                      }
                                    }}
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
                                    Break {count > 1 ? `(${count}) ` : ''}🔨
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                            </div>
                          ) : (
                            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                              {stackedBag.length === 0
                                ? 'No crafted equipment in your bag yet. Go to the Crafting Workshop to build some gear!'
                                : 'No items match the selected filters. Try clearing them.'}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {activeTab === 'social' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="zaap-anomaly-sub-tabs" style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--c-border)', paddingBottom: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setSocialSubTab('leaderboard')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: socialSubTab === 'leaderboard' ? 'linear-gradient(135deg, var(--c-gold), #b45309)' : 'rgba(255,255,255,0.05)',
                        border: socialSubTab === 'leaderboard' ? '1px solid var(--c-gold)' : '1px solid rgba(255,255,255,0.1)',
                        color: socialSubTab === 'leaderboard' ? '#000' : '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🏆 Leaderboards
                    </button>
                    <button
                      onClick={() => setSocialSubTab('world_boss')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: socialSubTab === 'world_boss' ? 'linear-gradient(135deg, #7c3aed, #4c1d95)' : 'rgba(255,255,255,0.05)',
                        border: socialSubTab === 'world_boss' ? '1px solid #a78bfa' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      👿 World Boss
                    </button>
                  </div>

                  {socialSubTab === 'leaderboard' && (
                    <div className="social-grid">
                    {/* Left Column: Online Players */}
                    <div className="glass-panel" style={{ padding: '20px' }}>
                      <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 'bold', color: 'var(--c-gold)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        👥 Players ({allCharactersList.length})
                      </h3>
                      <div className="social-players-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, overflowY: 'auto' }}>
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
                                  <button
                                    onClick={() => setInspectedPlayer(player)}
                                    style={{
                                      padding: '4px 8px',
                                      background: 'rgba(255, 255, 255, 0.05)',
                                      border: '1px solid rgba(255, 255, 255, 0.1)',
                                      color: 'var(--c-gold)',
                                      borderRadius: '4px',
                                      fontSize: '0.65rem',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                      marginTop: '4px',
                                      transition: 'all 0.2s',
                                    }}
                                    onMouseOver={e => e.currentTarget.style.background = 'rgba(251, 191, 36, 0.15)'}
                                    onMouseOut={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                                  >
                                    🔍 Inspect
                                  </button>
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
                            title="Refresh Leaderboard"
                            style={{
                              padding: '6px 10px',
                              borderRadius: '4px',
                              border: 'none',
                              background: 'rgba(255,255,255,0.05)',
                              color: 'var(--c-gold)',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              minHeight: 'auto',
                              textTransform: 'none',
                              boxShadow: 'none'
                            }}
                          >
                            {loadingLeaderboard ? '⏳' : '🔄'}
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
                )}

                  {socialSubTab === 'world_boss' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                      {/* Active Combat Overlay / Panel */}
                      {worldBossCombat && worldBossCombat.isActive ? (
                        <div className="glass-panel" style={{
                          padding: '30px',
                          background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(76,29,149,0.15))',
                          border: '2px solid #a78bfa',
                          borderRadius: '12px',
                          textAlign: 'center'
                        }}>
                          <span style={{ background: '#7c3aed', color: '#fff', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                            ⚔️ CHALLENGE IN PROGRESS ⚔️
                          </span>
                          <h2 style={{ color: '#fff', fontSize: '1.8rem', margin: '12px 0' }}>FIGHTING THE WORLD BOSS</h2>
                          
                          {/* Combat status grids */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', margin: '20px 0' }} className="responsive-grid">
                            {/* Player Status */}
                            <div className="glass-panel" style={{ padding: '16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                              <h4 style={{ color: 'var(--c-gold)', margin: '0 0 10px 0', fontSize: '1.1rem' }}>👤 {charName}</h4>
                              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#ef4444', marginBottom: '8px' }}>
                                ❤️ {worldBossCombat.playerHp.toLocaleString()} / {worldBossCombat.playerMaxHp.toLocaleString()} HP
                              </div>
                              <div style={{ height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                                <div style={{
                                  height: '100%',
                                  width: `${(worldBossCombat.playerHp / worldBossCombat.playerMaxHp) * 100}%`,
                                  background: '#ef4444',
                                  transition: 'width 0.2s'
                                }} />
                              </div>
                            </div>
                            
                            {/* Boss Status */}
                            <div className="glass-panel" style={{ padding: '16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                              <h4 style={{ color: '#a78bfa', margin: '0 0 10px 0', fontSize: '1.1rem' }}>👹 {worldBossServer?.name || 'World Boss'}</h4>
                              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#a78bfa', marginBottom: '8px' }}>
                                ☠️ {worldBossCombat.bossHp.toLocaleString()} / {worldBossCombat.bossMaxHp.toLocaleString()} HP
                              </div>
                              <div style={{ height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                                <div style={{
                                  height: '100%',
                                  width: `${(worldBossCombat.bossHp / worldBossCombat.bossMaxHp) * 100}%`,
                                  background: '#7c3aed',
                                  transition: 'width 0.2s'
                                }} />
                              </div>
                            </div>
                          </div>

                          <div className="glass-panel" style={{ padding: '12px', background: '#00000040', marginBottom: '20px' }}>
                            <div style={{ fontSize: '0.85rem', color: '#a78bfa', textTransform: 'uppercase', fontWeight: 'bold' }}>Total damage dealt this run</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#fff' }}>💥 {worldBossCombat.damageDealt.toLocaleString()}</div>
                          </div>

                          {/* Scrollable combat log */}
                          <div className="glass-panel" style={{
                            padding: '16px',
                            background: 'rgba(0,0,0,0.5)',
                            borderRadius: '8px',
                            maxHeight: '200px',
                            overflowY: 'auto',
                            textAlign: 'left',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            fontFamily: 'monospace',
                            fontSize: '0.85rem'
                          }}>
                            {worldBossCombat.logs.map((log, lIdx) => (
                              <div key={lIdx} style={{
                                color: log.startsWith('🗡️') ? '#fff' : log.startsWith('💥') ? '#ef4444' : log.startsWith('💀') ? '#f59e0b' : '#34d399'
                              }}>
                                {log}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Main World Boss Landing Panel */}
                          {worldBossLoading && !worldBossServer ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: '#a78bfa' }}>
                              <div className="loading-spinner" style={{ margin: '0 auto 16px auto', borderTopColor: '#7c3aed' }} />
                              Loading Realm Boss status...
                            </div>
                          ) : worldBossServer ? (() => {
                            const isDead = worldBossServer.hp <= 0;
                            const progressPct = Math.min(100, (worldBossServer.hp / worldBossServer.max_hp) * 100);
                            const playerDmg = getSortedContributors(worldBossServer.contributors)
                              .find(c => c.id === activeCharId || c.name === charName)?.damage || 0;
                            const hasClaimed = claimedWorldBosses.includes(worldBossServer.id);
                            
                            const cooldownMs = 10 * 60 * 1000;
                            const now = Date.now();
                            const cdRemaining = cooldownMs - (now - lastWorldBossChallenge);
                            const hasCd = cdRemaining > 0;

                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {/* Banner */}
                                <div className="glass-panel" style={{
                                  padding: '30px',
                                  background: isDead
                                    ? 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(4,120,87,0.1))'
                                    : 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(76,29,149,0.15))',
                                  border: isDead ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(167,139,250,0.4)',
                                  borderRadius: '12px',
                                  position: 'relative',
                                  overflow: 'hidden'
                                }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
                                    <div>
                                      <span style={{
                                        background: isDead ? '#10b981' : '#7c3aed',
                                        color: '#fff',
                                        padding: '3px 8px',
                                        borderRadius: '4px',
                                        fontSize: '0.7rem',
                                        fontWeight: 'bold',
                                        textTransform: 'uppercase',
                                        letterSpacing: '1px'
                                      }}>
                                        {isDead ? 'DEFEATED' : 'ACTIVE REALM BOSS'}
                                      </span>
                                      <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#fff', margin: '8px 0 4px 0', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                                        👹 {worldBossServer.name}
                                      </h2>
                                      <p style={{ margin: 0, color: '#a78bfa', fontSize: '0.85rem' }}>
                                        This boss is shared across all players in the realm! Chip at its massive HP pool to earn weekly rewards.
                                      </p>
                                    </div>
                                    <div className="glass-panel" style={{ padding: '8px 16px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(167,139,250,0.3)' }}>
                                      <div style={{ fontSize: '0.75rem', color: '#a78bfa', textTransform: 'uppercase', fontWeight: 'bold' }}>Server Sync</div>
                                      <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#fff' }}>✓ Real-time Sync</div>
                                    </div>
                                  </div>

                                  {/* HP Progress Bar */}
                                  <div style={{ marginTop: '24px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px', color: '#e2e8f0' }}>
                                      <span>Boss Health Pool</span>
                                      <span style={{ fontWeight: 'bold' }}>
                                        {worldBossServer.hp.toLocaleString()} / {worldBossServer.max_hp.toLocaleString()} HP ({progressPct.toFixed(3)}%)
                                      </span>
                                    </div>
                                    <div style={{ height: '20px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', padding: '2px' }}>
                                      <div style={{
                                        height: '100%',
                                        width: `${progressPct}%`,
                                        background: isDead
                                          ? 'linear-gradient(90deg, #10b981, #059669)'
                                          : 'linear-gradient(90deg, #7c3aed, #4c1d95)',
                                        borderRadius: '8px',
                                        transition: 'width 0.5s ease-in-out'
                                      }} />
                                    </div>
                                  </div>

                                  {/* Actions Block */}
                                  <div style={{ marginTop: '24px', display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    {!isDead ? (
                                      <button
                                        onClick={startWorldBossChallenge}
                                        disabled={hasCd}
                                        style={{
                                          padding: '12px 24px',
                                          fontSize: '0.95rem',
                                          fontWeight: 'bold',
                                          borderRadius: '6px',
                                          background: hasCd ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #7c3aed, #4c1d95)',
                                          border: hasCd ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                          color: hasCd ? '#64748b' : '#fff',
                                          cursor: hasCd ? 'not-allowed' : 'pointer',
                                          boxShadow: hasCd ? 'none' : '0 4px 10px rgba(124,58,237,0.4)',
                                          transition: 'all 0.2s'
                                        }}
                                      >
                                        {hasCd
                                          ? `⏳ Challenge On Cooldown (${Math.ceil(cdRemaining / 1000)}s)`
                                          : '🗡️ Challenge World Boss'}
                                      </button>
                                    ) : (
                                      <>
                                        {playerDmg > 0 && !hasClaimed ? (
                                          <button
                                            onClick={() => claimWorldBossReward(worldBossServer.id)}
                                            style={{
                                              padding: '12px 24px',
                                              fontSize: '0.95rem',
                                              fontWeight: 'bold',
                                              borderRadius: '6px',
                                              background: 'linear-gradient(135deg, #10b981, #059669)',
                                              border: 'none',
                                              color: '#fff',
                                              cursor: 'pointer',
                                              boxShadow: '0 4px 10px rgba(16,185,129,0.4)',
                                              transition: 'all 0.2s'
                                            }}
                                          >
                                            🎁 Claim Defeat Rewards
                                          </button>
                                        ) : hasClaimed ? (
                                          <span style={{ fontSize: '0.9rem', color: '#10b981', fontWeight: 'bold' }}>
                                            ✓ Rewards Claimed! Waiting for next spawn cycle.
                                          </span>
                                        ) : (
                                          <span style={{ fontSize: '0.9rem', color: '#ef4444' }}>
                                            No damage contributed this cycle. Try next spawn!
                                          </span>
                                        )}
                                      </>
                                    )}

                                    <button
                                      onClick={refreshWorldBoss}
                                      style={{
                                        padding: '10px 16px',
                                        fontSize: '0.85rem',
                                        fontWeight: 'bold',
                                        borderRadius: '6px',
                                        background: 'rgba(255,255,255,0.05)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        color: '#fff',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      🔄 Refresh Status
                                    </button>
                                  </div>
                                </div>

                                {/* Detail Columns */}
                                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                                  
                                  {/* Damage Leaderboard */}
                                  <div className="glass-panel" style={{ padding: '20px', flex: '1 1 350px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: 'bold', color: '#a78bfa', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      ⚔️ Contribution Leaderboard
                                    </h3>
                                    
                                    <div style={{ overflowX: 'auto' }}>
                                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                                        <thead>
                                          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#a78bfa' }}>
                                            <th style={{ padding: '8px' }}>Rank</th>
                                            <th style={{ padding: '8px' }}>Player</th>
                                            <th style={{ padding: '8px', textAlign: 'right' }}>Total Damage</th>
                                            <th style={{ padding: '8px', textAlign: 'right' }}>Share</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {(() => {
                                            const sorted = getSortedContributors(worldBossServer.contributors);
                                            if (sorted.length === 0) {
                                              return (
                                                <tr>
                                                  <td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                                                    No damage contributions recorded yet for this boss cycle.
                                                  </td>
                                                </tr>
                                              );
                                            }
                                            return sorted.map((c, rIdx) => {
                                              const rank = rIdx + 1;
                                              const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
                                              const pct = worldBossServer.max_hp > 0 ? (c.damage / worldBossServer.max_hp) * 100 : 0;
                                              const isPlayer = c.id === activeCharId || c.name === charName;

                                              return (
                                                <tr key={c.id} style={{
                                                  borderBottom: '1px solid rgba(255,255,255,0.03)',
                                                  background: isPlayer ? 'rgba(124,58,237,0.1)' : 'transparent',
                                                  fontWeight: isPlayer ? 'bold' : 'normal'
                                                }}>
                                                  <td style={{ padding: '8px' }}>{medal || rank}</td>
                                                  <td style={{ padding: '8px', color: isPlayer ? 'var(--c-gold)' : '#fff' }}>
                                                    {c.name} {isPlayer && '(You)'}
                                                    {rank === 1 && <span style={{ fontSize: '0.65rem', color: '#f59e0b', marginLeft: '6px' }}>👑 Weekly Leader</span>}
                                                  </td>
                                                  <td style={{ padding: '8px', textAlign: 'right' }}>{c.damage.toLocaleString()}</td>
                                                  <td style={{ padding: '8px', textAlign: 'right', color: '#a78bfa' }}>{pct.toFixed(2)}%</td>
                                                </tr>
                                              );
                                            });
                                          })()}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>

                                  {/* Rewards Info Panel */}
                                  <div className="glass-panel" style={{ padding: '20px', flex: '1 1 350px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#a78bfa' }}>
                                      🎁 Defeat Rewards Tier Info
                                    </h3>
                                    <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.8rem' }}>
                                      Contribute to the fight and receive rewards automatically when the boss falls:
                                    </p>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                      <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid #f59e0b', borderRadius: '4px' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}>👑 Weekly MVP (Top Contributor)</div>
                                        <div style={{ fontSize: '0.75rem', color: '#f59e0b' }}>Exclusive Week Title: « World Slayer »</div>
                                      </div>
                                      <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid #a78bfa', borderRadius: '4px' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}> Tier 1 (10M+ Damage)</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>+10,000 Kamas, +50 Almatokens</div>
                                      </div>
                                      <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid #60a5fa', borderRadius: '4px' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}> Tier 2 (1M+ Damage)</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>+5,000 Kamas, +20 Almatokens</div>
                                      </div>
                                      <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid #34d399', borderRadius: '4px' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}> Tier 3 (100k+ Damage)</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>+1,000 Kamas, +5 Almatokens</div>
                                      </div>
                                      <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid #64748b', borderRadius: '4px' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#fff' }}> Tier 4 (Participation)</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>+200 Kamas, +1 Almatoken</div>
                                      </div>
                                    </div>

                                    {playerDmg > 0 && (
                                      <div style={{ padding: '10px', background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '6px', textAlign: 'center' }}>
                                        <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 'bold' }}>
                                          Your current Contribution: {playerDmg.toLocaleString()} damage
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                </div>
                              </div>
                            );
                          })() : (
                            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                              Realm Boss details unavailable.
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'mastery' && (
                <MasteryTab
                  mastery={mastery}
                  level={level}
                  gold={gold}
                  hirelings={hirelings}
                  handleHireHireling={handleHireHireling}
                  handleAssignHireling={handleAssignHireling}
                />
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
                                {(() => {
                                  const hasPet = !!pets[id] || (petEggs[id] || 0) > 0;
                                  return (
                                    <button
                                      onClick={() => buyPetEgg(id)}
                                      disabled={hasPet || gold < template.eggCost}
                                      className="btn btn-secondary"
                                      style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 'bold', display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}
                                    >
                                      {hasPet ? (
                                        <span>ALREADY OWNED</span>
                                      ) : (
                                        <>
                                          <span>Buy Egg</span>
                                          <span style={{ color: 'var(--c-gold)', fontSize: '0.65rem' }}>{template.eggCost}g</span>
                                        </>
                                      )}
                                    </button>
                                  );
                                })()}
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
                              const mega = MEGA_PETS[pet.id];
                              const mythic = MYTHIC_PETS[pet.id];
                              const petEmoji = pet.isMythic && mythic
                                ? mythic.mythicEmoji
                                : pet.isMega && mega ? mega.megaEmoji : template.emoji;

                              return (
                                <div key={pet.id} style={{ padding: '12px', background: pet.active ? 'rgba(251, 191, 36, 0.04)' : 'rgba(255,255,255,0.01)', border: pet.active ? '1px solid var(--c-gold)' : '1px solid var(--c-border)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <span style={{ fontSize: '2rem' }}>{petEmoji}</span>
                                      <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: pet.active ? 'var(--c-gold)' : '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                          <span>{pet.name}</span>
                                          {pet.active && <span style={{ fontSize: '0.75rem', color: 'var(--c-gold)' }}>🌟</span>}
                                          {pet.isMega && !pet.isMythic && <span style={{ fontSize: '0.65rem', background: 'var(--c-gold)', color: '#000', padding: '1px 4px', borderRadius: '3px', fontWeight: 'bold' }}>🧬 MEGA</span>}
                                          {pet.isMythic && <span style={{ fontSize: '0.65rem', background: '#a855f7', color: '#fff', padding: '1px 4px', borderRadius: '3px', fontWeight: 'bold' }}>✨ MYTHIC</span>}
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
                                        Bonus: {pet.isMythic && mythic ? template.getBonusText(Math.round(pet.level * mythic.bonusMultiplier)) : (pet.isMega && mega ? template.getBonusText(Math.round(pet.level * mega.bonusMultiplier)) : template.getBonusText(pet.level))}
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

                                  {/* Mega Evolution Action Section */}
                                  {pet.level >= 50 && !pet.isMega && mega && (() => {
                                    const { eligible, missing } = canEvolveMega(pet.id, pet.level, inventory);
                                    const tooltip = !eligible && missing && missing.length > 0
                                      ? `Need ${missing.map(m => `${m.needed - m.have}x ${ITEMS_DATABASE[m.itemId]?.name || m.itemId}`).join(', ')}`
                                      : !eligible
                                        ? 'Cannot evolve right now'
                                        : 'Evolve to Mega form';
                                    return (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(251, 191, 36, 0.08)', padding: '10px', borderRadius: '6px', border: '1px solid var(--c-gold)', marginTop: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <div style={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--c-gold)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span>🧬 Evolve to Mega</span>
                                          </div>
                                          <button
                                            onClick={() => evolvePetMega(pet.id)}
                                            disabled={!eligible}
                                            title={tooltip}
                                            className="btn"
                                            style={{
                                              padding: '4px 10px',
                                              fontSize: '0.75rem',
                                              fontWeight: 'bold',
                                              background: eligible ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                              color: eligible ? '#000' : 'var(--c-text-muted)',
                                              border: 'none',
                                              borderRadius: '4px',
                                              cursor: eligible ? 'pointer' : 'not-allowed',
                                              opacity: eligible ? 1 : 0.55
                                            }}
                                          >
                                            🧬 Evolve
                                          </button>
                                        </div>
                                        <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)', lineHeight: '1.3' }}>
                                          {mega.megaDescription}
                                        </p>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '0.65rem' }}>
                                          <span style={{ color: 'var(--c-text-muted)' }}>Cost:</span>
                                          {mega.evolveCost.map(cost => {
                                            const itemDef = ITEMS_DATABASE[cost.itemId];
                                            const have = inventory[cost.itemId] || 0;
                                            const meets = have >= cost.qty;
                                            return (
                                              <span key={cost.itemId} style={{ color: meets ? 'var(--c-green)' : 'var(--c-red)', fontWeight: 'bold' }}>
                                                {itemDef ? itemDef.name : cost.itemId} ({have}/{cost.qty})
                                              </span>
                                            );
                                          })}
                                        </div>
                                        {!eligible && missing && missing.length > 0 && (
                                          <div style={{ fontSize: '0.65rem', color: '#f87171', fontWeight: 'bold' }}>
                                            ⚠️ Missing {missing.map(m => `${m.needed - m.have}x ${ITEMS_DATABASE[m.itemId]?.name || m.itemId}`).join(', ')}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })()}
                                  {pet.level >= 100 && pet.isMega && !pet.isMythic && MYTHIC_PETS[pet.id] && (() => {
                                    const mythic = MYTHIC_PETS[pet.id];
                                    const { eligible, missing } = canEvolveMythic(pet.id, pet.level, !!pet.isMega, inventory);
                                    const tooltip = !eligible && missing && missing.length > 0
                                      ? `Need ${missing.map(m => `${m.needed - m.have}x ${ITEMS_DATABASE[m.itemId]?.name || m.itemId}`).join(', ')}`
                                      : !eligible
                                        ? 'Cannot ascend right now'
                                        : 'Ascend to Mythic form';
                                    return (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(168, 85, 247, 0.10)', padding: '10px', borderRadius: '6px', border: '1px solid #a855f7', marginTop: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <div style={{ fontWeight: 'bold', fontSize: '0.8rem', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span>✨🧬 Ascend to Mythic</span>
                                          </div>
                                          <button
                                            onClick={() => evolvePetMythic(pet.id)}
                                            disabled={!eligible}
                                            title={tooltip}
                                            className="btn"
                                            style={{
                                              padding: '4px 10px',
                                              fontSize: '0.75rem',
                                              fontWeight: 'bold',
                                              background: eligible ? '#a855f7' : 'rgba(255,255,255,0.05)',
                                              color: eligible ? '#fff' : 'var(--c-text-muted)',
                                              border: 'none',
                                              borderRadius: '4px',
                                              cursor: eligible ? 'pointer' : 'not-allowed',
                                              opacity: eligible ? 1 : 0.55
                                            }}
                                          >
                                            ✨ Ascend
                                          </button>
                                        </div>
                                        <p style={{ margin: '0', fontSize: '0.7rem', color: 'var(--c-text-muted)', lineHeight: '1.3' }}>
                                          {mythic.mythicDescription}
                                        </p>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '0.65rem' }}>
                                          <span style={{ color: 'var(--c-text-muted)' }}>Cost:</span>
                                          {mythic.evolveCost.map(cost => {
                                            const itemDef = ITEMS_DATABASE[cost.itemId];
                                            const have = inventory[cost.itemId] || 0;
                                            const meets = have >= cost.qty;
                                            return (
                                              <span key={cost.itemId} style={{ color: meets ? 'var(--c-green)' : 'var(--c-red)', fontWeight: 'bold' }}>
                                                {itemDef ? itemDef.name : cost.itemId} ({have}/{cost.qty})
                                              </span>
                                            );
                                          })}
                                        </div>
                                        {!eligible && missing && missing.length > 0 && (
                                          <div style={{ fontSize: '0.65rem', color: '#f87171', fontWeight: 'bold' }}>
                                            ⚠️ Missing {missing.map(m => `${m.needed - m.have}x ${ITEMS_DATABASE[m.itemId]?.name || m.itemId}`).join(', ')}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })()}
                                  {pet.isMythic && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(168, 85, 247, 0.10)', padding: '6px 10px', borderRadius: '6px', border: '1px solid #a855f7', marginTop: '4px' }}>
                                      <span style={{ fontSize: '0.7rem', color: '#c084fc', fontWeight: 'bold' }}>
                                        ✨🧬 MYTHIC FORM — final ascended evolution
                                      </span>
                                    </div>
                                  )}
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
                                    ) : (() => {
                                      const tpl = ITEMS_DATABASE[mount.id];
                                      const baseStats = tpl?.stats || {};
                                      const baseStatPieces: string[] = [];
                                      const totalHp = (mount.level * 2) + (baseStats.hp || 0);
                                      if (baseStats.strength)     baseStatPieces.push(`+${baseStats.strength} Strength`);
                                      if (baseStats.intelligence) baseStatPieces.push(`+${baseStats.intelligence} Intelligence`);
                                      if (baseStats.agility)      baseStatPieces.push(`+${baseStats.agility} Agility`);
                                      if (baseStats.chance)       baseStatPieces.push(`+${baseStats.chance} Chance`);
                                      if (baseStats.wisdom)       baseStatPieces.push(`+${baseStats.wisdom} Wisdom`);
                                      if (baseStats.ap)           baseStatPieces.push(`+${baseStats.ap} AP`);
                                      if (baseStats.mp)           baseStatPieces.push(`+${baseStats.mp} MP`);
                                      if (baseStats.damage)       baseStatPieces.push(`+${baseStats.damage} Damage`);
                                      return (
                                        <span>
                                          +{totalHp} HP
                                          {baseStatPieces.length > 0 && `, ${baseStatPieces.join(', ')}`}
                                          {mount.id === 'golden_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Wisdom`}
                                          {mount.id === 'crimson_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Strength`}
                                          {mount.id === 'ebony_dragoturkey' && `, +${Math.floor(mount.level * 0.8)} Agility`}
                                          {mount.id === 'plum_dragoturkey' && `, +${Math.floor(mount.level * 0.3)} Damage, +1 Range`}
                                        </span>
                                      );
                                    })()}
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
                          const isPurchased = purchasedTitles.includes(t.id);
                          const isAchievementUnlocked = completedAchievements.some(id => {
                            const ach = ACHIEVEMENTS_DATABASE.find(a => a.id === id);
                            return ach?.titleReward === t.id;
                          });
                          const isUnlocked = isPurchased || isAchievementUnlocked;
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

                    {(() => {
                      // Pre-compute status for every achievement so filter counts and the grid stay in sync.
                      const computed = ACHIEVEMENTS_DATABASE.map(ach => {
                        const progress = ach.checkProgress(achievementStats, level, mastery, pets, completedQuests);
                        const isClaimed = completedAchievements.includes(ach.id);
                        const isReady = !isClaimed && progress >= ach.targetCount;
                        const isInProgress = !isClaimed && !isReady && progress > 0;
                        const isLocked = !isClaimed && !isReady && progress === 0;
                        let status: AchievementStatusFilter = 'locked';
                        if (isClaimed) status = 'claimed';
                        else if (isReady) status = 'ready';
                        else if (isInProgress) status = 'in_progress';
                        else if (isLocked) status = 'locked';
                        return { ach, progress, isClaimed, isReady, isInProgress, isLocked, status };
                      });

                      const catCounts: Record<AchievementCategoryFilter, number> = { all: computed.length, level: 0, combat: 0, gathering: 0, crafting: 0, pet: 0, quest: 0 };
                      const statusCounts: Record<AchievementStatusFilter, number> = { all: computed.length, in_progress: 0, ready: 0, claimed: 0, locked: 0 };
                      for (const c of computed) {
                        if ((catCounts as any)[c.ach.category] !== undefined) (catCounts as any)[c.ach.category] += 1;
                        statusCounts[c.status] += 1;
                      }

                      const catOptions: { key: AchievementCategoryFilter; label: string }[] = [
                        { key: 'all',       label: 'All categories' },
                        { key: 'level',     label: 'Level' },
                        { key: 'combat',    label: 'Combat' },
                        { key: 'gathering', label: 'Gathering' },
                        { key: 'crafting',  label: 'Crafting' },
                        { key: 'pet',       label: 'Pet' },
                        { key: 'quest',     label: 'Quest' },
                      ];
                      const statusOptions: { key: AchievementStatusFilter; label: string }[] = [
                        { key: 'all',         label: 'All statuses' },
                        { key: 'ready',       label: 'Ready to claim' },
                        { key: 'in_progress', label: 'In progress' },
                        { key: 'locked',      label: 'Locked' },
                        { key: 'claimed',     label: 'Claimed' },
                      ];
                      const achFiltersActive = achievementCategoryFilter !== 'all' || achievementStatusFilter !== 'all';
                      const achSelectStyle: React.CSSProperties = {
                        background: 'rgba(0,0,0,0.3)',
                        border: '1px solid var(--c-border)',
                        borderRadius: '6px',
                        color: 'var(--c-text)',
                        padding: '6px 10px',
                        fontSize: '0.75rem',
                        outline: 'none',
                        cursor: 'pointer',
                      };
                      const filtered = computed.filter(c => {
                        if (achievementCategoryFilter !== 'all' && c.ach.category !== achievementCategoryFilter) return false;
                        if (achievementStatusFilter !== 'all' && c.status !== achievementStatusFilter) return false;
                        return true;
                      });

                      return (
                        <>
                          {/* Compact filter bar */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '14px' }}>
                            <select
                              value={achievementCategoryFilter}
                              onChange={e => setAchievementCategoryFilter(e.target.value as AchievementCategoryFilter)}
                              style={achSelectStyle}
                            >
                              {catOptions.map(o => (
                                <option key={o.key} value={o.key}>{o.label} ({catCounts[o.key]})</option>
                              ))}
                            </select>
                            <select
                              value={achievementStatusFilter}
                              onChange={e => setAchievementStatusFilter(e.target.value as AchievementStatusFilter)}
                              style={achSelectStyle}
                            >
                              {statusOptions.map(o => (
                                <option key={o.key} value={o.key}>{o.label} ({statusCounts[o.key]})</option>
                              ))}
                            </select>
                            <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                              {filtered.length} of {computed.length} achievement{computed.length === 1 ? '' : 's'}
                            </span>
                            {achFiltersActive && (
                              <button
                                onClick={() => { setAchievementCategoryFilter('all'); setAchievementStatusFilter('all'); }}
                                style={{
                                  padding: '6px 10px',
                                  fontSize: '0.7rem',
                                  fontWeight: 'bold',
                                  background: 'transparent',
                                  color: 'var(--c-text-muted)',
                                  border: '1px dashed var(--c-border)',
                                  borderRadius: '6px',
                                  cursor: 'pointer'
                                }}
                              >
                                ✕ Clear
                              </button>
                            )}
                          </div>

                          {filtered.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                              No achievements match the selected filters.
                            </div>
                          ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                      {filtered.map(({ ach, progress, isClaimed, isReady: isCompleted }) => {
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
                          )}
                        </>
                      );
                    })()}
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
                    <button
                      onClick={() => setQuestsSubTab('daily')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'daily' ? 'linear-gradient(135deg, #f59e0b, #b45309)' : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'daily' ? '1px solid #fbbf24' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      📋 Daily Contracts
                    </button>
                    <button
                      onClick={() => setQuestsSubTab('seasonal')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: questsSubTab === 'seasonal' ? 'linear-gradient(135deg, #ec4899, #be185d)' : 'rgba(255,255,255,0.05)',
                        border: questsSubTab === 'seasonal' ? '1px solid #f472b6' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🏆 Seasonal Ladder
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
                            Visit famous NPCs in Astrub, accept their challenges, and prove your dedication to earn rare items, gold, and experience.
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

                      {/* Quest filter tabs (active / available / completed) */}
                      {(() => {
                        const counts = {
                          all: QUESTS_DATABASE.length,
                          active: Object.keys(activeQuests).length,
                          completed: completedQuests.length,
                          available: QUESTS_DATABASE.filter(q => !activeQuests[q.id] && !completedQuests.includes(q.id)).length,
                        };
                        const tabs: { key: typeof questsFilter; label: string; icon: string; color: string }[] = [
                          { key: 'all',       label: 'All',         icon: '📚', color: 'var(--c-gold)' },
                          { key: 'active',    label: 'In Progress', icon: '⏳', color: '#fbbf24' },
                          { key: 'available', label: 'Available',   icon: '🆕', color: '#60a5fa' },
                          { key: 'completed', label: 'Completed',   icon: '✓',  color: 'var(--c-green)' },
                        ];
                        return (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {tabs.map(tab => {
                              const active = questsFilter === tab.key;
                              return (
                                <button
                                  key={tab.key}
                                  onClick={() => { setQuestsFilter(tab.key); setQuestsPage(0); }}
                                  style={{
                                    padding: '8px 14px',
                                    fontSize: '0.78rem',
                                    fontWeight: 'bold',
                                    background: active ? `${tab.color}22` : 'rgba(0,0,0,0.25)',
                                    color: active ? tab.color : 'var(--c-text-muted)',
                                    border: active ? `1px solid ${tab.color}` : '1px solid var(--c-border)',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    transition: 'all 0.15s'
                                  }}
                                >
                                  <span>{tab.icon}</span>
                                  <span>{tab.label}</span>
                                  <span style={{ opacity: 0.7, fontSize: '0.7rem' }}>({counts[tab.key]})</span>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })()}

                      {/* Quests Grid (paginated + memoized cards) */}
                      {(() => {
                        const filtered = QUESTS_DATABASE.filter(q => {
                          if (questsFilter === 'all') return true;
                          if (questsFilter === 'active') return !!activeQuests[q.id];
                          if (questsFilter === 'completed') return completedQuests.includes(q.id);
                          if (questsFilter === 'available') return !activeQuests[q.id] && !completedQuests.includes(q.id);
                          return true;
                        });
                        const total = filtered.length;
                        if (total === 0) {
                          return (
                            <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                              {questsFilter === 'active' && 'No quests in progress. Pick one up from the Available tab!'}
                              {questsFilter === 'completed' && 'You haven\'t completed any quests yet. Get out there!'}
                              {questsFilter === 'available' && 'No more quests available — you\'ve started or finished them all.'}
                              {questsFilter === 'all' && 'No quests in the database.'}
                            </div>
                          );
                        }
                        const pageCount = Math.max(1, Math.ceil(total / QUESTS_PAGE_SIZE));
                        const safePage = Math.min(questsPage, pageCount - 1);
                        const visible = filtered.slice(safePage * QUESTS_PAGE_SIZE, (safePage + 1) * QUESTS_PAGE_SIZE);
                        return (
                          <>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                              {visible.map(quest => (
                                <QuestCard
                                  key={quest.id}
                                  quest={quest}
                                  isActive={!!activeQuests[quest.id]}
                                  isCompleted={completedQuests.includes(quest.id)}
                                  level={level}
                                  inventory={inventory}
                                  progress={activeQuests[quest.id] || EMPTY_QUEST_PROGRESS}
                                  onAccept={stableAcceptQuest}
                                  onClaim={stableClaimQuestReward}
                                />
                              ))}
                            </div>
                            <Pagination
                              page={safePage}
                              pageCount={pageCount}
                              onChange={setQuestsPage}
                              totalLabel={`${total} quest${total === 1 ? '' : 's'}`}
                            />
                          </>
                        );
                      })()}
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
                                        disabled={activeZoneControlled}
                                        style={{
                                          padding: '6px 12px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          background: activeZoneControlled ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.05)',
                                          border: activeZoneControlled ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(255,255,255,0.1)',
                                          color: activeZoneControlled ? 'var(--c-text-muted)' : '#fff',
                                          borderRadius: '4px',
                                          cursor: activeZoneControlled ? 'not-allowed' : 'pointer',
                                          transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!activeZoneControlled) e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!activeZoneControlled) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                        }}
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
                                { id: 'frozen_peaks', name: 'Frozen Peaks', req: 75 },
                                { id: 'pandala_pagoda', name: 'Pandala Pagoda', req: 90 },
                                { id: 'frigost_village', name: 'Frigost Village', req: 120 },
                                { id: 'sufokia_reef', name: 'Sufokia Reef', req: 150 },
                                { id: 'mount_zinit', name: 'Mount Zinit', req: 180 }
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
                                  onClick={async () => {
                                    const ok = await dialog.confirm(
                                      'Are you sure you want to abandon this treasure hunt?',
                                      { title: 'Abandon hunt', confirmLabel: 'Abandon', destructive: true },
                                    );
                                    if (ok) setActiveTreasureHunt(null);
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
                          <div className="rose-shop-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '420px', paddingRight: '4px' }}>
                            {[
                              { id: 'golden_tofu_egg', name: 'Golden Tofu Egg', cost: 1000, desc: 'Hatch it in the Pets panel to receive a Golden Tofu companion!', icon: '🥚' },
                              { id: 'cawwot_dofus', name: 'Cawwot Dofus', cost: 5000, desc: 'Grants +100 HP and +60 Wisdom.', icon: '🥚' },
                              { id: 'golden_dragoturkey', name: 'Golden Dragoturkey', cost: 3000, desc: 'Grants HP and Wisdom.', icon: '🐴' },
                              { id: 'crimson_dragoturkey', name: 'Crimson Dragoturkey', cost: 3000, desc: 'Grants HP and Strength.', icon: '🐴' },
                              { id: 'ebony_dragoturkey', name: 'Ebony Dragoturkey', cost: 3000, desc: 'Grants HP and Agility.', icon: '🐴' },
                              { id: 'plum_dragoturkey', name: 'Plum Dragoturkey', cost: 6000, desc: 'Grants HP, Power, and Range.', icon: '🐴' },
                              { id: 'emerald_dofus', name: 'Emerald Dofus', cost: 15000, desc: 'Grants +350 HP and +20 Wisdom.', icon: '🟢' },
                              { id: 'turquoise_dofus', name: 'Turquoise Dofus', cost: 25000, desc: 'Grants +40 Agility, +40 Chance, and +10% Crit Chance.', icon: '🔷' },
                              { id: 'crimson_dofus', name: 'Crimson Dofus', cost: 40000, desc: 'Grants +150 HP, +80 Strength, and +80 Intelligence.', icon: '🔴' },
                              { id: 'ochre_dofus', name: 'Ochre Dofus', cost: 80000, desc: 'Grants +1 AP, +200 HP, and +30 Wisdom.', icon: '🟡' },
                              { id: 'vulbis_dofus', name: 'Vulbis Dofus', cost: 100000, desc: 'Grants +1 MP, +200 HP, and +30 Wisdom.', icon: '🐉' }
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

                  {questsSubTab === 'daily' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div className="glass-panel" style={{ padding: 16, display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h3 style={{ margin: 0, color: '#fbbf24', fontSize: '1rem' }}>📋 Daily Contracts</h3>
                          <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>
                            Refreshes in {getDailyContractRefreshIn()}. Contracts grant gold, XP, and resources on turn-in.
                          </p>
                        </div>
                      </div>
                      <DailyContractsPanel
                        acceptedContracts={contractsState.accepted}
                        completedContracts={contractsState.completed}
                        contractProgress={contractsState.progress}
                        onAccept={(c: DailyContract) => {
                          setContractsState(prev => ({
                            ...prev,
                            accepted: prev.accepted.includes(c.id) ? prev.accepted : [...prev.accepted, c.id],
                            progress: { ...prev.progress, [c.id]: prev.progress[c.id] || 0 },
                          }));
                          pushToast('info', `Accepted: ${c.title}`, `Defeat ${c.qtyRequired} ${c.monsterType.replace('_', ' ')}`, c.npcEmoji);
                        }}
                        onTurnIn={(c: DailyContract) => {
                          setContractsState(prev => ({
                            ...prev,
                            completed: prev.completed.includes(c.id) ? prev.completed : [...prev.completed, c.id],
                          }));
                          if (c.rewardKamas) setGold(prev => prev + c.rewardKamas);
                          if (c.rewardXp) setXp(prev => prev + c.rewardXp);
                          if (c.rewardItems) {
                            setInventory(prev => {
                              const next = { ...prev };
                              for (const [id, qty] of Object.entries(c.rewardItems!)) {
                                next[id] = (next[id] || 0) + qty;
                              }
                              return next;
                            });
                          }
                          pushToast('success', `Contract complete!`, `+${c.rewardKamas?.toLocaleString() || 0} gold, +${c.rewardXp?.toLocaleString() || 0} XP`, '🎉');
                        }}
                      />
                    </div>
                  )}

                  {questsSubTab === 'seasonal' && (() => {
                    const info = getSeasonInfo(new Date());
                    const currentLvl = getSeasonLevel(seasonXp);
                    const objectives = getSeasonalObjectives(getWeekKey(new Date()));
                    const rewards = getSeasonRewards(info.seasonNumber);
                    
                    // compute progress details
                    const currentLevelMinXp = (currentLvl - 1) * 1000;
                    const nextLevelMinXp = currentLvl * 1000;
                    const levelProgressXp = currentLvl >= 20 ? 1000 : (seasonXp - currentLevelMinXp);
                    const levelProgressPct = currentLvl >= 20 ? 100 : Math.min(100, (levelProgressXp / 1000) * 100);

                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="fade-in">
                        {/* Header Banner */}
                        <div className="glass-panel" style={{
                          padding: '24px',
                          background: 'linear-gradient(135deg, rgba(236,72,153,0.15), rgba(190,24,93,0.15))',
                          border: '1px solid rgba(244,114,182,0.4)',
                          borderRadius: '12px',
                          position: 'relative',
                          overflow: 'hidden'
                        }}>
                          <div style={{ position: 'relative', zIndex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                              <div>
                                <span style={{ background: '#ec4899', color: '#fff', padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                  Weekly Seasonal Activity
                                </span>
                                <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#fff', margin: '8px 0 4px 0', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                                  🏆 Season {info.seasonNumber} — Seasonal Ladder
                                </h2>
                                <p style={{ margin: 0, color: '#f472b6', fontSize: '0.85rem' }}>
                                  Complete seasonal challenges to level up your season pass and unlock exclusive cosmetics!
                                </p>
                              </div>
                              <div className="glass-panel" style={{ padding: '8px 16px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(244,114,182,0.3)' }}>
                                <div style={{ fontSize: '0.75rem', color: '#f472b6', textTransform: 'uppercase', fontWeight: 'bold' }}>Time Remaining</div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff' }}>⏱️ {seasonTimeLeft}</div>
                              </div>
                            </div>

                            {/* Level Info & XP Bar */}
                            <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                              <div style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #ec4899, #be185d)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '2px solid #fff',
                                boxShadow: '0 4px 10px rgba(236,72,153,0.4)'
                              }}>
                                <div style={{ textAlign: 'center' }}>
                                  <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.8)', fontWeight: 'bold', textTransform: 'uppercase' }}>Level</div>
                                  <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#fff', lineHeight: 1 }}>{currentLvl}</div>
                                </div>
                              </div>
                              <div style={{ flex: 1, minWidth: '200px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px', color: '#e2e8f0' }}>
                                  <span>Season XP Progress</span>
                                  <span style={{ fontWeight: 'bold' }}>
                                    {seasonXp.toLocaleString()} / {currentLvl >= 20 ? 'Max' : (nextLevelMinXp).toLocaleString()} XP
                                  </span>
                                </div>
                                <div style={{ height: '16px', background: 'rgba(255,255,255,0.08)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', padding: '2px' }}>
                                  <div style={{
                                    height: '100%',
                                    width: `${levelProgressPct}%`,
                                    background: 'linear-gradient(90deg, #ec4899, #be185d)',
                                    borderRadius: '6px',
                                    transition: 'width 0.5s ease-in-out'
                                  }} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Objectives & Rewards Track split */}
                        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                          
                          {/* Objectives Section */}
                          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px', flex: '1 1 350px' }}>
                            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                              <h3 style={{ margin: 0, color: '#f472b6', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                                🎯 Rotating Weekly Objectives
                              </h3>
                              <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>
                                Complete objectives this week to earn big chunks of Season XP. Resets every Wednesday.
                              </p>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {objectives.map(obj => {
                                const currentCount = seasonObjectivesProgress[obj.id] || 0;
                                const isCompleted = currentCount >= obj.qtyNeeded;
                                const pct = Math.min(100, (currentCount / obj.qtyNeeded) * 100);
                                
                                return (
                                  <div key={obj.id} style={{
                                    padding: '12px',
                                    background: isCompleted ? 'rgba(16,185,129,0.05)' : 'rgba(255,255,255,0.02)',
                                    border: isCompleted ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(255,255,255,0.05)',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px'
                                  }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: isCompleted ? '#34d399' : '#fff' }}>
                                        {obj.description}
                                      </div>
                                      <span style={{ fontSize: '0.75rem', background: '#ec489920', color: '#f472b6', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                                        +{obj.xpReward} XP
                                      </span>
                                    </div>
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{
                                          height: '100%',
                                          width: `${pct}%`,
                                          background: isCompleted ? '#10b981' : '#ec4899',
                                          borderRadius: '4px'
                                        }} />
                                      </div>
                                      <span style={{ fontSize: '0.75rem', color: isCompleted ? '#34d399' : '#94a3b8', fontWeight: 'bold', minWidth: '50px', textAlign: 'right' }}>
                                        {currentCount} / {obj.qtyNeeded}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Rewards Track Section */}
                          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px', flex: '1 1 350px' }}>
                            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                              <h3 style={{ margin: 0, color: '#f472b6', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                                🎁 Season Level Rewards Track
                              </h3>
                              <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>
                                Level up by gaining Season XP. Claim exclusive hats, mounts, titles and resources.
                              </p>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '380px', overflowY: 'auto', paddingRight: '4px' }}>
                              {rewards.map((reward: SeasonReward) => {
                                const isClaimed = seasonClaimedLevels.includes(reward.level);
                                const isUnlocked = currentLvl >= reward.level;
                                
                                return (
                                  <div key={reward.level} style={{
                                    padding: '12px',
                                    background: isClaimed 
                                      ? 'rgba(255,255,255,0.01)' 
                                      : isUnlocked 
                                        ? 'rgba(236,72,153,0.05)' 
                                        : 'rgba(255,255,255,0.02)',
                                    border: isClaimed
                                      ? '1px solid rgba(255,255,255,0.03)'
                                      : isUnlocked
                                        ? '1px solid rgba(236,72,153,0.3)'
                                        : '1px solid rgba(255,255,255,0.05)',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '12px'
                                  }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                      <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '8px',
                                        background: 'rgba(0,0,0,0.3)',
                                        border: isUnlocked ? '1px solid #f472b6' : '1px solid rgba(255,255,255,0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.4rem'
                                      }}>
                                        {reward.emoji}
                                      </div>
                                      <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: isUnlocked ? '#fff' : '#94a3b8' }}>
                                          {reward.rewardName}
                                        </div>
                                        <div style={{ fontSize: '0.72rem', color: '#f472b6' }}>
                                          Level {reward.level} Reward • <span style={{ color: '#94a3b8' }}>{reward.description}</span>
                                        </div>
                                      </div>
                                    </div>

                                    <div>
                                      {isClaimed ? (
                                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'bold' }}>
                                          Claimed ✓
                                        </span>
                                      ) : isUnlocked ? (
                                        <button
                                          onClick={() => handleClaimSeasonReward(reward.level, reward)}
                                          style={{
                                            padding: '6px 12px',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold',
                                            borderRadius: '4px',
                                            background: 'linear-gradient(135deg, #ec4899, #be185d)',
                                            border: 'none',
                                            color: '#fff',
                                            cursor: 'pointer',
                                            boxShadow: '0 2px 5px rgba(236,72,153,0.3)'
                                          }}
                                        >
                                          Claim Reward
                                        </button>
                                      ) : (
                                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                          Locked
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })()}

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
                    <p style={{ margin: '8px 0 0 0', color: 'var(--c-text-muted)', fontSize: '0.78rem' }}>
                      Use the <strong style={{ color: 'var(--c-gold)' }}>combat priority</strong> selector on each spell to favour or exclude it from your auto-cast rotation.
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

                          {/* Combat priority selector */}
                          {isUnlocked && (() => {
                            const priority = spellPriorities[spell.name] ?? 2;
                            const options: { value: number; label: string; icon: string; color: string; desc: string }[] = [
                              { value: 0, label: 'Off',    icon: '🚫', color: '#ef4444', desc: 'Excluded from combat' },
                              { value: 1, label: 'Low',    icon: '↓',  color: '#94a3b8', desc: 'Rarely cast (×0.3 weight)' },
                              { value: 2, label: 'Normal', icon: '=',  color: '#fbbf24', desc: 'Default weight' },
                              { value: 3, label: 'High',   icon: '↑',  color: '#10b981', desc: 'Favoured (×3 weight)' },
                            ];
                            return (
                              <div style={{
                                background: 'rgba(0,0,0,0.2)',
                                border: '1px solid rgba(251, 191, 36, 0.12)',
                                borderRadius: '6px',
                                padding: '8px 10px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px'
                              }}>
                                <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                  Combat Priority
                                </span>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                  {options.map(opt => {
                                    const active = priority === opt.value;
                                    return (
                                      <button
                                        key={opt.value}
                                        onClick={() => setSpellPriorities(prev => ({ ...prev, [spell.name]: opt.value }))}
                                        title={opt.desc}
                                        style={{
                                          flex: 1,
                                          padding: '5px 4px',
                                          fontSize: '0.7rem',
                                          fontWeight: 'bold',
                                          background: active ? `${opt.color}22` : 'rgba(0,0,0,0.25)',
                                          color: active ? opt.color : 'var(--c-text-muted)',
                                          border: active ? `1px solid ${opt.color}` : '1px solid rgba(255,255,255,0.06)',
                                          borderRadius: '4px',
                                          cursor: 'pointer',
                                          transition: 'all 0.15s',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '3px'
                                        }}
                                      >
                                        <span>{opt.icon}</span>
                                        <span>{opt.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Upgrade controls */}
                          {isUnlocked && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', gap: '10px' }}>
                              {!isMaxLevel ? (
                                <>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'uppercase' }}>Upgrade Cost:</span>
                                    <strong style={{ color: canAfford ? 'var(--c-gold)' : 'var(--c-red)', fontSize: '0.85rem' }}>
                                      🪙 {upgradeCost.toLocaleString()} Gold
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ color: 'var(--c-gold)', fontSize: '1.25rem' }}>{colosseumRating}</strong>
                          <button
                            onClick={async () => {
                              const ok = await dialog.confirm("Are you sure you want to reset your ELO Rating to 1000? This will make matchmaking opponents normal again.");
                              if (ok) {
                                setColosseumRating(1000);
                                addLog("🏟️ Your Kolossium Elo Rating has been reset to 1000.", "info");
                              }
                            }}
                            title="Reset rating to 1000"
                            style={{
                              background: 'rgba(239, 68, 68, 0.2)',
                              border: '1px solid #ef4444',
                              color: '#fff',
                              borderRadius: '4px',
                              padding: '2px 6px',
                              fontSize: '0.65rem',
                              cursor: 'pointer',
                              fontWeight: 'bold'
                            }}
                          >
                            Reset
                          </button>
                        </div>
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

                        {/* Vitality Scroll */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#10b981', display: 'block' }}>❤️ Vitality Scroll (+30)</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Permanently adds +30 Vitality (Max HP)</span>
                          </div>
                          <button
                            onClick={handleBuyColosseumVitality}
                            disabled={kolossokens < 400}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 400 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 400 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 400 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            400 Tokens 🪙
                          </button>
                        </div>

                        {/* Power Scroll */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <strong style={{ fontSize: '0.85rem', color: '#c084fc', display: 'block' }}>💪 Scroll of Power (+10)</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>Permanently adds +10 to Strength, Intel, Agility, Chance</span>
                          </div>
                          <button
                            onClick={handleBuyColosseumPower}
                            disabled={kolossokens < 800}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              border: 'none',
                              background: kolossokens >= 800 ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                              color: kolossokens >= 800 ? '#000' : 'var(--c-text-muted)',
                              cursor: kolossokens >= 800 ? 'pointer' : 'not-allowed'
                            }}
                          >
                            800 Tokens 🪙
                          </button>
                        </div>

                        {([
                          { id: 'arena_gladiator', label: '« Colosseum Gladiator » Title',     desc: 'Grants +15 Strength when active',                  cost: 1000, color: '#fff' },
                          { id: 'arena_champion',  label: '« Arena Champion » Title',           desc: 'Grants +20 HP, +5 All Stats when active',          cost: 3000, color: '#fff' },
                          { id: 'arena_legend',    label: '« Colosseum Legend » Title 👑',      desc: 'Grants +50 HP, +15 All Stats, +10 Wisdom when active', cost: 5000, color: 'var(--c-gold)' },
                        ] as const).map(t => {
                          const owned = purchasedTitles.includes(t.id);
                          const canBuy = kolossokens >= t.cost && !owned;
                          return (
                            <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                              <div>
                                <strong style={{ fontSize: '0.85rem', color: t.color, display: 'block' }}>{t.label}</strong>
                                <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>{t.desc}</span>
                              </div>
                              <button
                                onClick={() => handleBuyColosseumTitle(t.id, t.cost)}
                                disabled={!canBuy}
                                style={{
                                  padding: '6px 12px',
                                  fontSize: '0.78rem',
                                  fontWeight: 'bold',
                                  borderRadius: '4px',
                                  border: 'none',
                                  background: canBuy ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                  color: canBuy ? '#000' : 'var(--c-text-muted)',
                                  cursor: canBuy ? 'pointer' : 'not-allowed'
                                }}
                              >
                                {owned ? 'Owned' : `${t.cost} Tokens 🪙`}
                              </button>
                            </div>
                          );
                        })}

                        {/* === Legendary Korne Mounts (one per element) === */}
                        <div style={{ marginTop: '8px', paddingTop: '12px', borderTop: '1px dashed rgba(255,255,255,0.1)' }}>
                          <strong style={{ fontSize: '0.78rem', color: '#facc15', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            🦖 Legendary Korne Mounts (Lvl 100)
                          </strong>
                          <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                            One elemental raptor per branch — each grants +250 HP, +25 to its element stat, and +1 AP.
                          </div>
                        </div>

                        {([
                          { id: 'volkorne_mount',   label: 'Volkorne',   element: 'Earth',   stat: '+25 Strength',     emoji: '🔥🦖', color: '#f97316' },
                          { id: 'voltikorne_mount', label: 'Voltikorne', element: 'Fire',    stat: '+25 Intelligence', emoji: '⚡🦖', color: '#ef4444' },
                          { id: 'aerokorne_mount',  label: 'Aerokorne',  element: 'Air',     stat: '+25 Agility',      emoji: '🌪️🦖', color: '#34d399' },
                          { id: 'glacikorne_mount', label: 'Glacikorne', element: 'Water',   stat: '+25 Chance',       emoji: '❄️🦖', color: '#60a5fa' },
                        ] as const).map(mount => {
                          const owned = Object.values(mounts).some(m => m.id === mount.id);
                          const cost = 2500;
                          const canBuy = kolossokens >= cost && !owned;
                          return (
                            <div key={mount.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '10px 14px', borderRadius: '8px', border: `1px solid ${mount.color}33` }}>
                              <div>
                                <strong style={{ fontSize: '0.85rem', color: mount.color, display: 'block' }}>
                                  {mount.emoji} {mount.label} <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', fontWeight: 'normal' }}>({mount.element})</span>
                                </strong>
                                <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                                  Legendary mount · +250 HP, {mount.stat}, +1 AP
                                </span>
                              </div>
                              <button
                                onClick={() => handleBuyColosseumMount(mount.id, cost)}
                                disabled={!canBuy}
                                style={{
                                  padding: '6px 12px',
                                  fontSize: '0.78rem',
                                  fontWeight: 'bold',
                                  borderRadius: '4px',
                                  border: 'none',
                                  background: canBuy ? 'var(--c-gold)' : 'rgba(255,255,255,0.05)',
                                  color: canBuy ? '#000' : 'var(--c-text-muted)',
                                  cursor: canBuy ? 'pointer' : 'not-allowed'
                                }}
                              >
                                {owned ? 'Owned' : `${cost} Tokens 🪙`}
                              </button>
                            </div>
                          );
                        })}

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
                              🎁 1x Almatoken, +{almanaxOffering.rewardXp} XP, +{almanaxOffering.rewardGold} Gold, & Daily Blessing Buff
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
                          const isCawwotEggOwned = item.id === 'egg' && (!!pets.cawwot || (petEggs.cawwot || 0) > 0);
                          const canAffordItem = almatokens >= item.cost && !isCawwotEggOwned;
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
                                  disabled={!canAffordItem || isCawwotEggOwned}
                                  className="btn btn-secondary"
                                  style={{
                                    padding: '4px 10px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    cursor: (!canAffordItem || isCawwotEggOwned) ? 'not-allowed' : 'pointer',
                                    opacity: (!canAffordItem || isCawwotEggOwned) ? 0.5 : 1
                                  }}
                                >
                                  {isCawwotEggOwned ? 'ALREADY OWNED' : 'Buy'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* ==== Almanax Season Pass ==== */}
                  <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', borderRadius: 12 }}>
                    <AlmanaxPassPanel
                      almapointsTotal={almanaxPass.almapointsTotal}
                      premiumUnlocked={almanaxPass.premiumUnlocked}
                      missionProgress={almanaxPass.missionProgress}
                      claimedRewards={almanaxPass.claimedRewards}
                      claimedPremiumRewards={almanaxPass.claimedPremiumRewards}
                      kamas={gold}
                      almatokens={almatokens}
                      onClaimMission={(mission: AlmanaxMission) => {
                        if (almanaxPass.completedMissions.includes(mission.id)) return;
                        setAlmanaxPass(prev => ({
                          ...prev,
                          completedMissions: [...prev.completedMissions, mission.id],
                          almapointsTotal: prev.almapointsTotal + mission.almapointsReward,
                          missionProgress: { ...prev.missionProgress, [mission.id]: mission.qty },
                        }));
                        pushToast('success', `Mission complete!`, `+${mission.almapointsReward} Almapoints`, '🌟');
                      }}
                      onClaimReward={(level: number, premium: boolean) => {
                        const reward = ALMANAX_PASS_REWARDS.find(r => r.level === level);
                        if (!reward) return;
                        const track = premium ? reward.premiumReward : reward.freeReward;
                        if (!track) return;
                        if (premium && !almanaxPass.premiumUnlocked) {
                          pushToast('warning', 'Premium pass required', 'Upgrade your pass to claim premium rewards.');
                          return;
                        }
                        const claimedList = premium ? almanaxPass.claimedPremiumRewards : almanaxPass.claimedRewards;
                        if (claimedList.includes(level)) return;
                        if (track.gold) setGold(prev => prev + track.gold!);
                        if (track.xp) setXp(prev => prev + track.xp!);
                        if (track.item && track.qty) {
                          setInventory(prev => ({ ...prev, [track.item!]: (prev[track.item!] || 0) + track.qty! }));
                        }
                        setAlmanaxPass(prev => premium
                          ? { ...prev, claimedPremiumRewards: [...prev.claimedPremiumRewards, level] }
                          : { ...prev, claimedRewards: [...prev.claimedRewards, level] }
                        );
                        pushToast('success', `Pass reward claimed (Lv ${level})`, premium ? 'Premium track' : 'Free track', '🎁');
                      }}
                      onUpgradePremiumWithKamas={() => {
                        if (gold < PREMIUM_PASS_COST_KAMAS) {
                          pushToast('warning', 'Not enough gold', `Need ${PREMIUM_PASS_COST_KAMAS.toLocaleString()} gold.`);
                          return;
                        }
                        setGold(prev => prev - PREMIUM_PASS_COST_KAMAS);
                        setAlmanaxPass(prev => ({ ...prev, premiumUnlocked: true }));
                        pushToast('success', 'Premium pass unlocked!', 'Premium rewards unlocked for the season.', '👑');
                      }}
                      onUpgradePremiumWithAlmatokens={() => {
                        if (almatokens < PREMIUM_PASS_COST_ALMATOKENS) {
                          pushToast('warning', 'Not enough almatokens', `Need ${PREMIUM_PASS_COST_ALMATOKENS} almatokens.`);
                          return;
                        }
                        setAlmatokens(prev => prev - PREMIUM_PASS_COST_ALMATOKENS);
                        setAlmanaxPass(prev => ({ ...prev, premiumUnlocked: true }));
                        pushToast('success', 'Premium pass unlocked!', 'Premium rewards unlocked for the season.', '👑');
                      }}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'codex' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--c-border)', paddingBottom: '10px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setCodexSubTab('trophies')}
                      className={`tab-btn ${codexSubTab === 'trophies' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Trophy Room 🏆
                    </button>
                    <button
                      onClick={() => setCodexSubTab('lore')}
                      className={`tab-btn ${codexSubTab === 'lore' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Lore Book 📖
                    </button>
                    <button
                      onClick={() => setCodexSubTab('talents')}
                      className={`tab-btn ${codexSubTab === 'talents' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Talent Tree 🌳
                    </button>
                    <button
                      onClick={() => setCodexSubTab('expeditions')}
                      className={`tab-btn ${codexSubTab === 'expeditions' ? 'active' : ''}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      Expeditions 🗺️
                    </button>
                  </div>

                  {codexSubTab === 'trophies' ? (
                    <TrophyRoomPanel monstersKilled={achievementStats.monstersKilled} />
                  ) : codexSubTab === 'lore' ? (
                    <LoreBookPanel
                      monstersKilled={achievementStats.monstersKilled}
                      almanaxCount={0}
                      alignmentLevel={alignmentLevel}
                      prestige={prestigeLevel}
                      completedQuestIds={completedQuests}
                    />
                  ) : codexSubTab === 'expeditions' ? (
                    <ExpeditionsPanel
                      level={level}
                      active={expeditionInstances}
                      onStart={(template: ExpeditionTemplate) => {
                        const COST = 1000;
                        if (gold < COST) {
                          pushToast('warning', 'Not enough gold', `Need ${COST.toLocaleString()} gold to dispatch.`);
                          return;
                        }
                        const now = Date.now();
                        const inst: ExpeditionInstance = {
                          templateId: template.id,
                          startedAt: now,
                          finishesAt: now + template.durationSec * 1000,
                          resolved: false,
                        };
                        setGold(prev => Math.max(0, prev - COST));
                        setExpeditionInstances(prev => [...prev, inst]);
                        pushToast('info', `Expedition launched`, template.name, '🗺️');
                      }}
                      onResolve={(instance: ExpeditionInstance) => {
                        const tpl = EXPEDITIONS.find(e => e.id === instance.templateId);
                        if (!tpl) return;
                        const result = resolveExpedition(tpl, instance.startedAt);
                        if (result.success) {
                          setGold(prev => prev + result.gold);
                          setXp(prev => prev + result.xp);
                          setInventory(prev => {
                            const next = { ...prev };
                            for (const [id, qty] of Object.entries(result.drops)) {
                              next[id] = (next[id] || 0) + qty;
                            }
                            return next;
                          });
                          pushToast('success', `${tpl.name} succeeded!`, `+${result.gold.toLocaleString()} gold, +${result.xp.toLocaleString()} XP`, '🎉');
                        } else {
                          setGold(prev => Math.max(0, prev + result.gold));
                          pushToast('error', `${tpl.name} failed`, `Lost ${Math.abs(result.gold).toLocaleString()} gold`, '💸');
                        }
                        setExpeditionInstances(prev => prev.filter(i => i !== instance));
                      }}
                    />
                  ) : (
                    (() => {
                      const validTalentClasses: TalentClassId[] = ['iop', 'cra', 'eniripsa', 'sacrier', 'enutrof'];
                      const classKey = (selectedClassId || 'iop').toLowerCase() as TalentClassId;
                      if (!validTalentClasses.includes(classKey)) {
                        return (
                          <div className="glass-panel" style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>
                            Talent trees are only defined for Iop, Cra, Eniripsa, Sacrier, and Enutrof.
                          </div>
                        );
                      }
                      const effects = aggregateTalentEffects(classKey, unlockedTalents);
                      const fmtPct = (v?: number) => v ? `${(v * 100).toFixed(0)}%` : '';
                      const summaryEntries = [
                        { label: 'Strength', val: effects.flatStrength, fmt: (v: number) => `+${v}` },
                        { label: 'Intelligence', val: effects.flatIntelligence, fmt: (v: number) => `+${v}` },
                        { label: 'Agility', val: effects.flatAgility, fmt: (v: number) => `+${v}` },
                        { label: 'Chance', val: effects.flatChance, fmt: (v: number) => `+${v}` },
                        { label: 'Wisdom', val: effects.flatWisdom, fmt: (v: number) => `+${v}` },
                        { label: 'AP', val: effects.apFlat, fmt: (v: number) => `+${v}` },
                        { label: 'MP', val: effects.mpFlat, fmt: (v: number) => `+${v}` },
                        { label: 'Max HP', val: effects.maxHpPct, fmt: fmtPct },
                        { label: 'Damage', val: effects.damagePct, fmt: fmtPct },
                        { label: 'Crit Chance', val: effects.critChancePct, fmt: fmtPct },
                        { label: 'Spell Damage', val: effects.spellDamagePct, fmt: fmtPct },
                        { label: 'Lifesteal', val: effects.lifestealPct, fmt: fmtPct },
                        { label: 'Drop Rate', val: effects.dropChancePct, fmt: fmtPct },
                        { label: 'Gold', val: effects.kamasPct, fmt: fmtPct },
                        { label: 'XP', val: effects.xpPct, fmt: fmtPct },
                      ].filter(e => e.val);
                      const totalNodes = TALENT_TREES[classKey]?.length || 0;
                      const handleRespec = async () => {
                        if (unlockedTalents.size === 0) return;
                        const cost = Math.min(50000, unlockedTalents.size * 2000);
                        if (gold < cost) {
                          pushToast('warning', 'Cannot respec', `Need ${cost.toLocaleString()} gold. You only have ${gold.toLocaleString()}.`);
                          return;
                        }
                        const ok = await dialog.confirm(
                          `Respec all ${unlockedTalents.size} talents for ${cost.toLocaleString()} gold?`,
                          { title: 'Respec talents', confirmLabel: 'Respec', destructive: true },
                        );
                        if (!ok) return;
                        setGold(prev => prev - cost);
                        setUnlockedTalents(new Set());
                        pushToast('success', 'Talents reset', 'All points refunded. Re-allocate them in the tree.', '🔄');
                      };
                      return (
                        <>
                          <div className="glass-panel" style={{ padding: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                              <div>
                                <h3 style={{ margin: 0, color: '#fbbf24' }}>🌳 Active Talent Bonuses</h3>
                                <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: 12 }}>
                                  {unlockedTalents.size} / {totalNodes} nodes unlocked. Class: {classKey.toUpperCase()}.
                                  Bonuses below are added to your character automatically.
                                </p>
                              </div>
                              <button
                                onClick={handleRespec}
                                disabled={unlockedTalents.size === 0}
                                style={{
                                  background: unlockedTalents.size === 0 ? '#475569' : 'linear-gradient(135deg, #ef4444, #b91c1c)',
                                  color: '#fff',
                                  border: 'none',
                                  padding: '8px 16px',
                                  borderRadius: 6,
                                  cursor: unlockedTalents.size === 0 ? 'not-allowed' : 'pointer',
                                  fontWeight: 'bold',
                                  fontSize: '0.85rem',
                                }}
                                title="Refund all talent points (gold cost)"
                              >
                                🔄 Respec ({Math.min(50000, unlockedTalents.size * 2000).toLocaleString()} gold)
                              </button>
                            </div>
                            {summaryEntries.length > 0 ? (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 12 }}>
                                {summaryEntries.map(e => (
                                  <div key={e.label} style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 6, padding: '6px 10px' }}>
                                    <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase' }}>{e.label}</div>
                                    <div style={{ fontSize: 14, fontWeight: 'bold', color: '#22c55e' }}>{e.fmt(e.val!)}</div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p style={{ color: '#94a3b8', marginTop: 12, fontSize: 13 }}>
                                No talents unlocked yet. Click any blue node below to start spending points.
                              </p>
                            )}
                          </div>
                          <TalentTreePanel
                            classId={classKey}
                            level={level}
                            prestige={prestigeLevel}
                            unlocked={unlockedTalents}
                            onUnlock={(nodeId) => {
                              setUnlockedTalents(prev => {
                                if (prev.has(nodeId)) return prev;
                                const next = new Set(prev);
                                next.add(nodeId);
                                return next;
                              });
                              const node = TALENT_TREES[classKey]?.find(n => n.id === nodeId);
                              if (node) {
                                pushToast('success', `Unlocked: ${node.name}`, node.description, '🌟');
                              }
                            }}
                          />
                        </>
                      );
                    })()
                  )}
                </div>
              )}

              {activeTab === 'anomaly' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  {/* Sub Tab Navigation */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid rgba(168, 85, 247, 0.25)', paddingBottom: '12px', marginBottom: '10px' }}>
                    <button
                      onClick={() => setAnomalySubTab('prestige')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: anomalySubTab === 'prestige' ? 'linear-gradient(135deg, #a855f7, #6b21a8)' : 'rgba(255,255,255,0.05)',
                        border: anomalySubTab === 'prestige' ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🌌 Prestige & Rebirth
                    </button>
                    <button
                      onClick={() => setAnomalySubTab('progression')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: anomalySubTab === 'progression' ? 'linear-gradient(135deg, #a855f7, #6b21a8)' : 'rgba(255,255,255,0.05)',
                        border: anomalySubTab === 'progression' ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🌟 Paragon & Spells
                    </button>
                    <button
                      onClick={() => setAnomalySubTab('challenges')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: anomalySubTab === 'challenges' ? 'linear-gradient(135deg, #a855f7, #6b21a8)' : 'rgba(255,255,255,0.05)',
                        border: anomalySubTab === 'challenges' ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🗼 Challenges & Spire
                    </button>
                    <button
                      onClick={() => setAnomalySubTab('masteries')}
                      style={{
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        background: anomalySubTab === 'masteries' ? 'linear-gradient(135deg, #a855f7, #6b21a8)' : 'rgba(255,255,255,0.05)',
                        border: anomalySubTab === 'masteries' ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      🌾 Professions & Masteries
                    </button>
                  </div>

                  {anomalySubTab === 'prestige' && (
                    <>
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
                      <div className="prestige-shop-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '350px' }}>
                        {[
                          { id: 'xp', name: 'Wisdom of the Anomaly', desc: 'Increases combat & gathering XP by +10% per level.', multiplier: '10% XP' },
                          { id: 'prospecting', name: 'Luck of the Anomaly', desc: 'Increases prospecting rate by +15 flat per level.', multiplier: '+15 Prospecting' },
                          { id: 'kamas', name: 'Greed of the Anomaly', desc: 'Increases combat gold drop by +10% per level.', multiplier: '10% Gold' },
                          { id: 'gathering', name: 'Synergy of the Anomaly', desc: 'Reduces gathering duration by -5% per level.', multiplier: '-5% Time' },
                          { id: 'power', name: 'Power of the Anomaly', desc: 'Adds +5 to Strength, Intelligence, Agility, and Chance per level.', multiplier: '+5 Stats' },
                          { id: 'haste', name: 'Haste of the Anomaly', desc: 'Reduces combat cycle time and gathering tick interval by 5% per level.', multiplier: '-5% Tick (max Lvl 10)', maxLevel: 10 },
                          { id: 'yield', name: 'Yield of the Anomaly', desc: 'Adds a 5% chance per level to double harvest yields.', multiplier: '+5% Double Yield' },
                          { id: 'gladiator', name: "Gladiator's Might", desc: 'Increases Kolossokens earned in Kolossium victories by +15% per level.', multiplier: '+15% Kolossokens' }
                        ].map(upgrade => {
                          const currentLvl = prestigeUpgrades[upgrade.id] || 0;
                          const isMaxed = upgrade.maxLevel !== undefined && currentLvl >= upgrade.maxLevel;
                          const cost = Math.round(10 * Math.pow(1.5, currentLvl));
                          const canAfford = prestigeTokens >= cost;
                          const canBuy = canAfford && !isMaxed;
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
                                  {upgrade.name} <span style={{ color: '#c084fc', fontSize: '0.75rem' }}>Lvl {currentLvl}{upgrade.maxLevel !== undefined ? `/${upgrade.maxLevel}` : ''}</span>
                                </strong>
                                <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{upgrade.desc}</span>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>
                                  {isMaxed ? 'MAXED' : `🌌 ${cost} Tokens`}
                                </span>
                                <button
                                  onClick={() => handleBuyPrestigeUpgrade(upgrade.id, upgrade.maxLevel)}
                                  disabled={!canBuy}
                                  className="btn btn-secondary"
                                  style={{
                                    padding: '4px 10px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    cursor: !canBuy ? 'not-allowed' : 'pointer',
                                    opacity: !canBuy ? 0.5 : 1
                                  }}
                                >
                                  {isMaxed ? 'Maxed' : 'Buy'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  </>)}

                  {anomalySubTab === 'progression' && (
                    <>
                      {/* ===== PARAGON LEVELS PANEL (post-200 infinite XP track) ===== */}
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.10) 0%, rgba(0,0,0,0.5) 100%)',
                    border: '1px solid rgba(251, 191, 36, 0.35)',
                    borderRadius: '12px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🌟 Paragon Levels
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Once you reach Level 200, every additional XP point spills into Paragon Levels — an infinite progression track. Each Paragon Level grants 1 Paragon Point you can invest in any of the four lanes below. Paragon resets on Prestige Rebirth (unless protected by the <em>Eternal Memory</em> Cosmic perk).
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      <span className="badge" style={{ background: 'rgba(251, 191, 36, 0.2)', color: '#fde68a', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🌟 Paragon Level: P{paragonLevel}
                      </span>
                      <span className="badge" style={{ background: 'rgba(251, 191, 36, 0.2)', color: '#fde68a', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        ✨ Unspent Points: {paragonPoints}
                      </span>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--c-text-muted)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem' }}>
                        Next: {paragonXp.toLocaleString()} / {getParagonXpForNext(paragonLevel).toLocaleString()} XP
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                      {([
                        { id: 'vitality', name: '❤️ Vitality', desc: '+50 Max HP per point', invested: paragonAllocations.vitality || 0 },
                        { id: 'power',    name: '⚔️ Power',    desc: '+0.5% Damage per point', invested: paragonAllocations.power || 0 },
                        { id: 'wisdom',   name: '📚 Wisdom',   desc: '+0.5% XP per point',     invested: paragonAllocations.wisdom || 0 },
                        { id: 'fortune',  name: '🪙 Fortune',  desc: '+0.5% Gold & Drops',     invested: paragonAllocations.fortune || 0 }
                      ] as const).map(lane => (
                        <div key={lane.id} style={{
                          padding: '12px',
                          background: 'rgba(0,0,0,0.25)',
                          border: '1px solid rgba(251, 191, 36, 0.15)',
                          borderRadius: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}>
                          <strong style={{ color: '#fde68a', fontSize: '0.9rem' }}>{lane.name}</strong>
                          <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{lane.desc}</span>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
                            <span style={{ fontSize: '0.85rem', color: '#fff' }}>Invested: <strong>{lane.invested}</strong></span>
                            <button
                              onClick={() => handleSpendParagonPoint(lane.id)}
                              disabled={paragonPoints <= 0}
                              className="btn btn-secondary"
                              style={{
                                padding: '4px 10px',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                cursor: paragonPoints <= 0 ? 'not-allowed' : 'pointer',
                                opacity: paragonPoints <= 0 ? 0.4 : 1
                              }}
                            >
                              + Spend
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  </>
                  )}

                  {anomalySubTab === 'prestige' && (
                    /* ===== COSMIC REBIRTH PANEL (meta-prestige) ===== */
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    borderRadius: '12px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      ✨ Cosmic Rebirth
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Once you've reached Prestige {COSMIC_REBIRTH_MIN_PRESTIGE}, you can perform a Cosmic Rebirth: trade ALL Anomaly progress (Prestige Level, Tokens, Perks, Paragon) for permanent <strong>Cosmic Shards</strong>. Cosmic Shards never reset and unlock the Cosmic Store below — true endgame meta-progression.
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <span className="badge" style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#bae6fd', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🌌 Cosmic Level: C{cosmicLevel}
                      </span>
                      <span className="badge" style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#bae6fd', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        ✨ Cosmic Shards: {cosmicShards}
                      </span>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--c-text-muted)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem' }}>
                        Next Rebirth Reward: +{prestigeLevel >= COSMIC_REBIRTH_MIN_PRESTIGE ? computeCosmicShards(prestigeLevel) : 0} Shards
                      </span>
                    </div>
                    <button
                      onClick={handleCosmicRebirth}
                      disabled={prestigeLevel < COSMIC_REBIRTH_MIN_PRESTIGE}
                      className="btn btn-primary"
                      style={{
                        padding: '12px',
                        width: '100%',
                        fontWeight: 'bold',
                        marginBottom: '14px',
                        background: prestigeLevel >= COSMIC_REBIRTH_MIN_PRESTIGE ? 'linear-gradient(135deg, #0ea5e9, #6366f1)' : 'rgba(255,255,255,0.05)',
                        border: prestigeLevel >= COSMIC_REBIRTH_MIN_PRESTIGE ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.1)',
                        color: prestigeLevel >= COSMIC_REBIRTH_MIN_PRESTIGE ? '#fff' : 'var(--c-text-muted)',
                        cursor: prestigeLevel < COSMIC_REBIRTH_MIN_PRESTIGE ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {prestigeLevel >= COSMIC_REBIRTH_MIN_PRESTIGE
                        ? `✨ Perform Cosmic Rebirth (+${computeCosmicShards(prestigeLevel)} Shards)`
                        : `Requires Prestige ${COSMIC_REBIRTH_MIN_PRESTIGE} (currently ${prestigeLevel})`}
                    </button>

                    <h4 style={{ margin: '6px 0 10px 0', color: '#bae6fd', fontSize: '0.95rem', borderBottom: '1px solid rgba(56, 189, 248, 0.15)', paddingBottom: '6px' }}>
                      Cosmic Store
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {([
                        { id: 'eternalMight',   name: '🔥 Eternal Might',   desc: '+5% global Damage permanently', max: 20, baseCost: 1 },
                        { id: 'eternalWisdom',  name: '📜 Eternal Wisdom',  desc: '+5% global XP permanently',     max: 20, baseCost: 1 },
                        { id: 'eternalGreed',   name: '💰 Eternal Greed',   desc: '+5% global Gold permanently',   max: 20, baseCost: 1 },
                        { id: 'voidEcho',       name: '🌀 Void Echo',       desc: '+1% offline gain effectiveness per level', max: 50, baseCost: 2 },
                        { id: 'paragonSavings', name: '🧠 Eternal Memory',  desc: '+5% Paragon Levels retained on Prestige (max 50%)', max: 10, baseCost: 3 }
                      ] as const).map(perk => {
                        const lvl = cosmicUpgrades[perk.id] || 0;
                        const isMaxed = lvl >= perk.max;
                        const cost = Math.round(perk.baseCost * Math.pow(1.4, lvl));
                        const canAfford = cosmicShards >= cost;
                        return (
                          <div key={perk.id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '10px',
                            background: 'rgba(56, 189, 248, 0.06)',
                            border: '1px solid rgba(56, 189, 248, 0.15)',
                            borderRadius: '6px'
                          }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '70%' }}>
                              <strong style={{ color: '#fff', fontSize: '0.85rem' }}>
                                {perk.name} <span style={{ color: '#bae6fd', fontSize: '0.75rem' }}>Lvl {lvl}/{perk.max}</span>
                              </strong>
                              <span style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{perk.desc}</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                              <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: isMaxed ? '#fbbf24' : '#bae6fd' }}>
                                {isMaxed ? 'MAXED' : `✨ ${cost} Shards`}
                              </span>
                              <button
                                onClick={() => handleBuyCosmicUpgrade(perk.id, perk.max, perk.baseCost)}
                                disabled={isMaxed || !canAfford}
                                className="btn btn-secondary"
                                style={{
                                  padding: '4px 10px',
                                  fontSize: '0.7rem',
                                  fontWeight: 'bold',
                                  cursor: (isMaxed || !canAfford) ? 'not-allowed' : 'pointer',
                                  opacity: (isMaxed || !canAfford) ? 0.5 : 1
                                }}
                              >
                                {isMaxed ? 'Maxed' : 'Buy'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  )}

                  {anomalySubTab === 'challenges' && (
                    <>
                      {/* ===== ETERNAL SPIRE PANEL ===== */}
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(244, 114, 182, 0.10) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(244, 114, 182, 0.35)',
                    borderRadius: '12px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#f472b6', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🗼 Eternal Spire
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      An infinite tower of bosses, scaling +4% HP and +2.5% damage per floor. Defeat the floor's boss to advance and earn <strong>Spire Shards</strong>. Death resets the run to Floor 1 — but your <em>best floor</em> persists across runs and rebirths.
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <span className="badge" style={{ background: 'rgba(244, 114, 182, 0.2)', color: '#fbcfe8', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🗼 Current Floor: F{spireCurrentFloor}
                      </span>
                      <span className="badge" style={{ background: 'rgba(244, 114, 182, 0.2)', color: '#fbcfe8', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🏆 Best Floor: F{spireBestFloor}
                      </span>
                      <span className="badge" style={{ background: 'rgba(244, 114, 182, 0.2)', color: '#fbcfe8', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        💎 Spire Shards: {spireShards}
                      </span>
                      <span className="badge" style={{ background: spireRunActive ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255,255,255,0.08)', color: spireRunActive ? '#86efac' : 'var(--c-text-muted)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        {spireRunActive ? '⚔️ Run Active' : '🛌 Idle'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        onClick={handleEnterSpire}
                        disabled={level < 100 || spireRunActive}
                        className="btn btn-primary"
                        style={{
                          padding: '10px 16px',
                          fontWeight: 'bold',
                          background: (level >= 100 && !spireRunActive) ? 'linear-gradient(135deg, #ec4899, #a855f7)' : 'rgba(255,255,255,0.05)',
                          border: (level >= 100 && !spireRunActive) ? '1px solid #f472b6' : '1px solid rgba(255,255,255,0.1)',
                          color: (level >= 100 && !spireRunActive) ? '#fff' : 'var(--c-text-muted)',
                          cursor: (level < 100 || spireRunActive) ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {level < 100 ? 'Requires Lvl 100' : spireRunActive ? `Engaging Floor ${spireCurrentFloor}…` : `🗼 Challenge Floor ${spireCurrentFloor}`}
                      </button>
                      {spireRunActive && (
                        <button
                          onClick={handleLeaveSpire}
                          className="btn btn-secondary"
                          style={{
                            padding: '10px 16px',
                            fontWeight: 'bold'
                          }}
                        >
                          Retreat
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ===== BOSS RUSH PANEL ===== */}
                  {/* Sequential 10-boss gauntlet with cycle scaling. Cycle 5/10
                      milestones grant permanent stat points, mythic essence,
                      and prestige tokens — true endgame progression that
                      complements the Spire's vertical scaling. */}
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.10) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(251, 191, 36, 0.35)',
                    borderRadius: '12px',
                    marginTop: '16px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      👑 Boss Rush
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Defeat 10 bosses back-to-back ({BOSS_RUSH_STAGES_PER_CYCLE} per cycle). Each cycle scales <strong>+40% HP</strong> and <strong>+25% damage</strong>. Cycle clears reward kamas + xp, with milestone bonuses at <strong>Cycle 5</strong> (+1 stat point, +3 mythic essence) and <strong>Cycle 10</strong> (+2 stat points, +5 mythic essence, +1 prestige token). Death ends the run; only your <em>best cycle</em> persists.
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <span className="badge" style={{ background: 'rgba(251, 191, 36, 0.2)', color: '#fde68a', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        👑 Cycle: C{bossRushCycle}
                      </span>
                      <span className="badge" style={{ background: 'rgba(251, 191, 36, 0.2)', color: '#fde68a', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        Stage: {bossRushStageIndex} / {BOSS_RUSH_STAGES_PER_CYCLE}
                      </span>
                      <span className="badge" style={{ background: 'rgba(251, 191, 36, 0.2)', color: '#fde68a', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🏆 Best Cycle: C{bossRushBestCycle}
                      </span>
                      <span className="badge" style={{ background: bossRushActive ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255,255,255,0.08)', color: bossRushActive ? '#86efac' : 'var(--c-text-muted)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        {bossRushActive ? '⚔️ Run Active' : '🛌 Idle'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        onClick={handleEnterBossRush}
                        disabled={level < BOSS_RUSH_MIN_LEVEL || bossRushActive || spireRunActive}
                        className="btn btn-primary"
                        style={{
                          padding: '10px 16px',
                          fontWeight: 'bold',
                          background: (level >= BOSS_RUSH_MIN_LEVEL && !bossRushActive && !spireRunActive) ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255,255,255,0.05)',
                          border: (level >= BOSS_RUSH_MIN_LEVEL && !bossRushActive && !spireRunActive) ? '1px solid #fbbf24' : '1px solid rgba(255,255,255,0.1)',
                          color: (level >= BOSS_RUSH_MIN_LEVEL && !bossRushActive && !spireRunActive) ? '#fff' : 'var(--c-text-muted)',
                          cursor: (level < BOSS_RUSH_MIN_LEVEL || bossRushActive || spireRunActive) ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {level < BOSS_RUSH_MIN_LEVEL
                          ? `Requires Lvl ${BOSS_RUSH_MIN_LEVEL}`
                          : spireRunActive
                            ? 'Finish Spire run first'
                            : bossRushActive
                              ? `Cycle ${bossRushCycle} — Stage ${bossRushStageIndex}…`
                              : '👑 Begin Boss Rush'}
                      </button>
                      {bossRushActive && (
                        <button
                          onClick={handleLeaveBossRush}
                          className="btn btn-secondary"
                          style={{
                            padding: '10px 16px',
                            fontWeight: 'bold'
                          }}
                        >
                          Retreat
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ===== SPIRE SHARD SHOP ===== */}
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(244, 114, 182, 0.08) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(244, 114, 182, 0.25)',
                    borderRadius: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#f472b6', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        💎 Spire Shard Shop
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: '#fbcfe8', fontWeight: 'bold' }}>
                        Balance: {spireShards} 💎
                      </span>
                    </div>
                    <p style={{ margin: '0 0 14px 0', color: 'var(--c-text-muted)', fontSize: '0.8rem' }}>
                      Convert Spire Shards into endgame materials, currencies, and a unique title.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {([
                        { id: 'spire_conqueror_title', kind: 'title',    label: '🗼 « Spire Conqueror » Title', desc: '+100 Max HP, +20 All Stats, +1 AP when active', cost: 3000, oneTime: true },
                        { id: 'sparkling_pebble',     kind: 'resource', label: '✨ Sparkling Pebble (x1)',     desc: 'Mid-tier crafting material (Royal Crackler shield, etc.)', cost: 50,   oneTime: false },
                        { id: 'crimson_pebble',       kind: 'resource', label: '🔥 Crimson Pebble (x1)',       desc: 'High-tier crafting material (Asse, Imperial Cape, Bulwark)', cost: 200,  oneTime: false },
                        { id: 'spell_shards',         kind: 'currency', label: '✨ Spell Shards (+5)',         desc: 'Spend in the Spell Variants tab to unlock spell variants', cost: 200,  oneTime: false },
                        { id: 'anomaly_tokens',       kind: 'currency', label: '🌀 Anomaly Tokens (+1)',       desc: 'Spend on Prestige & Rebirth permanent upgrades',          cost: 300,  oneTime: false },
                        { id: 'mythic_essence',       kind: 'resource', label: '💠 Mythic Essence (x1)',       desc: 'Promote a battle-hardened legendary item to mythic rarity in the Forge (5 essences + 10 forge attempts).', cost: 500,  oneTime: false },
                        { id: 'forge_stone',          kind: 'resource', label: '⚒️ Forge Stone (x1)',          desc: 'Spent at the Reroll Forge to re-roll a single stat on any piece of equipment.', cost: 80,   oneTime: false },
                      ] as const).map(item => {
                        const owned = item.oneTime && (purchasedTitles.includes('spire_conqueror') || completedAchievements.includes('spire_conqueror'));
                        const canBuy = spireShards >= item.cost && !owned;
                        return (
                          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.18)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(244,114,182,0.10)' }}>
                            <div>
                              <strong style={{ fontSize: '0.85rem', color: '#fbcfe8', display: 'block' }}>{item.label}</strong>
                              <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>{item.desc}</span>
                            </div>
                            <button
                              onClick={() => handleBuySpireShopItem(item.id, item.cost)}
                              disabled={!canBuy}
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.78rem',
                                fontWeight: 'bold',
                                borderRadius: '4px',
                                border: 'none',
                                background: canBuy ? 'linear-gradient(135deg, #ec4899, #a855f7)' : 'rgba(255,255,255,0.05)',
                                color: canBuy ? '#fff' : 'var(--c-text-muted)',
                                cursor: canBuy ? 'pointer' : 'not-allowed'
                              }}
                            >
                              {owned ? 'Owned' : `${item.cost} 💎`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ===== WEEKLY QUEST ROULETTE ===== */}
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.10) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(34, 197, 94, 0.35)',
                    borderRadius: '12px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#86efac', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🌟 Weekly Quest Roulette
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      A single high-stakes quest per ISO week, generated from your level. Resets every Monday 00:00 UTC. Tier scales with character level: Apprentice → Veteran → Master → Legendary.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginBottom: '14px' }}>
                      <div style={{ padding: '12px', background: 'rgba(0,0,0,0.25)', borderRadius: '8px', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>This Week ({currentWeekKey})</div>
                        <div style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 'bold' }}>
                          {currentWeeklyQuest.monsterEmoji} Defeat {currentWeeklyQuest.qtyRequired}× {currentWeeklyQuest.monsterName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#86efac', marginTop: '4px' }}>
                          Tier: <strong>{currentWeeklyQuest.difficultyTier}</strong>
                        </div>
                      </div>
                      <div style={{ padding: '12px', background: 'rgba(0,0,0,0.25)', borderRadius: '8px', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>Progress</div>
                        <div style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 'bold' }}>
                          {Math.min(weeklyQuestState.progress, currentWeeklyQuest.qtyRequired)} / {currentWeeklyQuest.qtyRequired}
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', marginTop: '6px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, (weeklyQuestState.progress / currentWeeklyQuest.qtyRequired) * 100)}%`, height: '100%', background: 'linear-gradient(90deg, #22c55e, #86efac)' }} />
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '6px' }}>Resets in {getWeeklyResetIn()}</div>
                      </div>
                      <div style={{ padding: '12px', background: 'rgba(0,0,0,0.25)', borderRadius: '8px', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)', marginBottom: '4px' }}>Reward</div>
                        <div style={{ fontSize: '0.75rem', color: '#fff', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span>🪙 {currentWeeklyQuest.rewardKamas.toLocaleString()} Gold</span>
                          <span>✨ {currentWeeklyQuest.rewardXp.toLocaleString()} XP</span>
                          <span>🌌 +{currentWeeklyQuest.rewardPrestigeTokens} Anomaly Tokens</span>
                          <span>🔮 +{currentWeeklyQuest.rewardSpellShards} Spell Shards</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleClaimWeeklyQuest}
                      disabled={weeklyQuestState.claimed || weeklyQuestState.progress < currentWeeklyQuest.qtyRequired}
                      className="btn btn-primary"
                      style={{
                        padding: '10px 16px',
                        fontWeight: 'bold',
                        background: (!weeklyQuestState.claimed && weeklyQuestState.progress >= currentWeeklyQuest.qtyRequired) ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'rgba(255,255,255,0.05)',
                        border: (!weeklyQuestState.claimed && weeklyQuestState.progress >= currentWeeklyQuest.qtyRequired) ? '1px solid #22c55e' : '1px solid rgba(255,255,255,0.1)',
                        color: (!weeklyQuestState.claimed && weeklyQuestState.progress >= currentWeeklyQuest.qtyRequired) ? '#fff' : 'var(--c-text-muted)',
                        cursor: weeklyQuestState.claimed ? 'default' : (weeklyQuestState.progress >= currentWeeklyQuest.qtyRequired ? 'pointer' : 'not-allowed')
                      }}
                    >
                      {weeklyQuestState.claimed
                        ? '✅ Claimed (resets next week)'
                        : weeklyQuestState.progress >= currentWeeklyQuest.qtyRequired
                          ? `🌟 Claim ${currentWeeklyQuest.difficultyTier} Reward`
                          : `🎯 ${currentWeeklyQuest.qtyRequired - weeklyQuestState.progress} ${currentWeeklyQuest.monsterName} remaining`}
                    </button>
                  </div>
                  </>
                  )}

                  {anomalySubTab === 'masteries' && (
                    <>
                      {/* ===== PROFESSION PRESTIGE ===== */}
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(132, 204, 22, 0.10) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(132, 204, 22, 0.35)',
                    borderRadius: '12px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#bef264', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🌾 Profession Prestige
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Each gathering profession (Wheat, Fish, Wood, Iron, Sunflower) can be prestiged once it reaches Mastery Lvl 99. Each prestige resets that profession's mastery to Lvl 1, but permanently grants <strong>-5% gather speed</strong> and <strong>+5% double-yield chance</strong> to ALL gathering. Stacks across professions.
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <span className="badge" style={{ background: 'rgba(132, 204, 22, 0.2)', color: '#d9f99d', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        Total Profession Prestige: {totalProfessionPrestige}
                      </span>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--c-text-muted)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem' }}>
                        Active bonus: {Math.round((1 - professionGatherSpeedMult) * 100)}% faster, +{Math.round(professionYieldBonusPct * 100)}% double yield
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                      {PROFESSION_PRESTIGE_KEYS.map(key => {
                        const m = mastery[key] || { level: 1, xp: 0 };
                        const prestige = professionPrestige[key] || 0;
                        const canPrestige = m.level >= 99;
                        const label = key.replace('_', ' ').replace(/^\w/, c => c.toUpperCase());
                        return (
                          <div key={key} style={{ padding: '12px', background: 'rgba(0,0,0,0.25)', borderRadius: '8px', border: '1px solid rgba(132, 204, 22, 0.15)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <strong style={{ color: '#d9f99d', fontSize: '0.9rem' }}>{label}</strong>
                              {prestige > 0 && (
                                <span style={{ fontSize: '0.7rem', background: 'rgba(132, 204, 22, 0.2)', color: '#d9f99d', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                                  ⭐ ×{prestige}
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>Mastery Lvl {m.level} / 99</span>
                            <button
                              onClick={() => handleProfessionPrestige(key)}
                              disabled={!canPrestige}
                              className="btn btn-secondary"
                              style={{
                                padding: '4px 10px',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                cursor: canPrestige ? 'pointer' : 'not-allowed',
                                opacity: canPrestige ? 1 : 0.4
                              }}
                            >
                              {canPrestige ? '⭐ Prestige' : `Lvl 99 required`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ===== BESTIARY ZONE MASTERY ===== */}
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.10) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    borderRadius: '12px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      📖 Bestiary Zone Mastery
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Defeat each monster in a zone <strong>{KILLS_PER_MONSTER_FOR_MASTERY}+ times</strong> to master that zone. Mastered zones grant a permanent <strong>+{Math.round(MASTERY_DAMAGE_BONUS * 100)}%</strong> damage bonus while fighting in that zone.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {getAllZoneMastery(achievementStats.monstersKilled || {}).map(z => (
                        <div key={z.zoneId} style={{ padding: '12px', background: 'rgba(0,0,0,0.25)', borderRadius: '8px', border: z.mastered ? '1px solid #fbbf24' : '1px solid rgba(245, 158, 11, 0.15)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <strong style={{ color: z.mastered ? '#fbbf24' : '#fde68a', fontSize: '0.9rem' }}>
                              {z.mastered ? '🏆 ' : '📍 '}{getZoneDisplayName(z.zoneId)}
                            </strong>
                            <span style={{ fontSize: '0.75rem', color: z.mastered ? '#fbbf24' : 'var(--c-text-muted)', fontWeight: 'bold' }}>
                              {z.mastered ? `MASTERED (+${Math.round(MASTERY_DAMAGE_BONUS * 100)}% dmg)` : `${Math.round(z.fraction * 100)}%`}
                            </span>
                          </div>
                          <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginBottom: '6px' }}>
                            <div style={{ width: `${z.fraction * 100}%`, height: '100%', background: z.mastered ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #d97706, #f59e0b)' }} />
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '0.7rem' }}>
                            {z.perMonster.map(m => (
                              <span key={m.type} style={{ color: m.done ? '#bef264' : 'var(--c-text-muted)' }}>
                                {m.done ? '✓' : '•'} {m.type.replace(/_/g, ' ')} ({Math.min((achievementStats.monstersKilled[m.type] || 0), 999)}/{m.needed})
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  </>
                  )}

                  {anomalySubTab === 'progression' && (
                    /* ===== SPELL VARIANTS ===== */
                  <div className="glass-panel" style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.10) 0%, rgba(0,0,0,0.55) 100%)',
                    border: '1px solid rgba(99, 102, 241, 0.35)',
                    borderRadius: '12px'
                  }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      🔮 Spell Variants
                    </h3>
                    <p style={{ margin: '0 0 12px 0', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                      Once a spell hits Lvl 5 you can fork it into one of two <em>Variant</em> forms with new identities (raw damage, AoE splash, lifesteal, or crit-focused). Costs <strong>Spell Shards</strong>, which drop from monsters Lvl 100+.
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#c7d2fe', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        🔮 Spell Shards: {spellShards}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {classTemplate.spells.filter(s => SPELL_VARIANTS[s.name]).map(spell => {
                        const pair = SPELL_VARIANTS[spell.name];
                        const lvl = spellLevels[spell.name] || 1;
                        const isReady = lvl >= 5;
                        const chosen = spellVariants[spell.name];
                        return (
                          <div key={spell.name} style={{ padding: '12px', background: 'rgba(0,0,0,0.25)', borderRadius: '8px', border: chosen ? '1px solid #818cf8' : '1px solid rgba(99, 102, 241, 0.15)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <strong style={{ color: '#c7d2fe', fontSize: '0.9rem' }}>
                                {spell.emoji} {spell.name} <span style={{ color: 'var(--c-text-muted)', fontSize: '0.75rem' }}>(Lvl {lvl}/5)</span>
                              </strong>
                              <span style={{ fontSize: '0.7rem', color: chosen ? '#a5b4fc' : 'var(--c-text-muted)', fontWeight: 'bold' }}>
                                {chosen ? `Active: ${pair.variants[chosen].name}` : (isReady ? `${pair.shardCost} Shards each` : 'Reach Lvl 5 to fork')}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
                              {(['A', 'B'] as SpellVariantKey[]).map(vk => {
                                const v = pair.variants[vk];
                                const isActive = chosen === vk;
                                return (
                                  <div key={vk} style={{ padding: '10px', background: isActive ? 'rgba(129, 140, 248, 0.15)' : 'rgba(0,0,0,0.2)', border: isActive ? '1px solid #818cf8' : '1px solid rgba(99, 102, 241, 0.10)', borderRadius: '6px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                      <strong style={{ fontSize: '0.8rem', color: '#fff' }}>{v.emoji} {v.name}</strong>
                                      {isActive ? (
                                        <span style={{ fontSize: '0.65rem', color: '#a5b4fc', fontWeight: 'bold' }}>ACTIVE</span>
                                      ) : (
                                        <button
                                          onClick={() => handleUnlockSpellVariant(spell.name, vk)}
                                          disabled={!isReady || spellShards < pair.shardCost}
                                          className="btn btn-secondary"
                                          style={{
                                            padding: '3px 8px',
                                            fontSize: '0.65rem',
                                            fontWeight: 'bold',
                                            cursor: (!isReady || spellShards < pair.shardCost) ? 'not-allowed' : 'pointer',
                                            opacity: (!isReady || spellShards < pair.shardCost) ? 0.4 : 1
                                          }}
                                        >
                                          {chosen ? `Switch (${pair.shardCost})` : `Unlock`}
                                        </button>
                                      )}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{v.description}</div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                      {classTemplate.spells.filter(s => SPELL_VARIANTS[s.name]).length === 0 && (
                        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--c-text-muted)', fontSize: '0.85rem' }}>
                          No spell variants are defined for the {classTemplate.name} class yet.
                        </div>
                      )}
                    </div>
                  </div>
                  )}
                </div>
              )}

              {activeTab === 'encyclopedia' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
                  <EncyclopediaTab
                    onNavigateToCraft={(recipeId: string) => {
                      handleTabChange('crafting');
                      setCraftingSubTab('equipment');
                      const recipe = RECIPES.find(r => r.id === recipeId);
                      setCraftingSearch(recipe?.name || '');
                    }}
                  />
                </div>
              )}


            </div>
            </div>
          </div>
        </>
      )}
      {inspectedPlayer && (() => {
        const classTemplate = CLASSES[inspectedPlayer.class_name.toLowerCase()] || CLASSES.iop;
        const base = inspectedPlayer.base_stats || { vitality: 0, strength: 0, intelligence: 0, agility: 0, chance: 0, wisdom: 0 };
        const equip = inspectedPlayer.equipment || {};

        const renderInspectSlot = (slotKey: string, defaultEmoji: string, label: string) => {
          const item = equip[slotKey];
          const isSelected = selectedInspectGearKey === slotKey;
          const itemColor = item
            ? item.rarity === 'legendary' ? '#f59e0b'
              : item.rarity === 'epic' ? '#a855f7'
              : item.rarity === 'rare' ? '#3b82f6'
              : '#10b981'
            : 'transparent';

          return (
            <div
              className={`equip-slot ${item ? 'filled' : ''}`}
              style={{
                width: '44px',
                height: '44px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: item ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.3)',
                border: isSelected
                  ? '2px solid var(--c-gold)'
                  : item
                  ? `1px solid ${itemColor}`
                  : '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                cursor: item ? 'pointer' : 'default',
                transition: 'all 0.2s',
                position: 'relative'
              }}
              onClick={() => item && setSelectedInspectGearKey(isSelected ? null : slotKey)}
              title={item ? `${item.name} (Click to inspect)` : `Empty ${label} slot`}
            >
              {item ? (
                <span style={{ fontSize: '1.4rem' }}>{defaultEmoji}</span>
              ) : (
                <span style={{ fontSize: '0.55rem', color: 'var(--c-text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>{label}</span>
              )}
            </div>
          );
        };

        // Compute total stats from base + gear
        let totalVitality = base.vitality || 0;
        let totalStrength = base.strength || 0;
        let totalIntelligence = base.intelligence || 0;
        let totalAgility = base.agility || 0;
        let totalChance = base.chance || 0;
        let totalWisdom = base.wisdom || 0;
        let totalHp = classTemplate.baseHp + (inspectedPlayer.level * 5) + (classTemplate.statBonuses.vitality || 0) * 5;
        let totalAp = classTemplate.baseAp;
        let totalMp = classTemplate.baseMp;
        let totalDmg = 0;
        let totalCrit = 0;

        // Add class base bonuses
        totalStrength += classTemplate.statBonuses.strength || 0;
        totalIntelligence += classTemplate.statBonuses.intelligence || 0;
        totalAgility += classTemplate.statBonuses.agility || 0;
        totalChance += classTemplate.statBonuses.chance || 0;
        totalWisdom += classTemplate.statBonuses.wisdom || 0;

        // prestige power if any
        const prestigePower = inspectedPlayer.friends?.prestigeUpgrades?.power || 0;
        totalStrength += prestigePower * 5;
        totalIntelligence += prestigePower * 5;
        totalAgility += prestigePower * 5;
        totalChance += prestigePower * 5;

        // Gear additions
        Object.values(equip).forEach((item: any) => {
          if (item && item.stats) {
            totalHp += item.stats.hp || 0;
            totalVitality += item.stats.vitality || 0;
            totalStrength += item.stats.strength || 0;
            totalIntelligence += item.stats.intelligence || 0;
            totalAgility += item.stats.agility || 0;
            totalChance += item.stats.chance || 0;
            totalWisdom += item.stats.wisdom || 0;
            totalDmg += item.stats.damage || 0;
            totalAp += item.stats.ap || 0;
            totalMp += item.stats.mp || 0;
            totalCrit += item.stats.critChance || 0;
          }
        });
        const totalXp = computeTotalXP(
          inspectedPlayer.level,
          inspectedPlayer.xp || 0,
          inspectedPlayer.friends?.lifetimeXp || 0,
          inspectedPlayer.friends?.prestige || 0
        );

        totalHp += totalVitality * 5;

        return (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px'
          }}>
            <div className="glass-panel" style={{
              background: 'linear-gradient(135deg, #131927 0%, #0c101a 100%)',
              border: '1px solid rgba(251, 191, 36, 0.4)',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '620px',
              width: '100%',
              maxHeight: '95vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(251,191,36,0.1)',
              animation: 'fadeIn 0.25s ease'
            }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '16px', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '2rem' }}>{classTemplate.avatar}</span>
                  <div style={{ textAlign: 'left' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: classTemplate.color, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {inspectedPlayer.name}
                      {inspectedPlayer.friends?.prestige > 0 && (
                        <span style={{ color: 'var(--c-gold)', fontSize: '0.85rem' }}>★{inspectedPlayer.friends.prestige}</span>
                      )}
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '2px' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                        Level {inspectedPlayer.level} {classTemplate.name} {inspectedPlayer.friends?.activeTitle ? `• « ${TITLES_DATABASE[inspectedPlayer.friends.activeTitle]?.name} »` : ''}
                      </span>
                      <div style={{ display: 'flex', gap: '10px', fontSize: '0.68rem', color: 'var(--c-text-muted)', marginTop: '2px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          🪙 <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>{inspectedPlayer.gold?.toLocaleString() || 0}</span>
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <span style={{ color: '#c084fc', fontWeight: 'bold' }}>XP</span> <span style={{ color: '#fff', fontWeight: 'bold' }}>{totalXp.toLocaleString()}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => { setInspectedPlayer(null); setSelectedInspectGearKey(null); }}
                  style={{ background: 'none', border: 'none', color: 'var(--c-text-muted)', cursor: 'pointer', fontSize: '1.25rem', padding: '4px' }}
                >✕</button>
              </div>

              {/* Scrollable Modal Body */}
              <div className="inspect-modal-body" style={{ flex: 1, overflowY: 'auto', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Grid: Stats on Left, Gear on Right */}
                <div className="inspect-grid" style={{ textShadow: 'none' }}>
                  {/* Stats Column */}
                  <div style={{ textAlign: 'left' }}>
                    <h3 style={{ fontSize: '0.85rem', color: 'var(--c-gold)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                      Characteristics
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '6px 8px', borderRadius: '4px' }}>
                        <span style={{ color: '#f87171', fontWeight: 'bold' }}>❤️ Hit Points</span>
                        <span style={{ color: '#fff', fontWeight: 'bold' }}>{totalHp} HP</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '6px 8px', borderRadius: '4px' }}>
                        <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>⚡ AP / MP</span>
                        <span style={{ color: '#fff', fontWeight: 'bold' }}>{totalAp} / {totalMp}</span>
                      </div>
                      {[
                        { name: 'Vitality', val: totalVitality, baseVal: base.vitality, color: '#f87171', emoji: '❤️' },
                        { name: 'Strength', val: totalStrength, baseVal: base.strength, color: '#fb923c', emoji: '🪨' },
                        { name: 'Intelligence', val: totalIntelligence, baseVal: base.intelligence, color: '#f87171', emoji: '🔥' },
                        { name: 'Agility', val: totalAgility, baseVal: base.agility, color: '#4ade80', emoji: '🍃' },
                        { name: 'Chance', val: totalChance, baseVal: base.chance, color: '#60a5fa', emoji: '💧' },
                        { name: 'Wisdom', val: totalWisdom, baseVal: base.wisdom, color: '#c084fc', emoji: '🌟' }
                      ].map(st => (
                        <div key={st.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.02)', padding: '4px 6px' }}>
                          <span style={{ color: st.color, display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>{st.emoji}</span> {st.name}
                          </span>
                          <span style={{ color: '#fff', fontWeight: 'bold' }}>
                            {st.val} <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', fontWeight: 'normal' }}>({st.baseVal || 0} base)</span>
                          </span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.02)', padding: '4px 6px', marginTop: '4px' }}>
                        <span style={{ color: '#94a3b8' }}>⚔️ Bonus Damage</span>
                        <span style={{ color: '#fff', fontWeight: 'bold' }}>+{totalDmg}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.02)', padding: '4px 6px' }}>
                        <span style={{ color: '#94a3b8' }}>🔥 Critical Chance</span>
                        <span style={{ color: '#fff', fontWeight: 'bold' }}>{totalCrit}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Equipment Column */}
                  <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h3 style={{ fontSize: '0.85rem', color: 'var(--c-gold)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                      Equipped Gear <span style={{ fontSize: '0.65rem', color: 'var(--c-text-muted)', textTransform: 'none', fontWeight: 'normal' }}>(Tap to view stats)</span>
                    </h3>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', background: 'rgba(0,0,0,0.25)', padding: '16px 8px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                      {/* Column 1: Hat, Cloak, Belt, Shield */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {renderInspectSlot('hat', '🎩', 'HAT')}
                        {renderInspectSlot('cloak', '🧣', 'CLOK')}
                        {renderInspectSlot('belt', '🎗️', 'BELT')}
                        {renderInspectSlot('shield', '🛡️', 'SHLD')}
                      </div>

                      {/* Column 2: Class Image */}
                      <div style={{ textAlign: 'center', padding: '0 8px' }}>
                        <img src={classTemplate.img} alt={inspectedPlayer.name} style={{ width: '80px', height: '80px', objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} />
                        <div style={{ marginTop: '6px', fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--c-gold)' }}>{classTemplate.name}</div>
                      </div>

                      {/* Column 3: Weapon, Amulet, Ring 1, Ring 2, Boots */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {renderInspectSlot('weapon', '⚔️', 'WEAP')}
                        {renderInspectSlot('amulet', '📿', 'AMUL')}
                        {renderInspectSlot('ring', '💍', 'RNG1')}
                        {renderInspectSlot('ring2', '💍', 'RNG2')}
                        {renderInspectSlot('boots', '🥾', 'BOOT')}
                      </div>
                    </div>

                    {/* Dofus slots underneath */}
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        {['dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6'].map((slotKey, idx) => {
                          const item = equip[slotKey];
                          const isSelected = selectedInspectGearKey === slotKey;
                          const itemColor = item
                            ? item.rarity === 'legendary' ? '#f59e0b'
                              : item.rarity === 'epic' ? '#a855f7'
                              : item.rarity === 'rare' ? '#3b82f6'
                              : '#10b981'
                            : 'transparent';
                          return (
                            <div
                              key={slotKey}
                              className={`equip-slot ${item ? 'filled' : ''}`}
                              style={{
                                width: '38px',
                                height: '38px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: item ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.3)',
                                border: isSelected
                                  ? '2px solid var(--c-gold)'
                                  : item
                                  ? `1px solid ${itemColor}`
                                  : '1px solid rgba(255,255,255,0.08)',
                                borderRadius: '6px',
                                cursor: item ? 'pointer' : 'default',
                                transition: 'all 0.2s',
                                flexShrink: 0
                              }}
                              onClick={() => item && setSelectedInspectGearKey(isSelected ? null : slotKey)}
                              title={item ? `${item.name} (Click to inspect)` : `Empty Dofus slot ${idx + 1}`}
                            >
                              {item ? <span style={{ fontSize: '1.2rem' }}>🥚</span> : <span style={{ fontSize: '0.45rem', color: 'var(--c-text-muted)', fontWeight: 'bold' }}>DOFUS</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Selected Item Stats Dropdown */}
                    {selectedInspectGearKey && equip[selectedInspectGearKey] && (() => {
                      const item = equip[selectedInspectGearKey];
                      return (
                        <div style={{
                          marginTop: '8px',
                          padding: '10px',
                          background: 'rgba(0,0,0,0.35)',
                          borderRadius: '8px',
                          border: '1px dashed rgba(251, 191, 36, 0.3)',
                          fontSize: '0.72rem',
                          color: 'var(--c-text-muted)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          animation: 'fadeIn 0.2s ease'
                        }}>
                          <div style={{ fontWeight: 'bold', color: 'var(--c-gold)', fontSize: '0.72rem', borderBottom: '1px dashed rgba(255,255,255,0.08)', paddingBottom: '3px', marginBottom: '3px', textTransform: 'uppercase' }}>
                            {item.name} ({item.rarity.toUpperCase()})
                          </div>
                          {Object.entries(item.stats || {}).map(([statName, statVal]) => (
                            <div key={statName} style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span>{statName.toUpperCase()}</span>
                              <span style={{ color: '#fff', fontWeight: 'bold' }}>+{statVal as any}</span>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Close Button at bottom */}
              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
                <button
                  onClick={() => { setInspectedPlayer(null); setSelectedInspectGearKey(null); }}
                  className="premium-btn-gold"
                  style={{ padding: '8px 20px', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 'bold', margin: 0 }}
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        );
      })()}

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
              type={promptConfig.inputType || "text"}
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

      {/* ── Level Up Overlay Modal ─────────────────────────── */}
      {levelUpOverlay && (
        <div className="level-up-modal">
          <div className="level-up-box">
            <div className="level-up-glow" />

            {/* Golden wings / Level Up badge icon */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', position: 'relative', zIndex: 1 }}>
              <span style={{ fontSize: '3.5rem', filter: 'drop-shadow(0 0 12px rgba(251, 191, 36, 0.8))', animation: 'scaleIn 0.5s ease-out' }}>
                ⭐
              </span>
            </div>

            <h2 className="level-up-title" style={{ position: 'relative', zIndex: 1 }}>
              Level Up!
            </h2>
            <div className="level-up-subtitle" style={{ position: 'relative', zIndex: 1 }}>
              You reached Level <span style={{ color: '#fbbf24', fontSize: '1.5rem', fontWeight: 900 }}>{levelUpOverlay.newLevel}</span>!
            </div>

            <div className="level-up-section" style={{ position: 'relative', zIndex: 1 }}>
              <div className="level-up-section-title">📈 Gained Stats & Bonuses</div>
              <div className="level-up-stat-item">
                <span style={{ color: '#fbbf24', fontSize: '1.1rem' }}>✨</span>
                <span>+{levelUpOverlay.statPointsGained} Stat Points (Distribute in Character sheet)</span>
              </div>
              <div className="level-up-stat-item">
                <span style={{ color: '#ef4444', fontSize: '1.1rem' }}>❤️</span>
                <span>Max Health Increased</span>
              </div>
            </div>

            {levelUpOverlay.unlockedSpells.length > 0 && (
              <div className="level-up-section" style={{ position: 'relative', zIndex: 1 }}>
                <div className="level-up-section-title">🔮 Spells Unlocked!</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {levelUpOverlay.unlockedSpells.map((spell, idx) => (
                    <div key={idx} className="level-up-spell-item">
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '6px',
                        background: spell.color || '#3b82f6',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.3rem', boxShadow: 'inset 0 0 5px rgba(0,0,0,0.5)'
                      }}>
                        {spell.emoji || '🔮'}
                      </div>
                      <div style={{ flex: 1, textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fbbf24' }}>{spell.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                          Dmg: {spell.damageMin}-{spell.damageMax} | Req. Lvl: {spell.levelRequired}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setLevelUpOverlay(null)}
              style={{
                position: 'relative', zIndex: 1,
                marginTop: '12px',
                width: '100%',
                padding: '12px',
                background: 'linear-gradient(135deg, #fbbf24, #d97706)',
                border: 'none',
                borderRadius: '8px',
                color: '#1a1a00',
                fontWeight: 800,
                fontSize: '1rem',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(251,191,36,0.4)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.filter = 'brightness(1.15)';
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.filter = 'brightness(1)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              Awesome!
            </button>
          </div>
        </div>
      )}

      {/* ===== Round 4 global overlays ===== */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {dialog.dialogElement}
      <ErrorBoundary scope="Login Streak">
        <LoginStreakPanel
          open={loginStreakOpen}
          onClose={() => setLoginStreakOpen(false)}
          state={loginStreakState}
          onClaim={(payload, newState) => {
            if (payload.kamas) setGold((g: number) => g + payload.kamas!);
            if (payload.xp) checkLevelUp(xp + payload.xp);
            if (payload.item && payload.qty) {
              setInventory(prev => ({ ...prev, [payload.item!]: (prev[payload.item!] || 0) + payload.qty! }));
            }
            setLoginStreakState(newState);
            addLog(`🎁 Daily login streak day ${newState.streak}/7 claimed!`, 'success');
          }}
        />
      </ErrorBoundary>
      {/* Floating music control — always visible on all screens */}
      <MusicWidget
        musicVolume={gameSettings.musicVolume}
        soundEnabled={gameSettings.soundEnabled}
        onVolumeChange={v => setGameSettings(s => ({ ...s, musicVolume: v }))}
        onToggleMute={() => setGameSettings(s => ({ ...s, soundEnabled: !s.soundEnabled }))}
      />
    </div>

  );
};

export default App;