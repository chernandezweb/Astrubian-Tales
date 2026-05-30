// Dungeon definitions.

export const DUNGEONS = [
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
  },
  {
    id: 'bouftou_dungeon',
    name: 'Bouftou Dungeon',
    keyRequired: 'bouftou_dungeon_key',
    levelReq: 10,
    stages: ['bouftou', 'black_bouftou', 'royal_bouftou'],
    description: 'Trek through the wooly hills and confront the Royal Bouftou.',
    chestReward: {
      xp: 950,
      gold: 200,
      dofusDropRate: { item: 'cawwot_dofus', chance: 0.012 }
    }
  },
  {
    id: 'bwork_dungeon',
    name: 'Bwork Stronghold',
    keyRequired: 'bwork_dungeon_key',
    levelReq: 30,
    stages: ['bwork', 'bwork_warrior', 'bwork_mage', 'bwork_chief'],
    description: 'Storm the bwork war camp and slay their tribal Chief.',
    chestReward: {
      xp: 5500,
      gold: 700,
      dofusDropRate: { item: 'crimson_dofus', chance: 0.012 }
    }
  }
];
