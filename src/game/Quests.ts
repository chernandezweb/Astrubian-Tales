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
  },
  {
    id: 'master_pandawa',
    name: 'Rogue Master Pandawa',
    emoji: '🐼',
    level: 110,
    hp: 12000,
    damage: 320,
    xpReward: 220000,
    goldReward: 28000,
    description: 'A dishonored Pandawa master who turned his bamboo staff against his own clan. Hides in the bamboo grove drunk on sake.',
    location: 'Pandala Bamboo Grove',
    bgGradient: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'count_harebourg',
    name: 'Count Harebourg',
    emoji: '❄️',
    level: 165,
    hp: 28000,
    damage: 540,
    xpReward: 600000,
    goldReward: 70000,
    description: 'The frozen lord of the Frigost mountains. His gaze alone freezes blood. Boss of the Frigost expansion.',
    location: 'Frigost Castle',
    bgGradient: 'linear-gradient(135deg, rgba(56, 189, 248, 0.20), rgba(15, 23, 42, 0.6))'
  },
  {
    id: 'iron_grumbler',
    name: 'Iron Grumbler',
    emoji: '⛏️',
    level: 25,
    hp: 850,
    damage: 32,
    xpReward: 5500,
    goldReward: 1400,
    description: 'A foreman gone mad in the Astrub Mines. Throws ore-laden pickaxes at trespassers.',
    location: 'Astrub Mines',
    bgGradient: 'linear-gradient(135deg, rgba(120, 53, 15, 0.18), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'rotten_ringmaster',
    name: 'The Rotten Ringmaster',
    emoji: '🎪',
    level: 40,
    hp: 2200,
    damage: 60,
    xpReward: 14000,
    goldReward: 3500,
    description: 'A travelling circus master who feeds his audience to his beasts. Drops a unique cosmetic mask.',
    location: 'Sidimote Moors',
    bgGradient: 'linear-gradient(135deg, rgba(190, 24, 93, 0.18), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'mistwood_widow',
    name: 'The Mistwood Widow',
    emoji: '🕷️',
    level: 75,
    hp: 5500,
    damage: 140,
    xpReward: 55000,
    goldReward: 8500,
    description: 'A giant arachnid that spins razor-silk in the Mistwood marshes. Drops Mistwood Silk on every kill.',
    location: 'Mistwood Marshes',
    bgGradient: 'linear-gradient(135deg, rgba(94, 53, 177, 0.18), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'tengu_clan_warlord',
    name: 'Tengu Clan Warlord',
    emoji: '👺',
    level: 90,
    hp: 7800,
    damage: 200,
    xpReward: 95000,
    goldReward: 12000,
    description: 'The chief of the Pandala Tengu clan. Wields twin katanas and a foul attitude.',
    location: 'Tengu Hideout',
    bgGradient: 'linear-gradient(135deg, rgba(220, 38, 38, 0.18), rgba(0, 0, 0, 0.45))'
  },
  {
    id: 'twilight_kanigus',
    name: 'Twilight Kanigus',
    emoji: '🐅',
    level: 120,
    hp: 16000,
    damage: 360,
    xpReward: 260000,
    goldReward: 32000,
    description: 'A purple-striped kaniger that hunts only at twilight. Said to be cursed by Sram himself.',
    location: 'Sufokia Reef',
    bgGradient: 'linear-gradient(135deg, rgba(168, 85, 247, 0.20), rgba(0, 0, 0, 0.50))'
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
    completeDialogue: 'Excellent! These logs are sturdy. Take this gold for your hard work.',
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
  },

  // ===================== PANDALA ISLAND QUESTS =====================
  {
    id: 'pandala_arrival',
    title: 'Welcome to Pandala',
    npcName: 'Master Pandawa',
    npcEmoji: '🐼',
    description: 'Travel to the bamboo island and prove your respect by gathering bamboo.',
    introDialogue: 'Ah, a foreigner steps onto our shores. Show the island that you come in peace by harvesting bamboo with care.',
    completeDialogue: 'Your hands are gentle. The forest accepts you. Take this rice as a token of welcome.',
    minLevel: 75,
    objectives: [
      { type: 'gather', target: 'bamboo', qtyRequired: 50 }
    ],
    rewards: {
      gold: 3000,
      xp: 18000,
      items: { pandala_rice: 10 }
    }
  },
  {
    id: 'pandikaze_problem',
    title: 'The Pandikaze Problem',
    npcName: 'Master Pandawa',
    npcEmoji: '🐼',
    description: 'A band of feral Pandikaze are raiding the rice fields. Drive them off.',
    introDialogue: 'Our cousins, the Pandikaze, have grown unruly. Defeat them so we may harvest in peace.',
    completeDialogue: 'Balance is restored. The pagoda thanks you.',
    minLevel: 78,
    objectives: [
      { type: 'defeat', target: 'pandikaze', qtyRequired: 15 }
    ],
    rewards: {
      gold: 4500,
      xp: 26000
    }
  },
  {
    id: 'silk_trader',
    title: "The Silk Trader's Request",
    npcName: 'Sora the Silk Merchant',
    npcEmoji: '🧵',
    description: 'Sora needs Pandala silk for the markets of Astrub.',
    introDialogue: 'Stranger! I will pay handsomely for Pandala silk. The Pandawas guard it jealously, so be careful.',
    completeDialogue: 'Beautiful threads! Astrub will be jealous of these gowns.',
    minLevel: 85,
    objectives: [
      { type: 'gather', target: 'pandala_silk', qtyRequired: 30 }
    ],
    rewards: {
      gold: 8000,
      xp: 42000,
      items: { jade: 5 }
    }
  },
  {
    id: 'kitsou_mask',
    title: 'The Mask of Kitsou',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: "Defeat the masked spirit Kitsou Nakatomi and bring me his mask.",
    introDialogue: 'The Kitsou mask is woven from foxfire. I need it for a divination ritual. Defeat the spirit and bring it to me.',
    completeDialogue: 'Astonishing craftsmanship! The mask still hums with foxfire. Here, take this Pandala Dofus as my deepest thanks.',
    minLevel: 95,
    objectives: [
      { type: 'defeat', target: 'kitsou_nakatomi', qtyRequired: 1 }
    ],
    rewards: {
      gold: 18000,
      xp: 95000,
      items: { pandala_dofus: 1 }
    }
  },
  {
    id: 'dragon_pig_legend',
    title: 'Slay the Dragon Pig',
    npcName: 'Master Pandawa',
    npcEmoji: '🐼',
    description: 'The Dragon Pig has woken in the deepest sanctuary. Only a true hero can lay it to rest.',
    introDialogue: 'The legend has come to pass. The Dragon Pig stirs. If you do not stop it, the entire island will be devoured. Take this key.',
    completeDialogue: 'Impossible... yet you stand here. Pandala will sing of your name for a thousand seasons.',
    minLevel: 110,
    objectives: [
      { type: 'defeat', target: 'dragon_pig', qtyRequired: 1 }
    ],
    rewards: {
      gold: 80000,
      xp: 400000,
      items: { dragon_pig_dofus: 1 }
    }
  },

  // ===================== LEVEL 50-75 GAP-FILLER QUESTS =====================
  {
    id: 'blop_petal_alchemy',
    title: 'Blop Petal Alchemy',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Otomaï is brewing a tincture that requires fresh Blop petals.',
    introDialogue: 'My most demanding tincture is short on Blop petals. Defeat them and bring me as many petals as you can stomach.',
    completeDialogue: 'Excellent vintage! These petals will see my elixirs through the season.',
    minLevel: 50,
    objectives: [
      { type: 'gather', target: 'blop_petal', qtyRequired: 25 }
    ],
    rewards: { gold: 4000, xp: 18000, items: { elixir_wisdom: 2 } }
  },
  {
    id: 'kaniger_hunt',
    title: 'The Kaniger Hunt',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'A pack of Kanigers has migrated near the mines. Thin them out before they take a miner.',
    introDialogue: 'Tigers in the mines! Half my men are scared to enter. Cut them down to size.',
    completeDialogue: 'Brave work! The miners will sleep easy tonight.',
    minLevel: 55,
    objectives: [
      { type: 'defeat', target: 'kaniger', qtyRequired: 8 }
    ],
    rewards: { gold: 6500, xp: 28000 }
  },
  {
    id: 'jelly_jam',
    title: 'Jelly Jam',
    npcName: 'Sora the Silk Merchant',
    npcEmoji: '🧵',
    description: 'A travelling merchant needs jelly cubes for the kitchens of Astrub.',
    introDialogue: 'I trade in oddities. Right now, jelly cubes pay extraordinarily well in Bonta. Bring me coconuts and Blop petals.',
    completeDialogue: 'A fine haul! May my caravan never lack for sweets again.',
    minLevel: 58,
    objectives: [
      { type: 'gather', target: 'coconut', qtyRequired: 30 },
      { type: 'gather', target: 'blop_petal', qtyRequired: 15 }
    ],
    rewards: { gold: 7500, xp: 32000 }
  },
  {
    id: 'mining_shift',
    title: 'A Long Mining Shift',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'Iron is short. Bring back at least 80 ore.',
    introDialogue: 'A mining strike? Not on my watch. Triple shift this month.',
    completeDialogue: 'Now THAT is what I call a haul.',
    minLevel: 60,
    objectives: [
      { type: 'gather', target: 'iron', qtyRequired: 80 }
    ],
    rewards: { gold: 8500, xp: 36000, items: { rune_strength: 3 } }
  },
  {
    id: 'jeb_dolomite',
    title: "Jeb the Dolomite's Errand",
    npcName: 'Jeb the Dolomite',
    npcEmoji: '🪨',
    description: 'A travelling stonecutter needs ash wood and a Blop petal for an experimental chisel.',
    introDialogue: 'My finest chisels need a soft-wood handle and a Blop-petal lacquer. Bring them to me, would you?',
    completeDialogue: 'Beautiful! Take a sparkling pebble for your trouble - my last one, mind you.',
    minLevel: 62,
    objectives: [
      { type: 'gather', target: 'wood', qtyRequired: 60 },
      { type: 'gather', target: 'blop_petal', qtyRequired: 5 }
    ],
    rewards: { gold: 9000, xp: 38000, items: { sparkling_pebble: 3 } }
  },
  {
    id: 'crackler_caves',
    title: 'Caverns of the Cracklers',
    npcName: 'Acidrik Gobbling',
    npcEmoji: '🧙‍♂️',
    description: 'Stone Cracklers are blocking the deep passage. Defeat 25 of them.',
    introDialogue: 'A new vein of iron lies behind a wall of Cracklers. Crack the wall, you crack the prize.',
    completeDialogue: 'Splendid! The miners can resume work.',
    minLevel: 65,
    objectives: [
      { type: 'defeat', target: 'crackler', qtyRequired: 25 }
    ],
    rewards: { gold: 10000, xp: 42000, items: { crackler_dungeon_key: 1 } }
  },
  {
    id: 'royal_crackler_revenge',
    title: 'Revenge for the Foreman',
    npcName: 'Lava Miner',
    npcEmoji: '⛏️',
    description: 'The Royal Crackler crushed our foreman. Avenge him.',
    introDialogue: 'My old foreman was a friend. The Royal Crackler took him. Pay back the debt.',
    completeDialogue: 'You are a friend of the miners now, forever. Take this.',
    minLevel: 68,
    objectives: [
      { type: 'defeat', target: 'royal_crackler', qtyRequired: 1 }
    ],
    rewards: { gold: 14000, xp: 60000, items: { crimson_pebble: 2 } }
  },
  {
    id: 'kanigers_blood',
    title: "The Kaniger's Blood",
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: "Bring back Kaniger fur for an elixir of feline reflexes.",
    introDialogue: 'I am brewing an elixir of feline reflex. Bring me Kaniger fur and I will reward you handsomely.',
    completeDialogue: 'Perfect quality. The elixir is ready - take a vial as gratitude.',
    minLevel: 70,
    objectives: [
      { type: 'gather', target: 'kaniger_fur', qtyRequired: 15 }
    ],
    rewards: { gold: 12000, xp: 50000, items: { elixir_wisdom: 3 } }
  },
  {
    id: 'kokoko_grove',
    title: 'The Kokoko Grove Trial',
    npcName: 'Master Pandawa',
    npcEmoji: '🐼',
    description: 'Defeat 10 Kokoko in the Jelly Peninsula to prove you are ready for Pandala.',
    introDialogue: 'Before stepping foot on Pandala, you must prove your mettle elsewhere. Defeat 10 Kokoko in Jelly Peninsula.',
    completeDialogue: 'Pandala welcomes you. The harbour will receive you whenever you are ready.',
    minLevel: 72,
    objectives: [
      { type: 'defeat', target: 'kokoko', qtyRequired: 10 }
    ],
    rewards: { gold: 16000, xp: 70000 }
  },
  {
    id: 'sparkling_haul',
    title: 'The Sparkling Haul',
    npcName: 'Kerubim Crepin',
    npcEmoji: '🐱',
    description: 'Win 30 Sparkling Pebbles in the Colosseum (or trade for them).',
    introDialogue: 'Meow! I am collecting sparkling pebbles. Bring me 30 and I will tell you a secret.',
    completeDialogue: 'Purr-fect. The secret? The Pandawa drink sake on Tuesdays. Now you know.',
    minLevel: 74,
    objectives: [
      { type: 'gather', target: 'sparkling_pebble', qtyRequired: 30 }
    ],
    rewards: { gold: 14000, xp: 65000 }
  },

  // ===================== LATE-GAME (lvl 110+) QUESTS =====================
  {
    id: 'kralamoure_dive',
    title: 'Dive of the Kralamoure',
    npcName: 'Sufokia Quartermaster',
    npcEmoji: '🤿',
    description: 'The Kralamoure is rising! Defeat it before it surfaces and razes the docks.',
    introDialogue: 'Submarine readings show the Kralamoure stirring. Dive now, or watch Sufokia drown.',
    completeDialogue: 'You have saved the city! The grateful state offers you this Aqueous Dofus.',
    minLevel: 130,
    objectives: [
      { type: 'defeat', target: 'kralamoure', qtyRequired: 1 }
    ],
    rewards: {
      gold: 60000,
      xp: 300000,
      items: { aqueous_dofus: 1 }
    }
  },
  {
    id: 'frigost_breath',
    title: 'The Breath of Frigost',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: "Defeat 50 Frigost monsters and bring back 10 frosty pelts for Otomaï's frostproof elixir.",
    introDialogue: 'I need frostbite samples. Defeat Frigost beasts and bring back their pelts.',
    completeDialogue: 'A masterful sample. The elixir of frostproof dawns!',
    minLevel: 140,
    objectives: [
      { type: 'gather', target: 'frosty_pelt', qtyRequired: 10 },
      { type: 'defeat', target: 'frigost_yeti', qtyRequired: 25 }
    ],
    rewards: {
      gold: 75000,
      xp: 400000,
      items: { frigost_dungeon_key: 1 }
    }
  },
  {
    id: 'crown_of_winter',
    title: 'The Crown of Winter',
    npcName: 'Master Pandawa',
    npcEmoji: '🐼',
    description: 'Bring me the Crown of Harebourg, lifted from the brow of the Count himself.',
    introDialogue: 'Only the Crown of Harebourg can settle the question of who rules the cold. Defeat him and bring it.',
    completeDialogue: 'The crown is icy in my hands. Astonishing. Take this Ice Dofus.',
    minLevel: 165,
    objectives: [
      { type: 'defeat', target: 'count_harebourg', qtyRequired: 1 }
    ],
    rewards: {
      gold: 250000,
      xp: 1500000,
      items: { ice_dofus: 1 }
    }
  },
  {
    id: 'srambad_initiation',
    title: 'Srambad Initiation',
    npcName: 'Otomaï',
    npcEmoji: '🧪',
    description: 'Stabilize a Zaap anomaly and step into Srambad. Defeat one Sramva of Srambad.',
    introDialogue: 'The Zaap network is fracturing! Step through and slay the Sramva inside Srambad.',
    completeDialogue: 'Astonishing. The dimension yields. Six dimensions, six dofus - go forth.',
    minLevel: 150,
    objectives: [
      { type: 'defeat', target: 'sramva_shadow', qtyRequired: 1 }
    ],
    rewards: {
      gold: 150000,
      xp: 800000,
      items: { dimensional_shard: 50 }
    }
  },
  {
    id: 'zinit_first_climb',
    title: 'First Climb of Mount Zinit',
    npcName: 'Acidrik Gobbling',
    npcEmoji: '🧙‍♂️',
    description: 'Reach floor 50 of Mount Zinit and defeat the Sentinel.',
    introDialogue: 'A sage in Astrub will pay handsomely for proof of a Mount Zinit climb. Reach floor 50.',
    completeDialogue: 'Astonishing! The mountain humbles most adventurers. Take these tokens.',
    minLevel: 100,
    objectives: [
      { type: 'defeat', target: 'zinit_sentinel', qtyRequired: 1 }
    ],
    rewards: {
      gold: 40000,
      xp: 200000,
      items: { zinit_blessing_stone: 3 }
    }
  }
];

export const QUESTS_BY_ID: Record<string, Quest> = Object.fromEntries(
  QUESTS_DATABASE.map(q => [q.id, q])
);

export const BOUNTIES_BY_ID: Record<string, Bounty> = Object.fromEntries(
  BOUNTIES_DATABASE.map(b => [b.id, b])
);