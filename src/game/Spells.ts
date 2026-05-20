import { Position } from './Grid';

export type ElementType = 'earth' | 'fire' | 'water' | 'air' | 'neutral' | 'heal' | 'none';

export type AoEType = 'single' | 'cross' | 'circle' | 'line';

export interface SpellEffect {
  type: 'damage' | 'heal' | 'push' | 'teleport' | 'buff_ap' | 'buff_mp' | 'buff_range' | 'buff_stats';
  element: ElementType;
  value: number; // base flat value or min value
  valueMax?: number; // optional max value
  duration?: number; // for buffs, in turns
  statName?: string; // for buff_stats: 'strength' | 'intelligence' | etc.
}

export interface Spell {
  id: string;
  name: string;
  apCost: number;
  minRange: number;
  maxRange: number;
  needLoS: boolean;
  aoeType: AoEType;
  aoeSize: number;
  cooldownMax: number; // Max cooldown in turns
  description: string;
  effects: SpellEffect[];
  color: string; // Hex color or styling class for spell particle effects
  icon: string; // Character representing the icon or SVG/emoji
}

export interface CharacterClass {
  name: string;
  description: string;
  baseHp: number;
  baseAp: number;
  baseMp: number;
  spells: Spell[];
  color: string;
  avatar: string;
}

// Check which cells are affected by a spell's AoE based on the targeted position
export function getAoECells(
  target: Position,
  center: Position, // Caster's position (useful for line directions)
  aoeType: AoEType,
  aoeSize: number
): Position[] {
  const cells: Position[] = [];

  if (aoeType === 'single' || aoeSize === 0) {
    return [target];
  }

  if (aoeType === 'circle') {
    for (let dx = -aoeSize; dx <= aoeSize; dx++) {
      for (let dy = -aoeSize; dy <= aoeSize; dy++) {
        if (Math.abs(dx) + Math.abs(dy) <= aoeSize) {
          cells.push({ x: target.x + dx, y: target.y + dy });
        }
      }
    }
  } else if (aoeType === 'cross') {
    cells.push(target);
    for (let i = 1; i <= aoeSize; i++) {
      cells.push({ x: target.x + i, y: target.y });
      cells.push({ x: target.x - i, y: target.y });
      cells.push({ x: target.x, y: target.y + i });
      cells.push({ x: target.x, y: target.y - i });
    }
  } else if (aoeType === 'line') {
    // Cast in a straight line from caster to target
    const dx = Math.sign(target.x - center.x);
    const dy = Math.sign(target.y - center.y);
    
    // Line direction can only be cardinal
    if (dx !== 0 && dy !== 0) {
      // If diagonal click, default to single cell
      return [target];
    }
    
    for (let i = 0; i <= aoeSize; i++) {
      cells.push({ x: target.x + dx * i, y: target.y + dy * i });
    }
  }

  return cells;
}

// Spell Database
export const SPELLS_DATABASE: Record<string, Spell> = {
  // IOP SPELLS
  pressure: {
    id: 'pressure',
    name: 'Pressure',
    apCost: 3,
    minRange: 1,
    maxRange: 1,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Inflicts Earth damage in melee range.',
    effects: [{ type: 'damage', element: 'earth', value: 15, valueMax: 20 }],
    color: '#8b5a2b',
    icon: '⚔️',
  },
  jump: {
    id: 'jump',
    name: 'Jump',
    apCost: 5,
    minRange: 1,
    maxRange: 5,
    needLoS: false,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 1,
    description: 'Teleports the caster. Boosts power (+40 Strength) for 1 turn.',
    effects: [
      { type: 'teleport', element: 'none', value: 0 },
      { type: 'buff_stats', element: 'none', value: 40, duration: 1, statName: 'strength' }
    ],
    color: '#ffcc00',
    icon: '✨',
  },
  iop_wrath: {
    id: 'iop_wrath',
    name: "Iop's Wrath",
    apCost: 4,
    minRange: 1,
    maxRange: 1,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 3,
    description: 'Inflicts heavy Earth damage in melee. Cooldown 3 turns.',
    effects: [{ type: 'damage', element: 'earth', value: 55, valueMax: 75 }],
    color: '#d2143a',
    icon: '🔥',
  },

  // CRA SPELLS
  magic_arrow: {
    id: 'magic_arrow',
    name: 'Magic Arrow',
    apCost: 4,
    minRange: 1,
    maxRange: 8,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Inflicts Fire damage at long distance. Steals 1 Range for 2 turns.',
    effects: [
      { type: 'damage', element: 'fire', value: 16, valueMax: 22 },
      { type: 'buff_range', element: 'none', value: 1, duration: 2 }
    ],
    color: '#ff4500',
    icon: '🏹',
  },
  retreat_arrow: {
    id: 'retreat_arrow',
    name: 'Retreat Arrow',
    apCost: 3,
    minRange: 1,
    maxRange: 4,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Inflicts Air damage and pushes the target back 2 cells.',
    effects: [
      { type: 'damage', element: 'air', value: 10, valueMax: 14 },
      { type: 'push', element: 'none', value: 2 }
    ],
    color: '#00ced1',
    icon: '💨',
  },
  explosive_arrow: {
    id: 'explosive_arrow',
    name: 'Explosive Arrow',
    apCost: 4,
    minRange: 2,
    maxRange: 6,
    needLoS: true,
    aoeType: 'circle',
    aoeSize: 1,
    cooldownMax: 1,
    description: 'Inflicts Fire damage in a circular area of 1 cell.',
    effects: [{ type: 'damage', element: 'fire', value: 22, valueMax: 30 }],
    color: '#ff8c00',
    icon: '💥',
  },

  // ENIRIPSA SPELLS
  healing_word: {
    id: 'healing_word',
    name: 'Healing Word',
    apCost: 2,
    minRange: 0,
    maxRange: 5,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Heals the target or self.',
    effects: [{ type: 'heal', element: 'heal', value: 15, valueMax: 22 }],
    color: '#ff69b4',
    icon: '❤️',
  },
  wounding_word: {
    id: 'wounding_word',
    name: 'Wounding Word',
    apCost: 3,
    minRange: 1,
    maxRange: 6,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 0,
    description: 'Inflicts Water damage.',
    effects: [{ type: 'damage', element: 'water', value: 12, valueMax: 17 }],
    color: '#1e90ff',
    icon: '💧',
  },
  stimulating_word: {
    id: 'stimulating_word',
    name: 'Stimulating Word',
    apCost: 3,
    minRange: 0,
    maxRange: 3,
    needLoS: true,
    aoeType: 'single',
    aoeSize: 0,
    cooldownMax: 3,
    description: 'Grants +2 AP for 3 turns. Cooldown 3 turns.',
    effects: [{ type: 'buff_ap', element: 'none', value: 2, duration: 3 }],
    color: '#da70d6',
    icon: '🌀',
  },
};

export const CHARACTER_CLASSES: Record<string, CharacterClass> = {
  iop: {
    name: 'Iop',
    description: 'Melee damage dealers who love fighting up close and personal. Possesses high earth damage, mobility, and raw strength.',
    baseHp: 120,
    baseAp: 6,
    baseMp: 3,
    spells: [SPELLS_DATABASE.pressure, SPELLS_DATABASE.jump, SPELLS_DATABASE.iop_wrath],
    color: '#d2143a',
    avatar: '🛡️',
  },
  cra: {
    name: 'Cra',
    description: 'Ranged archers who excel at keeping enemies at a distance. Utilizes high range, pushing abilities, and wide-area elemental fire attacks.',
    baseHp: 100,
    baseAp: 6,
    baseMp: 3,
    spells: [SPELLS_DATABASE.magic_arrow, SPELLS_DATABASE.retreat_arrow, SPELLS_DATABASE.explosive_arrow],
    color: '#00ced1',
    avatar: '🏹',
  },
  eniripsa: {
    name: 'Eniripsa',
    description: 'Healers and buffers who support allies, but can defend themselves using water attacks and AP boosting spells.',
    baseHp: 110,
    baseAp: 6,
    baseMp: 3,
    spells: [SPELLS_DATABASE.wounding_word, SPELLS_DATABASE.healing_word, SPELLS_DATABASE.stimulating_word],
    color: '#ff69b4',
    avatar: '🧚',
  },
};
