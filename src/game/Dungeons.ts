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
      dofusDropRate: { item: 'turquoise_dofus', chance: 0.005 }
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
      dofusDropRate: { item: 'turquoise_dofus', chance: 0.004 }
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
      dofusDropRate: { item: 'crimson_dofus', chance: 0.005 }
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
      dofusDropRate: { item: 'moon_dofus', chance: 0.005 }
    }
  },
  {
    id: 'bouftou_dungeon',
    name: 'Gobball Pastures Dungeon',
    keyRequired: 'bouftou_dungeon_key',
    levelReq: 10,
    stages: ['bouftou', 'black_bouftou', 'royal_bouftou'],
    description: 'Trek through the wooly hills and confront the Royal Gobball.',
    chestReward: {
      xp: 950,
      gold: 200,
      dofusDropRate: { item: 'cawwot_dofus', chance: 0.004 }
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
      dofusDropRate: { item: 'crimson_dofus', chance: 0.005 }
    }
  },

  // ===================== PANDALA ISLAND DUNGEONS =====================
  {
    id: 'kimbo_dungeon',
    name: 'Kimbo Pagoda',
    keyRequired: 'kimbo_dungeon_key',
    levelReq: 80,
    stages: ['plain_pandawa_cub', 'pandikaze', 'bamboo_bandit', 'kimbo'],
    description: 'Climb the bamboo pagoda and confront the great gorilla Kimbo at its peak.',
    chestReward: {
      xp: 22000,
      gold: 2500,
      dofusDropRate: { item: 'pandala_dofus', chance: 0.005 }
    }
  },
  {
    id: 'kitsou_dungeon',
    name: 'Kitsou Nakatomi Shrine',
    keyRequired: 'kitsou_dungeon_key',
    levelReq: 95,
    stages: ['firefoux', 'tanuki', 'sun_pandawa', 'moon_pandawa', 'kitsou_nakatomi'],
    description: 'Brave the foxfire shrine and battle the masked spirit Kitsou Nakatomi.',
    chestReward: {
      xp: 38000,
      gold: 4500,
      dofusDropRate: { item: 'pandala_dofus', chance: 0.005 }
    }
  },
  {
    id: 'dragon_pig_dungeon',
    name: 'Dragon Pig Sanctuary',
    keyRequired: 'dragon_pig_dungeon_key',
    levelReq: 110,
    stages: ['drunken_master', 'sun_pandawa', 'moon_pandawa', 'kitsou_nakatomi', 'dragon_pig'],
    description: 'The deepest sanctuary of Pandala, home to the legendary Dragon Pig.',
    chestReward: {
      xp: 80000,
      gold: 9000,
      dofusDropRate: { item: 'dragon_pig_dofus', chance: 0.005 }
    }
  },

  // ===================== SIX DIMENSIONS (anomaly endgame) =====================
  {
    id: 'srambad_dimension',
    name: 'Srambad - Shadow Dimension',
    keyRequired: 'srambad_portal_key',
    levelReq: 150,
    stages: ['kralove', 'soft_oak', 'kimbo', 'sramva_shadow', 'sramva_shadow'],
    description: 'A dimension where every shadow is alive. Fight through five floors of stalking shades to face Sramva.',
    chestReward: {
      xp: 250000,
      gold: 30000,
      dofusDropRate: { item: 'srambad_dofus', chance: 0.005 }
    }
  },
  {
    id: 'enutrosor_dimension',
    name: 'Enutrosor - Greed Dimension',
    keyRequired: 'enutrosor_portal_key',
    levelReq: 150,
    stages: ['kralove', 'soft_oak', 'kimbo', 'enutrosor_avarice', 'enutrosor_avarice'],
    description: 'A dimension where every coin demands payment. Slay the Avarice for unmatched riches.',
    chestReward: {
      xp: 250000,
      gold: 80000,
      dofusDropRate: { item: 'enutrosor_dofus', chance: 0.005 }
    }
  },
  {
    id: 'xelorium_dimension',
    name: 'Xelorium - Time Dimension',
    keyRequired: 'xelorium_portal_key',
    levelReq: 155,
    stages: ['kralove', 'soft_oak', 'kimbo', 'xelorium_chronoseer', 'xelorium_chronoseer'],
    description: 'Time bends inside Xelorium. Reach the Chronoseer before the chronoclock strikes zero.',
    chestReward: {
      xp: 280000,
      gold: 32000,
      dofusDropRate: { item: 'xelorium_dofus', chance: 0.005 }
    }
  },
  {
    id: 'ecaflipus_dimension',
    name: 'Ecaflipus - Fortune Dimension',
    keyRequired: 'ecaflipus_portal_key',
    levelReq: 153,
    stages: ['kralove', 'soft_oak', 'kimbo', 'ecaflipus_lucky_paw', 'ecaflipus_lucky_paw'],
    description: 'A casino-shaped dimension. Roll the dice and hope luck is on your side.',
    chestReward: {
      xp: 270000,
      gold: 40000,
      dofusDropRate: { item: 'ecaflipus_dofus', chance: 0.005 }
    }
  },
  {
    id: 'inglorium_dimension',
    name: 'Inglorium - Light Dimension',
    keyRequired: 'inglorium_portal_key',
    levelReq: 158,
    stages: ['kralove', 'soft_oak', 'kimbo', 'inglorium_archon', 'inglorium_archon'],
    description: 'A dimension of blinding holy light. The Archon defends its sanctity with vengeful judgment.',
    chestReward: {
      xp: 290000,
      gold: 35000,
      dofusDropRate: { item: 'inglorium_dofus', chance: 0.005 }
    }
  },
  {
    id: 'brutas_dimension',
    name: 'Brutas - Wrath Dimension',
    keyRequired: 'brutas_portal_key',
    levelReq: 160,
    stages: ['kralove', 'soft_oak', 'kimbo', 'brutas_warmaster', 'brutas_warmaster'],
    description: 'A dimension forged from pure rage. Only fury greater than its own can topple the Warmaster.',
    chestReward: {
      xp: 310000,
      gold: 38000,
      dofusDropRate: { item: 'brutas_dofus', chance: 0.005 }
    }
  },

  // ===================== FRIGOST EXPANSION =====================
  {
    id: 'frigost_castle',
    name: "Count Harebourg's Castle",
    keyRequired: 'frigost_dungeon_key',
    levelReq: 160,
    stages: ['frigost_yeti', 'frigost_tengu', 'mush_mush', 'frostmane_wolf', 'count_harebourg'],
    description: "Storm Count Harebourg's frozen castle. Five floors of frostbite and mythical foes.",
    chestReward: {
      xp: 400000,
      gold: 80000,
      dofusDropRate: { item: 'ice_dofus', chance: 0.005 }
    }
  },

  // ===================== SUFOKIA DEPTHS =====================
  {
    id: 'kralamoure_pit',
    name: 'Kralamoure Abyssal Pit',
    keyRequired: 'kralamoure_dungeon_key',
    levelReq: 125,
    stages: ['sardine_school', 'kelp_strider', 'oyster_warden', 'oyster_warden', 'kralamoure'],
    description: 'Dive into the abyssal pit and battle the Kralamoure. Watch your oxygen.',
    chestReward: {
      xp: 110000,
      gold: 12000,
      dofusDropRate: { item: 'aqueous_dofus', chance: 0.005 }
    }
  },

  // ===================== MOUNT ZINIT (sample milestone floors) =====================
  // The full tower is procedural - see App.tsx tower runner. These are the
  // statically defined milestone fights you face on floors 50, 100, and 150.
  {
    id: 'zinit_floor_50',
    name: 'Mount Zinit - Floor 50',
    keyRequired: 'zinit_floor_token',
    levelReq: 100,
    stages: ['zinit_pilgrim', 'zinit_pilgrim', 'zinit_sentinel'],
    description: 'The first major plateau of Mount Zinit. Defeat the Sentinel guarding the path upward.',
    chestReward: {
      xp: 85000,
      gold: 10000,
      dofusDropRate: { item: 'zinit_floor_token', chance: 1.0 }
    }
  },
  {
    id: 'zinit_floor_100',
    name: 'Mount Zinit - Floor 100',
    keyRequired: 'zinit_floor_token',
    levelReq: 130,
    stages: ['zinit_sentinel', 'zinit_sentinel', 'zinit_summit_sage'],
    description: 'The midway summit of Mount Zinit. The Sage of Zinit awaits to test you. Drops the Zinit Dofus.',
    chestReward: {
      xp: 250000,
      gold: 30000,
      dofusDropRate: { item: 'zinit_dofus', chance: 0.005 }
    }
  },
  {
    id: 'zinit_floor_150',
    name: 'Mount Zinit - Summit',
    keyRequired: 'zinit_floor_token',
    levelReq: 160,
    stages: ['zinit_summit_sage', 'zinit_summit_sage', 'zinit_summit_sage'],
    description: 'The true summit. Three Sages, infinite winds. Drops the Zinit Summit Dofus.',
    chestReward: {
      xp: 600000,
      gold: 80000,
      dofusDropRate: { item: 'zinit_summit_dofus', chance: 0.005 }
    }
  },

  // ===================== OTOMAI ARCHIPELAGO =====================
  {
    id: 'minotoror_dungeon',
    name: 'Minotoror Labyrinth',
    keyRequired: 'minotoror_dungeon_key',
    levelReq: 110,
    stages: ['mangrove_jelly', 'venomtail_serpent', 'oma_otomai_apprentice', 'minotoror'],
    description: "Navigate Otomaï's twisting labyrinth and confront the bull at its heart.",
    chestReward: {
      xp: 70000,
      gold: 8000,
      dofusDropRate: { item: 'otomai_dofus', chance: 0.005 }
    }
  },

  // ===================== WABBIT ISLAND =====================
  {
    id: 'wa_wabbit_castle',
    name: 'Wa Wabbit Castle',
    keyRequired: 'wa_wabbit_dungeon_key',
    levelReq: 75,
    stages: ['wabbit', 'wabbit_warrior', 'black_wabbit', 'wa_wabbit'],
    description: 'Storm the carrot-themed castle of King Wa Wabbit and claim his crown.',
    chestReward: {
      xp: 24000,
      gold: 3500,
      dofusDropRate: { item: 'wabbit_dofus', chance: 0.005 }
    }
  },

  // ===================== BRAKMAR + BONTA (Round 3) =====================
  {
    id: 'brakmar_shadow_palace',
    name: 'Brakmar Shadow Palace',
    keyRequired: 'brakmar_dungeon_key',
    levelReq: 145,
    stages: ['shadow_imp', 'brakmarian_knight', 'crow_lord', 'karadek_eclipse'],
    description: 'Descend into the shadow palace and confront Karadek the Eclipse.',
    chestReward: {
      xp: 350000,
      gold: 35000,
      dofusDropRate: { item: 'shadow_dofus', chance: 0.005 }
    }
  },
  {
    id: 'bonta_sky_temple',
    name: 'Bonta Sky Temple',
    keyRequired: 'bonta_dungeon_key',
    levelReq: 125,
    stages: ['cherub', 'sky_knight', 'sun_priest', 'aurora_bright'],
    description: 'Ascend the Bonta Sky Temple and meet Aurora the Bright.',
    chestReward: {
      xp: 240000,
      gold: 25000,
      dofusDropRate: { item: 'light_dofus', chance: 0.005 }
    }
  },
  {
    id: 'frigost_pass',
    name: 'Frigost Pass',
    keyRequired: 'frigost_pass_key',
    levelReq: 70,
    stages: ['snow_tofu', 'frost_gobball', 'glacial_prespic', 'ice_crackler', 'snowfoux', 'frigost_warden'],
    description: 'Climb the frozen southern pass. The Warden guards the only road north. Pack frostResist gear.',
    chestReward: {
      xp: 95000,
      gold: 12500,
      dofusDropRate: { item: 'turquoise_dofus', chance: 0.004 }
    }
  }
];
