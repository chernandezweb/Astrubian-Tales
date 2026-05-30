// Quests and bounty hunts.
import type { Quest, QuestObjective, Bounty } from './types';


export const BOUNTIES_DATABASE: Bounty[] = [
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

export const QUESTS_DATABASE: Quest[] = [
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