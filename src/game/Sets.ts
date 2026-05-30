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
  }
];

// ===================== WORLD EVENTS =====================