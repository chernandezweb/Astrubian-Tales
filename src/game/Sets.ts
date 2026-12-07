// Equipment set bonuses.
import type { EquipmentSet } from './types';


export const SETS_DATABASE: EquipmentSet[] = [
  {
    id: 'adventurer_set',
    name: 'Adventurer Set 🗺️',
    itemIds: ['adventurer_hat', 'adventurer_cape', 'adventurer_boots', 'adventurer_ring', 'adventurer_amulet', 'adventurer_wand', 'adventurer_shield'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 10, wisdom: 2 },
        bonusText: '+10 HP, +2 Wisdom'
      },
      {
        count: 4,
        stats: { hp: 25, wisdom: 5, strength: 5, intelligence: 5, agility: 5, chance: 5 },
        bonusText: '+25 HP, +5 Wisdom, +5 All Stats'
      },
      {
        count: 6,
        stats: { hp: 50, wisdom: 10, strength: 10, intelligence: 10, agility: 10, chance: 10, ap: 1 },
        bonusText: '+50 HP, +10 Wisdom, +10 All Stats, +1 AP'
      }
    ]
  },
  {
    id: 'gobball_set',
    name: 'Gobball Set 🐑',
    itemIds: ['gobball_headgear', 'gobball_cape', 'gobball_ring', 'gobball_boots', 'gobball_amulet', 'gobball_hammer', 'gobball_belt', 'gobball_shield'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 30, strength: 10 },
        bonusText: '+30 HP, +10 Strength'
      },
      {
        count: 4,
        stats: { hp: 80, strength: 25 },
        bonusText: '+80 HP, +25 Strength'
      },
      {
        count: 6,
        stats: { hp: 150, strength: 50, ap: 1 },
        bonusText: '+150 HP, +50 Strength, +1 AP'
      }
    ]
  },
  {
    id: 'tofu_set',
    name: 'Tofu Set 🐤',
    itemIds: ['toady_hat', 'tofu_cloak', 'tofu_ring', 'tofu_boots', 'tofu_amulet', 'tofu_staff', 'tofu_belt'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 30, agility: 10 },
        bonusText: '+30 HP, +10 Agility'
      },
      {
        count: 4,
        stats: { hp: 70, agility: 25 },
        bonusText: '+70 HP, +25 Agility'
      },
      {
        count: 6,
        stats: { hp: 120, agility: 50, mp: 1 },
        bonusText: '+120 HP, +50 Agility, +1 MP'
      }
    ]
  },
  {
    id: 'prespic_set',
    name: 'Prespic Set 🦔',
    itemIds: ['prespic_hat', 'prespic_cloak', 'prespic_ring', 'prespic_belt'],
    bonuses: [
      {
        count: 2,
        stats: { wisdom: 15, damage: 3 },
        bonusText: '+15 Wisdom, +3 Damage'
      },
      {
        count: 4,
        stats: { wisdom: 35, damage: 6 },
        bonusText: '+35 Wisdom, +6 Damage'
      }
    ]
  },
  {
    id: 'green_scara_set',
    name: 'Green Scara Set 🐞',
    itemIds: ['green_scaramahelm', 'green_scaracloak', 'green_scararing', 'green_scara_belt'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 40, strength: 15 },
        bonusText: '+40 HP, +15 Strength'
      },
      {
        count: 3,
        stats: { hp: 90, strength: 35 },
        bonusText: '+90 HP, +35 Strength'
      }
    ]
  },
  {
    id: 'blue_scara_set',
    name: 'Blue Scara Set 🐞',
    itemIds: ['blue_scaramahelm', 'blue_scaracloak', 'blue_scararing', 'blue_scara_belt'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 40, chance: 15 },
        bonusText: '+40 HP, +15 Chance'
      },
      {
        count: 3,
        stats: { hp: 90, chance: 35 },
        bonusText: '+90 HP, +35 Chance'
      }
    ]
  },
  {
    id: 'white_scara_set',
    name: 'White Scara Set 🐞',
    itemIds: ['white_scaramahelm', 'white_scaracloak', 'white_scararing', 'white_scara_belt'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 40, agility: 15 },
        bonusText: '+40 HP, +15 Agility'
      },
      {
        count: 3,
        stats: { hp: 90, agility: 35 },
        bonusText: '+90 HP, +35 Agility'
      }
    ]
  },
  {
    id: 'terradala_set',
    name: 'Terradala Set 🎋',
    itemIds: ['terradala_hat', 'terradala_cloak', 'terradala_geta'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 50, strength: 20 },
        bonusText: '+50 HP, +20 Strength'
      },
      {
        count: 3,
        stats: { hp: 110, strength: 50, mp: 1 },
        bonusText: '+110 HP, +50 Strength, +1 MP'
      }
    ]
  },
  {
    id: 'akwadala_set',
    name: 'Akwadala Set 🎋',
    itemIds: ['akwadala_hat', 'akwadala_cloak', 'akwadala_geta'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 50, chance: 20 },
        bonusText: '+50 HP, +20 Chance'
      },
      {
        count: 3,
        stats: { hp: 110, chance: 50, mp: 1 },
        bonusText: '+110 HP, +50 Chance, +1 MP'
      }
    ]
  },
  {
    id: 'aerdala_set',
    name: 'Aerdala Set 🎋',
    itemIds: ['aerdala_hat', 'aerdala_cloak', 'aerdala_geta'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 50, agility: 20 },
        bonusText: '+50 HP, +20 Agility'
      },
      {
        count: 3,
        stats: { hp: 110, agility: 50, mp: 1 },
        bonusText: '+110 HP, +50 Agility, +1 MP'
      }
    ]
  },
  {
    id: 'ancestral_set',
    name: 'Ancestral Set 🌳',
    itemIds: ['ancestral_hat', 'ancestral_boots', 'ancestral_belt', 'ancestral_ring'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 60, chance: 15, strength: 15 },
        bonusText: '+60 HP, +15 Chance, +15 Strength'
      },
      {
        count: 3,
        stats: { hp: 120, chance: 25, strength: 25, wisdom: 10 },
        bonusText: '+120 HP, +25 Chance, +25 Strength, +10 Wisdom'
      },
      {
        count: 4,
        stats: { hp: 200, chance: 40, strength: 40, wisdom: 20, mp: 1 },
        bonusText: '+200 HP, +40 Chance, +40 Strength, +20 Wisdom, +1 MP'
      }
    ]
  },
  {
    id: 'soft_oak_set',
    name: 'Soft Oak Set 🍂',
    itemIds: ['soft_oak_hat', 'soft_oak_boots', 'soft_oak_belt', 'soft_oak_ring'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 100, intelligence: 25, strength: 25, ap: 1 },
        bonusText: '+100 HP, +25 Intelligence, +25 Strength, +1 AP'
      },
      {
        count: 3,
        stats: { hp: 180, intelligence: 40, strength: 40, wisdom: 15, ap: 1 },
        bonusText: '+180 HP, +40 Intelligence, +40 Strength, +15 Wisdom, +1 AP'
      },
      {
        count: 4,
        stats: { hp: 300, intelligence: 60, strength: 60, wisdom: 30, ap: 1, mp: 1 },
        bonusText: '+300 HP, +60 Intelligence, +60 Strength, +30 Wisdom, +1 AP, +1 MP'
      }
    ]
  },
  {
    id: 'pandala_set',
    name: 'Pandala Set 🐼',
    itemIds: ['pandala_hat', 'pandala_cloak', 'pandala_boots', 'pandala_belt', 'pandala_amulet', 'pandala_ring'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 80, wisdom: 20, agility: 15 },
        bonusText: '+80 HP, +20 Wisdom, +15 Agility'
      },
      {
        count: 4,
        stats: { hp: 200, wisdom: 50, intelligence: 30, strength: 30 },
        bonusText: '+200 HP, +200 Wisdom (total), +30 Intelligence, +30 Strength'
      },
      {
        count: 6,
        stats: { hp: 400, wisdom: 100, intelligence: 60, strength: 60, agility: 60, ap: 1 },
        bonusText: '+400 HP, +1 AP, +15% all damage (lore bonus), full Pandala harmony'
      }
    ]
  },
  {
    id: 'frigost_set',
    name: 'Frigost Set ❄️',
    itemIds: ['frigost_helm', 'frigost_cloak', 'frigost_boots', 'frigost_amulet'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 200, wisdom: 25 },
        bonusText: '+200 HP, +25 Wisdom, frostbite stacks decay 25% faster'
      },
      {
        count: 3,
        stats: { hp: 400, intelligence: 50, wisdom: 50 },
        bonusText: '+400 HP (total), +50 Wisdom (total), +50 Intelligence, frostbite stacks decay 50% faster'
      },
      {
        count: 4,
        stats: { hp: 700, intelligence: 100, wisdom: 75, ap: 1 },
        bonusText: '+700 HP, +1 AP, complete frostbite immunity in Frigost zones'
      }
    ]
  },
  {
    id: 'harebourg_set',
    name: 'Crown of Harebourg ❄️👑',
    itemIds: ['harebourg_crown', 'harebourg_scepter', 'harebourg_cloak'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 400, intelligence: 50, wisdom: 30 },
        bonusText: '+400 HP, +50 Intelligence, +30 Wisdom'
      },
      {
        count: 3,
        stats: { hp: 800, intelligence: 120, wisdom: 80, ap: 2, mp: 1 },
        bonusText: '+800 HP, +2 AP, +1 MP, +120 Intelligence, +80 Wisdom - ultimate Frigost fire regalia'
      }
    ]
  },
  {
    id: 'zinit_sage_set',
    name: 'Zinit Sage Set 🪨🧙',
    itemIds: ['zinit_sage_helmet', 'zinit_sage_staff', 'zinit_sage_cloak'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 400, strength: 50, wisdom: 30 },
        bonusText: '+400 HP, +50 Strength, +30 Wisdom'
      },
      {
        count: 3,
        stats: { hp: 800, strength: 120, wisdom: 80, ap: 2, mp: 1 },
        bonusText: '+800 HP, +2 AP, +1 MP, +120 Strength, +80 Wisdom - ultimate Zinit earth regalia'
      }
    ]
  },
  {
    id: 'kralamoure_set',
    name: 'Giant Kralamoure Set 🐙🔱',
    itemIds: ['kralamoure_helm', 'kralamoure_harpoon', 'kralamoure_cape'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 400, chance: 50, wisdom: 30 },
        bonusText: '+400 HP, +50 Chance, +30 Wisdom'
      },
      {
        count: 3,
        stats: { hp: 800, chance: 120, wisdom: 80, ap: 2, mp: 1 },
        bonusText: '+800 HP, +2 AP, +1 MP, +120 Chance, +80 Wisdom - ultimate abyssal water regalia'
      }
    ]
  },
  {
    id: 'frigost_tempest_set',
    name: 'Frigost Tempest Set 🧥🧹',
    itemIds: ['frigost_tempest_hood', 'frigost_tempest_scythe', 'frigost_tempest_cloak'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 400, agility: 50, wisdom: 30 },
        bonusText: '+400 HP, +50 Agility, +30 Wisdom'
      },
      {
        count: 3,
        stats: { hp: 800, agility: 120, wisdom: 80, ap: 2, mp: 1 },
        bonusText: '+800 HP, +2 AP, +1 MP, +120 Agility, +80 Wisdom - ultimate blizzard air regalia'
      }
    ]
  },
  {
    id: 'sufokia_set',
    name: 'Sufokia Diving Set 🤿',
    itemIds: ['sufokia_helm', 'sufokia_cape', 'sufokia_boots'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 150, wisdom: 20, chance: 20 },
        bonusText: '+150 HP, +20 Wisdom, +20 Chance'
      },
      {
        count: 3,
        stats: { hp: 350, agility: 40, wisdom: 35, chance: 50 },
        bonusText: '+350 HP, +40 Agility, +35 Wisdom, +50 Chance - complete sea master harmony'
      }
    ]
  },
  {
    id: 'bwork_set',
    name: 'Bwork Set 🪓',
    itemIds: ['bwork_axe_recipe', 'bwork_helm', 'bwork_belt', 'bwork_boots', 'bwork_cloak', 'bwork_ring'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 100, strength: 25 },
        bonusText: '+100 HP, +25 Strength - Bwork camaraderie'
      },
      {
        count: 3,
        stats: { hp: 250, strength: 60, damage: 5 },
        bonusText: '+250 HP, +60 Strength, +5 Damage - Bwork warband'
      },
      {
        count: 5,
        stats: { hp: 450, strength: 100, damage: 10, ap: 1, mp: 1 },
        bonusText: '+450 HP, +100 Strength, +10 Damage, +1 AP, +1 MP - Bwork Warlord!'
      },
      {
        count: 6,
        stats: { hp: 600, strength: 120, damage: 15, ap: 1, mp: 1, wisdom: 20 },
        bonusText: '+600 HP, +120 Strength, +15 Damage, +1 AP, +1 MP, +20 Wisdom'
      }
    ]
  },
  {
    id: 'royal_bouftou_set',
    name: 'Royal Gobball Set 👑🐏',
    itemIds: ['royal_bouftou_helm', 'royal_bouftou_cape', 'royal_bouftou_belt', 'royal_bouftou_ring'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 80, vitality: 10, strength: 15 },
        bonusText: '+80 HP, +15 Strength, +10 Vitality'
      },
      {
        count: 4,
        stats: { hp: 200, strength: 40, ap: 1 },
        bonusText: '+200 HP, +40 Strength, +1 AP - the woolly throne'
      }
    ]
  },
  {
    id: 'crackler_set',
    name: 'Crackler Set 🗿',
    itemIds: ['crackler_helm', 'crackler_belt', 'crackler_amulet'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 150, strength: 20, intelligence: 20 },
        bonusText: '+150 HP, +20 Strength, +20 Intelligence'
      },
      {
        count: 3,
        stats: { hp: 350, strength: 50, intelligence: 50, damage: 4 },
        bonusText: '+350 HP, +50 Strength & Intelligence, +4 Damage - the geomancer set'
      }
    ]
  },
  {
    id: 'kralove_set',
    name: 'Kralove Set 🦑',
    itemIds: ['kralove_hat', 'kralove_cloak', 'kralove_boots', 'kralove_amulet'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 250, agility: 35, chance: 35 },
        bonusText: '+250 HP, +35 Agility, +35 Chance'
      },
      {
        count: 4,
        stats: { hp: 600, agility: 80, chance: 80, mp: 1, ap: 1 },
        bonusText: '+600 HP, +1 AP +1 MP, +80 Agility & Chance - eldritch tide'
      }
    ]
  },
  {
    id: 'otomai_set',
    name: 'Otomai Apothecary Set 🧪',
    itemIds: ['otomai_hat', 'otomai_robe', 'otomai_boots'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 180, intelligence: 35, wisdom: 25 },
        bonusText: '+180 HP, +35 Intelligence, +25 Wisdom'
      },
      {
        count: 3,
        stats: { hp: 400, intelligence: 80, wisdom: 50, mp: 1 },
        bonusText: '+400 HP, +80 Intelligence, +1 MP - poisons cure 25% slower'
      }
    ]
  },
  {
    id: 'wabbit_set',
    name: 'Wa Wabbit Set 👑🐰',
    itemIds: ['wabbit_crown', 'wabbit_cape', 'wabbit_amulet'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 200, chance: 40, agility: 30 },
        bonusText: '+200 HP, +40 Chance, +30 Agility'
      },
      {
        count: 3,
        stats: { hp: 450, chance: 100, agility: 60, ap: 1 },
        bonusText: '+450 HP, +1 AP, +100 Chance - the lucky king regalia'
      }
    ]
  },
  {
    id: 'brakmar_set',
    name: 'Brakmar Shadow Set 🌑',
    itemIds: ['brakmar_helm', 'brakmar_cape', 'brakmar_amulet'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 350, strength: 60, intelligence: 40 },
        bonusText: '+350 HP, +60 Strength, +40 Intelligence'
      },
      {
        count: 3,
        stats: { hp: 700, strength: 110, intelligence: 80, mp: 1 },
        bonusText: '+700 HP, +1 MP, +110 Strength - Brakmar full regalia'
      }
    ]
  },
  {
    id: 'bonta_set',
    name: 'Bonta Solar Set ☀️',
    itemIds: ['bonta_helm', 'bonta_cape', 'bonta_amulet'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 300, intelligence: 60, wisdom: 35 },
        bonusText: '+300 HP, +60 Intelligence, +35 Wisdom'
      },
      {
        count: 3,
        stats: { hp: 650, intelligence: 110, wisdom: 60, ap: 1 },
        bonusText: '+650 HP, +1 AP, +110 Intelligence - Bonta full regalia'
      }
    ]
  },
  {
    id: 'glacial_set',
    name: 'Glacial Set 🧊',
    itemIds: ['glacial_helm', 'glacial_cloak', 'glacial_boots', 'glacial_amulet', 'icebreaker_sword', 'glacial_belt', 'glacial_ring'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 200, frostResist: 10 },
        bonusText: '+200 HP, +10 Frost Resist - shrug off the chill'
      },
      {
        count: 3,
        stats: { hp: 400, frostResist: 25, wisdom: 25 },
        bonusText: '+400 HP, +25 Frost Resist, +25 Wisdom'
      },
      {
        count: 5,
        stats: { hp: 900, frostResist: 60, wisdom: 50, ap: 1, mp: 1 },
        bonusText: '+900 HP, +60 Frost Resist, +1 AP, +1 MP - immune to Frigost'
      },
      {
        count: 6,
        stats: { hp: 1200, frostResist: 80, wisdom: 60, ap: 1, mp: 1 },
        bonusText: '+1200 HP, +80 Frost Resist, +60 Wisdom, +1 AP, +1 MP'
      },
      {
        count: 7,
        stats: { hp: 1600, frostResist: 100, wisdom: 80, ap: 1, mp: 2 },
        bonusText: '+1600 HP, +100 Frost Resist, +80 Wisdom, +1 AP, +2 MP'
      }
    ]
  },
  {
    id: 'kitsou_set',
    name: 'Kitsou Set 🦊',
    itemIds: ['kitsou_hat', 'kitsou_cape'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 120, wisdom: 10 },
        bonusText: '+120 HP, +10 Wisdom'
      }
    ]
  },
  {
    id: 'moowolf_set',
    name: 'Moowolf Set 🐺',
    itemIds: ['moowolf_hat', 'moowolf_cape', 'moowolf_ring', 'moowolf_boots', 'moowolf_belt'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 200, strength: 30, ap: 1 },
        bonusText: '+200 HP, +30 Strength, +1 AP'
      },
      {
        count: 4,
        stats: { hp: 450, strength: 80, ap: 1, mp: 1, wisdom: 20 },
        bonusText: '+450 HP, +80 Strength, +20 Wisdom, +1 AP, +1 MP - Moowolf Instinct!'
      }
    ]
  },
  {
    id: 'red_scara_set',
    name: 'Red Scara Set 🐞',
    itemIds: ['red_scararing', 'red_scaracloak', 'red_scaramahelm', 'red_scara_belt'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 40, intelligence: 15 },
        bonusText: '+40 HP, +15 Intelligence'
      },
      {
        count: 3,
        stats: { hp: 90, intelligence: 35, critChance: 0.05 },
        bonusText: '+90 HP, +35 Intelligence, +5% Crit'
      }
    ]
  },
  {
    id: 'feudala_set',
    name: 'Feudala Set ⛩️',
    itemIds: ['feudala_hat', 'feudala_cloak', 'feudala_geta'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 80, intelligence: 25 },
        bonusText: '+80 HP, +25 Intelligence'
      },
      {
        count: 3,
        stats: { hp: 180, intelligence: 60, ap: 1 },
        bonusText: '+180 HP, +60 Intelligence, +1 AP'
      }
    ]
  }
];

export const SETS_BY_ID: Record<string, EquipmentSet> = Object.fromEntries(
  SETS_DATABASE.map(s => [s.id, s])
);

const DEFAULT_SET_LEVELS: Record<string, number> = {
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

export const SORTED_SETS_DATABASE: readonly EquipmentSet[] = [...SETS_DATABASE].sort(
  (a, b) => (DEFAULT_SET_LEVELS[a.id] || 0) - (DEFAULT_SET_LEVELS[b.id] || 0)
);

// ===================== WORLD EVENTS =====================