// src/game/Kolossium.ts
// The Kolossium & Gladiator Arena System (PvP & Ranked Ladder)

export type KolossiumBracket = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Legend';

export interface GladiatorOpponent {
  id: string;
  name: string;
  classType: string;
  level: number;
  rating: number;
  bracket: KolossiumBracket;
  avatar: string;
  hp: number;
  damage: number;
  armor: number;
  element: 'earth' | 'fire' | 'water' | 'air';
  quote: string;
}

export interface KolossiumTrophy {
  id: string;
  name: string;
  icon: string;
  rarity: 'rare' | 'epic' | 'legendary';
  cost: number;
  description: string;
  statBonus: {
    strength?: number;
    intelligence?: number;
    chance?: number;
    agility?: number;
    vitality?: number;
    ap?: number;
    mp?: number;
    prospecting?: number;
    critical?: number;
  };
  unlocked: boolean;
}

export interface KolossiumState {
  rating: number;
  kolizetons: number;
  wins: number;
  losses: number;
  currentStreak: number;
  highestRating: number;
  trophies: KolossiumTrophy[];
  matchHistory: {
    opponentName: string;
    result: 'win' | 'loss';
    ratingDelta: number;
    kolizetonsEarned: number;
    timestamp: number;
  }[];
}

export const INITIAL_KOLOSSIUM_TROPHIES: KolossiumTrophy[] = [
  {
    id: 'trophy_minor_vital',
    name: 'Minor Vitality Trophy',
    icon: '❤️',
    rarity: 'rare',
    cost: 100,
    description: '+120 Max Vitality',
    statBonus: { vitality: 120 },
    unlocked: false,
  },
  {
    id: 'trophy_dynamo',
    name: 'Major Dynamo Trophy',
    icon: '⚡',
    rarity: 'epic',
    cost: 350,
    description: '+45 Strength & +10% Critical Damage',
    statBonus: { strength: 45, critical: 10 },
    unlocked: false,
  },
  {
    id: 'trophy_miraculous',
    name: 'Miraculous Mind Trophy',
    icon: '🔮',
    rarity: 'epic',
    cost: 350,
    description: '+50 Intelligence & +15 Wisdom',
    statBonus: { intelligence: 50 },
    unlocked: false,
  },
  {
    id: 'trophy_shaker',
    name: 'The Shaker (Remueur)',
    icon: '👑',
    rarity: 'legendary',
    cost: 1000,
    description: '+1 Action Point (AP) & +150 Vitality',
    statBonus: { ap: 1, vitality: 150 },
    unlocked: false,
  },
  {
    id: 'trophy_nomad',
    name: 'The Nomad (Nomade)',
    icon: '👟',
    rarity: 'legendary',
    cost: 1000,
    description: '+1 Movement Point (MP) & +50 Power',
    statBonus: { mp: 1, strength: 25, intelligence: 25 },
    unlocked: false,
  },
  {
    id: 'trophy_jack',
    name: 'Jack-of-all-Trades Trophy',
    icon: '🃏',
    rarity: 'legendary',
    cost: 800,
    description: '+40 All Stats & +30 Prospecting',
    statBonus: { strength: 40, intelligence: 40, chance: 40, agility: 40, prospecting: 30 },
    unlocked: false,
  }
];

export const INITIAL_KOLOSSIUM_STATE: KolossiumState = {
  rating: 1000,
  kolizetons: 50,
  wins: 0,
  losses: 0,
  currentStreak: 0,
  highestRating: 1000,
  trophies: INITIAL_KOLOSSIUM_TROPHIES,
  matchHistory: []
};

export function getKolossiumBracket(rating: number): KolossiumBracket {
  if (rating >= 2200) return 'Legend';
  if (rating >= 1800) return 'Diamond';
  if (rating >= 1500) return 'Platinum';
  if (rating >= 1250) return 'Gold';
  if (rating >= 1050) return 'Silver';
  return 'Bronze';
}

export function generateGladiatorOpponents(playerRating: number, playerLevel: number): GladiatorOpponent[] {
  const archetypes = [
    { name: 'Oto-Mustam Champion', classType: 'Iop', avatar: '⚔️', element: 'earth' as const, quote: 'Feel the fury of my wrath!' },
    { name: 'Amakna Pyromancer', classType: 'Cra', avatar: '🏹', element: 'fire' as const, quote: 'You will burn before you reach me.' },
    { name: 'Bonta Shadowblade', classType: 'Sram', avatar: '🗡️', element: 'air' as const, quote: 'You cannot strike what you cannot see.' },
    { name: 'Suffokian Enutrof', classType: 'Enutrof', avatar: '⛏️', element: 'water' as const, quote: 'My shovels dig graves for fools.' },
    { name: 'Brakmar Blood Knight', classType: 'Sacrier', avatar: '🩸', element: 'fire' as const, quote: 'Pain is only fuel for my blades!' },
    { name: 'Time Weaver', classType: 'Xelor', avatar: '⏳', element: 'water' as const, quote: 'Your clock has run out of ticks.' },
    { name: 'Pandala Brewmaster', classType: 'Pandawa', avatar: '🍶', element: 'earth' as const, quote: 'Have a drink, then take a fall!' }
  ];

  const opponents: GladiatorOpponent[] = [];

  for (let i = 0; i < 3; i++) {
    const arch = archetypes[(playerRating + i * 3) % archetypes.length];
    // Rating spread around player rating: -40, +10, +50
    const ratingSpread = (i === 0) ? -35 : (i === 1) ? 15 : 65;
    const oppRating = Math.max(800, playerRating + ratingSpread + Math.floor(Math.random() * 20));
    const oppLevel = Math.max(1, Math.min(200, Math.round(playerLevel + (ratingSpread / 25))));
    
    // Stats calculation
    const baseHp = 180 + (oppLevel * 45) + Math.round(oppRating * 0.4);
    const baseDmg = 25 + (oppLevel * 5) + Math.round(oppRating * 0.08);
    const baseArmor = 10 + Math.round(oppLevel * 1.5);

    opponents.push({
      id: `opp_${Date.now()}_${i}`,
      name: `${arch.name} ${arch.classType}`,
      classType: arch.classType,
      level: oppLevel,
      rating: oppRating,
      bracket: getKolossiumBracket(oppRating),
      avatar: arch.avatar,
      hp: baseHp,
      damage: baseDmg,
      armor: baseArmor,
      element: arch.element,
      quote: arch.quote
    });
  }

  return opponents;
}
