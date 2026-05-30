// Equipment set bonuses.
import type { EquipmentSet } from './types';


export const SETS_DATABASE: EquipmentSet[] = [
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
    itemIds: ['harebourg_crown', 'harebourg_scepter'],
    bonuses: [
      {
        count: 2,
        stats: { hp: 600, intelligence: 100, wisdom: 75, ap: 1, mp: 1 },
        bonusText: '+600 HP, +1 AP, +1 MP, +100 Intelligence, +75 Wisdom - mythical Frigost regalia'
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
        stats: { hp: 150, wisdom: 20, oxygenCapacity: 20 },
        bonusText: '+150 HP, +20 Wisdom, +20 oxygen capacity'
      },
      {
        count: 3,
        stats: { hp: 350, agility: 40, wisdom: 35, oxygenCapacity: 50 },
        bonusText: '+350 HP, +50 oxygen capacity, +40 Agility, breathe underwater forever in Sufokia zones'
      }
    ]
  }
];

// ===================== WORLD EVENTS =====================