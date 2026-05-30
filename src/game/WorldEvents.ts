// World events and lore cards.
import type { WorldEvent, LoreCard } from './types';


export const WORLD_EVENTS: WorldEvent[] = [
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

  // ===================== SEASONAL DATE-GATED EVENTS =====================
  {
    id: 'kwismas_season',
    name: 'Kwismas Season',
    emoji: '🎄',
    description: 'Kwismas Bworks roam the snow! All combat drops Kwismas Gift Boxes (+50% drop rate). Snowfoux pet appears.',
    color: '#fee2e2',
    modifiers: { combatDropBonus: 0.50, kamasBonus: 0.20 },
    season: { startMonth: 12, startDay: 15, endMonth: 1, endDay: 5 }
  },
  {
    id: 'halouine_season',
    name: 'Halouine',
    emoji: '🎃',
    description: 'Mansot Royal stalks the night. Defeat any monster for Halouine candy. Cosmetic-only Halouine set drops only this season.',
    color: '#fb923c',
    modifiers: { combatXpBonus: 0.30, combatDropBonus: 0.25 },
    season: { startMonth: 10, startDay: 24, endMonth: 11, endDay: 7 }
  },
  {
    id: 'wisecrack_festival',
    name: 'Wisecrack Festival',
    emoji: '🥚',
    description: 'Cracked Wisecrack Eggs hide secret riddles in treasure hunts. Treasure Hunts grant +100% XP and Kamas.',
    color: '#fde68a',
    modifiers: { gatheringXpBonus: 0.20, kamasBonus: 0.50, dailyOrderBonus: 0.50 },
    season: { startMonth: 4, startDay: 1, endMonth: 4, endDay: 14 }
  },
  {
    id: 'beach_season',
    name: 'Beach Season',
    emoji: '🏖️',
    description: 'Pandikaze Beach is open! Beach Surfboard mount available, gathering speed +20%, and bread heals double.',
    color: '#fde047',
    modifiers: { gatheringSpeedBonus: 0.20, breadHealBonus: 1.00, kamasBonus: 0.10 },
    season: { startMonth: 6, startDay: 21, endMonth: 8, endDay: 31 }
  }
];

// Helper: is the current date inside an event season window?
const isInSeasonWindow = (event: WorldEvent, now: Date): boolean => {
  if (!event.season) return false;
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const { startMonth, startDay, endMonth, endDay } = event.season;
  // Convert to a sortable yyyy-style integer for the year
  const today = m * 100 + d;
  const start = startMonth * 100 + startDay;
  const end = endMonth * 100 + endDay;
  // Handle wraparound (e.g. Kwismas Dec 15 - Jan 5)
  if (start <= end) {
    return today >= start && today <= end;
  }
  return today >= start || today <= end;
};

export const getActiveWorldEvent = (): WorldEvent => {
  // Seasonal events take priority during their date windows.
  const now = new Date();
  const seasonalActive = WORLD_EVENTS.find(e => isInSeasonWindow(e, now));
  if (seasonalActive) return seasonalActive;

  // Otherwise, rotate through non-seasonal events daily.
  const nonSeasonal = WORLD_EVENTS.filter(e => !e.season);
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return nonSeasonal[dayIndex % nonSeasonal.length];
};

export const getWorldEventTimeRemaining = (): string => {
  const now = Date.now();
  const nextDay = (Math.floor(now / (1000 * 60 * 60 * 24)) + 1) * (1000 * 60 * 60 * 24);
  const msLeft = nextDay - now;
  const h = Math.floor(msLeft / 3600000);
  const m = Math.floor((msLeft % 3600000) / 60000);
  return `${h}h ${m}m`;
};

// ===================== LORE CARDS =====================
export const LORE_CARDS: LoreCard[] = [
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