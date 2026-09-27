// Primordial Dofus Awakening System
// Transforming the 6 legendary dragon eggs from static stat pieces into epic awakened artifacts
// with progressive awakening stages and battle-defining passives.

export type PrimordialDofusId = 'emerald' | 'turquoise' | 'crimson' | 'ochre' | 'vulbis' | 'ice';

export interface PrimordialDofusConfig {
  id: PrimordialDofusId;
  name: string;
  dragonName: string;
  elementName: string;
  icon: string;
  lore: string;
  awakeningPerkName: string;
  awakeningPerkDescription: string;
  unlockRequirement: string;
  baseStatSummary: string;
  kamaAwakeningCost: number;
}

export const PRIMORDIAL_DOFUSES: Record<PrimordialDofusId, PrimordialDofusConfig> = {
  emerald: {
    id: 'emerald',
    name: 'Emerald Dofus',
    dragonName: 'Aerafal, the Air Dragon',
    elementName: 'Nature & Protection',
    icon: '💚',
    lore: 'Born from the love of Aerafal for the wind. Pulses with ancient dragon vitality and protective vigor.',
    awakeningPerkName: 'Emerald Aegis',
    awakeningPerkDescription: 'When taking damage while below 50% HP, instantly gain a Dragon Shield absorbing 20% of your Max HP.',
    unlockRequirement: 'Defeat the Royal Gobball in the Royal Gobball Dungeon.',
    baseStatSummary: '+200 Vitality',
    kamaAwakeningCost: 3000,
  },
  turquoise: {
    id: 'turquoise',
    name: 'Turquoise Dofus',
    dragonName: 'Aguabrial, the Water Dragon',
    elementName: 'Fortune & Precision',
    icon: '🩵',
    lore: 'Laid by Aguabrial before his tragic fall. Resonates with destiny and critical moments in the heat of battle.',
    awakeningPerkName: 'Turquoise Surge',
    awakeningPerkDescription: 'Every Critical Strike detonates a draconic shockwave dealing +35% bonus spell damage.',
    unlockRequirement: 'Land 50 Critical Strikes in combat.',
    baseStatSummary: '+15% Critical Chance',
    kamaAwakeningCost: 4000,
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Dofus',
    dragonName: 'Ignemikhal, the Fire Dragon',
    elementName: 'Fury & Destruction',
    icon: '❤️',
    lore: 'Warm to the touch with incandescent embers. Channels the uncontrollable wrath of the primordial red flame.',
    awakeningPerkName: 'Dragon Wrath',
    awakeningPerkDescription: 'Taking damage increases your total Power by +8% for the rest of combat (stacks up to 5 times).',
    unlockRequirement: 'Reach Level 60 and deal over 5,000 damage in a single combat.',
    baseStatSummary: '+80 Power',
    kamaAwakeningCost: 5000,
  },
  ochre: {
    id: 'ochre',
    name: 'Ochre Dofus',
    dragonName: 'Terrakourial, the Earth Dragon',
    elementName: 'Earth & Eternity',
    icon: '💛',
    lore: 'Heavy as a mountain bedrock. Embodies the eternal cycle of life, soul harvesting, and boundless energy.',
    awakeningPerkName: 'Eternal Harvest',
    awakeningPerkDescription: 'Grants +1 Permanent AP in combat and gives a 25% chance to refund spent AP on spells.',
    unlockRequirement: 'Complete at least 5 soul captures or defeat a Dungeon Boss.',
    baseStatSummary: '+1 AP',
    kamaAwakeningCost: 8000,
  },
  vulbis: {
    id: 'vulbis',
    name: 'Vulbis Dofus',
    dragonName: 'Crocabulia, the Mother of Wyrms',
    elementName: 'Speed & Cunning',
    icon: '🧡',
    lore: 'A golden egg of legend that shimmers between planes of existence, granting blinding speed and evasive agility.',
    awakeningPerkName: 'Wild Sprint',
    awakeningPerkDescription: 'Grants +1 Permanent MP and a 15% passive chance to completely dodge enemy attacks.',
    unlockRequirement: 'Reach Level 80 and travel across all Astrub wilderness sectors.',
    baseStatSummary: '+1 MP',
    kamaAwakeningCost: 10000,
  },
  ice: {
    id: 'ice',
    name: 'Ice Dofus',
    dragonName: 'Count Harebourg / Water Dragon',
    elementName: 'Frost & Stasis',
    icon: '🧊',
    lore: 'Radiates sub-zero glacial frost. Freezes enemy resolve and exposes vulnerabilities to all elements.',
    awakeningPerkName: 'Absolute Zero',
    awakeningPerkDescription: 'Inflicts Frostbite on hit, reducing monster attack speed by 15% and boosting all elemental damage by +10%.',
    unlockRequirement: 'Survive in high-level mountain or freezing regions.',
    baseStatSummary: '+25 All Elemental Damage',
    kamaAwakeningCost: 7500,
  },
};

export interface DofusAwakeningState {
  awakenedTiers: Record<PrimordialDofusId, number>; // 0 = sealed, 1 = awakened, 2 = ascended
  activePerks: PrimordialDofusId[];
}

export function getInitialDofusAwakeningState(): DofusAwakeningState {
  return {
    awakenedTiers: {
      emerald: 0,
      turquoise: 0,
      crimson: 0,
      ochre: 0,
      vulbis: 0,
      ice: 0,
    },
    activePerks: [],
  };
}
